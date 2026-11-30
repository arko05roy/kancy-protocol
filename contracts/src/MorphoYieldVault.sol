// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {ERC20} from "solmate/src/tokens/ERC20.sol";
import {SafeTransferLib} from "solmate/src/utils/SafeTransferLib.sol";

/// @title MorphoYieldVault
/// @notice Minimal ERC-4626-compliant yield vault for Unichain Sepolia (simulating a Morpho Blue USDC vault).
///         Accrues real onchain yield per second backed by a pre-funded mUSDC yield reserve so KancyVault
///         idle capital genuinely compounds every block with zero mock frontend numbers.
contract MorphoYieldVault is ERC20 {
    using SafeTransferLib for ERC20;

    event Deposit(address indexed caller, address indexed owner, uint256 assets, uint256 shares);
    event Withdraw(
        address indexed caller, address indexed receiver, address indexed owner, uint256 assets, uint256 shares
    );
    event YieldAccrued(uint256 yieldAmount, uint256 newTotalManaged);

    ERC20 public immutable asset;
    uint256 public immutable apyBps; // e.g. 520 = 5.20% APY
    uint256 public totalManagedAssets;
    uint256 public lastAccrual;

    uint256 internal constant SECONDS_PER_YEAR = 365 days;

    constructor(ERC20 _asset, string memory _name, string memory _symbol, uint256 _apyBps)
        ERC20(_name, _symbol, _asset.decimals())
    {
        asset = _asset;
        apyBps = _apyBps;
        lastAccrual = block.timestamp;
    }

    /// @notice Pending accrued yield since lastAccrual, capped by actual reserve balance.
    function pendingYield() public view returns (uint256) {
        if (totalManagedAssets == 0 || block.timestamp <= lastAccrual) return 0;
        uint256 dt = block.timestamp - lastAccrual;
        uint256 raw = (totalManagedAssets * apyBps * dt) / (10_000 * SECONDS_PER_YEAR);
        uint256 bal = asset.balanceOf(address(this));
        if (bal <= totalManagedAssets) return 0;
        uint256 reserve = bal - totalManagedAssets;
        return raw > reserve ? reserve : raw;
    }

    function accrue() public returns (uint256 y) {
        y = pendingYield();
        lastAccrual = block.timestamp;
        if (y > 0) {
            totalManagedAssets += y;
            emit YieldAccrued(y, totalManagedAssets);
        }
    }

    function totalAssets() public view returns (uint256) {
        return totalManagedAssets + pendingYield();
    }

    function convertToShares(uint256 assets) public view returns (uint256) {
        uint256 s = totalSupply;
        uint256 a = totalAssets();
        return s == 0 ? assets : (assets * s) / a;
    }

    function convertToAssets(uint256 shares) public view returns (uint256) {
        uint256 s = totalSupply;
        return s == 0 ? shares : (shares * totalAssets()) / s;
    }

    function previewRedeem(uint256 shares) external view returns (uint256) {
        return convertToAssets(shares);
    }

    function deposit(uint256 assets, address receiver) external returns (uint256 shares) {
        accrue();
        shares = convertToShares(assets);
        require(shares > 0, "ZERO_SHARES");
        asset.safeTransferFrom(msg.sender, address(this), assets);
        totalManagedAssets += assets;
        _mint(receiver, shares);
        emit Deposit(msg.sender, receiver, assets, shares);
    }

    function withdraw(uint256 assets, address receiver, address owner) external returns (uint256 shares) {
        accrue();
        uint256 a = totalAssets();
        uint256 s = totalSupply;
        // round shares up so vault never loses dust
        shares = (assets * s + a - 1) / a;
        if (msg.sender != owner) {
            uint256 allowed = allowance[owner][msg.sender];
            if (allowed != type(uint256).max) allowance[owner][msg.sender] = allowed - shares;
        }
        _burn(owner, shares);
        totalManagedAssets = assets >= totalManagedAssets ? 0 : totalManagedAssets - assets;
        asset.safeTransfer(receiver, assets);
        emit Withdraw(msg.sender, receiver, owner, assets, shares);
    }
}
