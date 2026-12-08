/**
 * `parsePassConfig`: resolución del storeDir según backend.
 *
 * Con `gopass` manda `GOPASS_STORE_DIR` y, si falta, el store de `pass`; sin
 * ninguno de los dos se usa el directorio por defecto.
 */
import { describe, expect, it } from 'vitest'
import { parsePassConfig } from '../../src/config/pass.js'

describe('parsePassConfig · storeDir', () => {
  it('usa GOPASS_STORE_DIR como preferente con backend gopass', () => {
    const cfg = parsePassConfig({
      PROTON_PASS_BACKEND: 'gopass',
      GOPASS_STORE_DIR: '/tmp/gopass',
      PROTON_PASS_STORE_DIR: '/tmp/pass',
    })
    expect(cfg.backend).toBe('gopass')
    expect(cfg.storeDir).toBe('/tmp/gopass')
  })

  it('cae a PROTON_PASS_STORE_DIR o al directorio por defecto', () => {
    expect(
      parsePassConfig({ PROTON_PASS_BACKEND: 'gopass', PROTON_PASS_STORE_DIR: '/tmp/pass' })
        .storeDir,
    ).toBe('/tmp/pass')
    expect(parsePassConfig({ PROTON_PASS_BACKEND: 'gopass' }).storeDir).toBe(
      '~/.password-store',
    )
  })
})
