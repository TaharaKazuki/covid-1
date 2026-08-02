import { createFileRoute, Outlet } from '@tanstack/react-router'

import { Header } from '../../components/Header'

/**
 * The app chrome — everything that sits above the routed page. Pathless, so it
 * adds no URL segment (`_layout/index.tsx` still serves `/`).
 *
 * The auth screens (4c / 6a) are deliberately outside it: their design is a
 * full-bleed split panel that carries its own branding, and rendering the
 * global header above it would show NEWS SUMMARY twice.
 */
export const Route = createFileRoute('/_layout')({
  component: AppLayout,
})

function AppLayout() {
  return (
    <>
      <Header />
      <Outlet />
    </>
  )
}
