import * as T from 'three'
import { rng } from './terrain'

export type TerrainMaps = {
  map: T.DataTexture
  bumpMap: T.DataTexture
  roughnessMap: T.DataTexture
}

function configureTexture(tex: T.DataTexture, rx: number, ry: number, srgb = false) {
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.repeat.set(rx, ry)
  if (srgb) tex.colorSpace = T.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/**
 * Tileable albedo grain, bump height, and roughness variation for terrain.
 * Gives wet sand, packed earth, mossy banks, and temple flagstones distinct PBR response.
 */
export function createTerrainMaps(stage: number, isWet: boolean, hasTiles = false): TerrainMaps {
  const r = rng(9473 + stage)
  const n = 256
  const colorBytes = new Uint8Array(n * n * 4)
  const bumpBytes = new Uint8Array(n * n * 4)
  const roughBytes = new Uint8Array(n * n * 4)

  const gridSize = 64
  const grit = Array.from({ length: gridSize * gridSize }, () => r())
  const raw = (x: number, y: number) => grit[(x & 63) + (y & 63) * gridSize] - 0.5
  const sample = (x: number, y: number, period: number) => {
    const fx = x / period
    const fy = y / period
    const ix = Math.floor(fx)
    const iy = Math.floor(fy)
    const tx = fx - ix
    const ty = fy - iy
    const ux = tx * tx * (3 - 2 * tx)
    const uy = ty * ty * (3 - 2 * ty)
    const a = raw(ix, iy)
    const b = raw(ix + 1, iy)
    const c = raw(ix, iy + 1)
    const d = raw(ix + 1, iy + 1)
    return (a * (1 - ux) + b * ux) * (1 - uy) + (c * (1 - ux) + d * ux) * uy
  }

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4
      const fine = (r() - 0.5) * 0.065
      const mid = sample(x, y, 8) * 0.34 + sample(x, y, 16) * 0.28
      const macro = sample(x, y, 32) * 0.2

      let lum = 0.93 + fine + mid * 0.18 + macro * 0.12
      let bump = 0.5 + fine * 0.9 + mid * 0.65 + macro * 0.32
      let rough = (isWet ? 0.62 : 0.89) + macro * 0.2 - mid * 0.12

      if (r() < 0.011) {
        lum *= 0.78
        bump -= 0.14
        rough += 0.06
      }

      if (hasTiles) {
        const tx = (x + ((y >> 6) % 2) * 32) % 64
        const ty = y % 64
        const d = Math.min(tx, ty)
        if (d === 0) {
          lum *= 0.58
          bump = 0.16
          rough = 0.96
        } else if (d < 2) {
          lum *= 1.07
          bump = 0.8
          rough = isWet ? 0.52 : 0.78
        } else {
          const tileVar = raw(x >> 6, y >> 6) * 0.06
          lum += tileVar
          bump += tileVar * 0.35
          rough -= tileVar * 0.2
        }
        if (stage === 11 && Math.min(x % 128, y % 128) === 3) {
          lum *= 0.7
          bump = 0.22
          rough = 0.36 // subtle metallic inlay groove in the Heart chamber
        }
      }

      const cVal = Math.max(0, Math.min(255, Math.round(lum * 255)))
      const bVal = Math.max(0, Math.min(255, Math.round(bump * 255)))
      const rVal = Math.max(40, Math.min(255, Math.round(rough * 255)))

      colorBytes[i] = colorBytes[i + 1] = colorBytes[i + 2] = cVal
      colorBytes[i + 3] = 255
      bumpBytes[i] = bumpBytes[i + 1] = bumpBytes[i + 2] = bVal
      bumpBytes[i + 3] = 255
      roughBytes[i] = roughBytes[i + 1] = roughBytes[i + 2] = rVal
      roughBytes[i + 3] = 255
    }
  }

  return {
    map: configureTexture(new T.DataTexture(colorBytes, n, n), 12, 20, true),
    bumpMap: configureTexture(new T.DataTexture(bumpBytes, n, n), 12, 20),
    roughnessMap: configureTexture(new T.DataTexture(roughBytes, n, n), 12, 20),
  }
}

export type MicroMaps = {
  stoneBump: T.DataTexture
  woodBump: T.DataTexture
  metalBump: T.DataTexture
  dispose: () => void
}

/** Shared procedural microtexture bump maps for distinct PBR surface families. */
export function createMicroMaps(): MicroMaps {
  const n = 128
  const stone = new Uint8Array(n * n * 4)
  const wood = new Uint8Array(n * n * 4)
  const metal = new Uint8Array(n * n * 4)
  const r = rng(4409)
  const grid = Array.from({ length: 32 * 32 }, () => r())
  const g = (x: number, y: number) => grid[(x & 31) + (y & 31) * 32]

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4

      // Pitted porous stone
      const s = 0.5 + (g(x >> 2, y >> 2) - 0.5) * 0.65 + (g(x >> 3, y >> 3) - 0.5) * 0.4 + (r() - 0.5) * 0.22
      const sv = Math.max(0, Math.min(255, Math.round(s * 255)))
      stone[i] = stone[i + 1] = stone[i + 2] = sv
      stone[i + 3] = 255

      // Directional fibrous wood grain
      const warp = Math.sin(y * 0.14 + g(x >> 4, y >> 4) * 3.1) * 0.22
      const w = 0.5 + Math.sin((x * 0.48 + warp) * 2.2) * 0.24 + (g(x >> 2, y >> 4) - 0.5) * 0.28 + (r() - 0.5) * 0.08
      const wv = Math.max(0, Math.min(255, Math.round(w * 255)))
      wood[i] = wood[i + 1] = wood[i + 2] = wv
      wood[i + 3] = 255

      // Fine brushed metallic streaks
      const streak = g(0, y) * 0.5 + g(x >> 4, y) * 0.35 + (r() - 0.5) * 0.15
      const mv = Math.max(0, Math.min(255, Math.round((0.35 + streak * 0.45) * 255)))
      metal[i] = metal[i + 1] = metal[i + 2] = mv
      metal[i + 3] = 255
    }
  }

  const stoneBump = configureTexture(new T.DataTexture(stone, n, n), 2, 2)
  const woodBump = configureTexture(new T.DataTexture(wood, n, n), 1, 2)
  const metalBump = configureTexture(new T.DataTexture(metal, n, n), 2, 2)

  return {
    stoneBump,
    woodBump,
    metalBump,
    dispose() {
      stoneBump.dispose()
      woodBump.dispose()
      metalBump.dispose()
    },
  }
}

let cachedShadowTex: T.CanvasTexture | null = null

/** Soft radial contact-shadow texture for grounding characters and props. */
export function getContactShadowTexture(): T.CanvasTexture {
  if (cachedShadowTex) return cachedShadowTex
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(6, 12, 10, 0.56)')
  grad.addColorStop(0.45, 'rgba(6, 12, 10, 0.28)')
  grad.addColorStop(0.8, 'rgba(6, 12, 10, 0.06)')
  grad.addColorStop(1, 'rgba(6, 12, 10, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new T.CanvasTexture(canvas)
  tex.needsUpdate = true
  cachedShadowTex = tex
  return tex
}

/** Shared sun direction normalized vector matching the sky dome halo. */
export const SKY_SUN_DIR = new T.Vector3(0.38, 0.34, -0.9).normalize()
