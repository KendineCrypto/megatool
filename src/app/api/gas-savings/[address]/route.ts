import { NextResponse } from 'next/server'

const BASE = 'https://megaeth.blockscout.com/api/v2'
// ETH mainnet reference gas price in gwei and ETH price in USD
const ETH_GAS_GWEI = 30
const ETH_PRICE_USD = 2000

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ address: string }> }
) {
  const { address } = await params
  try {
    const [countersRes, txsRes] = await Promise.all([
      fetch(`${BASE}/addresses/${address}/counters`, { next: { revalidate: 60 } }),
      fetch(`${BASE}/addresses/${address}/transactions?limit=100`, { next: { revalidate: 60 } }),
    ])

    if (!countersRes.ok) return NextResponse.json({ error: 'Address not found' }, { status: 404 })

    const counters = await countersRes.json()
    const txsData = await txsRes.json()
    const txs: Array<{ gas_used: string; gas_price: string; fee: { value: string } }> =
      txsData.items || []

    const txCount = parseInt(counters.transactions_count || '0')

    // Calculate actual gas used & price from recent txs
    let totalGasUsedRecent = 0n
    let totalGasPriceGweiRecent = 0
    let feeWeiTotal = 0n

    for (const tx of txs) {
      const gasUsed = BigInt(tx.gas_used || '0')
      const gasPrice = BigInt(tx.gas_price || '0')
      totalGasUsedRecent += gasUsed
      totalGasPriceGweiRecent += Number(gasPrice) / 1e9
      feeWeiTotal += gasUsed * gasPrice
    }

    const avgGasPriceGwei = txs.length > 0 ? totalGasPriceGweiRecent / txs.length : 0

    // Estimate total fees paid on MegaETH (in USD)
    // Use recent txs as a sample and scale to total tx count
    const scaleFactor = txs.length > 0 ? txCount / txs.length : 1
    const feeEthPaidMega = (Number(feeWeiTotal) / 1e18) * scaleFactor
    const feePaidMegaUSD = feeEthPaidMega * ETH_PRICE_USD

    // Estimate what the same txs would cost on ETH L1
    // Average ETH L1 gas per tx ~65000 (simple tx to contract)
    const ETH_GAS_PER_TX = 65000
    const ethFeePerTx = (ETH_GAS_PER_TX * ETH_GAS_GWEI * 1e-9) * ETH_PRICE_USD
    const feeIfEthereumUSD = ethFeePerTx * txCount

    const savedUSD = Math.max(0, feeIfEthereumUSD - feePaidMegaUSD)
    const savedPct = feeIfEthereumUSD > 0 ? (savedUSD / feeIfEthereumUSD) * 100 : 0

    return NextResponse.json({
      address,
      txCount,
      totalGasUsed: counters.gas_usage_count || '0',
      megaGasPriceAvgGwei: avgGasPriceGwei,
      estimatedFeePaidMega: Math.round(feePaidMegaUSD * 100),
      estimatedFeeIfEthereum: Math.round(feeIfEthereumUSD * 100),
      savedUSD: Math.round(savedUSD * 100) / 100,
      savedPct: Math.round(savedPct * 10) / 10,
      megaAvgGwei: Math.round(avgGasPriceGwei * 1e6) / 1e6,
      ethAvgGwei: ETH_GAS_GWEI,
    })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
