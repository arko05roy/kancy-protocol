"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { useReadContracts } from "wagmi";
import { Art, CountUp, Reveal } from "@/components/fx";
import { LossLab } from "@/components/loss-lab";
import { ResultCard } from "@/components/result-card";
import { ButtonLink, SectionHead } from "@/components/ui";
import { MARKETS, kancyHook, morphoYield } from "@/lib/contracts";
import { toUsd } from "@/lib/format";
import { useManagers, useProtocol, useVaults } from "@/lib/hooks";
import { useLatestResults } from "@/lib/indexer";

const HeroScene = dynamic(() => import("@/components/hero-scene"), { ssr: false });

const PILLARS = [
  {
    eyebrow: "01 — Risk",
    title: "First-loss capital",
    body: "Every manager posts their own USDC ahead of depositor capital. Positions are marked to Chainlink at settlement, and any loss is absorbed by that stake before it reaches a depositor.",
  },
  {
    eyebrow: "02 — Yield",
    title: "No idle capital",
    body: "Capital not deployed in a Uniswap v4 range is held in an ERC-4626 Morpho vault. Depositors earn swap fees on active liquidity and lending yield on the remainder.",
  },
  {
    eyebrow: "03 — Market hours",
    title: "Session-aware fees",
    body: "For tokenized equities, the KancyHook raises the pool fee from 0.30% to 1.00% outside exchange hours, pricing in the overnight and weekend gap risk that LPs would otherwise carry.",
  },
];

const ROLES = [
  {
    href: "/vaults",
    art: "column",
    who: "Depositors",
    does: "Earn on USDC with a first-loss buffer",
    body: "Allocate to curated vaults. Returns come from swap fees and Morpho lending yield, and manager collateral sits between your deposit and any loss.",
    cta: "View vaults",
  },
  {
    href: "/manage",
    art: "torii",
    who: "Managers",
    does: "Run liquidity strategies on your own capital",
    body: "Post collateral, quote ranges across crypto, tokenized equities and stables, and earn a 20% performance fee on returns generated for depositors.",
    cta: "Manager console",
  },
  {
    href: "/curate",
    art: "galaxy",
    who: "Curators",
    does: "Set risk parameters and allocate",
    body: "Deploy a vault, define minimum collateral ratios and per-manager caps, and allocate capital across managers with a verifiable track record.",
    cta: "Curator console",
  },
];

const EPOCH = [
  ["Deposit", "USDC enters a vault and is held in Morpho until the next allocation."],
  ["Allocate", "The curator assigns capital to managers within their collateral limits."],
  ["Provide liquidity", "Managers deploy ranges on Uniswap v4. The vault retains custody of every position."],
  ["Settle", "Positions are marked to the Chainlink price. Settlement is permissionless."],
  ["Distribute", "Losses are charged to manager collateral first. Withdrawals are processed and the next epoch begins."],
];

const MARKET_META: Record<string, { logos: [string, string]; fee: string; settle: string }> = {
  "mWETH / mUSDC": { logos: ["/logos/eth.svg", "/logos/usdc.svg"], fee: "0.30%", settle: "ETH / USD" },
  "mNVDA / mUSDC": { logos: ["/logos/nvidia.svg", "/logos/usdc.svg"], fee: "0.30 → 1.00%", settle: "NVDA / USD" },
  "msUSDe / mUSDC": { logos: ["/logos/usde.svg", "/logos/usdc.svg"], fee: "0.05%", settle: "sUSDe / USD" },
};

const PILLAR_ART = ["/art/brand/globe.png", "/art/brand/galaxy.png", "/art/brand/star.png"];

const INTEGRATIONS = [
  { name: "Uniswap v4", src: "/logos/uniswap.svg" },
  { name: "Unichain", src: "/logos/unichain.svg" },
  { name: "Chainlink", src: "/logos/chainlink.svg" },
  { name: "Morpho" },
];

