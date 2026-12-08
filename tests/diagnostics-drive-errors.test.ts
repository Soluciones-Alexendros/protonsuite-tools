/**
 * `diagnoseDrive` ante fallos que no son `Error`.
 *
 * `execFileSync` puede lanzar valores que no son instancias de `Error` (por
 * ejemplo desde un shim o un test). El diagnóstico debe serializarlos igual en
 * vez de romper con "Cannot read properties of ...".
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const hoisted = vi.hoisted(() => ({
  execFileSync: vi.fn(),
  execFile: vi.fn(),
}))

vi.mock('node:child_process', () => ({
  execFileSync: hoisted.execFileSync,
  execFile: hoisted.execFile,
}))

import { diagnoseDrive } from '../src/diagnostics.js'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('diagnoseDrive · errores no-Error', () => {
  it('serializa un lanzamiento textual del CLI', async () => {
    hoisted.execFileSync.mockImplementation(() => {
      throw 'ejecutable roto'
    })

    const result = await diagnoseDrive('/bin/roto')

    expect(result.cli.ok).toBe(false)
    expect(result.cli.error).toBe('proton-drive CLI not found: ejecutable roto')
    expect(result.auth).toBeUndefined()
  })

  it('propaga el error de auth status cuando el comando falla', async () => {
    hoisted.execFileSync.mockReturnValue('proton-drive 1.0.0\n')
    hoisted.execFile.mockImplementation((_bin, _args, _opts, cb) => {
      cb(new Error('not logged in'))
    })

    const result = await diagnoseDrive('/usr/bin/proton-drive')

    expect(result.cli.ok).toBe(true)
    expect(result.auth).toEqual({ ok: false, error: 'not logged in' })
  })
})
