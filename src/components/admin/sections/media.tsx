'use client'

import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Copy, Plus, Trash2 } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { apiFetch, EmptyState, PageLoader } from '@/components/app/primitives'
import { Input } from '@/components/ui/input'
import { ConfirmDelete, IconBtn, OutlineBtn, PageHead, toastErr, UploadBtn } from '@/components/admin/admin-ui'
import type { MediaRow } from '@/components/admin/admin-ui'

// ─────────────────────────────── Media library ───────────────────────────────

export function MediaSection() {
  const t = useT()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['admin-media'],
    queryFn: () => apiFetch<MediaRow[]>('/api/admin/media'),
  })
  const [search, setSearch] = useState('')
  const [newUrl, setNewUrl] = useState('')
  const [deleteUrl, setDeleteUrl] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (data ?? []).filter(
      (m) => !q || (m.title ?? '').toLowerCase().includes(q) || m.url.toLowerCase().includes(q)
    )
  }, [data, search])

  async function addUrl() {
    if (!newUrl.trim()) return
    try {
      await apiFetch('/api/admin/media', { method: 'POST', body: JSON.stringify({ url: newUrl.trim() }) })
      toast.success('Media added')
      setNewUrl('')
      await qc.invalidateQueries({ queryKey: ['admin-media'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${url}`)
      toast.success(t('admin.copied'))
    } catch {
      toast.error(t('common.error'))
    }
  }

  async function remove() {
    if (!deleteUrl) return
    try {
      await apiFetch(`/api/admin/media?url=${encodeURIComponent(deleteUrl)}`, { method: 'DELETE' })
      toast.success('Media removed')
      setDeleteUrl(null)
      await qc.invalidateQueries({ queryKey: ['admin-media'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead title={t('admin.media')} />

      <div className="flex flex-wrap items-center gap-2">
        <Input
          placeholder={t('admin.searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-48"
        />
        <Input
          placeholder="https://image-url"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          className="w-56"
        />
        <OutlineBtn onClick={addUrl}>
          <Plus className="size-3.5" />
          Add URL
        </OutlineBtn>
        <UploadBtn
          onUploaded={() => {
            void qc.invalidateQueries({ queryKey: ['admin-media'] })
          }}
        />
      </div>

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : filtered.length === 0 ? (
        <div className="border border-border bg-card">
          <EmptyState title={t('admin.noData')} />
        </div>
      ) : (
        <div className="grid max-h-[70vh] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3 lg:grid-cols-5">
          {filtered.map((m) => (
            <div key={m.id} className="border border-border bg-card">
              <div className="aspect-square overflow-hidden bg-muted">
                <img src={m.url} alt={m.title || 'Media item'} className="h-full w-full object-cover" />
              </div>
              <div className="flex items-center justify-between gap-2 p-2">
                <p className="truncate text-xs text-muted-foreground">{m.title || m.url.split('/').pop()}</p>
                <div className="flex shrink-0 gap-1">
                  <IconBtn onClick={() => copyUrl(m.url)} title={t('admin.copyLink')}>
                    <Copy className="size-3.5" />
                  </IconBtn>
                  <IconBtn onClick={() => setDeleteUrl(m.url)} title={t('admin.delete')} danger>
                    <Trash2 className="size-3.5" />
                  </IconBtn>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDelete open={deleteUrl !== null} onOpenChange={(v) => !v && setDeleteUrl(null)} onConfirm={remove} />
    </div>
  )
}
