'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Pencil, Plus, Trash2 } from 'lucide-react'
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
  fmtDate,
  IconBtn,
  ListShell,
  OutlineBtn,
  PageHead,
  toastErr,
  UploadBtn,
} from '@/components/admin/admin-ui'
import type { JournalRow } from '@/components/admin/admin-ui'

// ─────────────────────────────── Journal ───────────────────────────────

const emptyPost = {
  title: '',
  titleBn: '',
  excerpt: '',
  excerptBn: '',
  content: '',
  contentBn: '',
  cover: '',
  author: 'ARCHORA Studio',
  category: 'Journal',
  tags: '',
  readMinutes: '5',
  isPublished: true,
}

export function JournalSection() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const qc = useQueryClient()
  const pick = (en?: string | null, bn?: string | null) => (lang === 'bn' && bn ? bn : (en ?? ''))

  const { data, isLoading } = useQuery({
    queryKey: ['admin-blog'],
    queryFn: () => apiFetch<JournalRow[]>('/api/admin/blog'),
  })
  const [dlgOpen, setDlgOpen] = useState(false)
  const [editing, setEditing] = useState<JournalRow | null>(null)
  const [form, setForm] = useState(emptyPost)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  function openNew() {
    setEditing(null)
    setForm(emptyPost)
    setDlgOpen(true)
  }

  function openEdit(row: JournalRow) {
    setEditing(row)
    setForm({
      title: row.title,
      titleBn: row.titleBn ?? '',
      excerpt: row.excerpt ?? '',
      excerptBn: row.excerptBn ?? '',
      content: row.content ?? '',
      contentBn: row.contentBn ?? '',
      cover: row.cover ?? '',
      author: row.author,
      category: row.category,
      tags: row.tags ?? '',
      readMinutes: String(row.readMinutes ?? 5),
      isPublished: row.isPublished ?? true,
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
      author: form.author.trim() || 'ARCHORA Studio',
      category: form.category.trim() || 'Journal',
      readMinutes: Number(form.readMinutes) || 5,
      isPublished: form.isPublished,
    }
    if (editing) {
      body.titleBn = form.titleBn
      body.excerpt = form.excerpt
      body.excerptBn = form.excerptBn
      body.content = form.content
      body.contentBn = form.contentBn
      body.cover = form.cover
      body.tags = form.tags
      await apiFetch(`/api/admin/blog/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) })
      toast.success('Post updated')
    } else {
      if (form.titleBn.trim()) body.titleBn = form.titleBn.trim()
      if (form.excerpt.trim()) body.excerpt = form.excerpt
      if (form.excerptBn.trim()) body.excerptBn = form.excerptBn
      if (form.content.trim()) body.content = form.content
      if (form.contentBn.trim()) body.contentBn = form.contentBn
      if (form.cover.trim()) body.cover = form.cover.trim()
      if (form.tags.trim()) body.tags = form.tags.trim()
      await apiFetch('/api/admin/blog', { method: 'POST', body: JSON.stringify(body) })
      toast.success('Post created')
    }
    setDlgOpen(false)
    await qc.invalidateQueries({ queryKey: ['admin-blog'] })
    await qc.invalidateQueries({ queryKey: ['blog'] })
  }

  async function remove() {
    if (!deleteId) return
    try {
      await apiFetch(`/api/admin/blog/${deleteId}`, { method: 'DELETE' })
      toast.success('Post deleted')
      setDeleteId(null)
      await qc.invalidateQueries({ queryKey: ['admin-blog'] })
      await qc.invalidateQueries({ queryKey: ['blog'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.journal')}
        action={
          <GoldButton onClick={openNew} className="px-5 py-3 text-[11px]">
            <Plus className="size-4" />
            New Post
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
                <TableHead className="w-16">Cover</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Read</TableHead>
                <TableHead>Published</TableHead>
                <TableHead>{t('admin.status')}</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data ?? []).map((row) => (
                <TableRow key={row.id} className="border-border/60">
                  <TableCell>
                    {row.cover ? (
                      <div className="h-10 w-14 overflow-hidden border border-border/60">
                        <img src={row.cover} alt={row.title} className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <p className="max-w-xs truncate font-medium text-foreground">{pick(row.title, row.titleBn)}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.author}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.category}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.readMinutes} min</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{fmtDate(row.publishedAt, lang)}</TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        'inline-block px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em]',
                        (row.isPublished ?? true) ? 'bg-gold/15 text-gold-deep dark:text-gold-soft' : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {(row.isPublished ?? true) ? 'Published' : 'Draft'}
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
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">
              {editing ? t('admin.edit') : 'New Post'}
            </DialogTitle>
            <DialogDescription className="sr-only">Journal post editor</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title *" className="md:col-span-2">
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </Field>
            <Field label="Title (Bangla)" className="md:col-span-2">
              <Input value={form.titleBn} onChange={(e) => setForm((f) => ({ ...f, titleBn: e.target.value }))} />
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
            <Field label="Content" className="md:col-span-2">
              <Textarea
                rows={10}
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              />
            </Field>
            <Field label="Content (Bangla)" className="md:col-span-2">
              <Textarea
                rows={10}
                value={form.contentBn}
                onChange={(e) => setForm((f) => ({ ...f, contentBn: e.target.value }))}
              />
            </Field>
            <Field label="Cover image" className="md:col-span-2">
              <div className="flex flex-wrap gap-2">
                <Input
                  value={form.cover}
                  onChange={(e) => setForm((f) => ({ ...f, cover: e.target.value }))}
                  placeholder="https://…"
                  className="min-w-48 flex-1"
                />
                <UploadBtn onUploaded={(url) => setForm((f) => ({ ...f, cover: url }))} />
              </div>
              {form.cover && (
                <div className="mt-2 h-32 w-full max-w-sm overflow-hidden border border-border/60">
                  <img src={form.cover} alt="Cover preview" className="h-full w-full object-cover" />
                </div>
              )}
            </Field>
            <Field label="Author">
              <Input value={form.author} onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))} />
            </Field>
            <Field label="Category">
              <Input value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} />
            </Field>
            <Field label="Tags" hint="Comma separated">
              <Input value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))} />
            </Field>
            <Field label="Read minutes">
              <Input
                type="number"
                min="1"
                value={form.readMinutes}
                onChange={(e) => setForm((f) => ({ ...f, readMinutes: e.target.value }))}
              />
            </Field>
            <div className="md:col-span-2">
              <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
                <Switch checked={form.isPublished} onCheckedChange={(v) => setForm((f) => ({ ...f, isPublished: v }))} />
                Published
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
