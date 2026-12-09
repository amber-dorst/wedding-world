/**
 * Compares Claude models on the designer job using the exact production prompt and schema.
 *
 *   npm run eval:designer -- --dry     builds every request, calls nothing (free)
 *   npm run eval:designer              runs 20 couples x 3 models (about $1-2; needs ANTHROPIC_API_KEY or WED_API_KEY)
 *
 * Writes scripts/designer-eval/out/: results.json, summary.md, report.html (blind: models
 * shown as A/B/C in a different order per couple; the key is at the bottom of the page).
 */
import Anthropic from '@anthropic-ai/sdk'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { designerRequest, shortlistFor, validateDesign } from '../../src/domain/designer'
import { SYSTEM, designerSchema, userContent } from '../../supabase/functions/designer/prompt'
import { COUPLES } from './couples'

interface ModelSpec {
  key: string
  id: string
  /** US dollars per million tokens, Nov 2026 list prices. */
  input: number
  output: number
  /** Server-side refusal fallback. Not offered for Haiku 5.5. */
  fallback: boolean
}

const MODELS: ModelSpec[] = [
  { key: 'Haiku 5.5', id: 'claude-haiku-5-5', input: 0.1, output: 0.5, fallback: false },
  { key: 'Sonnet 5.5', id: 'claude-sonnet-5-5', input: 2, output: 10, fallback: true },
  { key: 'Opus 5.5', id: 'claude-opus-5-5', input: 4, output: 20, fallback: true },
]

interface Pick {
  placeId: string
  name: string
  why: string
  words: number
}

interface Run {
  couple: number
  model: string
  ms: number
  inputTokens: number
  outputTokens: number
  cost: number
  stop: string
  valid: boolean
  picks: Pick[]
  error?: string
}

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'out')
const dry = process.argv.includes('--dry')

const cases = COUPLES.map((c) => {
  const shortlist = shortlistFor(c.answers)
  const request = designerRequest(c.answers, shortlist)
  return { ...c, shortlist, request, ids: request.shortlist.map((s) => s.id) }
})

async function callModel(client: Anthropic, model: ModelSpec, i: number): Promise<Run> {
  const c = cases[i]
  const base = {
    model: model.id,
    max_tokens: 4000,
    output_config: { effort: 'low' as const, format: { type: 'json_schema' as const, schema: designerSchema(c.ids) } },
    system: SYSTEM,
    messages: [{ role: 'user' as const, content: userContent(c.request) }],
  }
  const started = performance.now()
  try {
    const response = model.fallback
      ? await client.beta.messages.create({ ...base, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })
      : await client.messages.create(base)
    const ms = Math.round(performance.now() - started)
    const inputTokens = response.usage.input_tokens
    const outputTokens = response.usage.output_tokens
    const cost = (inputTokens * model.input + outputTokens * model.output) / 1_000_000
    const block = response.content.find((b) => b.type === 'text')
    let raw: unknown
    try {
      raw = block && block.type === 'text' ? JSON.parse(block.text) : undefined
    } catch {
      raw = undefined
    }
    const result = validateDesign(raw, c.shortlist)
    const names = new Map(c.request.shortlist.map((s) => [s.id, s.name]))
    return {
      couple: i,
      model: model.key,
      ms,
      inputTokens,
      outputTokens,
      cost,
      stop: response.stop_reason ?? 'unknown',
      valid: Boolean(result && result.picks.length === 3),
      picks: (result?.picks ?? []).map((p) => ({ ...p, name: names.get(p.placeId) ?? p.placeId, words: p.why.split(/\s+/).length })),
    }
  } catch (error) {
    const status = error instanceof Anthropic.APIError ? `HTTP ${error.status}` : String(error)
    return { couple: i, model: model.key, ms: Math.round(performance.now() - started), inputTokens: 0, outputTokens: 0, cost: 0, stop: 'error', valid: false, picks: [], error: status }
  }
}

async function pool<T>(jobs: (() => Promise<T>)[], size: number): Promise<T[]> {
  const results: T[] = new Array(jobs.length)
  let next = 0
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < jobs.length) {
        const i = next++
        results[i] = await jobs[i]()
      }
    }),
  )
  return results
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b)
  return s.length ? s[Math.floor(s.length / 2)] : 0
}

interface Row {
  model: string
  valid: string
  errors: number
  median: string
  slowest: string
  over30: number
  perCouple: string
  total: string
}

function summarise(runs: Run[]): Row[] {
  return MODELS.map((m) => {
    const rs = runs.filter((r) => r.model === m.key)
    const total = rs.reduce((a, r) => a + r.cost, 0)
    return {
      model: m.key,
      valid: `${rs.filter((r) => r.valid).length}/${rs.length}`,
      errors: rs.filter((r) => r.error).length,
      median: `${(median(rs.map((r) => r.ms)) / 1000).toFixed(1)}s`,
      slowest: `${(Math.max(0, ...rs.map((r) => r.ms)) / 1000).toFixed(1)}s`,
      over30: rs.flatMap((r) => r.picks).filter((p) => p.words > 30).length,
      perCouple: `$${(total / Math.max(rs.length, 1)).toFixed(4)}`,
      total: `$${total.toFixed(3)}`,
    }
  })
}

