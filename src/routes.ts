import { index, route, type RouteConfig } from '@react-router/dev/routes'

export default [
  index('routes/home.tsx'),
  route('explorer', 'routes/explorer.tsx'),
  route('learn/*', 'routes/learn.tsx'),
  route('*', 'routes/notfound.tsx'),
] satisfies RouteConfig
