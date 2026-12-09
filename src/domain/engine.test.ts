import { describe, expect, it } from 'vitest'
import type { Answers } from './types'
import { candidates, rankWorlds, suggestPalette, suggestPeople } from './engine'

const amberAndJames: Answers = {
  motif: { kind: 'ring', description: 'Opal, white at the center, wrapped in black' },
  words: ['moody', 'wild', 'fearless'],
  guests: ['kids', 'parent'],
  timing: { planA: { year: 2028, month: 10 } },
  homeRegion: 'us-midwest',
  distance: 'drive',
  landscape: 'cliffs-water',
}

describe('rankWorlds', () => {
  it('puts Storm Lighthouse first for a moody October cliff wedding', () => {
    expect(rankWorlds(amberAndJames)[0].id).toBe('storm-lighthouse')
  })

  it('follows the landscape most strongly', () => {
    expect(rankWorlds({ landscape: 'garden' })[0].id).toBe('garden-romance')
    expect(rankWorlds({ landscape: 'desert', words: ['free'] })[0].id).toBe('desert-moon')
  })
})

describe('candidates', () => {
  it('keeps one place in their own region when a couple says they would fly', () => {
    const answers = { homeRegion: 'us-west', distance: 'fly', landscape: 'desert', words: ['earthy', 'free'] } as const
    const list = candidates(answers)
    // The screen shows the first three of a longer shortlist, so it must hold there too.
    expect(candidates(answers, 8).slice(0, 3).map((c) => c.place.id)).toEqual(list.map((c) => c.place.id))
    expect(list.some((c) => c.place.region === 'us-west')).toBe(true)
    expect(list.some((c) => c.place.region !== 'us-west')).toBe(true)
  })

  it('offers three different places, the drivable one first when they want to stay close', () => {
    const list = candidates(amberAndJames)
    expect(list).toHaveLength(3)
    expect(new Set(list.map((c) => c.place.id)).size).toBe(3)
    expect(list[0].place.id).toBe('split-rock')
    expect(list[0].facts).toContain('A drive from home')
  })

  it('shows the safety note only when kids are coming', () => {
    const fly: Answers = { ...amberAndJames, distance: 'fly' }
    const withNote = candidates(fly).find((c) => c.place.kidNote)
    expect(withNote?.warning).toBe(withNote?.place.kidNote)
    const noKids = candidates({ ...fly, guests: ['just-us'] }).find((c) => c.place.id === withNote?.place.id)
    expect(noKids?.warning).toBeUndefined()
  })

  it('still offers three when nothing is answered', () => {
    expect(candidates({})).toHaveLength(3)
  })
})

describe('suggestPalette', () => {
  it('starts from the colours in their own words', () => {
    const { palette, fromWords } = suggestPalette(amberAndJames)
    expect(palette).toHaveLength(5)
    expect(fromWords).toBe(2)
    expect(palette.slice(0, 2).map((s) => s.name)).toEqual(['Storm white', 'Black diamond'])
  })

  it('never repeats a colour', () => {
    const { palette } = suggestPalette({ motif: { kind: 'words', description: 'white snow and black jet' }, landscape: 'cliffs-water' })
    expect(new Set(palette.map((s) => s.hex)).size).toBe(palette.length)
  })
})

describe('suggestPeople', () => {
  it('gives kids and a parent a part, with names left blank', () => {
    const people = suggestPeople(['kids', 'parent'])
    expect(people.map((p) => p.role)).toEqual(['Carries the rings', 'Stands with you', 'Witness, and the first hug after'])
    expect(people.every((p) => p.name === '')).toBe(true)
    expect(suggestPeople(['just-us'])).toEqual([])
  })
})
