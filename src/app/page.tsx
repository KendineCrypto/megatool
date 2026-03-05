'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense, useState } from 'react'

const NetworkStats    = lazy(() => import('@/components/tools/NetworkStats'))
const WalletCard      = lazy(() => import('@/components/tools/WalletCard'))
const SpeedComparison = lazy(() => import('@/components/tools/SpeedComparison'))
const GasSavings      = lazy(() => import('@/components/tools/GasSavings'))
const Leaderboard     = lazy(() => import('@/components/tools/Leaderboard'))
const TxHistory       = lazy(() => import('@/components/tools/TxHistory'))

/* ── Tool definitions ────────────────────────────── */
const TOOLS = [
  {
    id: 'stats',
    label: 'Network Stats',
    tag: 'LIVE',
    desc: 'Real-time TPS, gas & blocks',
    color: '#6DD0A9',
    bg: 'rgba(109,208,169,0.07)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
    component: NetworkStats,
  },
  {
    id: 'wallet',
    label: 'Wallet Card',
    tag: 'SHARE',
    desc: 'Your on-chain identity card',
    color: '#F5AF94',
    bg: 'rgba(245,175,148,0.07)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="3" />
        <path d="M16 12h2" />
      </svg>
    ),
    component: WalletCard,
  },
  {
    id: 'speed',
    label: 'Speed Compare',
    tag: 'RACE',
    desc: 'MegaETH vs every L2 & L1',
    color: '#FF8AA8',
    bg: 'rgba(255,138,168,0.07)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
    component: SpeedComparison,
  },
  {
    id: 'gas',
    label: 'Gas Savings',
    tag: 'SAVE',
    desc: 'How much you saved vs ETH L1',
    color: '#7EAAD4',
    bg: 'rgba(126,170,212,0.07)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
    component: GasSavings,
  },
  {
    id: 'leaderboard',
    label: 'Leaderboard',
    tag: 'FLEX',
    desc: 'Top holders & badge generator',
    color: '#F786C6',
    bg: 'rgba(247,134,198,0.07)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ),
    component: Leaderboard,
  },
  {
    id: 'txhistory',
    label: 'Tx History',
    tag: 'EXPLORE',
    desc: 'Browse wallet transactions',
    color: '#70BAD2',
    bg: 'rgba(112,186,210,0.07)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
    component: TxHistory,
  },
] as const

type ToolId = (typeof TOOLS)[number]['id']

/* ── Rabbit-M SVG icon ───────────────────────────── */
function MegaIcon({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <rect x="4" y="14" width="32" height="22" rx="8" fill="#6DD0A9" />
      <rect x="7" y="2" width="8" height="16" rx="4" fill="#6DD0A9" />
      <rect x="25" y="2" width="8" height="16" rx="4" fill="#6DD0A9" />
      <rect x="9" y="4" width="4" height="11" rx="2" fill="#19191A" opacity="0.3" />
      <rect x="27" y="4" width="4" height="11" rx="2" fill="#19191A" opacity="0.3" />
      <text x="20" y="30" textAnchor="middle" fill="#19191A"
        fontSize="14" fontWeight="900"
        fontFamily="Helvetica Neue, Helvetica, Arial, sans-serif">M</text>
    </svg>
  )
}

/* ── Loading skeleton ────────────────────────────── */
function ToolFallback() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {Array(4).fill(0).map((_, i) => (
        <div key={i} className="shimmer" style={{ height: i === 0 ? 110 : 56, borderRadius: 14 }} />
      ))}
    </div>
  )
}

/* ── Tool card button ────────────────────────────── */
function ToolButton({
  tool,
  isActive,
  onClick,
}: {
  tool: (typeof TOOLS)[number]
  isActive: boolean
  onClick: () => void
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -3, boxShadow: `0 6px 20px ${tool.color}1a` }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: '13px 20px',
        borderRadius: 12,
        border: `1px solid ${isActive ? tool.color + '55' : 'var(--border)'}`,
        background: isActive ? tool.bg : 'var(--surface)',
        cursor: 'pointer',
        textAlign: 'left',
        flexShrink: 0,
        position: 'relative',
        overflow: 'hidden',
        fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
        transition: 'border-color 0.2s, background 0.2s',
        whiteSpace: 'nowrap',
      }}
    >
      {/* Bottom accent bar */}
      {isActive && (
        <motion.div
          layoutId="activeBar"
          style={{
            position: 'absolute',
            bottom: 0, left: 0, right: 0,
            height: 2,
            background: `linear-gradient(90deg, ${tool.color}, ${tool.color}33)`,
            borderRadius: '0 0 12px 12px',
          }}
          transition={{ type: 'spring', stiffness: 500, damping: 40 }}
        />
      )}

      {/* Icon */}
      <div style={{
        color: isActive ? tool.color : 'var(--text-muted)',
        transition: 'color 0.2s',
        flexShrink: 0,
        display: 'flex',
      }}>
        {tool.icon}
      </div>

      {/* Label + tag */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div style={{
          fontSize: 14, fontWeight: 700,
          color: isActive ? tool.color : 'var(--text)',
          transition: 'color 0.2s',
          letterSpacing: '-0.01em',
          lineHeight: 1,
        }}>
          {tool.label}
        </div>
        <span style={{
          fontSize: 9, fontWeight: 800, letterSpacing: '0.1em',
          color: isActive ? tool.color : 'var(--text-muted)',
          fontFamily: '"Space Mono", monospace',
          opacity: 0.7,
        }}>
          {tool.tag}
        </span>
      </div>
    </motion.button>
  )
}

