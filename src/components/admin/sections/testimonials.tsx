'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import { apiFetch, GoldButton, PageLoader } from '@/components/app/primitives'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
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
  toastErr,
  UploadBtn,
} from '@/components/admin/admin-ui'
import type { TestimonialRow } from '@/components/admin/admin-ui'

// ─────────────────────────────── Testimonials ───────────────────────────────

const emptyTestimonial = {
  clientName: '',
  clientRole: '',
  clientCompany: '',
  projectRef: '',
  rating: '5',
  quote: '',
  quoteBn: '',
  photo: '',
  isFeatured: false,
}

export function TestimonialsSection() {
  const t = useT()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['admin-testimonials'],
    queryFn: () => apiFetch<TestimonialRow[]>('/api/admin/testimonials'),
  })
  const [dlgOpen, setDlgOpen] = useState(false)
  const [editing, setEditing] = useState<TestimonialRow | null>(null)
  const [form, setForm] = useState(emptyTestimonial)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  function openNew() {
    setEditing(null)
    setForm(emptyTestimonial)
    setDlgOpen(true)
  }

  function openEdit(row: TestimonialRow) {
    setEditing(row)
    setForm({
      clientName: row.clientName,
      clientRole: row.clientRole ?? '',
      clientCompany: row.clientCompany ?? '',
      projectRef: row.projectRef ?? '',
      rating: String(row.rating ?? 5),
      quote: row.quote,
      quoteBn: row.quoteBn ?? '',
      photo: row.photo ?? '',
      isFeatured: row.isFeatured ?? false,
    })
    setDlgOpen(true)
  }

  async function save() {
    if (!form.clientName.trim() || !form.quote.trim()) {
      toast.error('Client name and quote are required')
      return
    }
    const body: Record<string, unknown> = {
      clientName: form.clientName.trim(),
      quote: form.quote,
      rating: Math.min(Math.max(Number(form.rating) || 5, 1), 5),
      isFeatured: form.isFeatured,
    }
    if (editing) {
      body.clientRole = form.clientRole
      body.clientCompany = form.clientCompany
      body.projectRef = form.projectRef
      body.quoteBn = form.quoteBn
      body.photo = form.photo
      await apiFetch(`/api/admin/testimonials/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) })
      toast.success('Testimonial updated')
    } else {
      if (form.clientRole.trim()) body.clientRole = form.clientRole.trim()
      if (form.clientCompany.trim()) body.clientCompany = form.clientCompany.trim()
      if (form.projectRef.trim()) body.projectRef = form.projectRef.trim()
      if (form.quoteBn.trim()) body.quoteBn = form.quoteBn
      if (form.photo.trim()) body.photo = form.photo.trim()
      await apiFetch('/api/admin/testimonials', { method: 'POST', body: JSON.stringify(body) })
      toast.success('Testimonial added')
    }
    setDlgOpen(false)
    await qc.invalidateQueries({ queryKey: ['admin-testimonials'] })
    await qc.invalidateQueries({ queryKey: ['testimonials'] })
  }

  async function remove() {
    if (!deleteId) return
    try {
      await apiFetch(`/api/admin/testimonials/${deleteId}`, { method: 'DELETE' })
      toast.success('Testimonial deleted')
      setDeleteId(null)
      await qc.invalidateQueries({ queryKey: ['admin-testimonials'] })
      await qc.invalidateQueries({ queryKey: ['testimonials'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.testimonials')}
        action={
          <GoldButton onClick={openNew} className="px-5 py-3 text-[11px]">
            <Plus className="size-4" />
            New Testimonial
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
                <TableHead>Client</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Quote</TableHead>
                <TableHead>{t('admin.featured')}</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data ?? []).map((row) => (
                <TableRow key={row.id} className="border-border/60">
                  <TableCell>
                    <p className="font-medium text-foreground">{row.clientName}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {[row.clientRole, row.clientCompany].filter(Boolean).join(', ') || '—'}
                    </p>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={cn('size-3.5', n <= (row.rating ?? 0) ? 'fill-gold text-gold' : 'text-muted-foreground/30')}
                        />
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <p className="clamp-2 text-sm text-muted-foreground">{row.quote}</p>
                  </TableCell>
                  <TableCell>
                    <Star
                      className={cn('size-4', row.isFeatured ? 'fill-gold text-gold' : 'text-muted-foreground/30')}
                    />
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
              {editing ? t('admin.edit') : 'New Testimonial'}
            </DialogTitle>
            <DialogDescription className="sr-only">Testimonial editor</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Client name *">
              <Input value={form.clientName} onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))} />
            </Field>
            <Field label="Role">
              <Input value={form.clientRole} onChange={(e) => setForm((f) => ({ ...f, clientRole: e.target.value }))} />
            </Field>
            <Field label="Company">
              <Input
                value={form.clientCompany}
                onChange={(e) => setForm((f) => ({ ...f, clientCompany: e.target.value }))}
              />
            </Field>
            <Field label="Project reference">
              <Input value={form.projectRef} onChange={(e) => setForm((f) => ({ ...f, projectRef: e.target.value }))} />
            </Field>
            <Field label="Rating (1-5)">
              <Input
                type="number"
                min="1"
                max="5"
                value={form.rating}
                onChange={(e) => setForm((f) => ({ ...f, rating: e.target.value }))}
              />
            </Field>
            <Field label="Photo">
              <div className="flex flex-wrap gap-2">
                <Input
                  value={form.photo}
                  onChange={(e) => setForm((f) => ({ ...f, photo: e.target.value }))}
                  placeholder="https://…"
                  className="min-w-32 flex-1"
                />
                <UploadBtn onUploaded={(url) => setForm((f) => ({ ...f, photo: url }))} />
              </div>
            </Field>
            <Field label="Quote *" className="md:col-span-2">
              <Textarea rows={4} value={form.quote} onChange={(e) => setForm((f) => ({ ...f, quote: e.target.value }))} />
            </Field>
            <Field label="Quote (Bangla)" className="md:col-span-2">
              <Textarea
                rows={4}
                value={form.quoteBn}
                onChange={(e) => setForm((f) => ({ ...f, quoteBn: e.target.value }))}
              />
            </Field>
            <div className="md:col-span-2">
              <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
                <Switch checked={form.isFeatured} onCheckedChange={(v) => setForm((f) => ({ ...f, isFeatured: v }))} />
                {t('admin.featured')}
              </label>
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
