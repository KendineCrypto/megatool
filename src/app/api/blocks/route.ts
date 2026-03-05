import { NextResponse } from 'next/server'

const BASE = 'https://megaeth.blockscout.com/api/v2'

export async function GET() {
  try {
    const res = await fetch(`${BASE}/blocks?type=block`, { next: { revalidate: 5 } })
    const data = await res.json()
    return NextResponse.json({ blocks: data.items?.slice(0, 10) || [] })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
