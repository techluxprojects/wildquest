import { Howl, Howler } from 'howler'
import { chapters, EPILOGUE_LINES } from './campaign'
import { defaults } from './storage'

export const settings = { ...defaults }
const effects = new Map<string, Howl>()
let score: Howl | undefined,
  line: Howl | undefined,
  current = -1,
  speaking = false,
  danger = false
let combat: Howl | undefined, forest: Howl | undefined
const url = (name: string) => import.meta.env.BASE_URL + 'audio/' + name + '.mp3'

/** Procedural Web Audio effects for metallic latches, rockfall rumbles & impacts without external assets. */
function synthEffect(kind: 'metal' | 'rumble' | 'impact', pan = 0, gain = 1) {
  const ctx = Howler.ctx
  if (!ctx || !settings.sfx || !Howler.volume()) return
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  const now = ctx.currentTime
  const out = ctx.createGain()
  const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null
  const vol = Math.max(0.01, settings.sfx * 0.48 * gain)
  if (panner) {
    panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), now)
    out.connect(panner)
    panner.connect(ctx.destination)
  } else {
    out.connect(ctx.destination)
  }

  if (kind === 'metal') {
    for (const [freq, dur, delay] of [
      [520, 0.22, 0],
      [1180, 0.16, 0.04],
      [790, 0.28, 0.12],
    ]) {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, now + delay)
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + delay + dur)
      g.gain.setValueAtTime(vol * 0.45, now + delay)
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur)
      osc.connect(g)
      g.connect(out)
      osc.start(now + delay)
      osc.stop(now + delay + dur)
    }
  } else {
    const dur = kind === 'rumble' ? 0.9 : 0.34
    const len = Math.floor(ctx.sampleRate * dur)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = buf.getChannelData(0)
    let lp = 0
    for (let i = 0; i < len; i++) {
      lp = lp * 0.88 + (Math.random() * 2 - 1) * 0.12
      data[i] = lp * 2.4
    }
    const src = ctx.createBufferSource()
    src.buffer = buf
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(kind === 'rumble' ? 140 : 240, now)
    out.gain.setValueAtTime(vol * (kind === 'rumble' ? 0.7 : 0.85), now)
    out.gain.exponentialRampToValueAtTime(0.001, now + dur)
    src.connect(filter)
    filter.connect(out)
    src.start(now)
  }
}

export function effect(name: string, rate = 1, pan = 0, distance = 0) {
  if (!settings.sfx) return
  const atten = distance > 0 ? Math.max(0.15, 1 - distance / 28) : 1
  if (name === 'metal' || name === 'rumble' || name === 'impact') {
    synthEffect(name, pan, atten)
    return
  }
  if (name === 'whoosh') name = 'knife'
  let clip = effects.get(name)
  if (!clip) {
    clip = new Howl({ src: [url(name)], volume: settings.sfx * (name === 'step' ? 0.23 : 0.65) })
    effects.set(name, clip)
  }
  const id = clip.play()
  clip.rate(rate, id)
  clip.volume(settings.sfx * (name === 'step' ? 0.23 : 0.65) * atten, id)
  if (pan) clip.stereo(Math.max(-1, Math.min(1, pan)), id)
}
export function mix() {
  score?.volume(settings.music * (speaking ? 0.3 : danger ? 0.22 : 1))
  combat?.volume(danger && !speaking ? settings.music * 0.8 : 0)
  forest?.volume([0, 1, 2, 3, 4, 5, 7, 8, 9, 10].includes(current) ? settings.sfx * 0.25 : 0)
  line?.volume(settings.voice)
  effects.forEach((clip, name) => clip.volume(settings.sfx * (name === 'step' ? 0.23 : 0.65)))
  if (speechSynthesisAvailable() && !settings.voice) window.speechSynthesis.cancel()
}
export function tension(value: boolean) {
  if (danger !== value) {
    danger = value
    if (danger && !combat) combat = new Howl({ src: [url('combat')], loop: true, volume: 0 })
    if (danger && !combat?.playing()) combat?.play()
    const target = settings.music * (speaking ? 0.3 : danger ? 0.22 : 1)
    score?.fade(score.volume(), target, 650)
    combat?.fade(combat.volume(), danger && !speaking ? settings.music * 0.8 : 0, 650)
  }
}
export function music(stage: number) {
  tension(false)
  if (!forest) {
    forest = new Howl({ src: [url('jungle')], loop: true, volume: settings.sfx * 0.25 })
    forest.play()
  }
  if (current === stage && score) {
    if (!score.playing()) score.play()
    return
  }
  score?.unload()
  current = stage
  const track = chapters[stage]?.audioTrack ?? 1
  score = new Howl({ src: [url('music-' + track)], loop: true, volume: settings.music })
  mix()
  score.play()
}
const speechSynthesisAvailable = () => typeof window !== 'undefined' && 'speechSynthesis' in window
export function stopLine() {
  line?.unload()
  line = undefined
  if (speechSynthesisAvailable()) window.speechSynthesis.cancel()
  speaking = false
  mix()
}
export function voice(stage: number,closing?:number) {
  stopLine()
  if (!settings.voice) return
  speaking = true
  const done = () => {
    speaking = false
    mix()
  }
  const fallback = () => {
    if (!speaking) return
    if (!speechSynthesisAvailable()) return done()
    const u = new SpeechSynthesisUtterance(closing===undefined?chapters[stage].voice:EPILOGUE_LINES[closing].line)
    u.lang = 'en-US'
    u.volume = settings.voice
    u.pitch = stage === 4 ? 0.78 : 1
    u.onend = done
    u.onerror = done
    window.speechSynthesis.speak(u)
  }
  const vTrack = closing===undefined?chapters[stage].voiceTrack:16+closing
  line = new Howl({
    src: [url('voice-' + vTrack)],
    volume: settings.voice,
    onend: done,
    onloaderror: fallback,
  })
  mix()
  line.play()
}
