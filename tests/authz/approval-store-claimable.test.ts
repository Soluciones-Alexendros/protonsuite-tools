/**
 * Tests de las ramas de emparejamiento de `ApprovalStore.findClaimable`.
 *
 * Un permiso solo vale para la MISMA huella, el MISMO actor y la MISMA sesión,
 * y solo mientras esté vivo. Aquí se comprueba cada filtro por separado y que,
 * entre varias solicitudes válidas, se elige la más reciente.
 */
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ApprovalStore, canonicalize } from '../../src/authz/approval-store.js'

const BASE = Date.parse('2026-01-01T00:00:00.000Z')

let dir: string
let clock: { ms: number; now: () => Date }

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'approval-claimable-'))
  clock = { ms: BASE, now: () => new Date(clock.ms) }
})

afterEach(() => {
  rmSync(dir, { recursive: true, force: true })
})

function createApproved(store: ApprovalStore, actor = 'alex', sessionId = 's1') {
  const request = store.createRequest({
    toolId: 'proton_send_email',
    effectClass: 'write',
    scopes: ['mailbox'],
    actor,
    sessionId,
    args: { to: ['x@proton.me'] },
  })
  store.approve(request.id, 'operator')
  return request
}

describe('canonicalize', () => {
  it('serializa undefined como null', () => {
    expect(canonicalize(undefined)).toBe('null')
  })

  it('ordena las claves para que el orden no cambie la huella', () => {
    expect(canonicalize({ b: 1, a: 2 })).toBe('{"a":2,"b":1}')
    expect(canonicalize({ a: 2, b: 1 })).toBe('{"a":2,"b":1}')
  })
})

describe('findClaimable · filtros', () => {
  it('descarta la aprobación cuando el actor no coincide', () => {
    const store = new ApprovalStore({ dir, now: clock.now })
    const request = createApproved(store)

    expect(store.findClaimable(request.binding, 'otro', 's1')).toBeNull()
    expect(store.findClaimable(request.binding, 'alex', 's1')).toBe(request.id)
  })

  it('descarta la aprobación cuando la sesión no coincide', () => {
    const store = new ApprovalStore({ dir, now: clock.now })
    const request = createApproved(store)

    expect(store.findClaimable(request.binding, 'alex', 'otra-sesion')).toBeNull()
  })

  it('descarta la aprobación caducada', () => {
    const store = new ApprovalStore({ dir, ttlMs: 1000, now: clock.now })
    const request = createApproved(store)

    clock.ms = BASE + 2000
    expect(store.findClaimable(request.binding, 'alex', 's1')).toBeNull()
  })

  it('elige la solicitud válida más reciente entre varias', () => {
    const store = new ApprovalStore({ dir, now: clock.now })
    const first = createApproved(store)
    clock.ms = BASE + 1000
    const second = createApproved(store)

    expect(store.findClaimable(first.binding, 'alex', 's1')).toBe(second.id)
  })
})
