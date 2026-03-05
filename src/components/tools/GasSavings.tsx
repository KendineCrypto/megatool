'use client'

import { useState, useCallback } from 'react'

interface GasSavingsData {
  address: string
  txCount: number
  totalGasUsed: string
  megaGasPriceAvgGwei: number
  estimatedFeePaidMega: number // in USD cents
  estimatedFeeIfEthereum: number // in USD cents
  savedUSD: number
  savedPct: number
  megaAvgGwei: number
  ethAvgGwei: number
}

function formatUSD(cents: number) {
  const dollars = cents / 100
  if (dollars >= 1000) return `$${(dollars / 1000).toFixed(2)}K`
  if (dollars >= 1) return `$${dollars.toFixed(2)}`
  return `$${dollars.toFixed(4)}`
}

function SavingsBar({ megaUSD, ethUSD }: { megaUSD: number; ethUSD: number }) {
  const max = Math.max(megaUSD, ethUSD, 1)
  const megaPct = (megaUSD / max) * 100
  const ethPct = (ethUSD / max) * 100

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ width: 80, fontSize: 13, color: 'var(--text-dim)' }}>MegaETH</span>
        <div style={{ flex: 1, background: 'var(--surface2)', borderRadius: 6, height: 32, overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${megaPct}%`,
              background: '#6DD0A9',
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: 10,
              transition: 'width 1s ease',
              minWidth: 60,
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 700, color: '#19191A' }}>{formatUSD(megaUSD * 100)}</span>
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ width: 80, fontSize: 13, color: 'var(--text-dim)' }}>ETH L1</span>
        <div style={{ flex: 1, background: 'var(--surface2)', borderRadius: 6, height: 32, overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${ethPct}%`,
              background: '#627eea',
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: 10,
              transition: 'width 1s ease',
              minWidth: 60,
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{formatUSD(ethUSD * 100)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function GasSavings() {
  const [address, setAddress] = useState('')
  const [data, setData] = useState<GasSavingsData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCalculate = useCallback(async () => {
    const trimmed = address.trim()
    if (!trimmed || !/^0x[a-fA-F0-9]{40}$/.test(trimmed)) {
      setError('Enter a valid Ethereum address (0x...)')
      return
    }
    setError('')
    setLoading(true)
    setData(null)
    try {
      const res = await fetch(`/api/gas-savings/${trimmed}`)
      if (!res.ok) throw new Error('Failed')
      const json = await res.json()
      setData(json)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not calculate savings. Try again.')
    } finally {
      setLoading(false)
    }
  }, [address])

  const twitterText = data
    ? `I saved ${formatUSD(data.savedUSD * 100)} in gas fees by using MegaETH instead of Ethereum L1 💸\n\n${data.txCount.toLocaleString()} transactions at avg ${data.megaAvgGwei.toFixed(4)} Gwei\nvs ${data.ethAvgGwei} Gwei on ETH — ${data.savedPct.toFixed(0)}% cheaper!\n\nCalculate yours: megatool.xyz`
    : ''

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 4px' }}>Gas Savings Calculator</h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
          See how much you&apos;ve saved vs Ethereum Mainnet
        </p>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <input
          className="input-mega"
          placeholder="0x1234...abcd"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCalculate()}
        />
        <button className="btn-primary" onClick={handleCalculate} disabled={loading || !address}>
          {loading ? 'Calculating…' : 'Calculate'}
        </button>
      </div>

      {error && (
        <div style={{ color: '#ff4444', fontSize: 13, padding: '10px 14px', background: 'rgba(255,68,68,0.08)', borderRadius: 8, border: '1px solid rgba(255,68,68,0.2)' }}>
          {error}
        </div>
      )}

      {data && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Hero */}
          <div className="card glow-green" style={{ padding: 24, textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>
              Total Gas Saved
            </div>
            <div className="text-glow" style={{ fontSize: 56, fontWeight: 800, color: 'var(--green)', lineHeight: 1 }}>
              {formatUSD(data.savedUSD * 100)}
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-dim)', marginTop: 8 }}>
              {data.savedPct.toFixed(0)}% cheaper than Ethereum Mainnet
            </div>
          </div>

          {/* Bar comparison */}
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 16px' }}>
              Fee Comparison ({data.txCount.toLocaleString()} txs)
            </h3>
            <SavingsBar megaUSD={data.estimatedFeePaidMega / 100} ethUSD={data.estimatedFeeIfEthereum / 100} />
          </div>

          {/* Stats grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="stat-box">
              <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>Transactions</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--green)' }}>{data.txCount.toLocaleString()}</div>
            </div>
            <div className="stat-box">
              <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>Avg Gas Price</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>{data.megaAvgGwei.toFixed(4)} Gwei</div>
            </div>
            <div className="stat-box">
              <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>Paid on Mega</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--green)' }}>{formatUSD(data.estimatedFeePaidMega)}</div>
            </div>
            <div className="stat-box">
              <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>Would Pay on ETH</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#627eea' }}>{formatUSD(data.estimatedFeeIfEthereum)}</div>
            </div>
          </div>

          <div style={{ padding: '12px 16px', background: 'rgba(0,255,136,0.06)', border: '1px solid rgba(0,255,136,0.2)', borderRadius: 8, fontSize: 12, color: 'var(--text-dim)' }}>
            * ETH L1 estimate uses avg {data.ethAvgGwei} Gwei gas price. Actual savings may vary.
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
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
              Share Savings
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
