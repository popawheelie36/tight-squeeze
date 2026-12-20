import { createContext, useContext, useEffect, useState } from 'react'
import { load, save } from './game/store.js'
import { setAudio } from './game/audio.js'
import { ArtDefs } from './game/themes.jsx'
import Profiles from './screens/Profiles.jsx'
import Home from './screens/Home.jsx'
import Levels from './screens/Levels.jsx'
import Game from './screens/Game.jsx'
import Shop from './screens/Shop.jsx'
import Family from './screens/Family.jsx'
import Settings from './screens/Settings.jsx'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

export default function App() {
  const [store, setStore] = useState(load)
  const [route, go] = useState({ name: 'home' })
  useEffect(() => save(store), [store])
  setAudio(store.settings.sound, store.settings.haptics)

  const profile = store.profiles.find((p) => p.id === store.current) || null
  const app = {
    store, setStore, profile, route,
    go: (name, params = {}) => go({ name, ...params }),
    setProfile: (next) => setStore((s) => ({ ...s, profiles: s.profiles.map((p) => (p.id === next.id ? next : p)) })),
    setSettings: (patch) => setStore((s) => ({ ...s, settings: { ...s.settings, ...patch } })),
  }

  let screen
  if (!profile) screen = <Profiles />
  else if (route.name === 'levels') screen = <Levels />
  else if (route.name === 'game') screen = <Game key={`${route.mode}-${route.index}-${route.n || 0}`} mode={route.mode} index={route.index} />
  else if (route.name === 'shop') screen = <Shop />
  else if (route.name === 'family') screen = <Family />
  else if (route.name === 'settings') screen = <Settings />
  else screen = <Home />
  return <Ctx.Provider value={app}><ArtDefs />{screen}</Ctx.Provider>
}
