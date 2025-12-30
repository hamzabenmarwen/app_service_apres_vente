import { http } from './http'

// Backend expects numeric enum values
export const ReclamationStatus = {
  EnAttente: 0,
  EnCours: 1,
  Resolue: 2,
  Rejetee: 3,
  InterventionProgrammee: 4,
} as const
export type ReclamationStatus = typeof ReclamationStatus[keyof typeof ReclamationStatus]

// Map string status from backend to number for sending
export const ReclamationStatusString = {
  EnAttente: 'EnAttente',
  EnCours: 'EnCours',
  Resolue: 'Resolue',
  Rejetee: 'Rejetee',
  InterventionProgrammee: 'InterventionProgrammee',
} as const

export const ReclamationPriority = {
  Basse: 0,
  Normale: 1,
  Haute: 2,
  Urgente: 3,
} as const
export type ReclamationPriority = typeof ReclamationPriority[keyof typeof ReclamationPriority]

export const RECLAMATION_STATUSES = [
  { value: 'EnAttente', numValue: 0, label: 'En attente', color: 'warning' },
  { value: 'EnCours', numValue: 1, label: 'En cours', color: 'info' },
  { value: 'Resolue', numValue: 2, label: 'Résolue', color: 'success' },
  { value: 'Rejetee', numValue: 3, label: 'Rejetée', color: 'error' },
  { value: 'InterventionProgrammee', numValue: 4, label: 'Intervention programmée', color: 'secondary' },
]

export const RECLAMATION_PRIORITIES = [
  { value: 'Basse', numValue: 0, label: 'Basse', color: 'default' },
  { value: 'Normale', numValue: 1, label: 'Normale', color: 'info' },
  { value: 'Haute', numValue: 2, label: 'Haute', color: 'warning' },
  { value: 'Urgente', numValue: 3, label: 'Urgente', color: 'error' },
]

export type ClientArticle = {
  id: number
  article?: {
    id: number
    name: string
  }
}

export type Reclamation = {
  id: number
  clientId: number
  articleId: number
  title: string
  description: string
  status: string  // Backend returns string
  priority: string  // Backend returns string
  createdAt: string
  updatedAt?: string | null
  resolvedAt?: string | null
  responseNote?: string | null
  clientArticleId?: number  // For interventions
  isUnderWarranty?: boolean  // Computed from client article
  client?: {
    id: number
    userId: number
    firstName: string
    lastName: string
    email: string
    address?: string
    city?: string
    postalCode?: string
  }
}

export type CreateReclamationRequest = {
  articleId: number
  title: string
  description: string
  priority?: ReclamationPriority
}

export type ReclamationStats = {
  totalReclamations: number
  enAttente: number
  enCours: number
  resolues: number
  rejetees: number
  interventionsProgrammees: number
  tauxResolution: number
}

export async function getReclamations(params?: {
  status?: ReclamationStatus
  priority?: ReclamationPriority
  myReclamations?: boolean
}) {
  const res = await http.get<Reclamation[]>('/reclamations', { params })
  return res.data
}

export async function getReclamation(id: number) {
  const res = await http.get<Reclamation>(`/reclamations/${id}`)
  return res.data
}

export async function createReclamation(payload: CreateReclamationRequest) {
  const res = await http.post<Reclamation>('/reclamations', payload)
  return res.data
}

export async function updateReclamationStatus(id: number, statusString: string, responseNote?: string) {
  // Convert string status to numeric value for backend
  const statusEntry = RECLAMATION_STATUSES.find(s => s.value === statusString)
  const status = statusEntry?.numValue ?? 0
  await http.put(`/reclamations/${id}/status`, { status, responseNote })
}

export async function deleteReclamation(id: number) {
  await http.delete(`/reclamations/${id}`)
}

export async function getReclamationStats() {
  const res = await http.get<ReclamationStats>('/reclamations/stats')
  return res.data
}
