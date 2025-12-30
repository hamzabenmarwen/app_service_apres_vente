import { http } from './http'

export type ClientArticleArticle = {
  id: number
  name: string
  reference: string
  description: string
  category: string
  price: number
  warrantyMonths: number
  isActive: boolean
}

export type ClientArticle = {
  id: number
  clientId: number
  articleId: number
  serialNumber: string
  purchaseDate: string
  warrantyEndDate: string
  isUnderWarranty: boolean
  notes?: string | null
  article?: ClientArticleArticle
}

export type CreateClientArticleRequest = {
  clientId: number
  articleId: number
  serialNumber: string
  purchaseDate: string
  notes?: string
}

export type WarrantyStatus = {
  clientArticleId: number
  serialNumber: string
  articleName: string
  purchaseDate: string
  warrantyEndDate: string
  isUnderWarranty: boolean
  daysRemaining: number
}

export async function getClientArticle(id: number) {
  const res = await http.get<ClientArticle>(`/client-articles/${id}`)
  return res.data
}

export async function getClientArticlesByClient(clientId: number) {
  const res = await http.get<ClientArticle[]>(`/client-articles/client/${clientId}`)
  return res.data
}

export async function getMyClientArticles() {
  const res = await http.get<ClientArticle[]>('/client-articles/my-articles')
  return res.data
}

export async function getClientArticleBySerial(serialNumber: string) {
  const res = await http.get<ClientArticle>(`/client-articles/serial/${serialNumber}`)
  return res.data
}

export async function checkWarrantyStatus(id: number) {
  const res = await http.get<WarrantyStatus>(`/client-articles/warranty-status/${id}`)
  return res.data
}

export async function createClientArticle(payload: CreateClientArticleRequest) {
  const res = await http.post<ClientArticle>('/client-articles', payload)
  return res.data
}

export async function updateWarrantyStatus(id: number) {
  const res = await http.put<ClientArticle>(`/client-articles/${id}/update-warranty`)
  return res.data
}

export async function deleteClientArticle(id: number) {
  await http.delete(`/client-articles/${id}`)
}
