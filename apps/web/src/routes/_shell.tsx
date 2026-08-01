import { createFileRoute, Outlet } from '@tanstack/react-router'

import { Header } from '../components/Header'

/**
 * The signed-in app chrome. Pathless, so it adds no URL segment.
 *
 * The auth screens (4c / 6a) are deliberately outside it: their design is a
 * full-bleed split panel that carries its own branding, and rendering the
 * global header above it would show NEWS SUMMARY twice.
 */
export const Route = createFileRoute('/_shell')({
  component: ShellLayout,
})

function ShellLayout() {
  return (
    <>
      <Header />
      <Outlet />
    </>
  )
}
