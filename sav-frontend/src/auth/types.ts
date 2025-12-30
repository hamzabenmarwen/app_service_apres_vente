export type UserRole = 'Client' | 'ResponsableSAV'

export type AuthUser = {
  id: number
  email: string
  firstName: string
  lastName: string
  phoneNumber: string
  role: UserRole
  createdAt?: string
  isActive?: boolean
}