function Integrations() {
  return (
    <div className="hero-logos">
      <span className="hero-logos-label">Integrated with</span>
      <ul>
        {INTEGRATIONS.map((l) => (
          <li key={l.name}>
            {l.src ? <img src={l.src} alt="" /> : <span className="hero-logo-glyph" aria-hidden="true">M</span>}
            {l.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

const COMMANDS = "cd bots && pnpm install\nMANAGER_KEY=0x… MANAGER_STRATEGY=centered pnpm manager";

function Hero() {
  return (
    <section className="hero">
      <div className="hero-banner">
        <HeroScene />
      </div>

      <div className="hero-copy">
        <p className="hero-kicker">Kancy Protocol</p>
        <h1 className="hero-headline">Liquidity that is insured before it is deployed.</h1>
        <Reveal delay={0.12}>
          <p className="hero-sub">
            An onchain liquidity layer where every strategy is backed by its manager&rsquo;s own first-loss capital.
          </p>
          <div className="actions">
            <ButtonLink href="/dashboard" solid>Launch app</ButtonLink>
            <ButtonLink href="/#architecture">Read the docs</ButtonLink>
          </div>
          <Integrations />
        </Reveal>
      </div>
    </section>
  );
}

function LiveStats() {
  const { price } = useProtocol();
  const { managers } = useManagers();
  const { vaults } = useVaults();
  const { data: hookData } = useReadContracts({
    contracts: [
      { ...kancyHook, functionName: "poolCount" },
      { ...morphoYield, functionName: "totalAssets" },
    ],
  });

  const poolCount = hookData?.[0]?.result as bigint | undefined;
  const morphoTotal = hookData?.[1]?.result as bigint | undefined;
  const staked = managers?.reduce((t, m) => t + toUsd(m.stake) + toUsd(m.pendingStake), 0);
  const deposits = vaults?.reduce((t, v) => t + toUsd(v.nav), 0);

  const coverage = staked !== undefined && deposits ? (staked / deposits) * 100 : undefined;
  const inMorpho = morphoTotal === undefined ? undefined : toUsd(morphoTotal);
  const morphoShare = inMorpho !== undefined && deposits ? Math.min(100, (inMorpho / deposits) * 100) : undefined;

  return (
    <section className="kstats" aria-label="Live protocol numbers">
      <div className="kstats-head">
        <span className="kstats-live"><i />Live onchain data</span>
        <span className="kstats-sub">
          {poolCount === undefined ? "—" : Number(poolCount)} markets · {managers?.length ?? "—"} managers · Unichain
        </span>
      </div>
      <div className="kstats-grid">
        <div className="stat-cell stat-hero">
          <p className="stat-label">Total deposits</p>
          <p className="stat-value"><CountUp value={deposits} digits={0} prefix="$" /></p>
          <p className="stat-foot">Across all vaults</p>
        </div>
        <div className="stat-cell">
          <p className="stat-label">First-loss collateral</p>
          <p className="stat-value"><CountUp value={staked} digits={0} prefix="$" /></p>
          <div className="stat-bar"><i style={{ width: `${Math.min(100, coverage ?? 0)}%` }} /></div>
          <p className="stat-foot">{coverage === undefined ? "—" : `${coverage.toFixed(1)}%`} coverage</p>
        </div>
        <div className="stat-cell">
          <p className="stat-label"><span className="hero-logo-glyph" aria-hidden="true">M</span>Earning in Morpho</p>
          <p className="stat-value"><CountUp value={inMorpho} digits={0} prefix="$" /></p>
          <div className="stat-bar"><i style={{ width: `${morphoShare ?? 0}%` }} /></div>
          <p className="stat-foot">{morphoShare === undefined ? "—" : `${morphoShare.toFixed(0)}%`} of deposits</p>
        </div>
        <div className="stat-cell">
          <p className="stat-label"><img src="/logos/chainlink.svg" alt="" />ETH / USD</p>
          <p className="stat-value"><CountUp value={price === undefined ? undefined : toUsd(price)} digits={2} prefix="$" /></p>
          <p className="stat-foot">Chainlink feed</p>
        </div>
      </div>
    </section>
  );
}

function Latest() {
  const { data } = useLatestResults(4);
  const rows = data?.managerEpochs.items.filter((r) => BigInt(r.capitalStart) > 0n) ?? [];
  if (!rows.length) return null;
  return (
    <section className="section">
      <Reveal>
        <div className="section-head-row">
          <SectionHead eyebrow="Performance" title="Recent settlements" lead="Recorded onchain at the close of each epoch." />
          <Link href="/managers" className="text-link">All managers <span className="arrow">→</span></Link>
        </div>
      </Reveal>
      <div className="cards cards-4">
        {rows.map((r, i) => (
          <Reveal key={`${r.manager}-${r.epoch}`} delay={i * 0.08}>
            <ResultCard r={r} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Terminal() {
  const [copied, setCopied] = useState(false);
  return (
    <div className="terminal panel">
      <div className="terminal-bar"><i /><i /><i /></div>
      <pre>
        {COMMANDS.split("\n").map((line) => <code key={line}><span>&gt;</span> {line}{"\n"}</code>)}
        <code className="comment"># registers, rebalances each epoch, stays within limits<span className="caret" /></code>
      </pre>
      <button type="button" className="btn btn-small" onClick={() => {
        navigator.clipboard?.writeText(COMMANDS);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}>{copied ? "Copied" : "Copy commands"}</button>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <LiveStats />

      <section className="section" id="markets">
        <Reveal>
          <div className="section-head-row">
            <SectionHead
              eyebrow="Markets"
              title="Supported markets"
              lead="Uniswap v4 pools across crypto, tokenized equities and stablecoins, each attached to the KancyHook."
            />
            <Link href="/dashboard" className="text-link">View all markets <span className="arrow">→</span></Link>
          </div>
        </Reveal>
        <div className="cards cards-3">
          {MARKETS.map((m, i) => (
            <Reveal key={m.pair} delay={i * 0.08}>
              <div className="market glow-card">
                <div className="market-top">
                  <span className="market-pair-logos">
                    {MARKET_META[m.pair]?.logos.map((l) => <img key={l} src={l} alt="" />)}
                  </span>
                  <span className="market-tag">{m.badge}</span>
                </div>
                <p className="role-who">{m.category}</p>
                <h3>{m.pair}</h3>
                <p className="market-desc">{m.desc}</p>
                <dl className="market-meta">
                  <div><dt>Fee tier</dt><dd>{MARKET_META[m.pair]?.fee}</dd></div>
                  <div><dt>Settlement</dt><dd>{MARKET_META[m.pair]?.settle}</dd></div>
                </dl>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section section-art" id="architecture">
        <Reveal>
          <SectionHead
            eyebrow="Protocol"
            title="Designed around who bears the loss"
            lead="Kancy separates the capital that takes risk from the capital that earns yield, and enforces the order of losses in the contracts."
          />
        </Reveal>
        <div className="cards cards-3">
          {PILLARS.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.08}>
              <div className="pillar glow-card">
                <div className="pillar-art"><img src={PILLAR_ART[i]} alt="" /></div>
                <p className="pillar-num">{p.eyebrow}</p>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section" id="cover">
        <Reveal>
          <SectionHead eyebrow="Loss waterfall" title="How losses are allocated" lead="Adjust the loss to see how it is applied. The same waterfall is executed onchain at every settlement." />
        </Reveal>
        <LossLab />
      </section>

      <Latest />

      <section className="section" id="roles">
        <Reveal><SectionHead eyebrow="Participants" title="Three roles, one settlement cycle" lead="Depositors supply capital, managers deploy it, curators set the risk parameters." /></Reveal>
        <div className="cards cards-3">
          {ROLES.map((r, i) => (
            <Reveal key={r.who} delay={i * 0.1}>
              <div className="role glow-card">
                <div className="role-art"><img src={`/art/${r.art}.png`} alt="" /></div>
                <p className="role-who">{r.who}</p>
                <h3>{r.does}</h3>
                <p>{r.body}</p>
                <Link href={r.href} className="role-cta">{r.cta} <span className="arrow">→</span></Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section" id="epoch">
        <Reveal>
          <SectionHead eyebrow="Lifecycle" title="The epoch" lead="Capital moves only at epoch boundaries, so every state change is settled and auditable." />
        </Reveal>
        <ol className="timeline">
          {EPOCH.map(([title, body], i) => (
            <li key={title}>
              <Reveal delay={i * 0.1}>
                <span className="node">{String(i + 1).padStart(2, "0")}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section className="section split-section" id="builders">
        <Reveal>
          <SectionHead eyebrow="Developers" title="Open-source manager tooling" lead="A reference strategy and SDK for running a manager. Use it as is or build your own." />
          <Terminal />
        </Reveal>
        <Art name="globe" className="split-art" depth={26} />
      </section>

      <section className="closing closing-brand">
        <div className="closing-card">
          <Art name="clouds" className="closing-cloud closing-left" depth={34} />
          <Art name="clouds" className="closing-cloud closing-right" depth={18} />
          <Reveal>
            <p className="hero-kicker">Kancy Protocol</p>
            <h2 className="hero-headline closing-headline">Put capital behind managers who put up their own.</h2>
            <div className="actions">
              <ButtonLink href="/dashboard" solid>Launch app</ButtonLink>
              <ButtonLink href="/#architecture">Read the docs</ButtonLink>
            </div>
            <Integrations />
          </Reveal>
        </div>
      </section>
    </>
  );
}
