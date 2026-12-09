import { describe, expect, it } from 'vitest'
import { buildBoard } from './board'
import { getWorld } from './worlds'

describe('buildBoard', () => {
  it('starts empty', () => {
    const board = buildBoard({})
    expect(board.filledCount).toBe(0)
    expect(board.palette).toEqual([])
    expect(board.line).toBeUndefined()
  })

  it('fills tiles as answers come in', () => {
    const board = buildBoard({
      motif: { kind: 'ring', description: 'Opal, white at the center, wrapped in black' },
      people: [{ name: 'Emily', role: 'Carries the rings', age: 7 }],
    })
    expect(board.tiles.motif).toBe(true)
    expect(board.tiles.people).toBe(true)
    expect(board.tiles.colours).toBe(false)
    expect(board.filledCount).toBe(2)
  })

  it('does not count a blank motif', () => {
    expect(buildBoard({ motif: { kind: 'ring', description: '   ' } }).tiles.motif).toBe(false)
  })

  it("uses the world's palette and line until the couple sets their own", () => {
    const world = getWorld('storm-lighthouse')
    const fromWorld = buildBoard({ worldId: 'storm-lighthouse' })
    expect(fromWorld.palette).toEqual(world.palette)
    expect(fromWorld.line).toBe(world.closingLine)

    const own = [{ name: 'Opal', hex: '#F6F5F2' }]
    const custom = buildBoard({ worldId: 'storm-lighthouse', palette: own, line: 'Simul, tempestas sumus.' })
    expect(custom.palette).toEqual(own)
    expect(custom.line).toBe('Simul, tempestas sumus.')
  })
})
