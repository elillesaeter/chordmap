import { index, route, type RouteConfig } from '@react-router/dev/routes'

export default [
  index('routes/home.tsx'),
  route('explorer', 'routes/explorer.tsx', [
    index('routes/explorer.neck.tsx'),
    route('map', 'routes/explorer.map.tsx'),
    route('chords', 'routes/explorer.chords.tsx'),
    route('jam', 'routes/explorer.jam.tsx'),
  ]),
  route('learn/*', 'routes/learn.tsx'),
  route('*', 'routes/notfound.tsx'),
] satisfies RouteConfig
