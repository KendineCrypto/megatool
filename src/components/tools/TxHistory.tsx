'use client'

import { useState, useCallback, useEffect } from 'react'

interface Tx {
  hash: string
  from: string
  to: string | null
  value: string
  fee: string
  status: string
  timestamp: string
  method: string | null
  type: string
}

interface TxDetail {
  hash: string
  blockNumber: number
  timestamp: string
  confirmationMs: number
  gasUsed: string
  gasLimit: string
  gasPrice: string
  feeEth: string
  value: string
  nonce: number | null
  type: number | null
  status: string
  revertReason: string | null
  from: string
  fromName: string | null
  to: string | null
  toName: string | null
  isContract: boolean
  method: string | null
  methodCall: string | null
  decodedParams: Array<{ name: string; type: string; value: string }>
  txTypes: string[]
}

/* ── helpers ── */
function formatEth(wei: string) {
  const val = parseFloat(wei) / 1e18
  if (val === 0) return '0'
  if (val < 0.000001) return '< 0.000001'
  if (val < 0.001) return val.toFixed(6)
  if (val >= 1000) return val.toLocaleString(undefined, { maximumFractionDigits: 2 })
  return val.toFixed(4)
}
function formatGwei(wei: string) {
  return (parseFloat(wei) / 1e9).toFixed(4)
}
function timeAgo(ts: string) {
  const diff = (Date.now() - new Date(ts).getTime()) / 1000
  if (diff < 60) return `${Math.floor(diff)}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}
function shortAddr(a: string) { return `${a.slice(0, 8)}...${a.slice(-6)}` }
function shortHash(h: string) { return `${h.slice(0, 10)}...${h.slice(-8)}` }

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500) }}
      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px 4px', borderRadius: 4, color: copied ? '#6DD0A9' : 'var(--text-muted)', fontSize: 11 }}
      title="Copy"
    >
      {copied ? '✓' : '⧉'}
    </button>
  )
}

/* ── TX Detail Modal ── */
function TxModal({ hash, onClose }: { hash: string; onClose: () => void }) {
  const [detail, setDetail] = useState<TxDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/tx/${hash}`)
      .then(r => r.json())
      .then(d => { if (d.error) throw new Error(d.error); setDetail(d) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [hash])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const ok = detail?.status === 'ok'

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(0,0,0,0.65)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border2)',
          borderRadius: 16,
          width: '100%',
          maxWidth: 560,
          maxHeight: '85vh',
          overflowY: 'auto',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          scrollbarWidth: 'none',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.08em', marginBottom: 4 }}>
              TRANSACTION DETAILS
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                fontSize: 10, fontWeight: 700, letterSpacing: '0.06em',
                padding: '3px 9px', borderRadius: 20,
                background: ok ? 'rgba(109,208,169,0.12)' : 'rgba(255,107,107,0.12)',
                color: ok ? '#6DD0A9' : '#ff6b6b',
                border: `1px solid ${ok ? 'rgba(109,208,169,0.3)' : 'rgba(255,107,107,0.3)'}`,
              }}>
                {loading ? '…' : (ok ? 'SUCCESS' : 'FAILED')}
              </span>
              {detail && (
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {timeAgo(detail.timestamp)}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 20, lineHeight: 1, padding: '0 4px' }}
          >
            ×
          </button>
        </div>

        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[80, 56, 56, 56].map((h, i) => <div key={i} className="shimmer" style={{ height: h, borderRadius: 10 }} />)}
          </div>
        )}

        {error && (
          <div style={{ color: '#ff6b6b', fontSize: 13, padding: '12px 16px', background: 'rgba(255,68,68,0.08)', borderRadius: 8 }}>
            {error}
          </div>
        )}

        {detail && (
          <>
            {/* Hash */}
            <div style={sectionStyle}>
              <Row label="Hash">
                <span style={{ fontFamily: '"Space Mono", monospace', fontSize: 11, color: 'var(--text-dim)', wordBreak: 'break-all' }}>
                  {detail.hash}
                </span>
                <CopyBtn text={detail.hash} />
                <a href={`https://megaeth.blockscout.com/tx/${detail.hash}`} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: 11, color: 'var(--teal)', textDecoration: 'none', whiteSpace: 'nowrap' }}>
                  Blockscout ↗
                </a>
              </Row>
            </div>

            {/* Overview */}
            <div style={sectionStyle}>
              <SectionTitle>Overview</SectionTitle>
              <Row label="Block">
                <span style={monoStyle}>#{detail.blockNumber.toLocaleString()}</span>
              </Row>
              <Row label="Confirmation">
                <span style={{ color: '#6DD0A9', fontWeight: 700, fontSize: 13 }}>
                  {detail.confirmationMs < 1000
                    ? `${detail.confirmationMs}ms`
                    : `${(detail.confirmationMs / 1000).toFixed(2)}s`}
                </span>
              </Row>
              {parseFloat(detail.value) > 0 && (
                <Row label="Value">
                  <span style={{ fontWeight: 700, color: 'var(--text)', fontSize: 13 }}>
                    {formatEth(detail.value)} ETH
                  </span>
                </Row>
              )}
              <Row label="Fee">
                <span style={monoStyle}>{formatEth(detail.feeEth)} ETH</span>
              </Row>
            </div>

            {/* Addresses */}
            <div style={sectionStyle}>
              <SectionTitle>Addresses</SectionTitle>
              <Row label="From">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <span style={monoStyle}>{shortAddr(detail.from)}</span>
                  <CopyBtn text={detail.from} />
                </div>
              </Row>
              {detail.to && (
                <Row label={detail.isContract ? 'Contract' : 'To'}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={monoStyle}>{shortAddr(detail.to)}</span>
                    {detail.toName && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>({detail.toName})</span>}
                    <CopyBtn text={detail.to} />
                  </div>
                </Row>
              )}
              {detail.method && (
                <Row label="Method">
                  <span style={{ fontSize: 12, background: 'var(--surface2)', padding: '2px 8px', borderRadius: 5, color: 'var(--text-dim)' }}>
                    {detail.method}
                  </span>
                </Row>
              )}
            </div>

            {/* Gas */}
            <div style={sectionStyle}>
              <SectionTitle>Gas</SectionTitle>
              <Row label="Gas Used">
                <span style={monoStyle}>{parseInt(detail.gasUsed).toLocaleString()}</span>
              </Row>
              <Row label="Gas Limit">
                <span style={monoStyle}>{parseInt(detail.gasLimit).toLocaleString()}</span>
              </Row>
              <Row label="Gas Price">
                <span style={monoStyle}>{formatGwei(detail.gasPrice)} Gwei</span>
              </Row>
              {detail.nonce !== null && (
                <Row label="Nonce"><span style={monoStyle}>{detail.nonce}</span></Row>
              )}
            </div>

            {/* Decoded input */}
            {detail.decodedParams.length > 0 && (
              <div style={sectionStyle}>
                <SectionTitle>Input Data</SectionTitle>
                {detail.methodCall && (
                  <div style={{ fontSize: 11, fontFamily: '"Space Mono", monospace', color: 'var(--teal)', marginBottom: 10, wordBreak: 'break-all' }}>
                    {detail.methodCall}
                  </div>
                )}
                {detail.decodedParams.map((p, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 80, flexShrink: 0 }}>{p.name}</span>
                    <span style={{ fontSize: 10, color: '#7EAAD4', background: 'rgba(126,170,212,0.1)', padding: '1px 6px', borderRadius: 4, alignSelf: 'flex-start' }}>{p.type}</span>
                    <span style={{ fontSize: 11, fontFamily: '"Space Mono", monospace', color: 'var(--text-dim)', wordBreak: 'break-all', flex: 1 }}>{p.value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Revert reason */}
            {detail.revertReason && (
              <div style={{ padding: '10px 14px', background: 'rgba(255,68,68,0.08)', borderRadius: 8, border: '1px solid rgba(255,68,68,0.2)' }}>
                <div style={{ fontSize: 10, color: '#ff6b6b', letterSpacing: '0.08em', marginBottom: 4 }}>REVERT REASON</div>
                <div style={{ fontSize: 12, color: '#ff6b6b', fontFamily: '"Space Mono", monospace' }}>{detail.revertReason}</div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

const sectionStyle: React.CSSProperties = {
  display: 'flex', flexDirection: 'column', gap: 8,
  padding: '14px 16px',
  background: 'var(--surface2)', borderRadius: 10,
  border: '1px solid var(--border)',
}
const monoStyle: React.CSSProperties = {
  fontFamily: '"Space Mono", monospace', fontSize: 11, color: 'var(--text-dim)',
}
function SectionTitle({ children }: { children: React.ReactNode }) {
  return <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: 4 }}>{children}</div>
}
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
      <span style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 90, flexShrink: 0, paddingTop: 1 }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', flex: 1, minWidth: 0 }}>{children}</div>
    </div>
  )
}

