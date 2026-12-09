import type { DesignerRequest } from '../domain/designer'
import { cloudConfig } from '../data/config'

/**
 * Calls the designer Edge Function. It is off unless the build sets VITE_DESIGNER=on
 * as well as the Supabase values, because every call costs money.
 */
export interface DesignerEndpoint {
  url: string
  anonKey: string
}

export function designerEndpoint(env: Record<string, string | undefined> = import.meta.env): DesignerEndpoint | undefined {
  const cloud = cloudConfig(env)
  if (!cloud || env.VITE_DESIGNER !== 'on') return undefined
  return { url: `${cloud.url.replace(/\/$/, '')}/functions/v1/designer`, anonKey: cloud.anonKey }
}

export const DESIGNER_TIMEOUT_MS = 12_000

/** Returns the raw response body, or undefined on any failure (the caller then uses the scripted engine). */
export async function askDesigner(
  endpoint: DesignerEndpoint,
  request: DesignerRequest,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = DESIGNER_TIMEOUT_MS,
): Promise<unknown> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetchImpl(endpoint.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: endpoint.anonKey, Authorization: `Bearer ${endpoint.anonKey}` },
      body: JSON.stringify(request),
      signal: controller.signal,
    })
    if (!response.ok) return undefined
    return await response.json()
  } catch {
    return undefined
  } finally {
    clearTimeout(timer)
  }
}
