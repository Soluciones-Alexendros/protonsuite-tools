/**
 * `parseBridgeConfig`: valores por defecto y CA opcional.
 *
 * Sin `PROTON_MAIL_FROM` ni `PROTON_BRIDGE_USER` el remitente queda vacío (se
 * valida después); con `PROTON_BRIDGE_CA_PATH` la ruta solo aparece cuando
 * existe, para no activar TLS custom con una cadena vacía.
 */
import { describe, expect, it } from 'vitest'
import { parseBridgeConfig } from '../../src/config/bridge.js'

describe('parseBridgeConfig', () => {
  it('deja el remitente vacío cuando no hay usuario ni PROTON_MAIL_FROM', () => {
    const cfg = parseBridgeConfig({})
    expect(cfg.user).toBe('')
    expect(cfg.from).toBe('')
    expect(cfg.host).toBe('127.0.0.1')
    expect(cfg).not.toHaveProperty('caPath')
  })

  it('incluye caPath solo cuando la variable está definida', () => {
    const cfg = parseBridgeConfig({
      PROTON_MAIL_FROM: 'yo@proton.me',
      PROTON_BRIDGE_CA_PATH: '/etc/proton/ca.pem',
    })
    expect(cfg.from).toBe('yo@proton.me')
    expect(cfg.caPath).toBe('/etc/proton/ca.pem')
  })
})
