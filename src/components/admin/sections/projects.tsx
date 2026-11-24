'use client'

import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Pencil, Star, Trash2, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import { useProjects } from '@/lib/hooks'
import { apiFetch, GoldButton, PageLoader, StatusPill } from '@/components/app/primitives'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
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
  IMAGE_TYPES,
  NONE,
  OutlineBtn,
  PageHead,
  RowEditor,
  toastErr,
  toInputDate,
  UploadBtn,
} from '@/components/admin/admin-ui'
import type { AdminProject, ProjectForm } from '@/components/admin/admin-ui'

// ─────────────────────────────── Projects ───────────────────────────────

const emptyProject: ProjectForm = {
  title: '',
  titleBn: '',
  categoryId: '',
  location: '',
  clientName: '',
  clientPrivate: true,
  completionDate: '',
  size: '',
  status: 'ONGOING',
  coverImage: '',
  videoUrl: '',
  isFeatured: false,
  description: '',
  descriptionBn: '',
  concept: '',
  conceptBn: '',
  specs: [],
  images: [],
}

export function ProjectsSection() {
  const t = useT()
  const qc = useQueryClient()
  const { data: projects, isLoading } = useQuery({
    queryKey: ['admin-projects'],
    queryFn: () => apiFetch<AdminProject[]>('/api/admin/projects'),
  })
  const { data: publicProjects } = useProjects({ limit: 100 })

  const [dlgOpen, setDlgOpen] = useState(false)
  const [editing, setEditing] = useState<AdminProject | null>(null)
  const [form, setForm] = useState<ProjectForm>(emptyProject)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const catOptions = useMemo(() => {
    const map = new Map<string, string>()
    for (const p of projects ?? []) if (p.category) map.set(p.category.id, p.category.name)
    for (const p of publicProjects ?? []) if (p.category && !map.has(p.category.id)) map.set(p.category.id, p.category.name)
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }))
  }, [projects, publicProjects])

  function openNew() {
    setEditing(null)
    setForm(emptyProject)
    setDlgOpen(true)
  }

  function openEdit(p: AdminProject) {
    setEditing(p)
    setForm({
      title: p.title,
      titleBn: p.titleBn ?? '',
      categoryId: p.categoryId ?? '',
      location: p.location ?? '',
      clientName: p.clientName ?? '',
      clientPrivate: p.clientPrivate,
      completionDate: toInputDate(p.completionDate),
      size: p.size ?? '',
      status: p.status || 'ONGOING',
      coverImage: p.coverImage ?? '',
      videoUrl: p.videoUrl ?? '',
      isFeatured: p.isFeatured,
      description: p.description ?? '',
      descriptionBn: p.descriptionBn ?? '',
      concept: p.concept ?? '',
      conceptBn: p.conceptBn ?? '',
      specs: (p.specs ?? []).map((s) => ({ label: s.label, value: s.value })),
      images: (p.images ?? []).map((im) => ({ url: im.url, caption: im.caption ?? '', type: im.type || 'GALLERY' })),
    })
    setDlgOpen(true)
  }

  async function save() {
    if (!form.title.trim()) {
      toast.error('Title is required')
      return
    }
    setSaving(true)
    try {
      const images = form.images
        .filter((im) => im.url.trim())
        .map((im, i) => ({ url: im.url.trim(), caption: im.caption || undefined, type: im.type, order: i }))
      const specs = form.specs
        .filter((s) => s.label.trim())
        .map((s) => ({ label: s.label.trim(), value: s.value }))

      if (editing) {
        await apiFetch(`/api/admin/projects/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            title: form.title,
            titleBn: form.titleBn,
            categoryId: form.categoryId || null,
            location: form.location,
            clientName: form.clientName,
            clientPrivate: form.clientPrivate,
            completionDate: form.completionDate,
            size: form.size,
            status: form.status,
            coverImage: form.coverImage || images[0]?.url || '',
            videoUrl: form.videoUrl,
            isFeatured: form.isFeatured,
            description: form.description,
            descriptionBn: form.descriptionBn,
            concept: form.concept,
            conceptBn: form.conceptBn,
            specs,
            images,
          }),
        })
        toast.success('Project updated')
      } else {
        const body: Record<string, unknown> = {
          title: form.title.trim(),
          status: form.status,
          clientPrivate: form.clientPrivate,
          isFeatured: form.isFeatured,
          specs,
          images,
          coverImage: form.coverImage.trim() || images[0]?.url || '',
        }
        if (form.titleBn.trim()) body.titleBn = form.titleBn.trim()
        if (form.categoryId) body.categoryId = form.categoryId
        if (form.location.trim()) body.location = form.location.trim()
        if (form.clientName.trim()) body.clientName = form.clientName.trim()
        if (form.description.trim()) body.description = form.description
        if (form.descriptionBn.trim()) body.descriptionBn = form.descriptionBn
        if (form.concept.trim()) body.concept = form.concept
        if (form.conceptBn.trim()) body.conceptBn = form.conceptBn
        if (form.completionDate) body.completionDate = form.completionDate
        if (form.size.trim()) body.size = form.size.trim()
        if (form.videoUrl.trim()) body.videoUrl = form.videoUrl.trim()
        await apiFetch('/api/admin/projects', { method: 'POST', body: JSON.stringify(body) })
        toast.success('Project created')
      }
      setDlgOpen(false)
      await qc.invalidateQueries({ queryKey: ['admin-projects'] })
      await qc.invalidateQueries({ queryKey: ['projects'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    if (!deleteId) return
    try {
      await apiFetch(`/api/admin/projects/${deleteId}`, { method: 'DELETE' })
      toast.success('Project deleted')
      setDeleteId(null)
      await qc.invalidateQueries({ queryKey: ['admin-projects'] })
      await qc.invalidateQueries({ queryKey: ['projects'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.projects')}
        action={
          <GoldButton onClick={openNew} className="px-5 py-3 text-[11px]">
            {t('admin.newProject')}
          </GoldButton>
        }
      />

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : (
        <ListShell empty={(projects ?? []).length === 0} emptyTitle={t('admin.noData')}>
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead className="w-16">Cover</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>{t('admin.status')}</TableHead>
                <TableHead>{t('admin.featured')}</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(projects ?? []).map((p) => (
                <TableRow key={p.id} className="border-border/60">
                  <TableCell>
                    {p.coverImage ? (
                      <div className="h-10 w-14 overflow-hidden border border-border/60">
                        <img src={p.coverImage} alt={p.title} className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-foreground">{p.title}</p>
                    {p.titleBn && <p className="mt-0.5 text-xs text-muted-foreground">{p.titleBn}</p>}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.category?.name ?? '—'}</TableCell>
                  <TableCell>
                    <StatusPill status={p.status} />
                  </TableCell>
                  <TableCell>
                    <Star className={cn('size-4', p.isFeatured ? 'fill-gold text-gold' : 'text-muted-foreground/30')} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-1.5">
                      <IconBtn onClick={() => openEdit(p)} title={t('admin.edit')}>
                        <Pencil className="size-3.5" />
                      </IconBtn>
                      <IconBtn onClick={() => setDeleteId(p.id)} title={t('admin.delete')} danger>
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

      {/* Editor dialog */}
      <Dialog open={dlgOpen} onOpenChange={setDlgOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">
              {editing ? t('admin.editProject') : t('admin.newProject')}
            </DialogTitle>
            <DialogDescription className="sr-only">Project editor</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title *" className="md:col-span-2">
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </Field>
            <Field label="Title (Bangla)">
              <Input value={form.titleBn} onChange={(e) => setForm((f) => ({ ...f, titleBn: e.target.value }))} />
            </Field>
            <Field label="Category">
              <Select
                value={form.categoryId || NONE}
                onValueChange={(v) => setForm((f) => ({ ...f, categoryId: v === NONE ? '' : v }))}
              >
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue placeholder={t('common.select')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>—</SelectItem>
                  {catOptions.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Location">
              <Input value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
            </Field>
            <Field label="Client name">
              <Input value={form.clientName} onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))} />
            </Field>
            <Field label="Completion date">
              <Input
                type="date"
                value={form.completionDate}
                onChange={(e) => setForm((f) => ({ ...f, completionDate: e.target.value }))}
              />
            </Field>
            <Field label="Size">
              <Input
                value={form.size}
                onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))}
                placeholder="e.g. 4,200 sq ft"
              />
            </Field>
            <Field label={t('admin.status')}>
              <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}>
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UPCOMING">{t('status.UPCOMING')}</SelectItem>
                  <SelectItem value="ONGOING">{t('status.ONGOING')}</SelectItem>
                  <SelectItem value="COMPLETED">{t('status.COMPLETED')}</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Cover image" className="md:col-span-2">
              <div className="flex flex-wrap gap-2">
                <Input
                  value={form.coverImage}
                  onChange={(e) => setForm((f) => ({ ...f, coverImage: e.target.value }))}
                  placeholder="https://…"
                  className="min-w-48 flex-1"
                />
                <UploadBtn onUploaded={(url) => setForm((f) => ({ ...f, coverImage: url }))} />
              </div>
              {form.coverImage && (
                <div className="mt-2 h-32 w-full max-w-sm overflow-hidden border border-border/60">
                  <img src={form.coverImage} alt="Cover preview" className="h-full w-full object-cover" />
                </div>
              )}
            </Field>
            <Field label="Video URL" className="md:col-span-2">
              <Input
                value={form.videoUrl}
                onChange={(e) => setForm((f) => ({ ...f, videoUrl: e.target.value }))}
                placeholder="https://…"
              />
            </Field>

            <div className="flex flex-wrap gap-6 md:col-span-2">
              <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
                <Switch
                  checked={form.clientPrivate}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, clientPrivate: v }))}
                />
                Client identity private
              </label>
              <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
                <Switch checked={form.isFeatured} onCheckedChange={(v) => setForm((f) => ({ ...f, isFeatured: v }))} />
                {t('admin.featured')}
              </label>
            </div>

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
            <Field label="Concept" className="md:col-span-2">
              <Textarea rows={3} value={form.concept} onChange={(e) => setForm((f) => ({ ...f, concept: e.target.value }))} />
            </Field>
            <Field label="Concept (Bangla)" className="md:col-span-2">
              <Textarea
                rows={3}
                value={form.conceptBn}
                onChange={(e) => setForm((f) => ({ ...f, conceptBn: e.target.value }))}
              />
            </Field>

            <div className="md:col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">Specs</Label>
              <div className="mt-2">
                <RowEditor
                  items={form.specs}
                  onChange={(specs) => setForm((f) => ({ ...f, specs }))}
                  create={() => ({ label: '', value: '' })}
                  addLabel="Add spec"
                  render={(s, update, remove) => (
                    <div className="flex flex-wrap gap-2">
                      <Input
                        placeholder="Label"
                        value={s.label}
                        onChange={(e) => update({ label: e.target.value })}
                        className="min-w-32 flex-1"
                      />
                      <Input
                        placeholder="Value"
                        value={s.value}
                        onChange={(e) => update({ value: e.target.value })}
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

            <div className="md:col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">Gallery images</Label>
              <div className="mt-2">
                <RowEditor
                  items={form.images}
                  onChange={(images) => setForm((f) => ({ ...f, images }))}
                  create={() => ({ url: '', caption: '', type: 'GALLERY' })}
                  addLabel="Add image URL"
                  render={(im, update, remove) => (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <Input
                          placeholder="Image URL"
                          value={im.url}
                          onChange={(e) => update({ url: e.target.value })}
                          className="min-w-48 flex-1"
                        />
                        <UploadBtn onUploaded={(url) => update({ url })} />
                        <IconBtn onClick={remove} title="Remove" danger>
                          <X className="size-3.5" />
                        </IconBtn>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Input
                          placeholder="Caption"
                          value={im.caption}
                          onChange={(e) => update({ caption: e.target.value })}
                          className="min-w-40 flex-1"
                        />
                        <Select value={im.type} onValueChange={(v) => update({ type: v })}>
                          <SelectTrigger className="w-44 cursor-pointer">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {IMAGE_TYPES.map((ty) => (
                              <SelectItem key={ty} value={ty}>
                                {ty}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <OutlineBtn onClick={() => setDlgOpen(false)}>{t('admin.cancel')}</OutlineBtn>
            <GoldButton onClick={save} disabled={saving} className="px-6 py-3 text-[11px]">
              {saving ? t('admin.saving') : t('admin.save')}
            </GoldButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete open={deleteId !== null} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </div>
  )
}
