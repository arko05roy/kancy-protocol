// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Script, console2} from "forge-std/Script.sol";
import {ERC20} from "solmate/src/tokens/ERC20.sol";
import {IPoolManager} from "v4-core/interfaces/IPoolManager.sol";
import {IHooks} from "v4-core/interfaces/IHooks.sol";
import {Hooks} from "v4-core/libraries/Hooks.sol";
import {LPFeeLibrary} from "v4-core/libraries/LPFeeLibrary.sol";
import {PoolKey} from "v4-core/types/PoolKey.sol";
import {PoolId} from "v4-core/types/PoolId.sol";
import {Currency} from "v4-core/types/Currency.sol";
import {StateLibrary} from "v4-core/libraries/StateLibrary.sol";
import {HookMiner} from "v4-periphery/test/shared/HookMiner.sol";

import {KancyHook} from "../src/KancyHook.sol";
import {MorphoYieldVault} from "../src/MorphoYieldVault.sol";
import {MockToken} from "../src/mocks/MockToken.sol";
import {OraclePrice} from "../src/libraries/OraclePrice.sol";
import {OracleAdapter, IAggregatorV3} from "../src/OracleAdapter.sol";
import {ManagerRegistry} from "../src/ManagerRegistry.sol";
import {PositionBook} from "../src/PositionBook.sol";
import {EpochSettler} from "../src/EpochSettler.sol";
import {VaultFactory} from "../src/VaultFactory.sol";
import {KancyVault} from "../src/KancyVault.sol";
import {IManagerRegistry, IPositionBook, IOracleAdapter, IVaultFactory} from "../src/interfaces/IKancy.sol";

