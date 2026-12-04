import { Explorer } from './pages/Explorer'
import { Landing } from './pages/Landing'
import { Learn } from './pages/Learn'
import { usePath } from './router'

export function App() {
  const path = usePath()
  if (path === '/explorer') return <Explorer />
  if (path === '/learn' || path.startsWith('/learn/')) return <Learn path={path} />
  return <Landing />
}
