import { NextResponse } from 'next/server'

const BASE = 'https://megaeth.blockscout.com/api/v2'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ hash: string }> }
) {
  const { hash } = await params
  try {
    const res = await fetch(`${BASE}/transactions/${hash}`, { next: { revalidate: 60 } })
    if (!res.ok) return NextResponse.json({ error: 'Transaction not found' }, { status: 404 })

    const tx = await res.json()

    let confirmationMs = 100
    if (Array.isArray(tx.confirmation_duration) && tx.confirmation_duration.length >= 2) {
      // Blockscout returns [minutes, milliseconds]
      const [mins, ms] = tx.confirmation_duration
      confirmationMs = mins * 60 * 1000 + ms
    } else if (typeof tx.confirmation_duration === 'number') {
      confirmationMs = tx.confirmation_duration
    }
    if (confirmationMs < 1) confirmationMs = 1

    const decodedParams: Array<{ name: string; type: string; value: string }> =
      tx.decoded_input?.parameters?.map((p: { name: string; type: string; value: unknown }) => ({
        name: p.name,
        type: p.type,
        value: String(p.value),
      })) || []

    return NextResponse.json({
      hash: tx.hash,
      blockNumber: tx.block_number ?? tx.block ?? 0,
      timestamp: tx.timestamp,
      confirmationMs,
      gasUsed: tx.gas_used || '0',
      gasLimit: tx.gas_limit || '0',
      gasPrice: tx.gas_price || '0',
      feeEth: tx.fee?.value || '0',
      value: tx.value || '0',
      nonce: tx.nonce ?? null,
      type: tx.type ?? null,
      status: tx.status === 'ok' ? 'ok' : 'error',
      revertReason: tx.revert_reason || null,
      from: tx.from?.hash || '',
      fromName: tx.from?.name || null,
      to: tx.to?.hash || null,
      toName: tx.to?.name || null,
      isContract: tx.to?.is_contract || false,
      method: tx.method || null,
      methodCall: tx.decoded_input?.method_call || null,
      decodedParams,
      txTypes: tx.transaction_types || [],
    })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
