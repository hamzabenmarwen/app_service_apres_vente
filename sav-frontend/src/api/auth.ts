import { http } from './http'
import type { AuthUser, UserRole } from '../auth/types'

export type LoginRequest = {
  email: string
  password: string
}

export type RegisterRequest = {
  email: string
  password: string
  firstName: string
  lastName: string
  phoneNumber?: string
  role?: UserRole
}

export type AuthResponse = {
  token: string
  userId: number
  email: string
  firstName: string
  lastName: string
  role: UserRole
}

export async function login(payload: LoginRequest): Promise<AuthResponse> {
  const res = await http.post<AuthResponse>('/auth/login', payload)
  return res.data
}

export async function register(payload: RegisterRequest): Promise<AuthResponse> {
  const res = await http.post<AuthResponse>('/auth/register', payload)
  return res.data
}

export async function me(): Promise<AuthUser> {
  const res = await http.get<AuthUser>('/auth/me')
  return res.data
}

export async function getUsers(): Promise<AuthUser[]> {
  const res = await http.get<AuthUser[]>('/auth/users')
  return res.data
}
