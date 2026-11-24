'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApp } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { apiFetch, GoldButton, PageLoader } from '@/components/app/primitives'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  ConfirmDelete,
  Field,
  IconBtn,
  ListShell,
  OutlineBtn,
  PageHead,
  parseJson,
  RowEditor,
  toastErr,
  UploadBtn,
} from '@/components/admin/admin-ui'
import type { FeatureRow, ServiceRow } from '@/components/admin/admin-ui'

// ─────────────────────────────── Services ───────────────────────────────

const emptyService = {
  title: '',
  titleBn: '',
  excerpt: '',
  excerptBn: '',
  description: '',
  descriptionBn: '',
  image: '',
  icon: '',
  priceFrom: '',
  order: '0',
  isActive: true,
  features: [] as FeatureRow[],
}

export function ServicesSection() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const qc = useQueryClient()
  const pick = (en?: string | null, bn?: string | null) => (lang === 'bn' && bn ? bn : (en ?? ''))

  const { data, isLoading } = useQuery({
    queryKey: ['admin-services'],
    queryFn: () => apiFetch<ServiceRow[]>('/api/admin/services'),
  })
  const [dlgOpen, setDlgOpen] = useState(false)
  const [editing, setEditing] = useState<ServiceRow | null>(null)
  const [form, setForm] = useState(emptyService)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  function openNew() {
    setEditing(null)
    setForm(emptyService)
    setDlgOpen(true)
  }

  function openEdit(row: ServiceRow) {
    setEditing(row)
    setForm({
      title: row.title,
      titleBn: row.titleBn ?? '',
      excerpt: row.excerpt ?? '',
      excerptBn: row.excerptBn ?? '',
      description: row.description ?? '',
      descriptionBn: row.descriptionBn ?? '',
      image: row.image ?? '',
      icon: row.icon ?? '',
      priceFrom: row.priceFrom ?? '',
      order: String(row.order ?? 0),
      isActive: row.isActive ?? true,
      features: parseJson<FeatureRow[]>(row.features, []).map((f) => ({ title: f.title ?? '', desc: f.desc ?? '' })),
    })
    setDlgOpen(true)
  }

  async function save() {
    if (!form.title.trim()) {
      toast.error('Title is required')
      return
    }
    const body: Record<string, unknown> = {
      title: form.title.trim(),
      features: form.features.filter((f) => f.title.trim()).map((f) => ({ title: f.title, desc: f.desc || undefined })),
      order: Number(form.order) || 0,
      isActive: form.isActive,
    }
    if (editing) {
      body.titleBn = form.titleBn
      body.excerpt = form.excerpt
      body.excerptBn = form.excerptBn
      body.description = form.description
      body.descriptionBn = form.descriptionBn
      body.image = form.image
      body.icon = form.icon
      body.priceFrom = form.priceFrom
      await apiFetch(`/api/admin/services/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) })
      toast.success('Service updated')
    } else {
      if (form.titleBn.trim()) body.titleBn = form.titleBn.trim()
      if (form.excerpt.trim()) body.excerpt = form.excerpt
      if (form.excerptBn.trim()) body.excerptBn = form.excerptBn
      if (form.description.trim()) body.description = form.description
      if (form.descriptionBn.trim()) body.descriptionBn = form.descriptionBn
      if (form.image.trim()) body.image = form.image.trim()
      if (form.icon.trim()) body.icon = form.icon.trim()
      if (form.priceFrom.trim()) body.priceFrom = form.priceFrom.trim()
      await apiFetch('/api/admin/services', { method: 'POST', body: JSON.stringify(body) })
      toast.success('Service created')
    }
    setDlgOpen(false)
    await qc.invalidateQueries({ queryKey: ['admin-services'] })
    await qc.invalidateQueries({ queryKey: ['services'] })
  }

  async function remove() {
    if (!deleteId) return
    try {
      await apiFetch(`/api/admin/services/${deleteId}`, { method: 'DELETE' })
      toast.success('Service deleted')
      setDeleteId(null)
      await qc.invalidateQueries({ queryKey: ['admin-services'] })
      await qc.invalidateQueries({ queryKey: ['services'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.services')}
        action={
          <GoldButton onClick={openNew} className="px-5 py-3 text-[11px]">
            <Plus className="size-4" />
            New Service
          </GoldButton>
        }
      />

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : (
        <ListShell empty={(data ?? []).length === 0} emptyTitle={t('admin.noData')}>
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead className="w-16">Image</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Price from</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>{t('admin.status')}</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data ?? []).map((row) => (
                <TableRow key={row.id} className="border-border/60">
                  <TableCell>
                    {row.image ? (
                      <div className="h-10 w-14 overflow-hidden border border-border/60">
                        <img src={row.image} alt={row.title} className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-foreground">{pick(row.title, row.titleBn)}</p>
                    <p className="mt-0.5 max-w-xs truncate text-xs text-muted-foreground">{row.excerpt}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.priceFrom || '—'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.order ?? 0}</TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        'inline-block px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em]',
                        (row.isActive ?? true) ? 'bg-gold/15 text-gold-deep dark:text-gold-soft' : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {(row.isActive ?? true) ? 'Active' : 'Hidden'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-1.5">
                      <IconBtn onClick={() => openEdit(row)} title={t('admin.edit')}>
                        <Pencil className="size-3.5" />
                      </IconBtn>
                      <IconBtn onClick={() => setDeleteId(row.id)} title={t('admin.delete')} danger>
                        <Trash2 className="size-3.5" />
                      </IconBtn>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListShell>
      )}

      <Dialog open={dlgOpen} onOpenChange={setDlgOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">
              {editing ? t('admin.edit') : 'New Service'}
            </DialogTitle>
            <DialogDescription className="sr-only">Service editor</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title *" className="md:col-span-2">
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </Field>
            <Field label="Title (Bangla)">
              <Input value={form.titleBn} onChange={(e) => setForm((f) => ({ ...f, titleBn: e.target.value }))} />
            </Field>
            <Field label="Price from">
              <Input
                value={form.priceFrom}
                onChange={(e) => setForm((f) => ({ ...f, priceFrom: e.target.value }))}
                placeholder="e.g. $8,000"
              />
            </Field>
            <Field label="Excerpt" className="md:col-span-2">
              <Textarea rows={2} value={form.excerpt} onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))} />
            </Field>
            <Field label="Excerpt (Bangla)" className="md:col-span-2">
              <Textarea
                rows={2}
                value={form.excerptBn}
                onChange={(e) => setForm((f) => ({ ...f, excerptBn: e.target.value }))}
              />
            </Field>
            <Field label="Description" className="md:col-span-2">
              <Textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </Field>
            <Field label="Description (Bangla)" className="md:col-span-2">
              <Textarea
                rows={4}
                value={form.descriptionBn}
                onChange={(e) => setForm((f) => ({ ...f, descriptionBn: e.target.value }))}
              />
            </Field>
            <Field label="Image" className="md:col-span-2">
              <div className="flex flex-wrap gap-2">
                <Input
                  value={form.image}
                  onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                  placeholder="https://…"
                  className="min-w-48 flex-1"
                />
                <UploadBtn onUploaded={(url) => setForm((f) => ({ ...f, image: url }))} />
              </div>
              {form.image && (
                <div className="mt-2 h-28 w-full max-w-sm overflow-hidden border border-border/60">
                  <img src={form.image} alt="Service preview" className="h-full w-full object-cover" />
                </div>
              )}
            </Field>
            <Field label="Icon name">
              <Input
                value={form.icon}
                onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
                placeholder="e.g. compass"
              />
            </Field>
            <Field label="Order">
              <Input
                type="number"
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
              />
            </Field>
            <div className="md:col-span-2">
              <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
                <Switch checked={form.isActive} onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))} />
                Active (visible on website)
              </label>
            </div>
            <div className="md:col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">Features</Label>
              <div className="mt-2">
                <RowEditor
                  items={form.features}
                  onChange={(features) => setForm((f) => ({ ...f, features }))}
                  create={() => ({ title: '', desc: '' })}
                  addLabel="Add feature"
                  render={(ft, update, remove) => (
                    <div className="flex flex-wrap gap-2">
                      <Input
                        placeholder="Title"
                        value={ft.title}
                        onChange={(e) => update({ title: e.target.value })}
                        className="min-w-32 flex-1"
                      />
                      <Input
                        placeholder="Description"
                        value={ft.desc}
                        onChange={(e) => update({ desc: e.target.value })}
                        className="min-w-32 flex-1"
                      />
                      <IconBtn onClick={remove} title="Remove" danger>
                        <X className="size-3.5" />
                      </IconBtn>
                    </div>
                  )}
                />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <OutlineBtn onClick={() => setDlgOpen(false)}>{t('admin.cancel')}</OutlineBtn>
            <GoldButton onClick={save} className="px-6 py-3 text-[11px]">
              {t('admin.save')}
            </GoldButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete open={deleteId !== null} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </div>
  )
}
