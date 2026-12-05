import { NavBar } from './components/NavBar'
import { Explorer } from './pages/Explorer'
import { Landing } from './pages/Landing'
import { Learn } from './pages/Learn'
import { usePath } from './router'

export function App() {
  const path = usePath()
  const page = path === '/explorer' ? <Explorer /> : path === '/learn' || path.startsWith('/learn/') ? <Learn path={path} /> : <Landing />
  return <><NavBar />{page}</>
}
