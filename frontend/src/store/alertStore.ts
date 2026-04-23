import { create } from 'zustand'

export type Alert = {
  anomaly_id: string
  coordinates: [number, number]
  risk_score: number
  confidence_metric: number
  verified_cause: string
  intervention_steps: string[]
  chain_of_thought: string
  severity: "low" | "medium" | "high" | "critical"
  created_at: string
  status: string
}

type AlertStore = {
  alerts: Alert[]
  activeAlert: Alert | null
  demoMode: boolean
  setActiveAlert: (alert: Alert) => void
  addAlert: (alert: Alert) => void
  clearAlerts: () => void
  setDemoMode: (val: boolean) => void
}

export const useAlertStore = create<AlertStore>((set) => ({
  alerts: [],
  activeAlert: null,
  demoMode: false,
  setActiveAlert: (alert) => set({ activeAlert: alert }),
  addAlert: (alert) => set((state) => ({ alerts: [alert, ...state.alerts] })),
  clearAlerts: () => set({ alerts: [] }),
  setDemoMode: (val) => set({ demoMode: val }),
}))
