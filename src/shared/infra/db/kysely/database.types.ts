export interface UsersTable {
  id: string
  name: string
  email: string
  created_at: Date
  updated_at: Date
}

export interface FinanceEntriesTable {
  id: string
  type: 'income' | 'expense'
  description: string
  amount: string
  occurred_at: Date
  user_id: string | null
  created_at: Date
  updated_at: Date
}

export interface Database {
  users: UsersTable
  finance_entries: FinanceEntriesTable
}
