'use client'

import { useEffect, useState, useCallback } from 'react'

interface Stats {
  totalBlocks: string
  totalTxs: string
  totalAddresses: string
  tps: number
  gasPrice: number
  coinPrice: string
  priceChange: number
  networkUtilization: number
  txsToday: string
}

interface Block {
  height: number
  timestamp: string
  transactions_count: number
}

function StatCard({
  label,
  value,
  sub,
  accent,
  large,
}: {
  label: string
  value: string | number
  sub?: string
  accent?: boolean
  large?: boolean
}) {
  return (
    <div className="stat-box flex flex-col gap-1">
      <span style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
        {label}
      </span>
      <span
        style={{
          fontSize: large ? 32 : 22,
          fontWeight: 700,
          color: accent ? 'var(--green)' : 'var(--text)',
          fontVariantNumeric: 'tabular-nums',
          lineHeight: 1.1,
        }}
      >
        {value}
      </span>
      {sub && <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>{sub}</span>}
    </div>
  )
}

function LiveDot() {
  return (
    <span className="flex items-center gap-1.5">
      <span
        className="pulse-green"
        style={{
          display: 'inline-block',
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: 'var(--green)',
        }}
      />
      <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>LIVE</span>
    </span>
  )
}

export default function NetworkStats() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [recentBlocks, setRecentBlocks] = useState<Block[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  const fetchStats = useCallback(async () => {
    try {
      const [statsRes, blocksRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/blocks'),
      ])
      const statsData = await statsRes.json()
      const blocksData = await blocksRes.json()

      setStats(statsData)
      setRecentBlocks(blocksData.blocks || [])
      setLastUpdate(new Date())
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
    const interval = setInterval(fetchStats, 8000)
    return () => clearInterval(interval)
  }, [fetchStats])

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Array(8).fill(0).map((_, i) => (
          <div key={i} className="stat-box">
            <div className="shimmer" style={{ height: 12, width: '60%', marginBottom: 8 }} />
            <div className="shimmer" style={{ height: 24, width: '40%' }} />
          </div>
        ))}
      </div>
    )
  }

  if (!stats) {
    return (
      <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
        Failed to load stats. Check network connection.
      </div>
    )
  }

  const tpsDisplay =
    stats.tps < 1
      ? stats.tps.toFixed(2)
      : stats.tps < 10
      ? stats.tps.toFixed(1)
      : Math.round(stats.tps).toLocaleString()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Network Stats</h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Auto-refreshes every 8 seconds
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <LiveDot />
          {lastUpdate && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {lastUpdate.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {/* TPS Hero */}
      <div
        className="card glow-green"
        style={{ padding: 24, textAlign: 'center' }}
      >
        <div style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>
          Transactions Per Second
        </div>
        <div
          className="text-glow"
          style={{ fontSize: 64, fontWeight: 800, color: 'var(--green)', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}
        >
          {tpsDisplay}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 8 }}>TPS</div>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
        <StatCard
          label="ETH Price"
          value={`$${parseFloat(stats.coinPrice || '0').toFixed(2)}`}
          sub={`${stats.priceChange >= 0 ? '+' : ''}${stats.priceChange.toFixed(2)}% 24h`}
          accent={stats.priceChange >= 0}
        />
        <StatCard label="Total Blocks" value={parseInt(stats.totalBlocks || '0').toLocaleString()} />
        <StatCard label="Total Txs" value={parseInt(stats.totalTxs || '0').toLocaleString()} />
        <StatCard label="Txs Today" value={parseInt(stats.txsToday || '0').toLocaleString()} />
        <StatCard label="Addresses" value={parseInt(stats.totalAddresses || '0').toLocaleString()} />
        <StatCard
          label="Gas Price"
          value={`${stats.gasPrice.toFixed(4)} Gwei`}
          accent
        />
        <StatCard
          label="Network Load"
          value={`${stats.networkUtilization.toFixed(1)}%`}
          sub="utilization"
        />
      </div>

      {/* Recent blocks */}
      {recentBlocks.length > 0 && (
        <div>
          <h3 style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
            Recent Blocks
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {recentBlocks.slice(0, 8).map((block) => (
              <div
                key={block.height}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  background: 'var(--surface2)',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  fontSize: 13,
                }}
              >
                <span style={{ color: 'var(--green)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                  #{block.height.toLocaleString()}
                </span>
                <span style={{ color: 'var(--text-dim)' }}>
                  {block.transactions_count} txs
                </span>
                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                  {new Date(block.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Share section */}
      <div style={{ textAlign: 'center', paddingTop: 8 }}>
        <a
          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
            `MegaETH is running at ${tpsDisplay} TPS right now 🚀\n\nBlocks: ${parseInt(stats.totalBlocks).toLocaleString()}\nTotal Txs: ${parseInt(stats.totalTxs).toLocaleString()}\nGas: ${stats.gasPrice.toFixed(4)} Gwei\n\nCheck it: megatool.xyz`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          Share Stats
        </a>
      </div>
    </div>
  )
}
