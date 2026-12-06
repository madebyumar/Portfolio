'use client'

import { usePathname } from 'next/navigation'
import { MaintenanceGate } from '@/components/portfolio/effects/MaintenanceGate'

export function MaintenanceWrapper({
  enabled,
  children,
}: {
  enabled: boolean
  children: React.ReactNode
}) {
  const pathname = usePathname()
  if (enabled && pathname && !pathname.startsWith('/admin')) {
    return <MaintenanceGate />
  }
  return <>{children}</>
}
