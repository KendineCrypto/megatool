export interface StatsResponse {
  total_blocks: string
  total_transactions: string
  total_addresses: string
  total_gas_used: string
  transactions_today: string
  gas_used_today: string
  gas_prices: {
    average: number
    fast: number
    slow: number
  }
  static_gas_price: string | null
  market_cap: string
  tvl: string | null
  coin_price: string
  coin_price_change_percentage: number
  network_utilization_percentage: number
}

export interface AddressInfo {
  hash: string
  is_contract: boolean
  name: string | null
  ens_domain_name: string | null
  coin_balance: string
  exchange_rate: string | null
  implementation_name: string | null
  token: null | {
    name: string
    symbol: string
  }
  has_decompiled_code: boolean
  has_logs: boolean
  has_token_transfers: boolean
  has_tokens: boolean
  has_validated_blocks: boolean
}

export interface AddressCounters {
  transactions_count: string
  token_transfers_count: string
  gas_usage_count: string
  validations_count: string
}

export interface Transaction {
  hash: string
  block: number
  block_number: number
  confirmation_duration: number[]
  timestamp: string
  from: { hash: string; name: string | null }
  to: { hash: string; name: string | null } | null
  gas_used: string
  gas_price: string
  fee: { type: string; value: string }
  value: string
  status: 'ok' | 'error'
  method: string | null
  type: number
  decoded_input: null | { method_call: string }
  token_transfers: null | TokenTransfer[]
}

export interface TokenTransfer {
  token: { name: string; symbol: string; address: string; type: string }
  from: { hash: string }
  to: { hash: string }
  total: { decimals: string; value: string }
}

export interface TokenBalance {
  token: {
    address: string
    name: string
    symbol: string
    type: string
    decimals: string
    icon_url: string | null
  }
  value: string
  token_id: string | null
}

export interface Block {
  height: number
  timestamp: string
  transactions_count: number
  gas_used: string
  gas_limit: string
  miner: { hash: string }
  size: number
}

export interface WalletStats {
  address: string
  txCount: number
  tokenTransferCount: number
  gasUsed: string
  balance: string
  topTokens: TokenBalance[]
  recentTxs: Transaction[]
  firstSeen: string | null
  lastSeen: string | null
}
