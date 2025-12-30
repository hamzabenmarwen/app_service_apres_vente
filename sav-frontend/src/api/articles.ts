import { http } from './http'

// Article categories const matching backend ArticleCategory
export const ArticleCategory = {
  Radiateur: 'Radiateur',
  Chaudiere: 'Chaudiere',
  Robinetterie: 'Robinetterie',
  Sanitaire: 'Sanitaire',
  Accessoires: 'Accessoires',
} as const

export type ArticleCategory = typeof ArticleCategory[keyof typeof ArticleCategory]

export const ARTICLE_CATEGORIES = [
  { value: ArticleCategory.Radiateur, label: 'Radiateur' },
  { value: ArticleCategory.Chaudiere, label: 'Chaudière' },
  { value: ArticleCategory.Robinetterie, label: 'Robinetterie' },
  { value: ArticleCategory.Sanitaire, label: 'Sanitaire' },
  { value: ArticleCategory.Accessoires, label: 'Accessoires' },
]

export function getCategoryLabel(category: string): string {
  const found = ARTICLE_CATEGORIES.find(c => c.value === category)
  return found?.label ?? category
}

export function getCategoryFromString(value: string): ArticleCategory {
  if (Object.values(ArticleCategory).includes(value as ArticleCategory)) {
    return value as ArticleCategory
  }
  return ArticleCategory.Accessoires
}

export type Article = {
  id: number
  name: string
  reference: string
  description: string
  category: string
  price: number
  warrantyMonths: number
  isActive: boolean
  createdAt: string
}

export type CreateArticleDto = {
  name: string
  reference: string
  description?: string
  category: ArticleCategory
  price: number
  warrantyMonths: number
}

export type UpdateArticleDto = {
  name?: string
  description?: string
  category?: ArticleCategory
  price?: number
  warrantyMonths?: number
  isActive?: boolean
}

export async function getArticles(params?: { category?: ArticleCategory; isActive?: boolean }) {
  const res = await http.get<Article[]>('/articles', { params })
  return res.data
}

export async function getArticle(id: number) {
  const res = await http.get<Article>(`/articles/${id}`)
  return res.data
}

export async function getArticleByReference(reference: string) {
  const res = await http.get<Article>(`/articles/reference/${reference}`)
  return res.data
}

export async function createArticle(payload: CreateArticleDto) {
  const res = await http.post<Article>('/articles', payload)
  return res.data
}

export async function updateArticle(id: number, payload: UpdateArticleDto) {
  await http.put(`/articles/${id}`, payload)
}

export async function deleteArticle(id: number) {
  await http.delete(`/articles/${id}`)
}
