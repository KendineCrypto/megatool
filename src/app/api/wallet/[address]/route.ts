import { NextResponse } from 'next/server'

const BASE = 'https://megaeth.blockscout.com/api/v2'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params
  try {
    const [infoRes, countersRes, txsRes, tokensRes] = await Promise.all([
      fetch(`${BASE}/addresses/${address}`, { next: { revalidate: 30 } }),
      fetch(`${BASE}/addresses/${address}/counters`, { next: { revalidate: 30 } }),
      fetch(`${BASE}/addresses/${address}/transactions?limit=100`, { next: { revalidate: 30 } }),
      fetch(`${BASE}/addresses/${address}/token-balances`, { next: { revalidate: 30 } }),
    ])

    if (!infoRes.ok) return NextResponse.json({ error: 'Address not found' }, { status: 404 })

    const info = await infoRes.json()
    const counters = await countersRes.json()
    const txsData = await txsRes.json()
    const tokens = await tokensRes.json()

    const txs: Array<{ timestamp: string }> = txsData.items || []
    const timestamps = txs.map((t) => t.timestamp).filter(Boolean).sort()

    const topTokens = (Array.isArray(tokens) ? tokens : [])
      .filter((t: { token: { type: string } }) => t.token.type === 'ERC-20')
      .slice(0, 5)

    return NextResponse.json({
      address,
      txCount: parseInt(counters.transactions_count || '0'),
      tokenTransferCount: parseInt(counters.token_transfers_count || '0'),
      gasUsed: counters.gas_usage_count || '0',
      balance: info.coin_balance || '0',
      topTokens,
      firstSeen: timestamps[0] || null,
      lastSeen: timestamps[timestamps.length - 1] || null,
    })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
