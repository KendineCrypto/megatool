'use client'

import html2canvas from 'html2canvas'
import { useCallback, useRef, useState } from 'react'

interface WalletData {
  address: string
  txCount: number
  tokenTransferCount: number
  gasUsed: string
  balance: string
  topTokens: Array<{
    token: { name: string; symbol: string; decimals: string }
    value: string
  }>
  firstSeen: string | null
  lastSeen: string | null
}

function formatAddress(a: string) {
  return `${a.slice(0, 6)}...${a.slice(-4)}`
}

function formatBalance(wei: string) {
  const val = parseFloat(wei) / 1e18
  if (val === 0) return '0'
  if (val < 0.0001) return '< 0.0001'
  return val.toFixed(4)
}

function formatGas(gas: string) {
  const n = parseFloat(gas)
  if (n >= 1e12) return `${(n / 1e12).toFixed(2)}T`
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`
  return n.toLocaleString()
}

function ShareableCard({ data }: { data: WalletData }) {
  const date = data.firstSeen ? new Date(data.firstSeen).toLocaleDateString('en', { month: 'short', year: 'numeric' }) : 'Unknown'

  return (
    <div
      style={{
        background: 'linear-gradient(145deg, #19191A 0%, #1a2420 60%, #19191A 100%)',
        border: '1px solid rgba(109,208,169,0.25)',
        borderRadius: 18,
        padding: '28px 26px',
        width: 420,
        position: 'relative',
        overflow: 'hidden',
        fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
      }}
    >
      {/* Teal glow top-right */}
      <div style={{
        position: 'absolute', top: -70, right: -70,
        width: 220, height: 220, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(109,208,169,0.1) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      {/* Peach glow bottom-left */}
      <div style={{
        position: 'absolute', bottom: -50, left: -50,
        width: 180, height: 180, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(245,175,148,0.07) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Logo row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22, position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          {/* Inline rabbit-M icon */}
          <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
            <rect x="4" y="14" width="32" height="22" rx="8" fill="#6DD0A9" />
            <rect x="7" y="2" width="8" height="16" rx="4" fill="#6DD0A9" />
            <rect x="25" y="2" width="8" height="16" rx="4" fill="#6DD0A9" />
            <rect x="9" y="4" width="4" height="11" rx="2" fill="#19191A" opacity="0.3" />
            <rect x="27" y="4" width="4" height="11" rx="2" fill="#19191A" opacity="0.3" />
            <text x="20" y="30" textAnchor="middle" fill="#19191A" fontSize="14" fontWeight="900" fontFamily="Helvetica Neue, Helvetica, Arial, sans-serif">M</text>
          </svg>
          <span style={{ color: '#ECE8E8', fontWeight: 800, fontSize: 15, letterSpacing: '-0.01em' }}>MegaETH</span>
        </div>
        <span style={{ color: 'rgba(109,208,169,0.55)', fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', fontFamily: '"Space Mono", monospace' }}>
          WALLET STATS
        </span>
      </div>

      {/* Address */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 4, letterSpacing: '0.08em' }}>ADDRESS</div>
        <div style={{ fontFamily: 'monospace', fontSize: 13, color: 'rgba(255,255,255,0.8)', wordBreak: 'break-all' }}>
          {data.address.slice(0, 8)}...{data.address.slice(-8)}
        </div>
      </div>

      {/* Main stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Transactions', value: data.txCount.toLocaleString(), accent: true },
          { label: 'Token Transfers', value: data.tokenTransferCount.toLocaleString(), accent: false },
          { label: 'MEGA Balance', value: formatBalance(data.balance), accent: true },
          { label: 'Gas Used', value: formatGas(data.gasUsed), accent: false },
        ].map(({ label, value, accent }) => (
          <div
            key={label}
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 10,
              padding: '12px 14px',
            }}
          >
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.08em', marginBottom: 6 }}>
              {label.toUpperCase()}
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: accent ? '#6DD0A9' : '#ECE8E8',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Top tokens */}
      {data.topTokens.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.08em', marginBottom: 8 }}>
            TOP TOKENS
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {data.topTokens.slice(0, 5).map((t) => (
              <span
                key={t.token.symbol}
                style={{
                  background: 'rgba(109,208,169,0.12)',
                  border: '1px solid rgba(109,208,169,0.25)',
                  borderRadius: 20,
                  padding: '3px 10px',
                  fontSize: 12,
                  color: '#6DD0A9',
                  fontWeight: 600,
                }}
              >
                {t.token.symbol}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>
          Active since {date}
        </span>
        <span style={{ fontSize: 11, color: 'rgba(109,208,169,0.55)', fontWeight: 700, fontFamily: '"Space Mono", monospace', letterSpacing: '0.04em' }}>
          megaethtool.vercel.app
        </span>
      </div>
    </div>
  )
}

export default function WalletCard() {
  const [address, setAddress] = useState('')
  const [data, setData] = useState<WalletData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copying, setCopying] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  const handleLookup = useCallback(async () => {
    const trimmed = address.trim()
    if (!trimmed || !/^0x[a-fA-F0-9]{40}$/.test(trimmed)) {
      setError('Enter a valid Ethereum address (0x...)')
      return
    }
    setError('')
    setLoading(true)
    setData(null)
    try {
      const res = await fetch(`/api/wallet/${trimmed}`)
      if (!res.ok) throw new Error('Address not found')
      const json = await res.json()
      setData(json)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not fetch wallet data. Try again.')
    } finally {
      setLoading(false)
    }
  }, [address])

  const handleDownload = useCallback(async () => {
    if (!cardRef.current) return
    setCopying(true)
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: null,
        scale: 2,
        useCORS: true,
      })
      const link = document.createElement('a')
      link.download = `megaeth-wallet-${address.slice(0, 8)}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (e) {
      console.error(e)
    } finally {
      setCopying(false)
    }
  }, [address])

  const twitterText = data
    ? `My MegaETH wallet stats 🚀\n\n📊 ${data.txCount.toLocaleString()} transactions\n💸 ${formatBalance(data.balance)} MEGA balance\n⚡ ${data.tokenTransferCount.toLocaleString()} token transfers\n\nCheck yours at megaethtool.vercel.app`
    : ''

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 4px' }}>Wallet Activity Card</h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
          Generate a shareable card for your MegaETH wallet
        </p>
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: 10 }}>
        <input
          className="input-mega"
          placeholder="0x1234...abcd"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
        />
        <button
          className="btn-primary"
          onClick={handleLookup}
          disabled={loading || !address}
        >
          {loading ? 'Loading…' : 'Generate'}
        </button>
      </div>

      {error && (
        <div style={{ color: '#ff4444', fontSize: 13, padding: '10px 14px', background: 'rgba(255,68,68,0.08)', borderRadius: 8, border: '1px solid rgba(255,68,68,0.2)' }}>
          {error}
        </div>
      )}

      {/* Card preview */}
      {data && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
          <div ref={cardRef}>
            <ShareableCard data={data} />
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={handleDownload} disabled={copying}>
              {copying ? 'Saving…' : '⬇ Download PNG'}
            </button>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(twitterText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              Share on X
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
