import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Check,
  CircleDot,
  Flame,
  LockKeyhole,
  MoveUpRight,
  Navigation,
  Pickaxe,
  RotateCcw,
  RotateCw,
  Sword,
} from 'lucide-react'
import {
  chapters,
  CORE_RESCUES,
  ENDING_THRESHOLDS, repairs, repairFor, 
  endingStatus,
  endings,
  EPILOGUE_LINES,
  missionCount,
  MURAL_STAGES,
  muralIndexForStage,
  tools,
  type Ending,
} from './campaign'
import {
  game as g,
  chapter,
  objective,
  dist,
  waypoint,
  emit,
  exportSlot,
  finish,
  mainMenu,
  nextStage,
  persist,
  prompt,
  retry, revisit, returnToHeart,
  setMode,
  skip,
  solve,
  useGame,
  useItem,
} from './story'
import { settings } from './sound'
import { Radar } from './Radar'
import { Atlas, Controls, Dialog, duration, Emblem, Menu, pad, Settings } from './Menu'

function Live() {
  const [, refresh] = useState(0)
  useEffect(() => {
    const t = setInterval(() => refresh((i) => i + 1), 80)
    return () => clearInterval(t)
  }, [])
  const s = g.save,
    c = chapter(),
    st = objective(),
    p = prompt(),
    target = waypoint(st ? s.step : s.step - 1)
  const danger = g.enemies.find((e) => e.state === 'warn' || e.state === 'attack')
  const tutorial = s.stage === 0 && s.step === 0
  const angle = Math.atan2(target[0] - s.pos[0], s.pos[1] - target[1]) + g.yaw
  return (
    <div className="live">
      {g.damage > 0 && <div className="hurt" />}
      <div className="goal">
        <div className="eyebrow">
          Stage {pad(s.stage + 1)} &nbsp; / &nbsp; {c.name}
        </div>
        <h3>{st ? c.missions[st.mission] : 'Stage complete'}</h3>
        <div className="task">
          <span>◇</span> {st?.label ?? 'Return to the exit shrine'}
        </div>
        <div className="distance">
          <Navigation
            size={14}
            fill="currentColor"
            style={{ transform: 'rotate(' + (angle - 0.785) + 'rad)' }}
          />
          {Math.round(dist(target))} m{' '}
          {st?.tool && st.tool !== s.tool ? '  ·  ' + tools[st.tool] + ' required' : ''}
        </div>
      </div>
      <div className="hints">
        {s.revisiting?'Exploration  ·  ':''}<kbd>Tab</kbd> Journal <kbd>M</kbd> Map <kbd>Esc</kbd> Pause
      </div>
      {g.saved && performance.now() - g.saved < 1800 && !g.busy ? (
        <div className="autosaved">
          <Check size={15} /> Saved
        </div>
      ) : null}
      <div className="mapHud">
        <Radar />
        <div>
          <span>♥ {Math.ceil(s.hp)}</span> &nbsp; <b>ϟ {Math.round(s.stamina)}</b>
        </div>
      </div>
      {settings.survival && (
        <div className="needs">
          Food {Math.ceil(s.hunger)} &nbsp; Water {Math.ceil(s.thirst)}
        </div>
      )}
      {danger ? (
        <div className="threat">
          {danger.kind === 'jaguar' ? 'Shadow' : danger.kind} &nbsp;·&nbsp; Q to dodge
        </div>
      ) : s.stage === 10 && s.pos[1] < -47 && s.pos[1] > -60 ? (
        <div className="threat">{g.fire > 0.43 ? 'Fire  ·  Keep clear' : 'Cross now'}</div>
      ) : s.stage === 5 && s.step === 2 && !s.barrierDeployed ? (
        <div className="threat">Rockfall warning · Deploy barrier or dodge</div>
      ) : null}
      {g.aim && <div className="reticle">⊕</div>}
      <div className="lower">
        {!!p && !g.travel && (
          <div className="prompt">
            <kbd>{p[0]}</kbd>
            {p[1]}
          </div>
        )}
        {g.notice && g.time < g.until ? (
          <div className="toast">{g.notice}</div>
        ) : tutorial ? (
          <div className="toast">
            <kbd>W A S D</kbd> Move &nbsp; <kbd>Shift</kbd> Run &nbsp; <kbd>Click</kbd> Mouse look
          </div>
        ) : st?.mode === 'pounce' ? (
          <div className="toast">Stay close to Shadow and dodge her red warning twice. {s.pounces} / 2</div>
        ) : st?.mode === 'raft' ? (
          <div className="toast">Steer with A and D. Avoid the rocks.</div>
        ) : (s.stage === 2 || s.stage === 9 || s.stage === 10) && s.step === 0 ? (
          <div className="toast">C to crouch • {s.unlocked>=3?'Use the sling to distract guards':'Avoid the guards’ sight lines'}</div>
        ) : null}
      </div>
      <div className="tools">
        <div className="toolname">
          {s.tool ? tools[s.tool] + (s.tool === 3 ? '  × ' + s.bag.stones : '') : 'No tool equipped'}
        </div>
        <div>
          {[Sword, Flame, CircleDot, Pickaxe, MoveUpRight].map((Icon, i) => (
            <div key={i} className={s.tool === i + 1 ? 'equipped' : ''}>
              <small>{i + 1}</small>
              {s.unlocked > i ? <Icon /> : <LockKeyhole size={14} />}
            </div>
          ))}
        </div>
        <small>H &nbsp; Bandage × {s.bag.bandages + Math.floor(s.bag.leaves / 2)}</small>
      </div>
    </div>
  )
}
function Pause() {
  const [view, change] = useState('')
  const back = () => (view ? change('') : setMode('play'))
  return (
    <Dialog
      title={view || 'Paused'}
      kicker={'Stage ' + pad(g.save.stage + 1) + '  •  ' + chapter().name}
      onClose={back}
    >
      {view === 'Settings' ? (
        <Settings />
      ) : view === 'Controls' ? (
        <Controls />
      ) : (
        <>
          <p>{objective()?.label ?? 'Return to the final shrine'}</p>
          <button className="primary" onClick={() => setMode('play')}>
            Resume <ArrowRight size={18} />
          </button>
          <button className="row" onClick={() => change('Controls')}>
            Controls
          </button>
          <button className="row" onClick={() => change('Settings')}>
            Settings
          </button>
          <button className="row" onClick={() => setMode('journal')}>
            Journal & supplies
          </button>
          <button
            className="row"
            onClick={() => {
              if (confirm('Return to your last shrine or stage entrance?')) retry()
            }}
          >
            Restart from checkpoint
          </button>
          <button
            className="row"
            onClick={() => {
              const a = g.records.find((v) => v.slot === g.slot)
              if (a) exportSlot(a)
            }}
          >
            Export save
          </button>
          <button className="row" onClick={mainMenu}>
            Save & exit to menu
          </button>
          <small>
            Slot {g.slot} · {g.backend || 'Temporary'} · {g.fps} FPS
          </small>
        </>
      )}
      {view && (
        <button className="plain" onClick={back}>
          Back
        </button>
      )}
    </Dialog>
  )
}
function Journal() {
  const [tab, pick] = useState(0)
  const s = g.save
  const { canRelease, cleanRestore } = endingStatus(s.murals.length, s.rescues.length, s.evidence)
  return (
    <Dialog
      title="Field journal"
      kicker={
        'Maya Sen  /  ' +
        s.murals.length +
        ' of 8 murals  ·  ' +
        s.rescues.length +
        ' of ' +
        CORE_RESCUES.length +
        ' rescues'
      }
      onClose={() => setMode('play')}
    >
      <div className="tabs">
        {['Missions', 'Notes', 'Rescues', 'Supplies'].map((a, i) => (
          <button key={i} className={i === tab ? 'selected' : ''} onClick={() => pick(i)}>
            {a}
          </button>
        ))}
      </div>
      {tab === 0 ? (
        <Atlas playing />
      ) : tab === 1 ? (
        <>
          <h3>{chapter().name}</h3>
          <p>{chapter().story}</p>
          {chapter()
            .steps.slice(0, s.step)
            .map((st, i) => (
              <p key={i}>{st.note}</p>
            ))}
          {s.murals.map((i) => (
            <p className="gold" key={i}>
              {pad(i + 1)} &nbsp; {chapters[MURAL_STAGES[i]].mural}
            </p>
          ))}
        </>
      ) : tab === 2 ? (
        <>
          <h4>
            Core rescues ({s.rescues.length} / {CORE_RESCUES.length})
          </h4>
          {CORE_RESCUES.map((r) => (
            <p key={r.id} className={s.rescues.includes(r.id) ? 'gold' : ''}>
              {s.rescues.includes(r.id) ? '✓ ' : '◇ '}
              {r.label} — {chapters[r.stage].name}
            </p>
          ))}
          <h4>Heart Seeds ({s.seeds.length} / 3)</h4>
          <p>{s.seeds.length ? s.seeds.map((id) => id.toUpperCase()).join(' · ') : 'None recovered yet'}</p>
          <h4>Restoration work</h4>
          {repairs.map(r=><div key={r.id} className={s.evidence.includes(r.id)?'gold':''}>{s.evidence.includes(r.id)?'✓':'◇'} {r.name} · Stage {pad(r.stage+1)}</div>)}
          <p>Finish all four repairs to restore the island. {cleanRestore?'Guardian unlocked.':'Cost of Survival is available instead.'}</p>
          <small>Nature Reborn requires every repair, all eight murals and all seven rescues. {canRelease?'Unlocked':'Locked'}</small>
        </>
      ) : (
        <>
          <p>
            Medical leaves × {s.bag.leaves} &nbsp; Bandages × {s.bag.bandages}
          </p>
          <button
            className="row"
            disabled={s.hp >= 100 || (!s.bag.bandages && s.bag.leaves < 2)}
            onClick={() => useItem('heal')}
          >
            Heal · craft from 2 leaves if needed
          </button>
          {settings.survival && (
            <>
              <button
                className="row"
                disabled={!s.bag.fruit || s.hunger === 100}
                onClick={() => useItem('eat')}
              >
                Eat fruit × {s.bag.fruit}
              </button>
              <button
                className="row"
                disabled={!s.bag.water || s.thirst === 100}
                onClick={() => useItem('drink')}
              >
                Drink water × {s.bag.water}
              </button>
            </>
          )}
          {s.unlocked >= 3 && (
            <button className="row" onClick={() => useItem('stones')}>
              Gather sling stones · {s.bag.stones} / 8
            </button>
          )}
          <p>Rest at the teal shrine to replenish health and supplies.</p>
          {tools.slice(1, s.unlocked + 1).map((t, i) => (
            <button
              className="row"
              key={t}
              onClick={() => {
                s.tool = i + 1
                emit()
              }}
            >
              {i + 1} &nbsp; {t}
              {s.tool === i + 1 ? '  ✓' : ''}
            </button>
          ))}
        </>
      )}
    </Dialog>
  )
}
function Travel(){
  const [open,show]=useState(false)
  const s=g.save
  return <>
    <button className="row" onClick={()=>show(!open)}>{open?'Close travel map':'Revisit regions'}</button>
    {open&&<div>{chapters.map((c,i)=>{
      const r=repairFor(i),m=muralIndexForStage(i)
      const missing=[r&&!s.evidence.includes(r)?'Repair':'',m>=0&&!s.murals.includes(m)?'Mural':''].filter(Boolean)
      return <button key={i} className="row" onClick={()=>revisit(i)}>{pad(i+1)} {c.name} <small>{missing.join(' · ')}</small></button>
    })}</div>}
  </>
}
function MapPanel() {
  const s = g.save
  return (
    <Dialog
      title={chapter().name}
      kicker={'Region ' + pad(s.stage + 1) + '  /  Kestrel Reach'}
      onClose={() => setMode('play')}
    >
      <div className="atlas">
        <Radar large />
        <div>
          <h4>Map key</h4>
          <p>
            <span className="gold">◆</span> Objective
          </p>
          <p>
            <span style={{ color: '#72f4d2' }}>▲</span> Save shrine
          </p>
          <p>
            <span style={{ color: '#df92fd' }}>◆</span> Hidden mural
          </p>
          <p>
            <span style={{ color: '#ff604f' }}>●</span> Threat
          </p>
          <p><span style={{color:'#58c8ff'}}>◆</span> Repair</p><p>▲ Maya</p>
          <h4>Current objective</h4>
          <p>{objective()?.label ?? 'Return to the exit shrine'}</p>
          <small>
            {muralIndexForStage(s.stage) < 0
              ? 'No mural in this region'
              : s.murals.includes(muralIndexForStage(s.stage))
                ? 'Mural collected'
                : 'Mural still hidden'}
          </small>
        </div>
      </div>
      {s.revisiting&&<><button className="primary" onClick={returnToHeart}>Return to the Heart</button><Travel/></>}
    </Dialog>
  )
}
function Puzzle() {
  const st = objective(),
    mirror = st.mode === 'mirror'
  const items = st.puzzle ?? []
  const order = items.length === 4 ? [2, 1, 3, 0] : [1, 2, 0]
  return (
    <Dialog
      title={
        mirror
          ? 'Sun mirror'
          : st.prop === 'fire'
            ? 'Sun dial'
            : st.prop === 'gear'
              ? 'Sluice gates'
              : 'The well verse'
      }
      kicker={chapter().name}
      onClose={() => setMode('play')}
    >
      <p>
        {mirror
          ? 'Turn the mirror until the beam meets the gold receiver.'
          : st.prop === 'fire'
            ? 'Start at sunrise. Follow the sun south, then continue clockwise.'
            : st.prop === 'gear'
              ? 'Fill the narrowest channel first. Each successive gate has one more mark.'
              : 'The leaf drinks first. The river carries. The sky receives.'}
      </p>
      {mirror ? (
        <div className="reflect">
          <button aria-label="Rotate left" onClick={() => solve('-1')}>
            <RotateCcw />
          </button>
          <div className="mirror">
            <i style={{ transform: 'rotate(' + g.mirror * 45 + 'deg)' }} />
            <b />
          </div>
          <button aria-label="Rotate right" onClick={() => solve('1')}>
            <RotateCw />
          </button>
        </div>
      ) : (
        <>
          <div className="tiles">
            {order.map((i) => (
              <button key={i} className={i < g.puzzle ? 'lit' : ''} onClick={() => solve(items[i])}>
                {st.prop === 'gear' ? ['Ⅰ', 'Ⅱ', 'Ⅲ'][i] : items[i]}
              </button>
            ))}
          </div>
          <p>
            {g.puzzle} / {items.length} &nbsp; {g.notice && g.puzzle === 0 ? g.notice : ''}
          </p>
        </>
      )}
    </Dialog>
  )
}
function Conclusion() {
  const s = g.save,
    c = chapter(),
    choice = g.mode === 'decision',
    reply = s.stage === 7 && !s.reply,
    mIdx = muralIndexForStage(s.stage)
  const { canRelease, cleanRestore } = endingStatus(s.murals.length, s.rescues.length, s.evidence)
  function respond(line: string) {
    s.reply = line
    persist()
    emit()
  }
  return (
    <div className="outro">
      <Dialog
        title={choice ? 'Who owns the rain?' : c.name}
        kicker={choice ? 'The Final Choice' : 'Stage ' + pad(s.stage + 1) + ' complete'}
      >
        <p>{c.steps.at(-1)?.note}</p>
        {!choice && <small>{c.transition}</small>}
        {s.stage > 0 && settings.subtitles && (
          <blockquote>
            {c.speaker} &nbsp; “{c.voice}”
          </blockquote>
        )}
        {choice ? (
          <>
            <p className="gold">
              {s.murals.length} / 8 murals &nbsp;·&nbsp; {s.rescues.length} / {CORE_RESCUES.length} rescues
            </p>
            {!cleanRestore&&<small>Repairs left • {repairs.filter(r=>!s.evidence.includes(r.id)).map(r=>r.name+' ('+pad(r.stage+1)+')').join(', ')}</small>}
            {(Object.keys(endings) as Ending[]).map((k) => {
              const disabled =
                (k === 'release' && !canRelease) ||
                (k === 'restore' && !cleanRestore) ||
                (k === 'cost' && cleanRestore)
              const detail =
                k === 'restore'
                  ? cleanRestore
                    ? 'Clean restoration · camp becomes rehabilitation center'
                    : 'Finish all four restoration tasks'
                  : k === 'cost'
                    ? cleanRestore
                      ? 'Avoided (thresholds met)'
                      : 'Restore Engine with lasting regional damage'
                    : k === 'seal'
                      ? 'Seal Engine forever · valley becomes a lake'
                      : canRelease
                        ? 'Return Seeds to the island · living tree'
                        : `Needs all repairs, 8 murals and ${ENDING_THRESHOLDS.releaseMinRescues} rescues`
              return (
                <button className="ending" key={k} disabled={disabled} onClick={() => finish(k)}>
                  <b>{endings[k][0]}</b> {detail}
                </button>
              )
            })}
          </>
        ) : reply ? (
          <>
            <p>What do you tell Leena?</p>
            {['You lied to me.', 'Where are you?'].map((t) => (
              <button className="row" key={t} onClick={() => respond(t)}>
                {t}
              </button>
            ))}
          </>
        ) : (
          <>
            {s.stage === 7 && (
              <p>
                {s.reply === 'You lied to me.'
                  ? 'I told her the truth hurt. She asked me to decide for myself when I saw the Engine.'
                  : 'She is in Rourke’s stronghold beyond the Sky Sanctuary. I promised to come for her.'}
              </p>
            )}
            <p className="gold">
              {mIdx < 0
                ? 'No mural in this stage'
                : s.murals.includes(mIdx)
                  ? 'Mural collected'
                  : 'A mural is still hidden here.'}{' '}
              &nbsp;·&nbsp; {s.murals.length} / 8 murals &nbsp;·&nbsp; {s.rescues.length} /{' '}
              {CORE_RESCUES.length} rescues
            </p>
            <button className="primary" onClick={nextStage}>
              {chapters[s.stage + 1].name} <ArrowRight size={16} />
            </button>
          </>
        )}
        {choice&&<Travel/>}
        {!choice&&repairFor(s.stage)&&!s.evidence.includes(repairFor(s.stage)!)&&<p>Optional repair still available. Find the blue diamond on the map.</p>}
        {!reply && (
          <button className="plain" onClick={() => setMode('play')}>
            Keep exploring
          </button>
        )}
      </Dialog>
    </div>
  )
}
export function Hud() {
  useGame()
  const mode = g.mode,
    s = g.save,
    c = chapter()
  const ending = s.ending ? endings[s.ending] : undefined
  return (
    <>
      {mode === 'menu' ? (
        <Menu />
      ) : mode === 'loading' ? (
        <div className="loading">
          <Emblem />
          <h2>{c.name}</h2>
          <div className="eyebrow">Loading region</div>
        </div>
      ) : mode === 'intro' || mode === 'finale' ? (
        <div className="cinema">
          <div className="caption">
            <div className="eyebrow">
              {ending ? 'Epilogue' : 'Stage ' + pad(s.stage + 1) + '   /   ' + c.region}
            </div>
            <h2>{ending?.[1] ?? c.name}</h2>
            <p>
              {ending
                ? ending[2]
                : s.stage === 0 && settings.subtitles
                  ? c.speaker + '  •  “' + c.voice + '”'
                  : c.story}
            </p>
          </div>
          <button onClick={skip}>
            <kbd>Space</kbd> Skip
          </button>
        </div>
      ) : mode === 'play' ? (
        <Live />
      ) : mode === 'pause' ? (
        <Pause />
      ) : mode === 'journal' ? (
        <Journal />
      ) : mode === 'map' ? (
        <MapPanel />
      ) : mode === 'puzzle' ? (
        <Puzzle />
      ) : mode === 'decision' || mode === 'complete' ? (
        <Conclusion />
      ) : mode === 'dead' ? (
        <Dialog title="Lost in the wild" kicker={c.name}>
          <p>Maya will return to the last Keeper shrine or the start of this region.</p>
          <button className="primary" onClick={retry}>
            Return to checkpoint
          </button>
          <button className="plain" onClick={mainMenu}>
            Main menu
          </button>
        </Dialog>
      ) : (
        ending && (
          <Dialog title={ending[1]} kicker="Six months later · Expedition complete">
            <p>{ending[2]}</p>
            <blockquote>
              {EPILOGUE_LINES.map((l) => (
                <div key={l.speaker}>
                  {l.speaker}: “{l.line}”
                </div>
              ))}
            </blockquote>
            <p className="gold">
              {missionCount} missions &nbsp;•&nbsp; {s.murals.length} / 8 murals &nbsp;•&nbsp;{' '}
              {s.rescues.length} / {CORE_RESCUES.length} rescues &nbsp;•&nbsp; {s.deaths} deaths &nbsp;•&nbsp;{' '}
              {duration(s.elapsed)}
            </p>
            <h4>Jungle Quest · The Heart of the Wilderness</h4>
            <small>Original score and voices &nbsp;·&nbsp; Built with Three.js and React</small>
            <button className="primary" onClick={() => revisit(0)}>
              Continue exploring
            </button>
            <button className="row" onClick={mainMenu}>
              Main menu
            </button>
            <button
              className="plain"
              onClick={() => {
                s.ending = ''
                setMode('decision')
              }}
            >
              Revisit the choice
            </button>
          </Dialog>
        )
      )}
      {g.error && <div className="error">{g.error}</div>}
    </>
  )
}