/* ── TX Row (list item) ── */
function TxRow({ tx, address, onClick }: { tx: Tx; address: string; onClick: () => void }) {
  const isOut = tx.from?.toLowerCase() === address.toLowerCase()

  return (
    <div
      onClick={onClick}
      style={{
        display: 'grid',
        gridTemplateColumns: '28px 1fr auto',
        alignItems: 'center',
        gap: 10,
        padding: '10px 14px',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        cursor: 'pointer',
        transition: 'border-color 0.15s, background 0.15s',
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--teal)'; e.currentTarget.style.background = 'rgba(109,208,169,0.03)' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface)' }}
    >
      <div style={{
        width: 28, height: 28, borderRadius: 8, flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: isOut ? 'rgba(245,175,148,0.12)' : 'rgba(109,208,169,0.12)',
        fontSize: 9, fontWeight: 800, letterSpacing: '0.05em',
        color: isOut ? '#F5AF94' : '#6DD0A9',
      }}>
        {isOut ? 'OUT' : 'IN'}
      </div>

      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: tx.status === 'ok' ? '#6DD0A9' : '#ff6b6b', flexShrink: 0 }} />
          <span style={{ fontFamily: '"Space Mono", monospace', fontSize: 12, color: 'var(--teal)' }}>
            {shortHash(tx.hash)}
          </span>
          {tx.method && (
            <span style={{ fontSize: 10, color: 'var(--text-muted)', background: 'var(--surface2)', padding: '1px 6px', borderRadius: 4, maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }}>
              {tx.method}
            </span>
          )}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', gap: 5 }}>
          <span>{timeAgo(tx.timestamp)}</span>
          <span>·</span>
          <span>Fee: {formatEth(tx.fee)} ETH</span>
        </div>
      </div>

      <div style={{ fontSize: 13, fontWeight: 700, flexShrink: 0, color: isOut ? '#F5AF94' : '#6DD0A9', textAlign: 'right' as const }}>
        {parseFloat(tx.value) > 0
          ? `${isOut ? '−' : '+'}${formatEth(tx.value)} ETH`
          : <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400 }}>—</span>}
      </div>
    </div>
  )
}

