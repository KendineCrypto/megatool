import { NextResponse } from 'next/server'

const BASE = 'https://megaeth.blockscout.com/api/v2'

export async function GET() {
  try {
    const res = await fetch(`${BASE}/addresses`, { next: { revalidate: 60 } })
    const data = await res.json()
    const items: Array<{ hash: string; coin_balance: string }> = data.items || []

    const entries = items.slice(0, 50).map((item, i) => ({
      hash: item.hash,
      coin_balance: item.coin_balance || '0',
      rank: i + 1,
    }))

    return NextResponse.json({ entries })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
