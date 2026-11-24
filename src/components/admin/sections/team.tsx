'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApp } from '@/lib/store'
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
import type { TeamRow } from '@/components/admin/admin-ui'

// ─────────────────────────────── Team ───────────────────────────────

const emptyTeam = {
  name: '',
  nameBn: '',
  role: '',
  roleBn: '',
  bio: '',
  bioBn: '',
  photo: '',
  email: '',
  linkedin: '',
  instagram: '',
  order: '0',
  isFeatured: false,
}

export function TeamSection() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const qc = useQueryClient()
  const pick = (en?: string | null, bn?: string | null) => (lang === 'bn' && bn ? bn : (en ?? ''))

  const { data, isLoading } = useQuery({
    queryKey: ['admin-team'],
    queryFn: () => apiFetch<TeamRow[]>('/api/admin/team'),
  })
  const [dlgOpen, setDlgOpen] = useState(false)
  const [editing, setEditing] = useState<TeamRow | null>(null)
  const [form, setForm] = useState(emptyTeam)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  function openNew() {
    setEditing(null)
    setForm(emptyTeam)
    setDlgOpen(true)
  }

  function openEdit(row: TeamRow) {
    setEditing(row)
    setForm({
      name: row.name,
      nameBn: row.nameBn ?? '',
      role: row.role,
      roleBn: row.roleBn ?? '',
      bio: row.bio ?? '',
      bioBn: row.bioBn ?? '',
      photo: row.photo ?? '',
      email: row.email ?? '',
      linkedin: row.linkedin ?? '',
      instagram: row.instagram ?? '',
      order: String(row.order ?? 0),
      isFeatured: row.isFeatured ?? false,
    })
    setDlgOpen(true)
  }

  async function save() {
    if (!form.name.trim()) {
      toast.error('Name is required')
      return
    }
    const body: Record<string, unknown> = {
      name: form.name.trim(),
      role: form.role.trim() || 'Architect',
      photo: form.photo.trim() || undefined,
      order: Number(form.order) || 0,
      isFeatured: form.isFeatured,
    }
    if (editing) {
      body.nameBn = form.nameBn
      body.roleBn = form.roleBn
      body.bio = form.bio
      body.bioBn = form.bioBn
      body.photo = form.photo
      body.email = form.email
      body.linkedin = form.linkedin
      body.instagram = form.instagram
      await apiFetch(`/api/admin/team/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) })
      toast.success('Team member updated')
    } else {
      if (form.nameBn.trim()) body.nameBn = form.nameBn.trim()
      if (form.roleBn.trim()) body.roleBn = form.roleBn.trim()
      if (form.bio.trim()) body.bio = form.bio
      if (form.bioBn.trim()) body.bioBn = form.bioBn
      if (form.email.trim()) body.email = form.email.trim()
      if (form.linkedin.trim()) body.linkedin = form.linkedin.trim()
      if (form.instagram.trim()) body.instagram = form.instagram.trim()
      await apiFetch('/api/admin/team', { method: 'POST', body: JSON.stringify(body) })
      toast.success('Team member added')
    }
    setDlgOpen(false)
    await qc.invalidateQueries({ queryKey: ['admin-team'] })
    await qc.invalidateQueries({ queryKey: ['team'] })
  }

  async function remove() {
    if (!deleteId) return
    try {
      await apiFetch(`/api/admin/team/${deleteId}`, { method: 'DELETE' })
      toast.success('Team member removed')
      setDeleteId(null)
      await qc.invalidateQueries({ queryKey: ['admin-team'] })
      await qc.invalidateQueries({ queryKey: ['team'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.team')}
        action={
          <GoldButton onClick={openNew} className="px-5 py-3 text-[11px]">
            <Plus className="size-4" />
            New Member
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
                <TableHead className="w-14">Photo</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>{t('admin.featured')}</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data ?? []).map((row) => (
                <TableRow key={row.id} className="border-border/60">
                  <TableCell>
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-border/60">
                      <img src={row.photo} alt={row.name} className="h-full w-full object-cover" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-foreground">{pick(row.name, row.nameBn)}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{row.email}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{pick(row.role, row.roleBn)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.order ?? 0}</TableCell>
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
              {editing ? t('admin.edit') : 'New Team Member'}
            </DialogTitle>
            <DialogDescription className="sr-only">Team member editor</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Name *">
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </Field>
            <Field label="Name (Bangla)">
              <Input value={form.nameBn} onChange={(e) => setForm((f) => ({ ...f, nameBn: e.target.value }))} />
            </Field>
            <Field label="Role">
              <Input value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} />
            </Field>
            <Field label="Role (Bangla)">
              <Input value={form.roleBn} onChange={(e) => setForm((f) => ({ ...f, roleBn: e.target.value }))} />
            </Field>
            <Field label="Bio" className="md:col-span-2">
              <Textarea rows={3} value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} />
            </Field>
            <Field label="Bio (Bangla)" className="md:col-span-2">
              <Textarea rows={3} value={form.bioBn} onChange={(e) => setForm((f) => ({ ...f, bioBn: e.target.value }))} />
            </Field>
            <Field label="Photo" className="md:col-span-2">
              <div className="flex flex-wrap gap-2">
                <Input
                  value={form.photo}
                  onChange={(e) => setForm((f) => ({ ...f, photo: e.target.value }))}
                  placeholder="https://…"
                  className="min-w-48 flex-1"
                />
                <UploadBtn onUploaded={(url) => setForm((f) => ({ ...f, photo: url }))} />
              </div>
              {form.photo && (
                <div className="mt-2 h-28 w-28 overflow-hidden rounded-full border border-border/60">
                  <img src={form.photo} alt="Photo preview" className="h-full w-full object-cover" />
                </div>
              )}
            </Field>
            <Field label={t('consult.email')}>
              <Input value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </Field>
            <Field label="Order">
              <Input
                type="number"
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
              />
            </Field>
            <Field label="LinkedIn">
              <Input value={form.linkedin} onChange={(e) => setForm((f) => ({ ...f, linkedin: e.target.value }))} />
            </Field>
            <Field label="Instagram">
              <Input value={form.instagram} onChange={(e) => setForm((f) => ({ ...f, instagram: e.target.value }))} />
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
