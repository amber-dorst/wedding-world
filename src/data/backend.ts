import { type CloudConfig, cloudConfig } from './config'
import { accountRepository } from './accountRepository'
import { deviceRepository } from './deviceRepository'
import type { AuthService, BoardRepository } from './repository'

/** What the app can reach: always the device; an account service when one is configured. */
export interface Backend {
  device: BoardRepository
  auth?: AuthService
  account?: BoardRepository
}

export async function loadBackend(config: CloudConfig | undefined = cloudConfig()): Promise<Backend> {
  const device = deviceRepository()
  if (!config) return { device }
  try {
    const { supabaseAuth, supabaseBoards, supabaseClient } = await import('./supabase')
    const sb = await supabaseClient(config)
    return { device, auth: supabaseAuth(sb), account: accountRepository(supabaseBoards(sb)) }
  } catch {
    // Offline or blocked: keep working on the device.
    return { device }
  }
}

/** After sign-in, boards made on this device move into the account. A board is removed here only once it is stored there. */
export async function moveDeviceBoards(device: BoardRepository, account: BoardRepository): Promise<number> {
  let moved = 0
  for (const board of await device.all()) {
    await account.save(board)
    await device.remove(board.id)
    moved++
  }
  return moved
}