/* ── Main ────────────────────────────────────────── */
export default function Home() {
  const [active, setActive] = useState<ToolId>('stats')
  const [direction, setDirection] = useState(1)
  const activeTool = TOOLS.find((t) => t.id === active)!

  const handleSelect = (id: ToolId) => {
    const oldIdx = TOOLS.findIndex((t) => t.id === active)
    const newIdx = TOOLS.findIndex((t) => t.id === id)
    setDirection(newIdx >= oldIdx ? 1 : -1)
    setActive(id)
  }

  const ActiveComponent = activeTool.component

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>

      {/* ── Header ───────────────────────────────── */}
      <header style={{
        borderBottom: '1px solid var(--border)',
        padding: '14px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        background: 'rgba(25,25,26,0.9)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        zIndex: 20,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <MegaIcon size={34} />
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)', lineHeight: 1, letterSpacing: '-0.02em' }}>
              MegaTool
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.3, fontFamily: '"Space Mono", monospace', letterSpacing: '0.04em' }}>
              MEGAETH EXPLORER
            </div>
          </div>
        </div>

        {/* Live mainnet badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 7,
          background: 'rgba(109,208,169,0.08)',
          border: '1px solid rgba(109,208,169,0.2)',
          borderRadius: 100, padding: '5px 14px',
        }}>
          <span className="pulse-green" style={{
            width: 6, height: 6, borderRadius: '50%',
            background: '#6DD0A9', display: 'inline-block',
          }} />
          <span style={{ fontSize: 11, fontWeight: 700, color: '#6DD0A9', fontFamily: '"Space Mono", monospace', letterSpacing: '0.08em' }}>
            MAINNET
          </span>
        </div>
      </header>

      {/* ── Hero ─────────────────────────────────── */}
      <div style={{
        position: 'relative', overflow: 'hidden',
        padding: '32px 28px 28px',
        borderBottom: '1px solid var(--border)',
        textAlign: 'center',
      }}>
        <div style={{
          position: 'absolute', top: -80, left: '50%', transform: 'translateX(-50%)',
          width: 600, height: 240,
          background: 'radial-gradient(ellipse, rgba(109,208,169,0.07) 0%, transparent 65%)',
          pointerEvents: 'none',
        }} />

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          {/* Tag + headline on same visual line for compactness */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'rgba(109,208,169,0.09)', border: '1px solid rgba(109,208,169,0.2)',
              borderRadius: 100, padding: '4px 11px',
            }}>
              <span className="pulse-green" style={{ width: 5, height: 5, borderRadius: '50%', background: '#6DD0A9', display: 'inline-block' }} />
              <span style={{ fontSize: 10, fontWeight: 700, color: '#6DD0A9', letterSpacing: '0.12em', fontFamily: '"Space Mono", monospace' }}>
                REAL-TIME
              </span>
            </div>
          </div>

          <h1 style={{
            fontSize: 'clamp(26px, 4vw, 44px)', fontWeight: 800,
            margin: '0 0 10px', lineHeight: 1.08,
            color: 'var(--text)', letterSpacing: '-0.03em',
          }}>
            Everything about your{' '}
            <span style={{ color: '#6DD0A9' }}>MegaETH activity</span>
          </h1>

          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: '0 auto', maxWidth: 480, lineHeight: 1.6 }}>
            Stats · Wallet cards · Speed compare · Gas savings · Leaderboard
          </p>
        </motion.div>
      </div>

      {/* ── Tool nav cards ───────────────────────── */}
      <div style={{ padding: '14px 28px', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div style={{ display: 'flex', gap: 10, overflowX: 'auto', scrollbarWidth: 'none', justifyContent: 'center', flexWrap: 'wrap' }}>
          {TOOLS.map((tool) => (
            <ToolButton
              key={tool.id}
              tool={tool}
              isActive={active === tool.id}
              onClick={() => handleSelect(tool.id)}
            />
          ))}
        </div>
      </div>

      {/* ── Content with animated transitions ────── */}
      <main style={{ maxWidth: 840, marginInline: 'auto', padding: '36px 28px', minHeight: 500 }}>
        {/* Accent bar */}
        <motion.div
          key={active + '-bar'}
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          style={{
            height: 2,
            background: `linear-gradient(90deg, ${activeTool.color}cc, transparent)`,
            borderRadius: 2, marginBottom: 32, transformOrigin: 'left',
          }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        />

        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={active}
            custom={direction}
            initial={{ opacity: 0, x: direction * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -20 }}
            transition={{ duration: 0.26, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <Suspense fallback={<ToolFallback />}>
              <ActiveComponent />
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ── Footer ───────────────────────────────── */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '28px', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <MegaIcon size={20} />
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-dim)', letterSpacing: '-0.01em' }}>MegaTool</span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
          Data from{' '}
          <a href="https://megaeth.blockscout.com" target="_blank" rel="noopener noreferrer"
            style={{ color: 'var(--teal)', textDecoration: 'none' }}>
            MegaETH Blockscout
          </a>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: '"Space Mono", monospace' }}>
          developed by{' '}
          <a
            href="https://x.com/KendineCrypto_"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--teal)', textDecoration: 'none', fontWeight: 700 }}
          >
            @KendineCrypto_
          </a>
        </div>
      </footer>
    </div>
  )
}
