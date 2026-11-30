<p align="center">
  <img src="docs/assets/banner.png" alt="Kancy Protocol: anyone can manage other people's Uniswap liquidity, because they lose first" width="100%">
</p>

<h1 align="center">
  <img src="docs/assets/logo.png" alt="" width="56" align="center">&nbsp;Kancy Protocol
</h1>

<p align="center">
  <b>Anyone can manage other people's Uniswap liquidity — because they lose first.</b><br/>
  <sub>Idle USDC earns Morpho yield between swaps · Dynamic After-Hours Gap Shield for 24/7 markets · Live on Unichain Sepolia</sub>
</p>

<p align="center">
  <a href="https://kancy-protocol.vercel.app"><b>🌐 Live App</b></a> ·
  <a href="https://kancy-protocol.vercel.app/deck">Pitch Deck</a> ·
  <a href="docs/Kancy-PRD.md">PRD</a> ·
  <a href="docs/demo-script.md">Demo Script</a>
</p>

---

## What Kancy Does (in 10 seconds)

Kancy is a **Uniswap v4 hook + curated dual-yield vault protocol** for actively managed liquidity across crypto (`mWETH/mUSDC`), 24/7 tokenized equities (`mNVDA/mUSDC`), and yield-bearing stables (`msUSDe/mUSDC`).

1. **Managers lose first.** Managers post a USDC first-loss stake and actively steer concentrated Uniswap v4 ranges. If an epoch loses money, the loss comes out of the **Manager's stake first** — Depositors lose `$0` unless the stake is completely wiped out.
2. **Zero idle drag (Idle-to-Morpho Dual-Yield).** Between swaps, 100% of idle vault USDC automatically sweeps into an **ERC-4626 Morpho yield vault** (`5.20%` Base APY) and pulls back just-in-time for allocations or withdrawals.
3. **24/7 After-Hours Gap Shield.** When Wall Street closes, `KancyHook` automatically flips its `beforeSwap` dynamic fee from **`0.30%` → `1.00%`**, taxing weekend/after-hours flow while Managers' stakes absorb Monday-morning opening-bell gap risk.

> **What a Depositor sees after a Manager's bad epoch:**
> `Manager lost 312 USDC — stake absorbed 100% — your loss: $0.00`

---

## Why This Exists

| The Reality Today | The Numbers |
|---|---|
| **Passive LPs bleed to LVR** | Ethereum v3 LPs finished **$20.4M behind just holding**; only **1 in 6** concentrated LPs break even. |
| **Prop AMMs win, but lock everyone out** | Prop AMMs earn **+0.37 bps** post-fill vs **−0.22 bps** for public LPs — but only trade their own firm's capital. |
| **Legacy LP managers collapsed** | Kamino −77%, Meteora −78%, Steer −74%, ICHI −83%, Gamma −73% — when a strategy fails, *depositors* eat the loss. |
| **$9B+ in curated vaults can't touch DEXs** | Steakhouse, Gauntlet, and Re7 have **>90% overlap** in lending loops because AMMs lack principal protection and ERC-4626 base yield. |

**Kancy connects curated capital to active Uniswap v4 market making** — with skin in the game enforced at the hook level.

---

## How It Works

| Role | What they do |
|---|---|
| **Manager** | Posts a USDC first-loss stake (min `1,000 mUSDC`) and actively rebalances a concentrated v4 range |
| **Curator** | Launches a vault, sets risk limits, approves Managers, and sizes allocations |
| **Depositor** | Deposits USDC → earns **Morpho base yield + active v4 LP fees** behind the Manager's first-loss shield |
| **Keeper** | Anyone. Calls `settleEpoch()` each hour to run the oracle valuation & waterfall for a `1 mUSDC` bounty |

```mermaid
flowchart LR
    D["👤 Depositors"] -- "deposit USDC" --> V["🏦 Curator Vault"]
    V <-- "auto-sweep idle USDC<br/>(5.20% ERC-4626 APY)" --> MY["💧 MorphoYieldVault"]
    C["🧭 Curator"] -- "approves Managers<br/>sets Allocations" --> V
    V -- "allocates capital" --> P["📒 PositionBook"]
    M["🧑‍💻 Manager"] -- "first-loss stake +<br/>range rebalances" --> P
    P <--> U[("🦄 Uniswap v4 Pools<br/>+ KancyHook")]
    K["⏰ Keeper"] -- "settleEpoch()" --> S["⚖️ EpochSettler"]
    O["📈 Chainlink ETH/USD"] --> S
    S -- "profit → fees<br/>loss → Manager pays first" --> P
```

### Why It Has to Be a Uniswap v4 Hook

A vault alone cannot make these promises — `KancyHook` enforces them directly inside Uniswap v4's `PoolManager`:

| Hook Callback | What It Enforces |
|---|---|
| `beforeInitialize` | Only the protocol can bind dynamic-fee (`DYNAMIC_FEE_FLAG`) or `0.30%` pools across multiple asset classes (`mWETH/mUSDC`, `mNVDA/mUSDC`, `msUSDe/mUSDC`). |
| `beforeAddLiquidity` / `beforeRemoveLiquidity` | Reverts unless `sender == PositionBook`. Managers can **only** rebalance — zero side door to withdraw Depositor funds. |
| `beforeSwap` | Dynamically overrides the pool's LP fee onchain: **`0.30%`** during regular NYSE hours → **`1.00%`** during **After-Hours / Weekend Gap Shield** mode. |
| `afterSwap` | Records total, per-pool, and after-hours swap counts & volume onchain so the Scoreboard is 100% contract-verified. |

