import { http } from './http'

export const InterventionStatus = {
  Programmee: 'Programmee',
  EnCours: 'EnCours',
  Terminee: 'Terminee',
  Annulee: 'Annulee',
} as const
export type InterventionStatus = typeof InterventionStatus[keyof typeof InterventionStatus]

export const INTERVENTION_STATUSES = [
  { value: InterventionStatus.Programmee, label: 'Programmée', color: 'info' },
  { value: InterventionStatus.EnCours, label: 'En cours', color: 'warning' },
  { value: InterventionStatus.Terminee, label: 'Terminée', color: 'success' },
  { value: InterventionStatus.Annulee, label: 'Annulée', color: 'error' },
]

export type InterventionPart = {
  id: number
  partName: string
  partReference: string
  quantity: number
  unitPrice: number
  totalPrice: number
}

export type Intervention = {
  id: number
  reclamationId: number
  technicianId: number
  clientArticleId: number
  scheduledDate: string
  completedDate?: string | null
  status: string  // Backend returns as string
  description: string
  technicianNotes?: string | null
  isUnderWarranty: boolean
  laborCost?: number | null
  partsCost?: number | null
  totalCost?: number | null
  createdAt: string
  parts?: InterventionPart[]
}

export type CreateInterventionRequest = {
  reclamationId: number
  technicianId: number
  clientArticleId: number
  clientId: number
  scheduledDate: string
  description: string
  isUnderWarranty: boolean
}

export type InterventionPartRequest = {
  partName: string
  partReference: string
  quantity: number
  unitPrice: number
}

export type CompleteInterventionRequest = {
  technicianNotes: string
  laborCost: number
  parts: InterventionPartRequest[]
}

export type UpdateInterventionRequest = {
  scheduledDate?: string
  status?: InterventionStatus
  technicianNotes?: string
  laborCost?: number
}

export type InterventionStats = {
  totalInterventions: number
  programmees: number
  enCours: number
  terminees: number
  annulees: number
  sousGarantie: number
  horsGarantie: number
  totalRevenue: number
}

export async function getInterventions(params?: {
  status?: InterventionStatus
  technicianId?: number
  isUnderWarranty?: boolean
}) {
  const res = await http.get<Intervention[]>('/interventions', { params })
  return res.data
}

export async function getMyInterventions() {
  const res = await http.get<Intervention[]>('/interventions/my')
  return res.data
}

export async function getIntervention(id: number) {
  const res = await http.get<Intervention>(`/interventions/${id}`)
  return res.data
}

export async function getInterventionsByReclamation(reclamationId: number) {
  const res = await http.get<Intervention[]>(`/interventions/reclamation/${reclamationId}`)
  return res.data
}

export async function createIntervention(payload: CreateInterventionRequest) {
  const res = await http.post<Intervention>('/interventions', payload)
  return res.data
}

export async function updateIntervention(id: number, payload: UpdateInterventionRequest) {
  await http.put(`/interventions/${id}`, payload)
}

export async function completeIntervention(id: number, payload: CompleteInterventionRequest) {
  await http.post(`/interventions/${id}/complete`, payload)
}

export async function cancelIntervention(id: number) {
  await http.put(`/interventions/${id}/cancel`)
}

export async function deleteIntervention(id: number) {
  await http.delete(`/interventions/${id}`)
}

export async function getInterventionStats() {
  const res = await http.get<InterventionStats>('/interventions/stats')
  return res.data
}
