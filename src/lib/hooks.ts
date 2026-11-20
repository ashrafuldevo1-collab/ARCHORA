'use client'

import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/components/app/primitives'
import type {
  ProjectDTO, ServiceDTO, TeamMemberDTO, TestimonialDTO, BlogPostDTO, SettingsDTO,
} from './types'

export function useProjects(params: { category?: string; search?: string; featured?: string; limit?: number } = {}) {
  const qs = new URLSearchParams()
  if (params.category) qs.set('category', params.category)
  if (params.search) qs.set('search', params.search)
  if (params.featured) qs.set('featured', params.featured)
  if (params.limit) qs.set('limit', String(params.limit))
  return useQuery({
    queryKey: ['projects', params],
    queryFn: () => apiFetch<ProjectDTO[]>(`/api/projects?${qs.toString()}`),
  })
}

export function useProject(slug: string | undefined) {
  return useQuery({
    queryKey: ['project', slug],
    queryFn: () =>
      apiFetch<ProjectDTO & { related: ProjectDTO[]; next?: { slug: string; title: string; coverImage: string } }>(
        `/api/projects/${slug}`
      ),
    enabled: !!slug,
  })
}

export function useServices() {
  return useQuery({
    queryKey: ['services'],
    queryFn: () => apiFetch<ServiceDTO[]>(`/api/services`),
  })
}

export function useTeam() {
  return useQuery({
    queryKey: ['team'],
    queryFn: () => apiFetch<TeamMemberDTO[]>(`/api/team`),
  })
}

export function useTestimonials() {
  return useQuery({
    queryKey: ['testimonials'],
    queryFn: () => apiFetch<TestimonialDTO[]>(`/api/testimonials`),
  })
}

export function useBlog(limit?: number) {
  return useQuery({
    queryKey: ['blog', limit ?? 'all'],
    queryFn: () => apiFetch<BlogPostDTO[]>(`/api/blog${limit ? `?limit=${limit}` : ''}`),
  })
}

export function useArticle(slug: string | undefined) {
  return useQuery({
    queryKey: ['article', slug],
    queryFn: () => apiFetch<{ post: BlogPostDTO; related: BlogPostDTO[] }>(`/api/blog/${slug}`),
    enabled: !!slug,
  })
}

export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: () => apiFetch<SettingsDTO>(`/api/settings`),
  })
}
