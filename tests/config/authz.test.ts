/**
 * Tests de `src/config/authz.ts`.
 *
 * Cubre el directorio de aprobaciones leído del entorno sin validar el resto
 * de la configuración (`approvalDirFromEnv`) y la variante por variables de
 * entorno (`parseAuthzConfig`), incluidas las listas CSV no vacías.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  approvalDirFromEnv,
  DEFAULT_APPROVAL_DIR,
  parseAuthzConfig,
} from '../../src/config/authz.js'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('approvalDirFromEnv', () => {
  it('usa el directorio por defecto cuando no hay variable ni entorno', () => {
    vi.stubEnv('AUTHZ_APPROVAL_DIR', '')
    delete process.env['AUTHZ_APPROVAL_DIR']
    expect(approvalDirFromEnv()).toBe(DEFAULT_APPROVAL_DIR)
    expect(approvalDirFromEnv({})).toBe(DEFAULT_APPROVAL_DIR)
  })

  it('respeta AUTHZ_APPROVAL_DIR del entorno recibido', () => {
    expect(approvalDirFromEnv({ AUTHZ_APPROVAL_DIR: '/tmp/aprobaciones' })).toBe(
      '/tmp/aprobaciones',
    )
  })
})

describe('parseAuthzConfig', () => {
  it('rellena los valores seguros cuando el entorno está vacío', () => {
    const cfg = parseAuthzConfig({})
    expect(cfg.mode).toBe('enforce')
    expect(cfg.actor).toBe('operator')
    expect(cfg.approvalDir).toBe(DEFAULT_APPROVAL_DIR)
    expect(cfg.journalFile).toBe('logs/authz.jsonl')
    expect(cfg).not.toHaveProperty('allow')
    expect(cfg).not.toHaveProperty('requireApproval')
  })

  it('incluye allow y requireApproval cuando las listas CSV no están vacías', () => {
    const cfg = parseAuthzConfig({
      AUTHZ_ALLOW: 'read,write',
      AUTHZ_REQUIRE_APPROVAL: 'admin',
      AUTHZ_MODE: 'observe',
      AUTHZ_ACTOR: 'alex',
    })
    expect(cfg.mode).toBe('observe')
    expect(cfg.actor).toBe('alex')
    expect(cfg.allow).toEqual(['read', 'write'])
    expect(cfg.requireApproval).toEqual(['admin'])
  })
})
