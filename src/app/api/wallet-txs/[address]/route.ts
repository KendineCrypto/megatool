import { NextResponse } from 'next/server'

const BASE = 'https://megaeth.blockscout.com/api/v2'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params
  const { searchParams } = new URL(request.url)
  const cursor = searchParams.get('cursor') // JSON-encoded next_page_params

  try {
    let url = `${BASE}/addresses/${address}/transactions`
    if (cursor) {
      const parsed = JSON.parse(decodeURIComponent(cursor))
      const qs = new URLSearchParams(
        Object.entries(parsed).map(([k, v]) => [k, String(v)])
      ).toString()
      url += `?${qs}`
    }

    const res = await fetch(url, { next: { revalidate: 10 } })
    if (!res.ok) throw new Error(`Blockscout error ${res.status}`)
    const data = await res.json()

    const items = data.items || []
    const txs = items.map((tx: {
      hash: string
      from: { hash: string }
      to: { hash: string } | null
      value: string
      fee: { value: string } | null
      gas_used: string
      gas_price: string
      status: string
      timestamp: string
      method: string | null
      transaction_types: string[]
    }) => ({
      hash: tx.hash,
      from: tx.from?.hash,
      to: tx.to?.hash || null,
      value: tx.value || '0',
      fee: tx.fee?.value || '0',
      status: tx.status,
      timestamp: tx.timestamp,
      method: tx.method || null,
      type: tx.transaction_types?.[0] || 'call',
    }))

    const nextCursor = data.next_page_params
      ? encodeURIComponent(JSON.stringify(data.next_page_params))
      : null

    return NextResponse.json({ txs, nextCursor })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
