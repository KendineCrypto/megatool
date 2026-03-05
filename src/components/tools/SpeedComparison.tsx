'use client'

import { useState, useCallback, useEffect, useRef } from 'react'

interface TxData {
  hash: string
  blockNumber: number
  timestamp: string
  confirmationMs: number
  gasUsed: string
  gasPrice: string
  feeEth: string
  status: 'ok' | 'error'
  from: string
  to: string | null
  method: string | null
}

// ETH mainnet averages (seconds)
const ETH_MAINNET_CONFIRM_S = 12
const ETH_MAINNET_GAS_GWEI = 30
const BASE_CONFIRM_S = 2
const ARBITRUM_CONFIRM_S = 0.3

function RaceBar({
  label,
  ms,
  maxMs,
  color,
  logo,
}: {
  label: string
  ms: number
  maxMs: number
  color: string
  logo: string
}) {
  const pct = Math.max(2, (ms / maxMs) * 100)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const t = setTimeout(() => setWidth(pct), 100)
    return () => clearTimeout(t)
  }, [pct])

  const displayTime =
    ms < 1000 ? `${ms}ms` : ms < 60000 ? `${(ms / 1000).toFixed(1)}s` : `${(ms / 60000).toFixed(1)}m`

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ width: 100, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 16 }}>{logo}</span>
        <span style={{ fontSize: 13, color: 'var(--text-dim)', fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ flex: 1, background: 'var(--surface2)', borderRadius: 6, height: 28, overflow: 'hidden', position: 'relative' }}>
        <div
          style={{
            height: '100%',
            width: `${width}%`,
            background: color,
            borderRadius: 6,
            transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: 10,
          }}
        >
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: color === '#6DD0A9' ? '#19191A' : '#ECE8E8',
              whiteSpace: 'nowrap',
            }}
          >
            {displayTime}
          </span>
        </div>
      </div>
    </div>
  )
}

export default function SpeedComparison() {
  const [hash, setHash] = useState('')
  const [data, setData] = useState<TxData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLookup = useCallback(async () => {
    const trimmed = hash.trim()
    if (!trimmed || !/^0x[a-fA-F0-9]{64}$/.test(trimmed)) {
      setError('Enter a valid tx hash (0x... 64 hex chars)')
      return
    }
    setError('')
    setLoading(true)
    setData(null)
    try {
      const res = await fetch(`/api/tx/${trimmed}`)
      if (!res.ok) throw new Error('Transaction not found')
      const json = await res.json()
      setData(json)
    } catch {
      setError('Transaction not found or API error.')
    } finally {
      setLoading(false)
    }
  }, [hash])

  const chains = data
    ? [
        { label: 'MegaETH', ms: data.confirmationMs, color: '#6DD0A9', logo: '⚡' },
        { label: 'Arbitrum', ms: ARBITRUM_CONFIRM_S * 1000, color: '#4d8eff', logo: '🔵' },
        { label: 'Base', ms: BASE_CONFIRM_S * 1000, color: '#0052ff', logo: '🟦' },
        { label: 'ETH L1', ms: ETH_MAINNET_CONFIRM_S * 1000, color: '#627eea', logo: '🔷' },
      ]
    : []

  const maxMs = chains.length ? Math.max(...chains.map((c) => c.ms)) : 1

  const speedupVsEth = data
    ? (ETH_MAINNET_CONFIRM_S * 1000) / data.confirmationMs
    : 0

  const gasPriceMega = data ? parseFloat(data.gasPrice) / 1e9 : 0
  const gasSavingsGwei = ETH_MAINNET_GAS_GWEI - gasPriceMega
  const twitterText = data
    ? `My tx on MegaETH confirmed in ${data.confirmationMs < 1000 ? `${data.confirmationMs}ms` : `${(data.confirmationMs / 1000).toFixed(2)}s`} ⚡\n\nThat's ${speedupVsEth.toFixed(0)}x faster than ETH Mainnet!\n\nHash: ${data.hash.slice(0, 20)}...\n\nVerify: megatool.xyz`
    : ''

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 4px' }}>Speed Comparison</h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
          Compare your MegaETH tx confirmation vs other chains
        </p>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <input
          className="input-mega"
          placeholder="0xabc123... (transaction hash)"
          value={hash}
          onChange={(e) => setHash(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
          style={{ fontFamily: 'monospace' }}
        />
        <button className="btn-primary" onClick={handleLookup} disabled={loading || !hash}>
          {loading ? 'Loading…' : 'Compare'}
        </button>
      </div>

      {error && (
        <div style={{ color: '#ff4444', fontSize: 13, padding: '10px 14px', background: 'rgba(255,68,68,0.08)', borderRadius: 8, border: '1px solid rgba(255,68,68,0.2)' }}>
          {error}
        </div>
      )}

      {data && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Hero stat */}
          <div className="card glow-green" style={{ padding: '24px', textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>
              Confirmation Time
            </div>
            <div className="text-glow" style={{ fontSize: 56, fontWeight: 800, color: 'var(--green)', lineHeight: 1 }}>
              {data.confirmationMs < 1000
                ? `${data.confirmationMs}ms`
                : `${(data.confirmationMs / 1000).toFixed(3)}s`}
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-dim)', marginTop: 8 }}>
              ⚡ {speedupVsEth.toFixed(0)}x faster than Ethereum Mainnet
            </div>
          </div>

          {/* Race bars */}
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 16px' }}>
              Race to Confirmation
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {chains.map((c) => (
                <RaceBar key={c.label} {...c} maxMs={maxMs} />
              ))}
            </div>
          </div>

          {/* Tx details */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="stat-box">
              <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>From</div>
              <div style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--text)' }}>
                {data.from.slice(0, 10)}...{data.from.slice(-6)}
              </div>
            </div>
            <div className="stat-box">
              <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>Gas Price</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--green)' }}>
                {gasPriceMega.toFixed(6)} Gwei
              </div>
            </div>
            <div className="stat-box">
              <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>Block</div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>#{data.blockNumber.toLocaleString()}</div>
            </div>
            <div className="stat-box">
              <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>Status</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: data.status === 'ok' ? 'var(--green)' : '#ff4444' }}>
                {data.status === 'ok' ? '✓ Success' : '✗ Failed'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(twitterText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              Share Speed
            </a>
            <a
              href={`https://megaeth.blockscout.com/tx/${data.hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
              style={{ textDecoration: 'none', display: 'inline-block' }}
            >
              View on Explorer →
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
