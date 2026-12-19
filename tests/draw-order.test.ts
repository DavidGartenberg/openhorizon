import { it, expect } from 'vitest'
import { SKY_DRAW_ORDER } from '../src/render/sky'
import { SEA_DRAW_ORDER } from '../src/render/ocean'

// Opaque draw order land → sea → sky lets the depth buffer reject hidden sea
// and sky pixels before their shaders run. Terrain rings use their zoom
// (≤ 20) as renderOrder; airport ground paint uses 20–22.
it('draws the sea after the land and the sky after everything opaque', () => {
  expect(SEA_DRAW_ORDER).toBeGreaterThan(22)
  expect(SKY_DRAW_ORDER).toBeGreaterThan(SEA_DRAW_ORDER)
})
