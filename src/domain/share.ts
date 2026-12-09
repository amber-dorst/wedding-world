import type { Answers } from './types'
import { sanitizeAnswers } from './validate'

/**
 * Read-only board links. The board travels inside the link itself (#/b/<code>), so sharing
 * needs no server and no account, and nothing is stored anywhere we control.
 *
 * Privacy default: only what the board shows travels. The couple's story (motif and words),
 * home region, budget and plan B never do. Names and the month are off unless the couple
 * switches them on.
 */

export interface ShareOptions {
  names: boolean
  date: boolean
}

export const DEFAULT_SHARE: ShareOptions = { names: false, date: false }

const VERSION = '1'

export function shareableAnswers(answers: Answers, options: ShareOptions = DEFAULT_SHARE): Answers {
  const out: Answers = {
    worldId: answers.worldId,
    placeId: answers.placeId,
    palette: answers.palette,
    landscape: answers.landscape,
    guests: answers.guests,
    tensions: answers.tensions,
    flowers: answers.flowers,
    rituals: answers.rituals,
    line: answers.line,
    timeOfDay: answers.timeOfDay,
  }
  if (answers.people?.length) {
    out.people = answers.people
      .filter((p) => p.role.trim() || (options.names && p.name.trim()))
      .map((p) => ({ name: options.names ? p.name : '', role: p.role }))
  }
  if (options.date && answers.timing) out.timing = { planA: answers.timing.planA }
  return sanitizeAnswers(JSON.parse(JSON.stringify(out)))
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(code: string): string {
  const b64 = code.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)))
}

export function encodeShare(answers: Answers, options: ShareOptions = DEFAULT_SHARE): string {
  return VERSION + toBase64Url(JSON.stringify(shareableAnswers(answers, options)))
}

/** Returns the shared board, or undefined when the link is damaged, from a newer version, or has no place. */
export function decodeShare(code: string): Answers | undefined {
  if (!code.startsWith(VERSION) || code.length > 8000) return undefined
  try {
    const answers = sanitizeAnswers(JSON.parse(fromBase64Url(code.slice(VERSION.length))))
    return answers.worldId && answers.placeId ? answers : undefined
  } catch {
    return undefined
  }
}

export function shareUrl(origin: string, path: string, answers: Answers, options: ShareOptions = DEFAULT_SHARE): string {
  return `${origin}${path}#/b/${encodeShare(answers, options)}`
}
