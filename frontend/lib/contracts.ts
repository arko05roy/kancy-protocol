import type { Address } from "viem";
import { unichainSepolia } from "viem/chains";
import dep from "./deployment.json";
import {
  epochSettlerAbi,
  kancyVaultAbi,
  managerRegistryAbi,
  mockTokenAbi,
  oracleAdapterAbi,
  positionBookAbi,
  vaultFactoryAbi,
} from "./abi";

export const chain = unichainSepolia;
export const EXPLORER = unichainSepolia.blockExplorers.default.url;
export const FAUCET_ETH = "https://faucet.quicknode.com/unichain/sepolia";

export const kancyHookAbi = [
  { name: "isAfterHours", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "bool" }] },
  { name: "currentFee", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint24" }] },
  { name: "regularFee", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint24" }] },
  { name: "afterHoursFee", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint24" }] },
  { name: "poolCount", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "swapCount", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "afterHoursSwapCount", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "owner", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "address" }] },
  {
    name: "setAfterHoursMode",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_overrideEnabled", type: "bool" },
      { name: "_forceActive", type: "bool" },
    ],
    outputs: [],
  },
] as const;

export const morphoYieldVaultAbi = [
  { name: "totalAssets", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "totalManagedAssets", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "pendingYield", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "apyBps", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
] as const;

export const usdc = { address: dep.mUSDC as Address, abi: mockTokenAbi } as const;
export const weth = { address: dep.mWETH as Address, abi: mockTokenAbi } as const;
export const nvda = { address: dep.mNVDA as Address, abi: mockTokenAbi } as const;
export const susde = { address: dep.msUSDe as Address, abi: mockTokenAbi } as const;
export const kancyHook = { address: dep.kancyHook as Address, abi: kancyHookAbi } as const;
export const morphoYield = { address: dep.morphoYieldVault as Address, abi: morphoYieldVaultAbi } as const;
export const registry = { address: dep.managerRegistry as Address, abi: managerRegistryAbi } as const;
export const settler = { address: dep.epochSettler as Address, abi: epochSettlerAbi } as const;
export const factory = { address: dep.vaultFactory as Address, abi: vaultFactoryAbi } as const;
export const book = { address: dep.positionBook as Address, abi: positionBookAbi } as const;
export const oracle = { address: dep.oracleAdapter as Address, abi: oracleAdapterAbi } as const;
export const vaultAt = (address: Address) => ({ address, abi: kancyVaultAbi }) as const;

export const TICK_SPACING = dep.tickSpacing;
export const EPOCH_LENGTH = dep.epochLength;
export const PERFORMANCE_FEE = 0.2;

export const MARKETS = [
  {
    pair: "mWETH / mUSDC",
    category: "Crypto Core",
    poolId: dep.poolId,
    badge: "Active First-Loss",
    desc: "Chainlink ETH/USD oracle-settled active liquidity with dynamic After-Hours surge spread.",
  },
  {
    pair: "mNVDA / mUSDC",
    category: "24/7 Tokenized Equity",
    poolId: dep.nvdaPoolId,
    badge: "Weekend Gap Shield",
    desc: "24/7 onchain NVIDIA liquidity. Managers stake first-loss collateral to absorb Monday-morning opening gaps.",
  },
  {
    pair: "msUSDe / mUSDC",
    category: "Yield-Bearing Stable",
    poolId: dep.susdePoolId,
    badge: "Pure-Spread Alpha",
    desc: "Zero ETH-beta noise — institutional fixed-income spread quoting backed by Morpho dual-yield.",
  },
] as const;

export const DEPLOYMENT: [label: string, address: string][] = [
  ["KancyHook (V2)", dep.kancyHook],
  ["MorphoYieldVault (ERC-4626)", dep.morphoYieldVault],
  ["PositionBook", dep.positionBook],
  ["ManagerRegistry", dep.managerRegistry],
  ["VaultFactory", dep.vaultFactory],
  ["EpochSettler", dep.epochSettler],
  ["OracleAdapter", dep.oracleAdapter],
  ["mUSDC", dep.mUSDC],
  ["mWETH", dep.mWETH],
  ["mNVDA", dep.mNVDA],
  ["msUSDe", dep.msUSDe],
];

/** ManagerStatus enum from ManagerRegistry. */
export const STATUS = ["Not registered", "Self-only", "Active", "Grace", "Paused"] as const;
export const Status = { None: 0, SelfOnly: 1, Active: 2, Grace: 3, Paused: 4 } as const;
