import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { shortlistFor } from '../domain/designer'
import type { Answers } from '../domain/types'
import { NORTH_SHORE } from '../test/fixtures'
import { askDesigner, designerEndpoint } from './client'
import { useDesigner } from './useDesigner'

const endpoint = { url: 'https://x.test/functions/v1/designer', anonKey: 'anon' }
const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }))

describe('designer client', () => {
  it('is off unless explicitly switched on', () => {
    const cloud = { VITE_SUPABASE_URL: 'https://p.supabase.co', VITE_SUPABASE_ANON_KEY: 'k' }
    expect(designerEndpoint(cloud)).toBeUndefined()
    expect(designerEndpoint({ ...cloud, VITE_DESIGNER: 'on' })?.url).toBe('https://p.supabase.co/functions/v1/designer')
    expect(designerEndpoint({ VITE_DESIGNER: 'on' })).toBeUndefined()
  })

  it('returns nothing on errors and timeouts', async () => {
    expect(await askDesigner(endpoint, { version: 1 } as never, () => json({}, 500))).toBeUndefined()
    expect(await askDesigner(endpoint, { version: 1 } as never, () => Promise.reject(new Error('offline')))).toBeUndefined()
    const hang: typeof fetch = (_u, init) => new Promise((_r, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('aborted'))))
    expect(await askDesigner(endpoint, { version: 1 } as never, hang, 20)).toBeUndefined()
  })
})

function Probe({ answers, fetchImpl }: { answers: Answers; fetchImpl: typeof fetch }) {
  const d = useDesigner(answers, endpoint, fetchImpl)
  return (
    <p data-testid="out">
      {d.source}:{d.loading ? 'loading' : 'done'}:{d.candidates.map((c) => c.place.id).join(',')}:{d.candidates[0]?.why ?? ''}
    </p>
  )
}

describe('useDesigner', () => {
  const ids = shortlistFor(NORTH_SHORE).map((c) => c.place.id)
  const idsFor = (words: string[]) => shortlistFor({ ...NORTH_SHORE, words }).map((c) => c.place.id)

  it("shows the scripted three, then the designer's picks", async () => {
    const fetchImpl = vi.fn(() => json({ picks: [{ placeId: ids[5], why: 'Wild water, like you said.' }] }))
    render(<Probe answers={{ ...NORTH_SHORE, placeId: undefined, words: ['wild'] }} fetchImpl={fetchImpl as unknown as typeof fetch} />)
    expect(screen.getByTestId('out').textContent).toMatch(/^scripted:loading:/)
    await waitFor(() => expect(screen.getByTestId('out').textContent).toBe(`designer:done:${ids[5]}:Wild water, like you said.`))
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  it('keeps the scripted places when the designer sends something unusable', async () => {
    render(<Probe answers={{ ...NORTH_SHORE, placeId: undefined, words: ['quiet'] }} fetchImpl={(() => json({ picks: [{ placeId: 'atlantis', why: 'x' }] })) as typeof fetch} />)
    await waitFor(() => expect(screen.getByTestId('out').textContent).toBe(`scripted:done:${idsFor(['quiet']).slice(0, 3).join(',')}:`))
  })

  it('never hides a place the couple already picked', async () => {
    const answers = { ...NORTH_SHORE, words: ['free'], placeId: ids[0] }
    render(<Probe answers={answers} fetchImpl={(() => json({ picks: [{ placeId: ids[6], why: 'Yes.' }] })) as typeof fetch} />)
    await waitFor(() => expect(screen.getByTestId('out').textContent).toContain(`designer:done:${ids[6]},${ids[0]}`))
  })
})