/* ── Main component ── */
export default function TxHistory() {
  const [input, setInput] = useState('')
  const [address, setAddress] = useState('')
  const [txs, setTxs] = useState<Tx[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [selectedHash, setSelectedHash] = useState<string | null>(null)

  const fetchTxs = useCallback(async (addr: string, cursor: string | null, append: boolean) => {
    setLoading(true)
    setError('')
    try {
      const url = cursor ? `/api/wallet-txs/${addr}?cursor=${cursor}` : `/api/wallet-txs/${addr}`
      const res = await fetch(url)
      if (!res.ok) throw new Error('Failed to fetch transactions')
      const json = await res.json()
      if (json.error) throw new Error(json.error)
      setTxs(prev => append ? [...prev, ...json.txs] : json.txs)
      setNextCursor(json.nextCursor)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not load transactions.')
    } finally {
      setLoading(false)
    }
  }, [])

  const handleSearch = useCallback(async () => {
    const trimmed = input.trim()
    if (!trimmed || !/^0x[a-fA-F0-9]{40}$/.test(trimmed)) {
      setError('Enter a valid Ethereum address (0x...)')
      return
    }

    setError('')
    setTxs([])
    setNextCursor(null)
    await fetchTxs(trimmed, null, false)
  }, [input, fetchTxs])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {selectedHash && (
        <TxModal hash={selectedHash} onClose={() => setSelectedHash(null)} />
      )}

      <div>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 4px' }}>Transaction History</h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>
          Browse transactions for any MegaETH address or .mega domain
        </p>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <input
          className="input-mega"
          placeholder="0x1234...abcd"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
        <button className="btn-primary" onClick={handleSearch} disabled={loading || !input}>
          {loading && txs.length === 0 ? 'Loading…' : 'Search'}
        </button>
      </div>

      {error && (
        <div style={{ color: '#ff6b6b', fontSize: 13, padding: '10px 14px', background: 'rgba(255,68,68,0.08)', borderRadius: 8, border: '1px solid rgba(255,68,68,0.2)' }}>
          {error}
        </div>
      )}

      {txs.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: '"Space Mono", monospace' }}>
              {txs.length} transactions loaded · click to view details
            </span>
            <a href={`https://megaeth.blockscout.com/address/${address}`} target="_blank" rel="noopener noreferrer"
              style={{ fontSize: 12, color: 'var(--teal)', textDecoration: 'none' }}>
              Blockscout →
            </a>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {txs.map(tx => (
              <TxRow key={tx.hash} tx={tx} address={address} onClick={() => setSelectedHash(tx.hash)} />
            ))}
          </div>

          {nextCursor && (
            <button className="btn-secondary" onClick={() => fetchTxs(address, nextCursor, true)} disabled={loading} style={{ alignSelf: 'center', marginTop: 4 }}>
              {loading ? 'Loading…' : 'Load more'}
            </button>
          )}
        </div>
      )}

      {!loading && txs.length === 0 && address && !error && (
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: 14 }}>
          No transactions found for this address.
        </div>
      )}
    </div>
  )
}
