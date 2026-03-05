import { NextResponse } from 'next/server'
import { keccak256, toBytes, encodePacked, decodeFunctionResult, encodeFunctionData } from 'viem'

const MEGA_RPC = 'https://mainnet.megaeth.com/rpc'
// MegaNames contract on MegaETH mainnet
const MEGA_NAMES = '0x5B424C6CCba77b32b9625a6fd5A30D409d20d997'

// MEGA_NODE = keccak256(abi.encodePacked(bytes32(0), keccak256("mega")))
function getMegaNode(): `0x${string}` {
  const parentNode = '0x0000000000000000000000000000000000000000000000000000000000000000' as `0x${string}`
  const labelHash = keccak256(toBytes('mega'))
  return keccak256(encodePacked(['bytes32', 'bytes32'], [parentNode, labelHash]))
}

function getTokenId(label: string): bigint {
  const megaNode = getMegaNode()
  const labelHash = keccak256(toBytes(label))
  const tokenIdHex = keccak256(encodePacked(['bytes32', 'bytes32'], [megaNode, labelHash]))
  return BigInt(tokenIdHex)
}

async function ethCall(to: string, data: `0x${string}`): Promise<`0x${string}`> {
  const res = await fetch(MEGA_RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      method: 'eth_call',
      params: [{ to, data }, 'latest'],
      id: 1,
    }),
    next: { revalidate: 300 },
  })
  const json = await res.json()
  if (json.error) throw new Error(json.error.message)
  return json.result
}

// addr(uint256 tokenId) => address
const addrAbi = [{
  name: 'addr',
  type: 'function',
  inputs: [{ name: 'tokenId', type: 'uint256' }],
  outputs: [{ name: '', type: 'address' }],
}] as const

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const name = searchParams.get('name')?.toLowerCase()

  if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 })

  // Extract label from "label.mega"
  const label = name.endsWith('.mega') ? name.slice(0, -5) : name

  if (!label || !/^[a-z0-9-]+$/.test(label)) {
    return NextResponse.json({ error: 'Invalid .mega domain format' }, { status: 400 })
  }

  try {
    const tokenId = getTokenId(label)

    const data = encodeFunctionData({
      abi: addrAbi,
      functionName: 'addr',
      args: [tokenId],
    })

    const result = await ethCall(MEGA_NAMES, data)

    const [address] = decodeFunctionResult({
      abi: addrAbi,
      functionName: 'addr',
      data: result,
    }) as [`0x${string}`]

    // Zero address = name not registered
    if (!address || address === '0x0000000000000000000000000000000000000000') {
      return NextResponse.json({ error: `"${name}" is not registered` }, { status: 404 })
    }

    return NextResponse.json({ address })
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