/// @notice Deploys Kancy V2 (After-Hours Dynamic-Fee Gap Shield + Idle-to-Morpho ERC-4626 Dual-Yield)
///         plus 3 real Uniswap v4 pools (mWETH/mUSDC, mNVDA/mUSDC, msUSDe/mUSDC) and 3 seeded Curator Vaults
///         on Unichain Sepolia (chain 1301).
contract DeployV2Unichain is Script {
    using StateLibrary for IPoolManager;

    IPoolManager constant PM = IPoolManager(0x00B036B58a818B1BC34d502D3fE730Db729e62AC);
    IAggregatorV3 constant ETH_USD = IAggregatorV3(0xd9c93081210dFc33326B2af4C2c11848095E6a9a);
    address constant CREATE2_DEPLOYER = 0x4e59b44847b379578588920cA78FbF26c0B4956C;

    struct Deployed {
        MockToken usdc;
        MockToken weth;
        MockToken nvda;
        MockToken susde;
        MorphoYieldVault morphoYield;
        KancyHook hook;
        OracleAdapter oracle;
        ManagerRegistry registry;
        PositionBook book;
        EpochSettler settler;
        VaultFactory factory;
        PoolId ethPoolId;
        PoolId nvdaPoolId;
        PoolId susdePoolId;
        address vSteakhouse;
        address vGauntlet;
        address vRe7;
    }

    function run() external {
        uint256 ethPrice = _oraclePrice();
        uint160 flags = uint160(
            Hooks.BEFORE_INITIALIZE_FLAG | Hooks.BEFORE_ADD_LIQUIDITY_FLAG | Hooks.BEFORE_REMOVE_LIQUIDITY_FLAG
                | Hooks.BEFORE_SWAP_FLAG | Hooks.AFTER_SWAP_FLAG
        );

        Deployed memory d;

        vm.startBroadcast();
        address deployer = msg.sender;

        // 1. Tokens: mUSDC, mWETH, mNVDA (Tokenized NVIDIA), msUSDe (Yield-Bearing Stable)
        d.usdc = new MockToken("Kancy Mock USDC", "mUSDC", 6, 10_000e6);
        d.weth = new MockToken("Kancy Mock WETH", "mWETH", 18, 5e18);
        d.nvda = new MockToken("Tokenized NVIDIA", "mNVDA", 18, 50e18);
        d.susde = new MockToken("Staked USDe", "msUSDe", 18, 10_000e18);

        // 2. Real ERC-4626 Morpho Dual-Yield Vault (5.20% APY, backed by 50,000 mUSDC yield reserve)
        d.morphoYield = new MorphoYieldVault(ERC20(address(d.usdc)), "Morpho Blue USDC (Kancy)", "mUSDC-Y", 520);
        d.usdc.mint(address(d.morphoYield), 50_000e6);

        // 3. Mine & deploy upgraded KancyHook (Dynamic Fee + After-Hours Weekend Gap Shield + Multi-Market)
        bytes memory args = abi.encode(PM, deployer);
        (address hookAddr, bytes32 salt) = HookMiner.find(CREATE2_DEPLOYER, flags, type(KancyHook).creationCode, args);
        (bool ok,) = CREATE2_DEPLOYER.call(abi.encodePacked(salt, type(KancyHook).creationCode, args));
        require(ok && hookAddr.code.length > 0, "hook deploy failed");
        d.hook = KancyHook(hookAddr);

        // 4. Initialize 3 real dynamic-fee Uniswap v4 pools
        PoolKey memory ethKey = _initDynamicPool(d.weth, d.usdc, d.hook, ethPrice);
        PoolKey memory nvdaKey = _initDynamicPool(d.nvda, d.usdc, d.hook, 142_50000000); // $142.50
        PoolKey memory susdeKey = _initDynamicPool(d.susde, d.usdc, d.hook, 1_08000000); // $1.08
        d.ethPoolId = ethKey.toId();
        d.nvdaPoolId = nvdaKey.toId();
        d.susdePoolId = susdeKey.toId();

        // 5. Core protocol on primary ETH/USDC pool
        bool wethIs0 = address(d.weth) < address(d.usdc);
        d.oracle = new OracleAdapter(ETH_USD, wethIs0, 90_000, 500);
        d.registry = new ManagerRegistry(ERC20(address(d.usdc)), 1000e6, 12);
        d.book = new PositionBook(
            PM, ethKey, IOracleAdapter(address(d.oracle)), IManagerRegistry(address(d.registry)), d.weth, d.usdc
        );
        d.settler = new EpochSettler(
            IManagerRegistry(address(d.registry)),
            IPositionBook(address(d.book)),
            IOracleAdapter(address(d.oracle)),
            ERC20(address(d.usdc)),
            3600,
            2000,
            1e6
        );
        d.factory = new VaultFactory(
            ERC20(address(d.usdc)), IManagerRegistry(address(d.registry)), address(d.settler), address(d.book)
        );
        d.registry.wire(address(d.settler), address(d.book));
        d.book.wire(address(d.settler));
        d.settler.wire(IVaultFactory(address(d.factory)));
        d.hook.setPositionBook(address(d.book));

        // 6. Seed base liquidity + keeper bounty float
        d.weth.mint(deployer, 100e18);
        d.usdc.mint(deployer, 400_000e6);
        d.usdc.mint(address(d.settler), 5_000e6);
        d.weth.approve(address(d.book), type(uint256).max);
        d.usdc.approve(address(d.book), type(uint256).max);
        (, int24 tick,,) = PM.getSlot0(d.ethPoolId);
        int24 t = (tick / 60) * 60;
        d.book.seedBase(t - 4500, t + 4560, 100e18, 200_000e6);

        // 7. Seed 3 real institutional Curator Vaults wired to MorphoYieldVault (Idle-to-Morpho Dual-Yield!)
        d.vSteakhouse = d.factory.createVault(
            "Steakhouse Dual-Yield USDC",
            "ipfs://kancy/steakhouse-dual-yield",
            1000, // 10% curator cut
            1000, // 10% min first-loss ratio
            100_000e6
        );
        d.vGauntlet = d.factory.createVault(
            "Gauntlet 24/7 Equities Shield",
            "ipfs://kancy/gauntlet-equities-shield",
            1500, // 15% curator cut
            1200, // 12% min first-loss ratio
            75_000e6
        );
        d.vRe7 = d.factory.createVault(
            "Re7 Active Alpha Vault",
            "ipfs://kancy/re7-active-alpha",
            1200, // 12% curator cut
            1000, // 10% min first-loss ratio
            80_000e6
        );

        KancyVault(d.vSteakhouse).setYieldVault(address(d.morphoYield));
        KancyVault(d.vGauntlet).setYieldVault(address(d.morphoYield));
        KancyVault(d.vRe7).setYieldVault(address(d.morphoYield));

        d.usdc.approve(d.vSteakhouse, 65_000e6);
        KancyVault(d.vSteakhouse).deposit(65_000e6);

        d.usdc.approve(d.vGauntlet, 42_000e6);
        KancyVault(d.vGauntlet).deposit(42_000e6);

        d.usdc.approve(d.vRe7, 28_000e6);
        KancyVault(d.vRe7).deposit(28_000e6);

        vm.stopBroadcast();

        _log(d, ethPrice, tick);
    }

    function _initDynamicPool(MockToken base, MockToken quote, KancyHook hook, uint256 price8d)
        internal
        returns (PoolKey memory key)
    {
        bool baseIs0 = address(base) < address(quote);
        (Currency c0, Currency c1) = baseIs0
            ? (Currency.wrap(address(base)), Currency.wrap(address(quote)))
            : (Currency.wrap(address(quote)), Currency.wrap(address(base)));
        key = PoolKey(c0, c1, LPFeeLibrary.DYNAMIC_FEE_FLAG, hook.TICK_SPACING(), IHooks(address(hook)));
        PM.initialize(key, OraclePrice.toSqrtPriceX96(price8d, 8, baseIs0));
    }

    function _oraclePrice() internal view returns (uint256) {
        (, int256 answer,, uint256 updatedAt,) = ETH_USD.latestRoundData();
        require(answer > 0, "bad oracle answer");
        require(block.timestamp - updatedAt <= 90_000, "oracle stale");
        return uint256(answer);
    }

    function _log(Deployed memory d, uint256 ethPrice, int24 tick) internal pure {
        console2.log("=== KANCY V2 DEPLOYED ON UNICHAIN SEPOLIA ===");
        console2.log("ETH/USD (8d)     ", ethPrice);
        console2.log("initTick         ");
        console2.logInt(tick);
        console2.log("mUSDC            ", address(d.usdc));
        console2.log("mWETH            ", address(d.weth));
        console2.log("mNVDA            ", address(d.nvda));
        console2.log("msUSDe           ", address(d.susde));
        console2.log("morphoYieldVault ", address(d.morphoYield));
        console2.log("kancyHook        ", address(d.hook));
        console2.log("oracleAdapter    ", address(d.oracle));
        console2.log("managerRegistry  ", address(d.registry));
        console2.log("positionBook     ", address(d.book));
        console2.log("epochSettler     ", address(d.settler));
        console2.log("vaultFactory     ", address(d.factory));
        console2.log("ethPoolId        ");
        console2.logBytes32(PoolId.unwrap(d.ethPoolId));
        console2.log("nvdaPoolId       ");
        console2.logBytes32(PoolId.unwrap(d.nvdaPoolId));
        console2.log("susdePoolId      ");
        console2.logBytes32(PoolId.unwrap(d.susdePoolId));
        console2.log("vSteakhouse      ", d.vSteakhouse);
        console2.log("vGauntlet        ", d.vGauntlet);
        console2.log("vRe7             ", d.vRe7);
    }
}
