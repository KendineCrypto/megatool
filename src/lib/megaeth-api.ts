import {
  StatsResponse,
  AddressInfo,
  AddressCounters,
  Transaction,
  TokenBalance,
  Block,
  WalletStats,
} from './types'

const BASE_URL = 'https://megaeth.blockscout.com/api/v2'

async function fetchAPI<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    next: { revalidate: 10 },
  })
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${path}`)
  }
  return res.json()
}

export async function getNetworkStats(): Promise<StatsResponse> {
  return fetchAPI<StatsResponse>('/stats')
}

export async function getRecentBlocks(count = 10): Promise<Block[]> {
  const data = await fetchAPI<{ items: Block[] }>('/blocks?type=block')
  return data.items.slice(0, count)
}

export async function getAddressInfo(address: string): Promise<AddressInfo> {
  return fetchAPI<AddressInfo>(`/addresses/${address}`)
}

export async function getAddressCounters(address: string): Promise<AddressCounters> {
  return fetchAPI<AddressCounters>(`/addresses/${address}/counters`)
}

export async function getAddressTransactions(
  address: string,
  limit = 50
): Promise<Transaction[]> {
  const data = await fetchAPI<{ items: Transaction[] }>(
    `/addresses/${address}/transactions?limit=${limit}`
  )
  return data.items
}

export async function getAddressTokenBalances(address: string): Promise<TokenBalance[]> {
  const data = await fetchAPI<TokenBalance[]>(`/addresses/${address}/token-balances`)
  return data
}

export async function getTransaction(hash: string): Promise<Transaction> {
  return fetchAPI<Transaction>(`/transactions/${hash}`)
}

export async function getTopAddresses(limit = 50): Promise<AddressInfo[]> {
  const data = await fetchAPI<{ items: AddressInfo[] }>(`/addresses?limit=${limit}`)
  return data.items
}

export async function getWalletStats(address: string): Promise<WalletStats> {
  const [info, counters, txs, tokens] = await Promise.all([
    getAddressInfo(address),
    getAddressCounters(address),
    getAddressTransactions(address, 100),
    getAddressTokenBalances(address),
  ])

  const timestamps = txs
    .map((tx) => tx.timestamp)
    .filter(Boolean)
    .sort()

  const topTokens = tokens
    .filter((t) => t.token.type === 'ERC-20')
    .sort((a, b) => {
      const va = parseFloat(a.value) / Math.pow(10, parseInt(a.token.decimals || '18'))
      const vb = parseFloat(b.value) / Math.pow(10, parseInt(b.token.decimals || '18'))
      return vb - va
    })
    .slice(0, 5)

  return {
    address,
    txCount: parseInt(counters.transactions_count || '0'),
    tokenTransferCount: parseInt(counters.token_transfers_count || '0'),
    gasUsed: counters.gas_usage_count || '0',
    balance: info.coin_balance || '0',
    topTokens,
    recentTxs: txs.slice(0, 10),
    firstSeen: timestamps[0] || null,
    lastSeen: timestamps[timestamps.length - 1] || null,
  }
}

// Calculate live TPS from recent blocks
export async function calculateTPS(): Promise<number> {
  const blocks = await getRecentBlocks(20)
  if (blocks.length < 2) return 0

  const totalTxs = blocks.slice(0, -1).reduce((sum, b) => sum + b.transactions_count, 0)
  const newest = new Date(blocks[0].timestamp).getTime()
  const oldest = new Date(blocks[blocks.length - 1].timestamp).getTime()
  const seconds = (newest - oldest) / 1000

  if (seconds <= 0) return 0
  return totalTxs / seconds
}

// ETH Mainnet average gas price (gwei) for comparison
export async function getEthMainnetGasPrice(): Promise<number> {
  try {
    const res = await fetch('https://api.etherscan.io/api?module=gastracker&action=gasoracle', {
      next: { revalidate: 60 },
    })
    const data = await res.json()
    return parseFloat(data?.result?.ProposeGasPrice || '30')
  } catch {
    return 30 // fallback: 30 gwei
  }
}

export function formatAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export function formatBalance(wei: string, decimals = 4): string {
  const eth = parseFloat(wei) / 1e18
  if (eth === 0) return '0'
  if (eth < 0.0001) return '< 0.0001'
  return eth.toFixed(decimals)
}

export function formatGas(gas: string): string {
  const n = parseFloat(gas)
  if (n >= 1e12) return `${(n / 1e12).toFixed(2)}T`
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`
  return n.toLocaleString()
}
