<p align="center">
  <img src="docs/assets/banner.png" alt="Kancy Protocol: anyone can manage other people's Uniswap liquidity, because they lose first" width="100%">
</p>

<h1 align="center">
  <img src="docs/assets/logo.png" alt="" width="56" align="center">&nbsp;Kancy Protocol
</h1>

<p align="center"><b>Anyone can manage other people's Uniswap liquidity, because they lose first.</b></p>

<p align="center">
  <a href="https://kancy-protocol.vercel.app"><b>🌐 Live app</b></a> ·
  <a href="https://kancy-protocol.vercel.app/deck">Pitch deck</a> ·
  <a href="docs/Kancy-PRD.md">PRD</a>
</p>

Kancy is a **Uniswap v4 hook and dual-yield vault system** for actively managed liquidity across crypto, 24/7 tokenized equities, and yield-bearing stables. Managers put up a USDC **first-loss stake**, Curators pick which Managers to back, and Depositors fund the Curators' vaults. When a Manager loses money, the loss comes out of the Manager's stake before any Depositor capital is touched.

In **V2 (After-Hours Dual-Yield Hook)**:
- **Idle-to-Morpho Dual-Yield (ERC-4626):** 100% of idle Depositor USDC automatically sweeps into `MorphoYieldVault` (`5.20%` Base APY) between swaps and pulls back just-in-time for allocations/withdrawals — zero idle drag for Curators.
- **24/7 After-Hours Gap Shield (`beforeSwap` Dynamic Fees):** `KancyHook` automatically detects NYSE market hours and flips from `0.30%` regular spread to a `1.00%` dynamic surge spread on weekends/after-hours, while Managers' first-loss stakes absorb Monday-morning opening-bell gap risk.
- **Multi-Market v4 Pools:** Live across **3 dynamic-fee pools** on Unichain Sepolia — `mWETH/mUSDC` (Crypto Core), `mNVDA/mUSDC` (24/7 Tokenized Equity), and `msUSDe/mUSDC` (Yield-Bearing Stable).

