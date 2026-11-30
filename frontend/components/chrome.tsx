"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { DEPLOYMENT, EPOCH_LENGTH, EXPLORER, settler } from "@/lib/contracts";
import { duration, short } from "@/lib/format";
import { useNow, useProtocol } from "@/lib/hooks";
import { useTx } from "@/lib/tx";
import { Art } from "./fx";
import { TxButton } from "./ui";

const LINKS = [
  ["/#architecture", "Protocol"],
  ["/#markets", "Markets"],
  ["/#roles", "Participants"],
  ["/#builders", "Developers"],
] as const;

export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 40 40" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        <ellipse cx="20" cy="20" rx="18" ry="8" strokeWidth="2.2" transform="rotate(-28 20 20)" />
        <ellipse cx="20" cy="20" rx="12" ry="4.6" strokeWidth="1" strokeDasharray="1.5 1.8" transform="rotate(-28 20 20)" />
      </g>
      <path fill="currentColor" d="M20 3l1.5 13.5L28 20l-6.500 3.500L20 37l-1.500-13.500L12 20l6.500-3.500z" />
    </svg>
  );
}

export function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`nav ${scrolled ? "is-scrolled" : ""}`}>
      <nav className="nav-inner" aria-label="Main">
        <Link href="/" className="brand">
          <Mark />
          <span className="brand-word">Kancy<em>Protocol</em></span>
        </Link>
        <div id="nav-links" className={`nav-links ${open ? "open" : ""}`}>
          {LINKS.map(([href, label]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
          <a href="https://github.com/arko05roy/kancy-protocol" target="_blank" rel="noreferrer" className="nav-ext">GitHub <span aria-hidden="true">↗</span></a>
        </div>
        <div className="nav-tools">
          <Link href="/dashboard" className="nav-cta">Launch app <span className="arrow" aria-hidden="true">→</span></Link>
          <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="nav-links" aria-label="Menu" onClick={() => setOpen(!open)}>
            <i /><i />
          </button>
        </div>
      </nav>
    </header>
  );
}

/** Compact epoch countdown in the navbar. Opens a panel where anyone can settle an ended epoch (PRD §4, Keeper). */
export function EpochStatus() {
  const { epoch, endsAt } = useProtocol();
  const now = useNow();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const { run } = useTx();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const escape = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  if (epoch === undefined || endsAt === undefined || now === 0) return null;
  const left = endsAt - now;
  const ready = left <= 0;
  const done = ready ? 1 : Math.max(0, 1 - left / EPOCH_LENGTH);

  return (
    <div className="epoch" ref={root}>
      <button type="button" className="epoch-pill" aria-expanded={open} aria-controls="epoch-panel" onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" className="epoch-track" />
          <circle cx="12" cy="12" r="9" className="epoch-arc" pathLength={100} strokeDasharray={`${done * 100} 100`} />
          {ready && <path className="epoch-spark" d="M12 7l1 4 4 1-4 1-1 4-1-4-4-1 4-1z" />}
        </svg>
        <span><small>Epoch {String(epoch)}</small><b>{ready ? "Ready" : duration(left)}</b></span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div id="epoch-panel" className="epoch-panel" initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.97 }} transition={{ duration: 0.18 }}>
            <h2>Epoch {String(epoch)}</h2>
            <p>{ready ? "This epoch has ended and is waiting to be settled." : `Settlement opens in ${duration(left)}.`}</p>
            <div className="epoch-bar"><i style={{ width: `${done * 100}%` }} /></div>
            <p className="muted small">Settlement values every position, applies losses to Manager stakes first and processes withdrawals. Anyone can run it and earn a small mUSDC bounty.</p>
            {ready && <TxButton label="Settle epoch" onClick={() => run("Settle epoch", { ...settler, functionName: "settleEpoch" })} />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const FOOTER = [
  ["Product", [["/dashboard", "Dashboard"], ["/vaults", "Vaults"], ["/managers", "Scoreboard"], ["/portfolio", "Portfolio"]]],
  ["Participate", [["/manage", "Manager console"], ["/curate", "Create a vault"], ["/faucet", "Testnet faucet"], ["/deck", "Pitch deck"]]],
] as const;

export function Footer() {
  return (
    <footer className="footer">
      <Art name="planet" className="footer-planet" depth={20} />
      <div className="footer-grid">
        <div className="footer-about">
          <Link href="/" className="brand">
            <Mark />
            <span className="brand-word">Kancy<em>Protocol</em></span>
          </Link>
          <p className="footer-line">Managed Uniswap liquidity, backed by the Manager’s own capital.</p>
        </div>
        {FOOTER.map(([title, links]) => (
          <nav key={title} className="footer-col" aria-label={title}>
            <h2>{title}</h2>
            <ul>{links.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
          </nav>
        ))}
        <div className="footer-col footer-contracts">
          <h2>Contracts</h2>
          <dl className="contracts">
            {DEPLOYMENT.map(([label, address]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd><a href={`${EXPLORER}/address/${address}`} target="_blank" rel="noreferrer">{short(address)} ↗</a></dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="footer-bar">
        <p>© {new Date().getFullYear()} Kancy Protocol</p>
        <p>Unichain Sepolia testnet · Unaudited · No real funds</p>
      </div>
    </footer>
  );
}
