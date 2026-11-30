"use client";

import Link from "next/link";
import { useAccount, useReadContracts, useWriteContract } from "wagmi";
import { CountUp } from "@/components/fx";
import { ResultCard } from "@/components/result-card";
import { Panel, PageHead, Split } from "@/components/ui";
import { MARKETS, kancyHook, morphoYield } from "@/lib/contracts";
import { toUsd, usd } from "@/lib/format";
import { useManagers, useProtocol, useVaults } from "@/lib/hooks";
import { useLatestResults } from "@/lib/indexer";

const ACTIONS = [
  { href: "/vaults", title: "Deposit into a vault", body: "Earn Morpho base yield + Uniswap v4 LP fees with a Manager's stake in front of you." },
  { href: "/manage", title: "Run a strategy", body: "Post a 1,000 mUSDC first-loss stake and steer a price range." },
  { href: "/curate", title: "Curate a vault", body: "Set the rules, pick Managers and size their allocations." },
  { href: "/faucet", title: "Get testnet tokens", body: "Free mUSDC and mWETH, once a day per wallet." },
];

export function Dashboard() {
  const { address } = useAccount();
  const { epoch, price } = useProtocol();
  const { managers } = useManagers();
  const { vaults } = useVaults();
  const latest = useLatestResults(4);
  const { writeContract, isPending: toggling } = useWriteContract();

  const { data: v2Data, refetch: refetchV2 } = useReadContracts({
    contracts: [
      { ...kancyHook, functionName: "isAfterHours" },
      { ...kancyHook, functionName: "currentFee" },
      { ...kancyHook, functionName: "poolCount" },
      { ...kancyHook, functionName: "swapCount" },
      { ...kancyHook, functionName: "owner" },
      { ...morphoYield, functionName: "totalAssets" },
      { ...morphoYield, functionName: "apyBps" },
      { ...morphoYield, functionName: "pendingYield" },
    ],
  });

  const isAfterHours = v2Data?.[0]?.result as boolean | undefined;
  const currentFee = v2Data?.[1]?.result as number | undefined;
  const poolCount = v2Data?.[2]?.result as bigint | undefined;
  const hookOwner = v2Data?.[4]?.result as string | undefined;
  const morphoTotal = v2Data?.[5]?.result as bigint | undefined;
  const morphoApyBps = v2Data?.[6]?.result as bigint | undefined;
  const morphoPending = v2Data?.[7]?.result as bigint | undefined;

  const isOwner = Boolean(address && hookOwner && address.toLowerCase() === hookOwner.toLowerCase());

  const staked = managers?.reduce((t, m) => t + toUsd(m.stake) + toUsd(m.pendingStake), 0);
  const deposits = vaults?.reduce((t, v) => t + toUsd(v.nav), 0);
  const results = latest.data?.managerEpochs.items.filter((r) => BigInt(r.capitalStart) > 0n) ?? [];
  const topVaults = [...(vaults ?? [])].sort((a, b) => Number(b.nav - a.nav)).slice(0, 5);

  const stats: [string, number | undefined, number, string?][] = [
    ["First-loss stake posted", staked, 0, "$"],
    ["Held in vaults", deposits, 0, "$"],
    ["Morpho Dual-Yield TVL", morphoTotal === undefined ? undefined : toUsd(morphoTotal), 0, "$"],
    ["Active v4 markets", poolCount === undefined ? undefined : Number(poolCount), 0],
    ["Managers", managers?.length, 0],
    ["ETH oracle price", price === undefined ? undefined : toUsd(price), 2, "$"],
  ];

  const feePct = currentFee !== undefined ? (currentFee / 10_000).toFixed(2) : "0.30";
  const morphoApyPct = morphoApyBps !== undefined ? (Number(morphoApyBps) / 100).toFixed(2) : "5.20";

  return (
    <div className="page">
      <PageHead
        eyebrow="Unichain Sepolia · Live V2"
        title={address ? "Welcome back" : "Dashboard"}
        lead="Idle-to-Morpho Dual-Yield + 24/7 After-Hours Gap Shield, running live on Uniswap v4."
      />

      {/* Live Hook Status: After-Hours Gap Shield + Morpho Dual-Yield */}
      <div className="columns" style={{ marginBottom: "1.25rem" }}>
        <Panel
          title={isAfterHours ? "After-Hours Gap Shield · ACTIVE" : "Regular Market Hours · LIVE"}
          action={
            isOwner ? (
              <button
                type="button"
                className="text-link"
                disabled={toggling}
                onClick={() =>
                  writeContract(
                    {
                      ...kancyHook,
                      functionName: "setAfterHoursMode",
                      args: [true, !isAfterHours],
                    },
                    { onSuccess: () => setTimeout(() => refetchV2(), 2500) },
                  )
                }
              >
                {toggling ? "Switching..." : isAfterHours ? "Switch to Regular Hours →" : "Simulate Weekend Mode →"}
              </button>
            ) : (
              <span className="muted">Dynamic Hook Fee: {feePct}%</span>
            )
          }
        >
          <p className="muted" style={{ margin: 0 }}>
            {isAfterHours
              ? `NYSE closed — KancyHook is enforcing a ${feePct}% dynamic surge spread onchain. Managers' first-loss stakes absorb Monday opening-bell gap risk.`
              : `NYSE open — KancyHook is quoting at ${feePct}% regular spread. Automatically flips to 1.00% Weekend Gap Shield when Wall Street closes.`}
          </p>
        </Panel>

        <Panel
          title="Idle-to-Morpho Dual-Yield (ERC-4626)"
          action={<span className="muted">{morphoApyPct}% Base APY</span>}
        >
          <p className="muted" style={{ margin: 0 }}>
            <b>${morphoTotal !== undefined ? usd(morphoTotal, 2) : "—"}</b> actively compounding in{" "}
            <code>MorphoYieldVault</code> between swaps
            {morphoPending !== undefined && morphoPending > 0n ? ` (+$${usd(morphoPending, 4)} accruing live)` : ""}.
            Zero idle drag for Curators.
          </p>
        </Panel>
      </div>

      <dl className="stats stats-6">
        {stats.map(([label, value, digits, prefix]) => (
          <div key={label} className="stat">
            <dt>{label}</dt>
            <dd><CountUp value={value} digits={digits} prefix={prefix} /></dd>
          </div>
        ))}
      </dl>

      {/* Live Multi-Market Pools */}
      <Panel title="Live Uniswap v4 Markets" action={<span className="muted">{MARKETS.length} pools bound to KancyHook</span>}>
        <div className="cards cards-3" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem" }}>
          {MARKETS.map((m) => (
            <div key={m.pair} className="quick-card" style={{ cursor: "default" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                <b>{m.pair}</b>
                <small className="muted">{m.badge}</small>
              </div>
              <span style={{ fontSize: "0.85rem" }}>{m.desc}</span>
              <small className="muted" style={{ fontFamily: "monospace", fontSize: "0.72rem" }}>
                {m.category} · Pool {m.poolId.slice(0, 10)}…{m.poolId.slice(-6)}
              </small>
            </div>
          ))}
        </div>
      </Panel>

      <section className="quick" aria-label="Quick actions">
        {ACTIONS.map((a) => (
          <Link key={a.href} href={a.href} className="quick-card">
            <b>{a.title}</b>
            <span>{a.body}</span>
            <i className="arrow" aria-hidden="true">→</i>
          </Link>
        ))}
      </section>

      <div className="columns">
        <Panel title="Latest settlements" action={<Link href="/managers" className="text-link">Scoreboard <span className="arrow">→</span></Link>}>
          {results.length === 0 ? (
            <p className="muted">Epoch #{epoch?.toString() ?? "0"} in progress on Unichain Sepolia. Results appear after settlement.</p>
          ) : (
            <div className="cards cards-2">{results.map((r) => <ResultCard key={`${r.manager}-${r.epoch}`} r={r} />)}</div>
          )}
        </Panel>
        <Panel title="Largest vaults" action={<Link href="/vaults" className="text-link">All vaults <span className="arrow">→</span></Link>}>
          {topVaults.length === 0 ? (
            <p className="muted">No vaults yet. <Link href="/curate">Create the first one.</Link></p>
          ) : (
            <ul className="vault-list">
              {topVaults.map((v) => (
                <li key={v.address}>
                  <Link href={`/vaults/${v.address}`}>
                    <span><b>{v.name || "Unnamed vault"}</b><small>{v.managers.length} managers · min cover {Number(v.minRatioBps) / 100}%</small></span>
                    <em>${usd(v.nav, 0)}</em>
                  </Link>
                  <Split stake={Number(v.idle)} backed={Number(v.allocated)} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
