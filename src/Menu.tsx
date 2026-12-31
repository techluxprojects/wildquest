import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Download,
  Film,
  FolderOpen,
  Maximize,
  Minimize,
  Play,
  Settings2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { chapters, missionCount, endings, muralIndexForStage } from './campaign'
import { game as g, emit, exportSlot, importSlot, saveSettings, start, objective } from './story'
import { settings, music } from './sound'
import { Howler } from 'howler'

export const pad = (n: number) => String(n).padStart(2, '0')
export const duration = (t: number) => Math.floor(t / 60) + 'm ' + pad(Math.floor(t % 60)) + 's'
export function Emblem({ small = false }: { small?: boolean }) {
  return (
    <svg className={small ? 'emblem small' : 'emblem'} viewBox="0 0 240 60" fill="none" stroke="currentColor">
      <path d="M0 30H82M158 30H240M63 30l6-3h18m66 0h18l6 3M70 30l6 3h11m66 0h11l6-3" />
      <circle cx={120} cy={30} r={19} />
      <circle cx={120} cy={30} r={16} strokeDasharray="1 3.18" />
      {[0, 90, 180, 270].map((a) => (
        <g transform={'rotate(' + a + ' 120 30)'} key={a}>
          <path d="M120 2L126 24L120 30L114 24Z" />
          <path d="M120 2L120 30L114 24Z" fill="currentColor" />
          <path d="M128 22L133 17L130 23Z" fill="currentColor" />
        </g>
      ))}
      <circle cx="120" cy="30" r="4" fill="#14271c" />
    </svg>
  )
}
const controls = [
  ['W A S D', 'Move'],
  ['Mouse / Arrows', 'Look around'],
  ['Shift', 'Sprint'],
  ['Space', 'Jump or climb'],
  ['Left click / F', 'Attack or fire'],
  ['Right click', 'Aim'],
  ['1 – 5', 'Equip tool'],
  ['E', 'Interact'],
  ['C', 'Toggle crouch'],
  ['Q', 'Dodge'],
  ['H', 'Use bandage'],
  ['R', 'Gather stones'],
  ['M', 'Region map'],
  ['Tab', 'Field journal'],
  ['Wheel', 'Camera distance'],
  ['Esc / P', 'Pause'],
]
export function Controls() {
  return (
    <div className="keys">
      {controls.map(([key, desc]) => (
        <div key={key}>
          <span>{desc}</span>
          <kbd>{key}</kbd>
        </div>
      ))}
    </div>
  )
}
export function Settings() {
  const [tab, show] = useState(0)
  function save() {
    saveSettings()
    emit()
  }
  return (
    <>
      <div className="tabs">
        {['Game', 'Sound', 'Controls'].map((t, i) => (
          <button key={i} onClick={() => show(i)} className={tab === i ? 'selected' : ''}>
            {t}
          </button>
        ))}
      </div>
      {tab === 0 && (
        <>
          <label>
            Graphics quality
            <select
              value={settings.quality}
              onChange={(e) => {
                settings.quality = +e.target.value
                save()
              }}
            >
              {['Low', 'Medium', 'High', 'Ultra'].map((t, i) => (
                <option key={t} value={i}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label>
            Mouse sensitivity
            <input
              type="range"
              min=".3"
              max="2"
              step=".1"
              value={settings.sensitivity}
              onChange={(e) => {
                settings.sensitivity = +e.target.value
                save()
              }}
            />
          </label>
          <label>
            Survival · hunger & thirst
            <input
              type="checkbox"
              checked={settings.survival}
              onChange={(e) => {
                settings.survival = e.target.checked
                save()
              }}
            />
          </label>
          <label>
            Difficulty
            <select
              value={settings.difficulty}
              onChange={(e) => {
                settings.difficulty = e.target.value as 'story' | 'standard' | 'expedition'
                save()
              }}
            >
              <option value="story">Story (reduced damage)</option>
              <option value="standard">Standard</option>
              <option value="expedition">Expedition (tougher)</option>
            </select>
          </label>
          <label>
            Camera shake
            <input
              type="checkbox"
              checked={settings.cameraShake}
              onChange={(e) => {
                settings.cameraShake = e.target.checked
                save()
              }}
            />
          </label>
          <label>
            Dialogue subtitles
            <input
              type="checkbox"
              checked={settings.subtitles}
              onChange={(e) => {
                settings.subtitles = e.target.checked
                save()
              }}
            />
          </label>
        </>
      )}
      {tab === 1 &&
        (['music', 'voice', 'sfx'] as const).map((k, i) => (
          <label key={k}>
            {['Music', 'Voices', 'Sound effects'][i]}
            <span>{Math.round(settings[k] * 100)}%</span>
            <input
              type="range"
              min="0"
              max="1"
              step=".01"
              value={settings[k]}
              onChange={(e) => {
                settings[k] = +e.target.value
                save()
              }}
            />
          </label>
        ))}
      {tab === 2 && <Controls />}
    </>
  )
}
export function Atlas({ playing = false }: { playing?: boolean }) {
  const [index, pick] = useState(playing ? g.save.stage : 0)
  const c = chapters[index]
  const done = (i: number) => playing && (g.save.stage > index || (g.save.stage === index && i < g.save.step))
  return (
    <>
      <div className="tabs stages">
        {chapters.map((ch, i) => (
          <button key={i} className={index === i ? 'selected' : ''} title={ch.name} onClick={() => pick(i)}>
            {pad(i + 1)}
          </button>
        ))}
      </div>
      <h3>{c.name}</h3>
      <p>{c.story}</p>
      {c.missions.map((name, n) => (
        <div className="mission" key={n}>
          <h4>
            {pad(index * 3 + n + 1)} &nbsp; {name}
          </h4>
          {c.steps.map((st, i) =>
            st.mission !== n ? null : (
              <div key={i} className={done(i) ? 'done' : playing && st === objective() ? 'active' : ''}>
                {done(i) ? <Check size={14} /> : <span>◇</span>} {st.label}
              </div>
            ),
          )}
        </div>
      ))}
      <p className="gold">
        {muralIndexForStage(index) < 0
          ? 'No mural in this region  •  Focus on rescues and evidence'
          : playing && g.save.murals.includes(muralIndexForStage(index))
            ? c.mural
            : 'Hidden mural  •  ' + (index % 2 ? 'East' : 'West') + ' of the Keeper shrine'}
      </p>
      {playing && index === 7 && g.save.reply && <p>{g.save.reply}</p>}
    </>
  )
}
export function Dialog({
  title,
  kicker,
  onClose,
  children,
  wide = false,
}: {
  title: string
  kicker: string
  onClose?: () => void
  children: ReactNode
  wide?: boolean
}) {
  return (
    <div className="veil">
      <section className={'dialog' + (wide ? ' wide' : '')} role="dialog" aria-label={title}>
        {onClose && (
          <button className="close" onClick={onClose} aria-label="Close">
            <X />
          </button>
        )}
        <div className="eyebrow">{kicker}</div>
        <h2>{title}</h2>
        {children}
      </section>
    </div>
  )
}
function Slots({ creating }: { creating: boolean }) {
  const file = useRef<HTMLInputElement>(null!)
  const at = useRef(0)
  const [notice, show] = useState('')
  return (
    <>
      {[1, 2, 3].map((i) => {
        const a = g.records.find((r) => r.slot === i)
        const s = a?.save
        return (
          <div key={i} className="slot">
            <button
              disabled={!creating && !a}
              onClick={() => {
                if (creating && a && !confirm('Replace the expedition in slot ' + i + '?')) return
                start(i, creating ? undefined : a)
              }}
            >
              <strong>{pad(i)}</strong>
              <div>
                <b>{s ? (s.ending ? endings[s.ending][1] : chapters[s.stage].name) : 'Empty slot'}</b>
                <small>
                  {a && s
                    ? 'Stage ' +
                      (s.stage + 1) +
                      '  ·  ' +
                      duration(s.elapsed) +
                      '  ·  ' +
                      new Date(a.updated).toLocaleDateString()
                    : creating
                      ? 'Begin here'
                      : 'Import a backup'}
                </small>
              </div>
              <ChevronRight size={20} />
            </button>
            {a && (
              <button onClick={() => exportSlot(a)} aria-label={'Export slot ' + i} title="Export">
                <Download size={18} />
              </button>
            )}
            {!creating && (
              <button
                aria-label={'Import slot ' + i}
                title="Import"
                onClick={() => {
                  at.current = i
                  file.current?.click()
                }}
              >
                <Upload size={18} />
              </button>
            )}
          </div>
        )
      })}
      <input
        hidden
        type="file"
        ref={file}
        accept=".json"
        onChange={async (e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (!f) return
          if (
            g.records.some((a) => a.slot === at.current) &&
            !confirm('Replace the existing slot with this backup?')
          )
            return
          try {
            if (f.size > 250000) throw Error('too large')
            const archive = JSON.parse(await f.text())
            await importSlot(archive, at.current)
            show('Backup imported.')
          } catch {
            show('Import failed. Choose a Jungle Quest slot export.')
          }
        }}
      />
      <p>
        {notice ||
          (creating
            ? 'Choosing an occupied slot replaces that expedition.'
            : 'Use the arrows to import or export a save file.')}
      </p>
    </>
  )
}
export function Menu() {
  const [page, open] = useState(''),
    [select, pick] = useState(0),
    [mute, silence] = useState(Howler.volume() === 0),
    [full, enlarge] = useState(!!document.fullscreenElement)
  useEffect(() => {
    if (page === 'Prologue') {
      Howler.mute(true)
      return () => {
        Howler.mute(false)
      }
    }
  }, [page])
  const freshSlot = [1, 2, 3].find((i) => !g.records.some((a) => a.slot === i))
  const menu = [
    ...(g.records.length
      ? [{ title: 'Continue', icon: Play, do: () => start(g.records[0].slot, g.records[0]) }]
      : []),
    { title: 'New game', icon: Compass, do: () => (freshSlot ? start(freshSlot) : open('New game')) },
    { title: 'Load game', icon: FolderOpen, do: () => open('Load game') },
    { title: 'Story & missions', icon: BookOpen, do: () => open('Story & missions') },
    { title: 'Settings', icon: Settings2, do: () => open('Settings') },
  ]
  useEffect(() => {
    const fs = () => enlarge(!!document.fullscreenElement)
    const key = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        open('')
        return
      }
      if (page || !g.ready) return
      if (['ArrowUp', 'KeyW', 'ArrowDown', 'KeyS'].includes(e.code)) {
        e.preventDefault()
        pick((select + (['ArrowUp', 'KeyW'].includes(e.code) ? -1 : 1) + menu.length) % menu.length)
      }
      if (e.code === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        menu[select].do()
      }
    }
    document.addEventListener('fullscreenchange', fs)
    window.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('fullscreenchange', fs)
      window.removeEventListener('keydown', key)
    }
  })
  return (
    <main
      className="home"
      onPointerDown={() => {
        if (page !== 'Prologue') music(0)
      }}
    >
      <div className="painting" />
      <div className="shade" />
      <div className="pollen" aria-hidden>
        {Array.from({ length: 42 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 13.42) % 100) + '%',
              animationDelay: -((i * 3.1) % 16) + 's',
              animationDuration: 12 + (i % 9) + 's',
            }}
          />
        ))}
      </div>
      <div className="front">
        <header>
          <Emblem />
          <h1>
            Jungle
            <br />
            <span>Quest</span>
          </h1>
          <div className="sub">The Heart of the Wilderness</div>
        </header>
        <nav>
          {menu.map(({ title, icon: Icon, do: action }, i) => (
            <button
              key={title}
              className={select === i ? 'chosen' : ''}
              disabled={!g.ready}
              onMouseEnter={() => pick(i)}
              onFocus={() => pick(i)}
              onClick={action}
            >
              <Icon strokeWidth={1.65} />
              <span>{title}</span>
              <ChevronRight size={20} />
            </button>
          ))}
        </nav>
      </div>
      <div className="homefoot">
        <div className="navigation">
          <kbd>↑</kbd>
          <kbd>↓</kbd> Navigate <kbd>Enter</kbd> Select
        </div>
        <div className="right">
          <button onClick={() => open('Prologue')} className="trailer">
            <Film size={17} />
            Watch trailer
          </button>
          <button
            aria-label={mute ? 'Enable sound' : 'Mute sound'}
            onClick={() => {
              Howler.volume(mute ? 1 : 0)
              silence(!mute)
            }}
          >
            {mute ? <VolumeX /> : <Volume2 />}
          </button>
          <button
            aria-label="Fullscreen"
            onClick={() => {
              ;(full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(
                () => {},
              )
            }}
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
        </div>
      </div>
      {page === 'Prologue' ? (
        <div className="veil film">
          <button className="close" aria-label="Close trailer" onClick={() => open('')}>
            <X />
          </button>
          <video controls autoPlay muted={mute} src="/trailer.mp4" />
        </div>
      ) : (
        page && (
          <Dialog
            title={page}
            kicker={
              page === 'Story & missions'
                ? chapters.length + ' stages   /   ' + missionCount + ' missions'
                : 'Jungle Quest'
            }
            onClose={() => open('')}
          >
            {page === 'Settings' ? (
              <Settings />
            ) : page === 'Story & missions' ? (
              <>
                <p>
                  Cartographer Maya Sen washes ashore on Kestrel Reach. Its rivers run uphill. Find her
                  missing teacher and decide who, if anyone, should command the rain.
                </p>
                <Atlas />
              </>
            ) : (
              <Slots creating={page === 'New game'} />
            )}
            <button className="plain" onClick={() => open('')}>
              <ArrowLeft size={16} /> Back
            </button>
          </Dialog>
        )
      )}
    </main>
  )
}
