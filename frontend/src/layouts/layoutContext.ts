import { useOutletContext } from 'react-router-dom'

export interface LayoutContext {
  /** reload the name and avatar shown in the sidebar and top bar */
  refreshProfile: () => void
}

// optional: pages rendered outside DashboardLayout (e.g. in tests) get undefined
export function useLayoutContext(): LayoutContext | undefined {
  return useOutletContext<LayoutContext | undefined>()
}
