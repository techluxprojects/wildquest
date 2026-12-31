import { createRoot } from 'react-dom/client'
import { lazy, Suspense } from 'react'
import { Hud } from './Quest'
import { game, initialize, useGame } from './story'
import '@fontsource/cinzel/latin-900.css'
import '@fontsource/cinzel/latin-700.css'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow/latin-400.css'
import '@fontsource/barlow/latin-600.css'
import './style.css'

const Scene = lazy(() => import('./Scene'))
function App() {
  useGame()
  return (
    <>
      {game.mode !== 'menu' && (
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      )}
      <Hud />
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
initialize()
