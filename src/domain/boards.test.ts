import { describe, expect, it } from 'vitest'
import { NORTH_SHORE } from '../test/fixtures'
import { boardTitle, exportDocument, reviveSavedBoard, sortBoards } from './boards'

describe('saved boards', () => {
  it('are titled by place, then world', () => {
    expect(boardTitle(NORTH_SHORE)).toBe('Split Rock Lighthouse')
    expect(boardTitle({ worldId: 'desert-moon' })).toMatch(/Desert/)
    expect(boardTitle({})).toBe('A board in progress')
  })

  it('revive only with a safe id, and clean their answers', () => {
    expect(reviveSavedBoard({ id: '../x' })).toBeUndefined()
    const b = reviveSavedBoard({ id: 'abc', answers: { worldId: 'nope', line: 'Hi' }, createdAt: 'yesterday' })
    expect(b?.answers).toEqual({ line: 'Hi' })
    expect(b?.createdAt).toBe('1970-01-01T00:00:00.000Z')
  })

  it('sort newest first and export as one document', () => {
    const sorted = sortBoards([{ updatedAt: '2026-01-01T00:00:00Z' }, { updatedAt: '2026-05-01T00:00:00Z' }])
    expect(sorted[0].updatedAt).toBe('2026-05-01T00:00:00Z')
    const doc = JSON.parse(exportDocument([], '2026-12-09T00:00:00Z'))
    expect(doc).toMatchObject({ app: 'Wedding Worlds', format: 1, boards: [] })
  })
})
