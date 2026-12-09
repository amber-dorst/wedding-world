/** Backend settings come from the build environment. With none set, the app runs device-only. */
export interface CloudConfig {
  url: string
  anonKey: string
}

export function cloudConfig(env: Record<string, string | undefined> = import.meta.env): CloudConfig | undefined {
  const url = env.VITE_SUPABASE_URL?.trim()
  const anonKey = env.VITE_SUPABASE_ANON_KEY?.trim()
  if (!url || !anonKey || !/^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)/.test(url)) return undefined
  return { url, anonKey }
}
