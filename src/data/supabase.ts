import type { SupabaseClient, User } from '@supabase/supabase-js'
import type { BoardRow, BoardsTable } from './accountRepository'
import type { CloudConfig } from './config'
import type { Account, AuthService } from './repository'

/**
 * The only file that knows about Supabase. Loaded on demand, and only when the
 * build has VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, so device-only builds never download it.
 */

let client: Promise<SupabaseClient> | undefined

export function supabaseClient(config: CloudConfig): Promise<SupabaseClient> {
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(config.url, config.anonKey, {
      // PKCE returns ?code= in the query string, which leaves our #/ routes alone.
      auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true },
    }),
  )
  return client
}

const COLUMNS = 'id, data, plan, created_at, updated_at'

function fail(error: { message: string } | null): void {
  if (error) throw new Error(error.message)
}

export function supabaseBoards(sb: SupabaseClient): BoardsTable {
  return {
    async select() {
      const { data, error } = await sb.from('boards').select(COLUMNS).order('updated_at', { ascending: false })
      fail(error)
      return (data ?? []) as BoardRow[]
    },
    async selectOne(id) {
      const { data, error } = await sb.from('boards').select(COLUMNS).eq('id', id).maybeSingle()
      fail(error)
      return (data as BoardRow | null) ?? null
    },
    async upsert(row) {
      const { data, error } = await sb.from('boards').upsert(row).select(COLUMNS).single()
      fail(error)
      return data as BoardRow
    },
    async delete(id) {
      const { error } = await sb.from('boards').delete().eq('id', id)
      fail(error)
    },
    async deleteAll() {
      // Row-level security limits this to the signed-in account's rows.
      const { error } = await sb.from('boards').delete().not('id', 'is', null)
      fail(error)
    },
  }
}

function toAccount(user: User | null | undefined): Account | null {
  return user ? { id: user.id, email: user.email ?? '' } : null
}

export function supabaseAuth(sb: SupabaseClient): AuthService {
  return {
    async current() {
      const { data } = await sb.auth.getSession()
      return toAccount(data.session?.user)
    },
    async sendLink(email, redirectTo) {
      const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo, shouldCreateUser: true } })
      fail(error)
    },
    async signOut() {
      const { error } = await sb.auth.signOut()
      fail(error)
    },
    onChange(listener) {
      const { data } = sb.auth.onAuthStateChange((_event, session) => listener(toAccount(session?.user)))
      return () => data.subscription.unsubscribe()
    },
    async deleteAccount() {
      const { error } = await sb.functions.invoke('delete-account', { method: 'POST' })
      if (error) throw new Error('We could not delete the account just now. Please try again.')
      await sb.auth.signOut()
    },
  }
}
