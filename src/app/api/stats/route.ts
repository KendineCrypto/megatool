import { NextResponse } from 'next/server'

const BASE = 'https://megaeth.blockscout.com/api/v2'

export async function GET() {
  try {
    const [statsRes, blocksRes] = await Promise.all([
      fetch(`${BASE}/stats`, { next: { revalidate: 8 } }),
      fetch(`${BASE}/blocks?type=block`, { next: { revalidate: 8 } }),
    ])

    const stats = await statsRes.json()
    const blocksData = await blocksRes.json()
    const blocks: Array<{ timestamp: string; transactions_count: number }> =
      blocksData.items?.slice(0, 20) || []

    // Calculate TPS from recent blocks
    let tps = 0
    if (blocks.length >= 2) {
      const totalTxs = blocks.slice(0, -1).reduce((s: number, b: { transactions_count: number }) => s + b.transactions_count, 0)
      const newest = new Date(blocks[0].timestamp).getTime()
      const oldest = new Date(blocks[blocks.length - 1].timestamp).getTime()
      const seconds = (newest - oldest) / 1000
      if (seconds > 0) tps = totalTxs / seconds
    }

    return NextResponse.json({
      totalBlocks: stats.total_blocks || '0',
      totalTxs: stats.total_transactions || '0',
      totalAddresses: stats.total_addresses || '0',
      tps: Math.round(tps * 100) / 100,
      gasPrice: stats.gas_prices?.average ?? 0,
      coinPrice: stats.coin_price || '0',
      priceChange: stats.coin_price_change_percentage ?? 0,
      networkUtilization: stats.network_utilization_percentage ?? 0,
      txsToday: stats.transactions_today || '0',
    })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