const HEADERS = ['Model', 'Valid answers', 'Errors', 'Median time', 'Slowest', 'Reasons over 30 words', 'Cost per couple', 'Cost, this run']
const cells = (r: Row) => [r.model, r.valid, String(r.errors), r.median, r.slowest, String(r.over30), r.perCouple, r.total]

function markdown(rows: Row[]): string {
  return [`| ${HEADERS.join(' | ')} |`, `|${HEADERS.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${cells(r).join(' | ')} |`)].join('\n')
}

function htmlTable(rows: Row[]): string {
  const head = `<tr>${HEADERS.map((h) => `<th>${h}</th>`).join('')}</tr>`
  return `<table>${head}${rows.map((r) => `<tr>${cells(r).map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`
}

function report(runs: Run[], rows: Row[]): string {
  const letters = ['A', 'B', 'C']
  // Rotate the order per couple so no model is always A.
  const order = (i: number) => [0, 1, 2].map((k) => MODELS[(k + i) % 3])
  const key: string[] = []
  const blocks = cases
    .map((c, i) => {
      const models = order(i)
      key.push(`<li>${i + 1}. ${models.map((m, k) => `${letters[k]} = ${m.key}`).join(', ')}</li>`)
      const cols = models
        .map((m, k) => {
          const r = runs.find((x) => x.couple === i && x.model === m.key)
          const body =
            r && r.picks.length
              ? `<ol>${r.picks.map((p) => `<li><strong>${esc(p.name)}</strong><br>${esc(p.why)}</li>`).join('')}</ol>`
              : `<p class="bad">No usable answer${r?.error ? ` (${esc(r.error)})` : ''}</p>`
          return `<section><h3>${letters[k]}</h3>${body}</section>`
        })
        .join('')
      const story = c.request.story ? `“${esc(c.request.story.text)}”` : '<em>No story given</em>'
      const meta = [c.request.words.join(', '), c.request.guests.join(', '), c.request.landscape ?? '', c.request.distance ?? ''].filter(Boolean).join(' · ')
      return `<article><h2>${i + 1}. ${esc(c.label)}</h2><p class="story">${story}</p><p class="meta">${esc(meta)}</p><div class="cols">${cols}</div></article>`
    })
    .join('')

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Designer model test</title>
<style>body{margin:0;background:#F6F5F2;color:#15191D;font:16px/1.5 system-ui,sans-serif}main{max-width:1100px;margin:0 auto;padding:24px 16px}h1{font:600 32px/1.1 Georgia,serif;margin:0 0 8px}h2{font:600 22px Georgia,serif;margin:0}article{background:#fff;border:1px solid #DDE1E3;border-radius:14px;padding:16px;margin:16px 0}.story{font-style:italic;margin:6px 0}.meta{color:#4D5B64;font-size:14px;margin:0 0 10px}.cols{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))}section{border-top:3px solid #15191D;padding-top:6px}h3{margin:0 0 4px}ol{padding-left:20px;margin:0}li{margin-bottom:8px}.bad{color:#6B1C27}details{margin-top:24px}table{border-collapse:collapse;display:block;overflow-x:auto}td,th{border:1px solid #C9CFD3;padding:6px 8px;text-align:left}</style></head><body><main>
<h1>Which designer would you ship?</h1><p>The same 20 made-up couples and the same prompt, answered by three models shown as A, B and C. The order changes from couple to couple. For each couple, note which column you would want a couple to see. Then open the key.</p>
${blocks}
<details><summary>Show the key and the numbers</summary><ul>${key.join('')}</ul>${htmlTable(rows)}</details>
</main></body></html>`
}

async function main(): Promise<void> {
  if (dry) {
    for (const [i, c] of cases.entries()) console.log(`${String(i + 1).padStart(2)}. ${c.label}: ${c.ids.length} places, ${userContent(c.request).length} characters`)
    console.log(`\nDry run: ${cases.length} couples x ${MODELS.length} models = ${cases.length * MODELS.length} calls would be made.`)
    return
  }
  // Cloud sessions withhold ANTHROPIC_API_KEY and set ANTHROPIC_BASE_URL for their own use,
  // so accept WED_API_KEY and always talk to the real API.
  const apiKey = process.env.ANTHROPIC_API_KEY ?? process.env.WED_API_KEY
  if (!apiKey) throw new Error('Set ANTHROPIC_API_KEY or WED_API_KEY to run the eval (or pass --dry).')
  const client = new Anthropic({ apiKey, baseURL: 'https://api.anthropic.com', timeout: 60_000, maxRetries: 2 })
  const jobs = cases.flatMap((_, i) => MODELS.map((m) => () => callModel(client, m, i)))
  const runs = await pool(jobs, 4)
  const rows = summarise(runs)
  mkdirSync(OUT, { recursive: true })
  writeFileSync(join(OUT, 'results.json'), JSON.stringify(runs, null, 2))
  writeFileSync(join(OUT, 'report.html'), report(runs, rows))
  writeFileSync(join(OUT, 'summary.md'), markdown(rows) + '\n')
  console.log(markdown(rows))
}

await main()