---

## Settlement & First-Loss Waterfall

Every hour, `EpochSettler` values every Manager's position at the **Chainlink oracle price** (`V = WETH × P_oracle + USDC + fees`):

- **Profit (`PnL ≥ 0`):** Manager earns a **20% performance fee** on backed capital (Curator takes 10% of that fee by default). Vaults keep the rest + Morpho base yield.
- **Loss (`PnL < 0`):** `fromStake = min(loss, S)` is deducted from the **Manager's stake first**. Depositor capital is only touched if the Manager's entire stake is wiped out.
- **Grace → Paused:** If a loss drops a Manager below the vault's required first-loss ratio (default `10%`), they get 1 Epoch of **Grace** to top up before being **Paused** and having backed capital returned to the Vault.

---

## Live on Unichain Sepolia (Chain 1301)

All contracts, pools, vaults, and managers below are **live and seeded onchain** — zero mock frontend data.

### Core Contracts
| Contract | Address |
|---|---|
| **KancyHook** | `0xa48e9158F7621cCFA9523DdFb8fD390888902ac0` |
| **MorphoYieldVault (ERC-4626, 5.20% APY)** | `0x72B38d420c061aC7B7CA73595abBA3b460147259` |
| **PositionBook** | `0x62199c1Ae6110C103d01041b0064f6b3Da4cAEC4` |
| **ManagerRegistry** | `0xEE682BDA0E828A1215B473b3866144815FAA9752` |
| **EpochSettler** | `0x69c99dBCB66f67a5b8283B5c3daABdd374cC6940` |
| **VaultFactory** | `0x6A4C4cbC95060f10073b410296E9A4d685fa34fB` |
| **OracleAdapter** | `0x981a5ae5E5BFb33786797aE140e730347a04E6eA` |

### Live Uniswap v4 Markets
| Market | Category | Pool ID |
|---|---|---|
| **mWETH / mUSDC** | Crypto Core (Chainlink ETH/USD) | `0x66464cadd9cd4bdc6380eab0a096f62588a1ccc8153fad62a03b9c4076900b31` |
| **mNVDA / mUSDC** | 24/7 Tokenized Equity (Weekend Gap Shield) | `0xa3e579992c7af32c1cda3b55ebb3b3f05d2b268bd335edde9784c07d78675a18` |
| **msUSDe / mUSDC** | Yield-Bearing Stable (Pure-Spread Alpha) | `0x535d6bd7391151bf7ad68849b7fed6b4b5e7abe1bb3cb3f28bba45d01ff4c1c9` |

### Seeded Curator Vaults & Staked Managers
- **Vaults (Dual-Yield active):** `Steakhouse Dual-Yield USDC` (`0x1023a0Ff6A126eE714c4Be8CB9aEf87C7fb89dC3`), `Gauntlet 24/7 Equities Shield` (`0xC5B52dba329C28cD56a01D864b2e8688c85fdE63`), `Re7 Active Alpha Vault` (`0xeF1b09FB482690EC4899C94f8C998837F1333B3f`)
- **Tokens:** `mUSDC` (`0x26b80DFeB66401225A98351Da4fb145e4aE0e167`), `mWETH` (`0xa92D8fEa552cc987e7F259B0F1103B3954CD7ceC`), `mNVDA` (`0x1633589B650C95cfD17b245F31339Fb822D7eCC8`), `msUSDe` (`0x142F35F6121e234d2Af86D3d556E5B8AdC9CE9c2`)
- **Managers:** `0xb8E078586b22CcbCcCB22cC0237a742C92c3140A` · `0x9688cB16B6Ed1D4b34a3eF83e4C44796Fe0D70d8` · `0x50D6b008E5698eA9A76f5f9C3f17B56637D9C426`

Full JSON manifest: [`contracts/deployments/unichain-sepolia.json`](contracts/deployments/unichain-sepolia.json) · RPC: `https://sepolia.unichain.org`

---

## Quick Start

```bash
# 1. Contracts (Foundry — 34/34 tests)
cd contracts && forge build && forge test

# 2. Frontend (Next.js)
cd frontend && pnpm install && pnpm dev

# 3. Run your own Manager bot
cd bots && cp .env.example .env && pnpm install
MANAGER_KEY=0x... MANAGER_STRATEGY=centered pnpm manager

# 4. Indexer (Ponder GraphQL)
cd indexer && pnpm install && pnpm start
```

### Repository Layout
| Folder | What's inside |
|---|---|
| [`contracts/`](contracts) | Foundry contracts (`KancyHook`, `MorphoYieldVault`, `KancyVault`, `PositionBook`, `EpochSettler`, `ManagerRegistry`), deploy scripts & fuzz tests |
| [`frontend/`](frontend) | Next.js app: Dashboard (After-Hours Gap Shield + Morpho Dual-Yield + Live Markets), Vaults, Scoreboard, Curator & Manager consoles, Faucet |
| [`bots/`](bots) | Open-source TypeScript (`viem`) Manager, swap-traffic, and Keeper bots |
| [`indexer/`](indexer) | Ponder indexer turning onchain events into the Scoreboard GraphQL API |
| [`docs/`](docs) | [PRD](docs/Kancy-PRD.md) · [Product Brief](docs/Backed-Product-Brief.md) · [Demo Script](docs/demo-script.md) · [Glossary](docs/GLOSSARY.md) |

> Testnet only. Tokens are mocks and contracts have not been audited.
