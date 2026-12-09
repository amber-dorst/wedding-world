import { beforeEach, describe, expect, it } from 'vitest'
import type { SavedBoard } from '../domain/boards'
import { NORTH_SHORE } from '../test/fixtures'
import { fakeTable } from '../test/fakes'
import { accountRepository } from './accountRepository'
import { moveDeviceBoards } from './backend'
import { cloudConfig } from './config'
import { BOARDS_KEY, deviceRepository } from './deviceRepository'
import type { BoardRepository } from './repository'

const board = (id: string, updatedAt = '2026-02-01T00:00:00.000Z'): SavedBoard => ({
  id,
  answers: NORTH_SHORE,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt,
})

function contract(name: string, make: () => BoardRepository) {
  describe(`${name} repository`, () => {
    let repo: BoardRepository
    beforeEach(() => {
      localStorage.clear()
      repo = make()
    })

    it('saves, lists newest first, gets and removes', async () => {
      await repo.save(board('a', '2026-02-01T00:00:00.000Z'))
      await repo.save(board('b', '2026-03-01T00:00:00.000Z'))
      const list = await repo.list()
      expect(list.map((b) => b.id)).toHaveLength(2)
      expect(list[0].title).toBe('Split Rock Lighthouse')
      expect((await repo.get('a'))?.answers.placeId).toBe('split-rock')
      await repo.remove('a')
      expect(await repo.get('a')).toBeUndefined()
      expect(await repo.list()).toHaveLength(1)
    })

    it('replaces a board saved again under the same id', async () => {
      await repo.save(board('a'))
      await repo.save({ ...board('a'), answers: { ...NORTH_SHORE, line: 'Changed' } })
      expect(await repo.list()).toHaveLength(1)
      expect((await repo.get('a'))?.answers.line).toBe('Changed')
    })

    it('deletes everything', async () => {
      await repo.save(board('a'))
      await repo.save(board('b'))
      await repo.removeAll()
      expect(await repo.all()).toEqual([])
    })
  })
}

contract('device', () => deviceRepository())
contract('account', () => accountRepository(fakeTable()))

describe('device storage', () => {
  it('ignores damaged saved data', async () => {
    localStorage.setItem(BOARDS_KEY, '{not json')
    expect(await deviceRepository().list()).toEqual([])
    localStorage.setItem(BOARDS_KEY, JSON.stringify([{ id: 'bad id!' }, board('ok')]))
    expect((await deviceRepository().list()).map((b) => b.id)).toEqual(['ok'])
  })

  it('keeps the first created date', async () => {
    localStorage.clear()
    const repo = deviceRepository()
    await repo.save(board('a'))
    await repo.save({ ...board('a'), createdAt: '2027-01-01T00:00:00.000Z' })
    expect((await repo.get('a'))?.createdAt).toBe('2026-01-01T00:00:00.000Z')
  })
})

describe('moving device boards into an account', () => {
  it('copies each board, then removes it from the device', async () => {
    localStorage.clear()
    const device = deviceRepository()
    const table = fakeTable()
    const account = accountRepository(table)
    await device.save(board('a'))
    await device.save(board('b'))
    expect(await moveDeviceBoards(device, account)).toBe(2)
    expect(await device.all()).toEqual([])
    expect(table.rows.map((r) => r.id).sort()).toEqual(['a', 'b'])
  })

  it('keeps the device copy when the account refuses', async () => {
    localStorage.clear()
    const device = deviceRepository()
    await device.save(board('a'))
    const broken = { ...accountRepository(fakeTable()), save: async () => Promise.reject(new Error('offline')) }
    await expect(moveDeviceBoards(device, broken)).rejects.toThrow('offline')
    expect(await device.all()).toHaveLength(1)
  })
})

describe('cloudConfig', () => {
  it('is off unless both values are set to something sensible', () => {
    expect(cloudConfig({})).toBeUndefined()
    expect(cloudConfig({ VITE_SUPABASE_URL: 'https://x.supabase.co' })).toBeUndefined()
    expect(cloudConfig({ VITE_SUPABASE_URL: 'ftp://x', VITE_SUPABASE_ANON_KEY: 'k' })).toBeUndefined()
    expect(cloudConfig({ VITE_SUPABASE_URL: 'https://x.supabase.co', VITE_SUPABASE_ANON_KEY: 'k' })).toEqual({ url: 'https://x.supabase.co', anonKey: 'k' })
  })
})