Live at **[kancy-protocol.vercel.app](https://kancy-protocol.vercel.app)**, running on **Unichain Sepolia** (chain 1301).

---

## The problem

### Passive LPs lose money
A Uniswap pool never checks the real market price. When ETH moves on a centralized exchange, arbitrageurs trade the stale pool price back into line and keep the difference. That profit comes out of LPs. The academic name for it is **LVR (loss-versus-rebalancing)**.

- Ethereum Uniswap v3 LPs finished about **$20.4M behind simply holding** over 12 months (Bitquery).
- Only about **1 in 6** concentrated-liquidity LPs on Base break even (arXiv 2604.22069).

### Active management works, but outsiders can't use it
Prop AMMs reprice every block, and the numbers show it works:

- They handle **more than half of SOL/USDC volume** on Solana and about **14% of Ethereum DEX volume** (Blockworks, Oct 2026).
- Their makers earn **+0.37 bps** two seconds after a fill. Public-AMM LPs lose **−0.22 bps** (arXiv 2609.38056).

The catch is that prop AMMs only trade their own firm's money. Nobody else can put capital in.

### Handing LP management to someone else keeps failing
- **Automated LP managers collapsed** year over year: Kamino −77%, Meteora DLMM −78%, Steer −74%, ICHI −83%, Gamma −73%, Arrakis −44%, Beefy −62%.
- **Copy-LP has a trust problem.** If the person you follow is bad or dishonest, you take the loss, not them. Krystal vaults hold under $1M and Revert Lend about $4.4M.
- **Managed-money blowups:** Stream Finance (~$285M of exposure through curated vaults) and Bunni (an $8.4M exploit). After Stream, the fix commentators named was managers with real skin in the game.

### Curated money never reaches DEX liquidity
About **$10B** sits in curated lending vaults on Morpho (up from $6.6B a year earlier), with **$7.07B** attributed to named curators such as Steakhouse, Sentora and Gauntlet. LP-manager protocols hold **$183M** combined. None of the curated money is in AMM liquidity, because curators only trust credit that comes with protection.

**The gap:** active management works, but ordinary capital has no open, trust-minimized way to back skilled managers on Uniswap. Kancy fills that gap.

---

## How it works

| Role | What they do |
|---|---|
| **Manager** | Posts a USDC first-loss stake (min 1,000 USDC) and actively moves a concentrated range on the pool |
| **Curator** | Creates a Vault, sets its limits, approves Managers and sets each Manager's Allocation |
| **Depositor** | Deposits USDC into a Vault and withdraws at the end of an Epoch |
| **Keeper** | Anyone. Calls `settleEpoch()` when an Epoch ends and earns a small bounty |

```mermaid
flowchart LR
    D["👤 Depositors"] -- "deposit USDC" --> V["🏦 Curator Vault"]
    C["🧭 Curator"] -- "approves Managers<br/>sets Allocations" --> V
    V -- "allocates capital" --> P["📒 PositionBook<br/>(owns every position)"]
    M["🧑‍💻 Manager"] -- "first-loss stake" --> P
    M -- "rebalance range only" --> P
    P <--> U[("Uniswap v4 pool<br/>mWETH / mUSDC + KancyHook")]
    K["⏰ Keeper"] -- "settleEpoch()" --> S["⚖️ EpochSettler"]
    O["📈 Chainlink ETH/USD"] --> S
    S -- "values positions,<br/>runs the waterfall" --> P
    S -- "updates NAV,<br/>pays withdrawals" --> V
```

### The three promises
1. **Capital stays in the pool.** The protocol owns every v4 position. A Manager can only *rebalance* their range. The hook rejects any liquidity change not made by the protocol, so there is no side door to withdraw funds.
2. **Managers lose first.** At the end of each Epoch, every Manager's position is valued at the **oracle** price. Any loss is taken from the Manager's stake before it touches Depositor capital.
3. **The Scoreboard is honest.** Every result is written by the contracts and read from onchain events. Managers never report their own numbers.

### Why it has to be a hook

Remove `KancyHook` and none of the three promises hold. A vault alone can't make them, because a v4 pool is normally open to anyone. The hook closes it.

| Hook callback | What it enforces | Promise it protects |
|---|---|---|
| `beforeInitialize` | Only the owner can initialize dynamic-fee (`DYNAMIC_FEE_FLAG`) or 0.30% / tick spacing 60 pools on this hook, supporting multi-market asset classes (`mWETH/mUSDC`, `mNVDA/mUSDC`, `msUSDe/mUSDC`) | All three |
| `beforeAddLiquidity` / `beforeRemoveLiquidity` | Reverts unless `sender == PositionBook`. No one else, including PositionManager users, can add or remove liquidity | **1. Capital stays in the pool.** A Manager can't remove backed liquidity through a side door |
| `beforeSwap` | Dynamically overrides the Uniswap v4 LP fee (`0.30%` during NYSE hours → `1.00%` After-Hours / Weekend Gap Shield surge spread) | **After-Hours Gap Shield.** Taxes weekend/after-hours flow automatically onchain |
| `afterSwap` | Counts every swap and its volume onchain (total, per-pool, and after-hours) and emits `KancySwap` / `AfterHoursSwap` with the post-swap price and tick | **3. The Scoreboard is honest.** Fee and volume history comes from the pool itself, not from the Manager |

In short: **PositionBook and EpochSettler do the accounting, and the hook makes the accounting trustworthy.** Without the hook, Kancy would be a vault that has to trust that nobody else touches the pool. With it, the pool itself refuses them.

### One Epoch, start to finish

```mermaid
sequenceDiagram
    autonumber
    participant Dep as Depositor
    participant V as Vault
    participant Man as Manager
    participant PB as PositionBook
    participant K as Keeper
    participant ES as EpochSettler
    participant O as Chainlink

    Dep->>V: deposit USDC (sits idle until settlement)
    Man->>PB: rebalance(range, swap) up to 12× per Epoch
    Note over PB: Liquidity earns swap fees<br/>and takes price moves
    K->>ES: settleEpoch() once the hour is over
    ES->>O: read ETH price (staleness + 5% deviation checks)
    ES->>PB: value every position at the oracle price
    ES->>ES: profit → fees · loss → waterfall
    ES->>V: update NAV, pay queued withdrawals
    ES->>PB: apply new Allocations
    ES->>K: pay 1 mUSDC bounty
```

### What a Depositor sees after a Manager's bad Epoch (illustrative)

> Manager lost 312 USDC — stake absorbed 100% — **your loss: 0**

---

## The numbers

### Settlement maths
Each Manager *m* starts an Epoch with capital `C = S + A` (stake + allocated capital). At the end, the position is valued at the oracle price: `V = WETH × P_oracle + USDC + fees`, and `PnL = V − C`.

**If the Epoch made money**
- The Manager takes a **20% performance fee** on the backed share only: `fee = 20% × PnL × A/C`.
- The Curator takes **10%** of that fee by default (adjustable from 0 to 50%).
- The stake keeps 100% of its own return plus the fee. Vaults get the rest.

**If the Epoch lost money (the waterfall)**
- `fromStake = min(loss, S)` comes out of the stake first.
- `fromBackers = loss − fromStake` only reaches Vaults once the stake is gone.

```mermaid
flowchart TD
    A["Epoch ends: value position at oracle price<br/>PnL = V − C"] --> B{"PnL ≥ 0?"}
    B -- "Yes: profit" --> F["20% fee on backed share<br/>Curator takes 10% of it"]
    F --> F2["Stake keeps its own return + fee<br/>Vaults get the rest"]
    B -- "No: loss" --> L1["① Take loss from Manager stake"]
    L1 --> L2{"Stake big enough?"}
    L2 -- "Yes" --> Z["✅ Depositor loss = 0"]
    L2 -- "No, stake wiped out" --> L3["② Remainder split across Vaults<br/>(only now do backers lose)"]
    Z --> G{"Stake still ≥ required?"}
    L3 --> G
    G -- "No" --> GR["⚠️ Manager enters Grace"]
```

- If the stake falls below the required level, the Manager has **one Epoch of Grace** to top up. After that they are **Paused**, their position is closed and the capital goes back to the Vaults.

```mermaid
stateDiagram-v2
    [*] --> SelfOnly: register with ≥ 1,000 USDC stake
    SelfOnly --> Active: one full Epoch trading own stake
    SelfOnly --> Grace: stake fell below required
    Active --> Grace: loss pushed stake below required
    Grace --> Active: topped up before next settlement
    Grace --> Paused: no top-up (capital returned to Vaults)
    Paused --> SelfOnly: register again / resume
```

Required stake: `max(1,000 USDC, minRatio × allocation)`. With the default 10% ratio, a Manager backed with 50,000 USDC needs at least a 5,000 USDC stake.

### Protocol parameters (testnet)

| Parameter | Value |
|---|---|
| Epoch length | 1 hour |
| Minimum Manager stake | 1,000 mUSDC |
| Performance fee | 20% of profit on backed capital |
| Curator cut | 10% of the performance fee (0–50%) |
| Min first-loss ratio | 10% (set per Vault) |
| Max allocation per Manager | 50,000 mUSDC (set per Vault) |
| Rebalances per Epoch | 12 |
| Oracle staleness limit | 25 h (the Chainlink feed has a 24 h heartbeat) |
| Max pool–oracle deviation | 5% |
| Keeper bounty | 1 mUSDC |
| Pool | mWETH/mUSDC, 0.30% fee, tick spacing 60 |
| Faucet | 10,000 mUSDC + 5 mWETH per address per day |

### Depositor lifecycle

```mermaid
flowchart LR
    A["deposit()"] --> B["Shares minted at<br/>last settled NAV"]
    B --> C["USDC idle until<br/>next settlement"]
    C --> D["Allocated to Managers,<br/>earns or loses each Epoch"]
    D --> E["requestWithdraw()"]
    E --> F["Queued: still carries<br/>this Epoch's P&L"]
    F --> G["Settlement burns shares<br/>at new NAV"]
    G --> H["claim() USDC"]
    E -. "cancel before settlement" .-> D
```

### Attack resistance

| Attack | Why it fails |
|---|---|
| A Manager tries to withdraw backed funds | The protocol owns every position, and the hook blocks liquidity changes from anyone else |
| A Manager pumps the pool price to look profitable | Positions are valued at the Chainlink price, and settlement reverts if the pool is more than 5% away from it |
| A Manager loses money on purpose | Allowed, but the stake pays first. Rebalances are capped and swaps are price-limited against the oracle |
| A Depositor tries to dodge a known loss | Deposits and withdrawals only take effect at settlement |
| A Curator tries to run with funds | Curators have no transfer rights, and config changes wait 1 Epoch |
| Outside LPs go through PositionManager to bypass the hook | The protocol calls PoolManager directly, so the hook can require `sender == PositionBook` |

---

## Architecture

```mermaid
flowchart TB
    subgraph Users
        D["Depositors"]
        C["Curators"]
        M["Managers / Manager bot"]
        K["Keeper (anyone)"]
    end
    subgraph Kancy["Kancy contracts"]
        VF["VaultFactory"] --> V["KancyVault<br/>ERC-4626-style shares"]
        MR["ManagerRegistry<br/>stakes + status"]
        PB["PositionBook<br/>owns all v4 positions"]
        ES["EpochSettler<br/>waterfall + fees"]
        OA["OracleAdapter"]
        H["KancyHook<br/>pool guard + swap recorder"]
    end
    subgraph Uniswap["Uniswap v4"]
        PM["PoolManager<br/>mWETH / mUSDC 0.30%"]
    end
    CL["Chainlink ETH/USD"]
    IDX["Ponder indexer → Scoreboard"]
    FE["Next.js frontend"]

    D --> V
    C --> VF
    C --> V
    M --> MR
    M --> PB
    K --> ES
    PB -- "direct unlock callback" --> PM
    PM -- "before/after hooks" --> H
    H -. "reverts unless sender == PositionBook" .-> PM
    ES --> PB
    ES --> V
    ES --> MR
    CL --> OA --> ES
    Kancy -. "events" .-> IDX --> FE
```

| Contract | Job |
|---|---|
| `KancyHook` | Makes the promises enforceable: binds exactly one pool, rejects every liquidity change not made by PositionBook, and records every swap onchain for the Scoreboard (see [Why it has to be a hook](#why-it-has-to-be-a-hook)) |
| `PositionBook` | Owns every Manager's position (keyed by Manager address) plus protocol base liquidity. Runs rebalances |
| `ManagerRegistry` | Registration, stakes, status (`SelfOnly` → `Active` → `Grace` → `Paused`) |
| `KancyVault` / `VaultFactory` | Curator vaults: shares, limits, Manager list, target Allocations, withdrawal queue |
| `EpochSettler` | Values positions, runs the waterfall and fees, applies Allocations, processes withdrawals |
| `OracleAdapter` | Wraps Chainlink ETH/USD and enforces the price checks |

### Repository layout

| Folder | What's in it |
|---|---|
| [`contracts/`](contracts) | Foundry project: the contracts above, deploy scripts, unit, lifecycle and fuzz tests |
| [`bots/`](bots) | TypeScript (viem) bots: the open-source Manager bot, the swap-traffic bot and the keeper |
| [`indexer/`](indexer) | Ponder indexer. Turns onchain events into the Scoreboard and serves GraphQL |
| [`frontend/`](frontend) | Next.js app: vaults, Scoreboard, Manager and Curator consoles, portfolio, faucet |
| [`docs/`](docs) | PRD, product brief, glossary, pitch deck |

---

## Quick start

Requirements: [Foundry](https://getfoundry.sh), Node.js 20+, pnpm, and a wallet with Unichain Sepolia ETH.

**Contracts**
```bash
cd contracts
forge build
forge test
```

**Run your own Manager** (anyone can do this)
```bash
cd bots
cp .env.example .env
pnpm install
MANAGER_KEY=0x... MANAGER_STRATEGY=centered pnpm manager
```
The `centered` strategy keeps a range around the oracle price and rebalances when the price leaves it. The bot registers you with a 2,000 mUSDC stake if you aren't registered yet. Get mock tokens from the faucet first.

**Indexer**
```bash
cd indexer
pnpm install
pnpm start            # GraphQL at http://localhost:42069/graphql
```

**Frontend** (hosted at [kancy-protocol.vercel.app](https://kancy-protocol.vercel.app))
```bash
cd frontend
cp .env.example .env.local
pnpm install
pnpm dev
```

See each folder's README for the full set of options.

---

## Deployed addresses (Unichain Sepolia, chain 1301 — V2 Live)

| Contract | Address |
|---|---|
| **KancyHook (V2)** | `0xa48e9158F7621cCFA9523DdFb8fD390888902ac0` |
| **MorphoYieldVault (ERC-4626, 5.20% APY)** | `0x72B38d420c061aC7B7CA73595abBA3b460147259` |
| PositionBook | `0x62199c1Ae6110C103d01041b0064f6b3Da4cAEC4` |
| ManagerRegistry | `0xEE682BDA0E828A1215B473b3866144815FAA9752` |
| EpochSettler | `0x69c99dBCB66f67a5b8283B5c3daABdd374cC6940` |
| VaultFactory | `0x6A4C4cbC95060f10073b410296E9A4d685fa34fB` |
| OracleAdapter | `0x981a5ae5E5BFb33786797aE140e730347a04E6eA` |
| mUSDC | `0x26b80DFeB66401225A98351Da4fb145e4aE0e167` |
| mWETH | `0xa92D8fEa552cc987e7F259B0F1103B3954CD7ceC` |
| mNVDA (Tokenized NVIDIA) | `0x1633589B650C95cfD17b245F31339Fb822D7eCC8` |
| msUSDe (Staked USDe) | `0x142F35F6121e234d2Af86D3d556E5B8AdC9CE9c2` |
| Chainlink ETH/USD | `0xd9c93081210dFc33326B2af4C2c11848095E6a9a` |
| Pool ID (`mWETH / mUSDC`) | `0x66464cadd9cd4bdc6380eab0a096f62588a1ccc8153fad62a03b9c4076900b31` |
| Pool ID (`mNVDA / mUSDC`) | `0xa3e579992c7af32c1cda3b55ebb3b3f05d2b268bd335edde9784c07d78675a18` |
| Pool ID (`msUSDe / mUSDC`) | `0x535d6bd7391151bf7ad68849b7fed6b4b5e7abe1bb3cb3f28bba45d01ff4c1c9` |

**Seeded Curator Vaults (Morpho Dual-Yield active):**
- `Steakhouse Dual-Yield USDC`: `0x1023a0Ff6A126eE714c4Be8CB9aEf87C7fb89dC3`
- `Gauntlet 24/7 Equities Shield`: `0xC5B52dba329C28cD56a01D864b2e8688c85fdE63`
- `Re7 Active Alpha Vault`: `0xeF1b09FB482690EC4899C94f8C998837F1333B3f`

**Seeded Staked Managers:** `0xb8E078586b22CcbCcCB22cC0237a742C92c3140A` (Tight ETH/USDC MM), `0x9688cB16B6Ed1D4b34a3eF83e4C44796Fe0D70d8` (24/7 Equities Gap Quoter), `0x50D6b008E5698eA9A76f5f9C3f17B56637D9C426` (Aggressive Gamma Desk).

The JSON version is in [`contracts/deployments/unichain-sepolia.json`](contracts/deployments/unichain-sepolia.json). RPC: `https://sepolia.unichain.org`.

---

## Learn more
- [Product requirements](docs/Kancy-PRD.md): full accounting model, lifecycles and design decisions
- [Product brief](docs/Backed-Product-Brief.md): market research and sources
- [Glossary](docs/GLOSSARY.md)
- [Pitch deck](docs/Kancy-Pitch-Deck.pdf)

> Testnet only. The tokens are mocks and the code has not been audited.
