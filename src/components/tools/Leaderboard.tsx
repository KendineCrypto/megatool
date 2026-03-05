'use client'

import { useEffect, useState, useCallback } from 'react'
import html2canvas from 'html2canvas'

interface LeaderEntry {
  hash: string
  coin_balance: string
  transactions_count?: string
  rank: number
}

function formatBalance(wei: string) {
  const val = parseFloat(wei) / 1e18
  if (val >= 1e6) return `${(val / 1e6).toFixed(2)}M`
  if (val >= 1e3) return `${(val / 1e3).toFixed(2)}K`
  if (val < 0.0001 && val > 0) return '< 0.0001'
  return val.toFixed(4)
}

function RankBadge({ rank }: { rank: number }) {
  const colors: Record<number, string> = { 1: '#FFD700', 2: '#C0C0C0', 3: '#CD7F32' }
  const color = colors[rank] || 'var(--text-muted)'
  return (
    <span style={{ fontSize: 16, minWidth: 28, display: 'inline-block', textAlign: 'center', color, fontWeight: 800 }}>
      {rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : `#${rank}`}
    </span>
  )
}

interface BadgeCardProps {
  address: string
  rank: number
  balance: string
}

function BadgeCard({ address, rank, balance }: BadgeCardProps) {
  const tier =
    rank === 1 ? 'LEGENDARY'
    : rank <= 3 ? 'ELITE'
    : rank <= 10 ? 'TOP 10'
    : rank <= 50 ? 'TOP 50'
    : 'TOP 100'

  // MegaETH brand palette per tier
  const tierColor =
    rank === 1 ? '#F5AF94'      // peach — legendary
    : rank <= 3 ? '#7EAAD4'     // blue — elite
    : rank <= 10 ? '#6DD0A9'    // teal — top 10
    : '#DFD9D9'                 // Full Moon — rest

  return (
    <div
      style={{
        background: 'linear-gradient(145deg, #19191A 0%, #1d1f1e 60%, #19191A 100%)',
        border: `1px solid ${tierColor}40`,
        borderRadius: 18,
        padding: '26px 22px',
        width: 360,
        fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Glow blob */}
      <div style={{
        position: 'absolute', top: -50, left: -50,
        width: 200, height: 200, borderRadius: '50%',
        background: `radial-gradient(circle, ${tierColor}18 0%, transparent 70%)`,
        pointerEvents: 'none',
      }} />
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 10, color: 'rgba(236,232,232,0.35)', letterSpacing: '0.12em', marginBottom: 5, fontFamily: '"Space Mono", monospace' }}>
            MEGA MAINNET
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: tierColor, letterSpacing: '-0.02em' }}>
            {['🥇', '🥈', '🥉'][rank - 1] || `#${rank}`} {tier}
          </div>
        </div>
        <div style={{ background: 'rgba(236,232,232,0.05)', border: `1px solid ${tierColor}30`, borderRadius: 10, padding: '7px 14px', textAlign: 'center' }}>
          <div style={{ fontSize: 9, color: 'rgba(236,232,232,0.35)', letterSpacing: '0.1em', fontFamily: '"Space Mono", monospace' }}>RANK</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: tierColor }}>#{rank}</div>
        </div>
      </div>
      {/* Address */}
      <div style={{ fontFamily: '"Space Mono", monospace', fontSize: 11, color: 'rgba(236,232,232,0.45)', marginBottom: 18, wordBreak: 'break-all', letterSpacing: '0.02em' }}>
        {address.slice(0, 10)}...{address.slice(-8)}
      </div>
      {/* Balance */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
        <div style={{ flex: 1, background: 'rgba(236,232,232,0.04)', border: `1px solid ${tierColor}25`, borderRadius: 10, padding: '12px 14px' }}>
          <div style={{ fontSize: 10, color: 'rgba(236,232,232,0.35)', letterSpacing: '0.1em', marginBottom: 5, fontFamily: '"Space Mono", monospace' }}>MEGA BALANCE</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: tierColor }}>{balance}</div>
        </div>
      </div>
      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid rgba(236,232,232,0.07)' }}>
        <span style={{ fontSize: 11, color: 'rgba(236,232,232,0.25)' }}>Top Balance Holder</span>
        <span style={{ fontSize: 10, color: `${tierColor}80`, fontWeight: 700, fontFamily: '"Space Mono", monospace', letterSpacing: '0.04em' }}>megatool.xyz</span>
      </div>
    </div>
  )
}

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAddress, setSelectedAddress] = useState<LeaderEntry | null>(null)
  const [saving, setSaving] = useState(false)
  const badgeRef = { current: null as HTMLDivElement | null }

  const fetchLeaderboard = useCallback(async () => {
    try {
      const res = await fetch('/api/leaderboard')
      const json = await res.json()
      setEntries(json.entries || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchLeaderboard() }, [fetchLeaderboard])

  const handleDownloadBadge = useCallback(async () => {
    const el = document.getElementById('badge-card')
    if (!el) return
    setSaving(true)
    try {
      const canvas = await html2canvas(el, { backgroundColor: null, scale: 2 })
      const link = document.createElement('a')
      link.download = `megaeth-rank-${selectedAddress?.rank}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } finally {
      setSaving(false)
    }
  }, [selectedAddress])

  const twitterText = selectedAddress
    ? `I'm ranked #${selectedAddress.rank} on MegaETH by balance 🏆\n\nBalance: ${formatBalance(selectedAddress.coin_balance)} MEGA\n\nCheck the leaderboard: megatool.xyz`
    : ''

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 4px' }}>Leaderboard & Badges</h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
          Top MegaETH addresses by balance — click to generate your badge
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {Array(10).fill(0).map((_, i) => (
            <div key={i} className="shimmer" style={{ height: 48, borderRadius: 8 }} />
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {entries.map((entry) => (
            <button
              key={entry.hash}
              onClick={() => setSelectedAddress(entry)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 16px',
                background: selectedAddress?.hash === entry.hash ? 'rgba(0,255,136,0.08)' : 'var(--surface2)',
                border: `1px solid ${selectedAddress?.hash === entry.hash ? 'rgba(0,255,136,0.3)' : 'var(--border)'}`,
                borderRadius: 8,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s',
                width: '100%',
              }}
            >
              <RankBadge rank={entry.rank} />
              <span style={{ flex: 1, fontFamily: 'monospace', fontSize: 13, color: 'var(--text)' }}>
                {entry.hash.slice(0, 10)}...{entry.hash.slice(-8)}
              </span>
              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--green)', fontVariantNumeric: 'tabular-nums' }}>
                {formatBalance(entry.coin_balance)} MEGA
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Badge modal */}
      {selectedAddress && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>
            Your Badge – Rank #{selectedAddress.rank}
          </h3>
          <div id="badge-card">
            <BadgeCard
              address={selectedAddress.hash}
              rank={selectedAddress.rank}
              balance={formatBalance(selectedAddress.coin_balance)}
            />
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={handleDownloadBadge} disabled={saving}>
              {saving ? 'Saving…' : '⬇ Download Badge'}
            </button>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(twitterText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
              style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              Share Badge
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
