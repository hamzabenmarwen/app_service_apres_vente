import { http } from './http'

export type ClientDto = {
  id: number
  userId: number
  address: string
  city: string
  postalCode: string
  createdAt: string
  updatedAt?: string | null
  totalReclamations: number
}

export type CreateClientRequest = {
  userId: number
  address: string
  city: string
  postalCode: string
}

export type UpdateClientRequest = {
  address?: string
  city?: string
  postalCode?: string
}

export async function getClients(params?: { city?: string }) {
  const res = await http.get<ClientDto[]>('/clients', { params })
  return res.data
}

export async function getClient(id: number) {
  const res = await http.get<ClientDto>(`/clients/${id}`)
  return res.data
}

export async function getClientByUserId(userId: number) {
  const res = await http.get<ClientDto>(`/clients/by-user/${userId}`)
  return res.data
}

export async function getMyClientProfile() {
  const res = await http.get<ClientDto>('/clients/me')
  return res.data
}

export async function createClientProfile(payload: CreateClientRequest) {
  const res = await http.post<ClientDto>('/clients', payload)
  return res.data
}

export async function updateClient(id: number, payload: UpdateClientRequest) {
  await http.put(`/clients/${id}`, payload)
}

export async function deleteClient(id: number) {
  await http.delete(`/clients/${id}`)
}
