'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApp } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { apiFetch, GoldButton, PageLoader, StatusPill } from '@/components/app/primitives'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'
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
  fmtDate,
  fmtMoney,
  IconBtn,
  InfoItem,
  ListShell,
  MILESTONE_STATUSES,
  OutlineBtn,
  PageHead,
  RowEditor,
  toastErr,
  toInputDate,
  UploadBtn,
} from '@/components/admin/admin-ui'
import type { AdminClientRow, AdminProject, ClientProjectRow, CpForm } from '@/components/admin/admin-ui'

// ─────────────────────────────── Clients + Client Projects ───────────────────────────────

const emptyCp: CpForm = {
  clientId: '',
  projectId: '',
  progress: '0',
  startedAt: '',
  dueDate: '',
  milestones: [],
}

export function ClientsSection() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const qc = useQueryClient()
  const { data: clients, isLoading } = useQuery({
    queryKey: ['admin-clients'],
    queryFn: () => apiFetch<AdminClientRow[]>('/api/admin/clients'),
  })
  const { data: cps } = useQuery({
    queryKey: ['admin-client-projects'],
    queryFn: () => apiFetch<ClientProjectRow[]>('/api/admin/client-projects'),
  })
  const { data: projects } = useQuery({
    queryKey: ['admin-projects'],
    queryFn: () => apiFetch<AdminProject[]>('/api/admin/projects'),
  })

  const [tab, setTab] = useState<'clients' | 'assignments'>('clients')

  // Manage client
  const [manage, setManage] = useState<AdminClientRow | null>(null)
  const [notes, setNotes] = useState('')
  const [activeSw, setActiveSw] = useState(true)
  const manageFresh = manage ? (clients ?? []).find((c) => c.id === manage.id) ?? manage : null

  // Add client
  const [addOpen, setAddOpen] = useState(false)
  const [newClient, setNewClient] = useState({ name: '', email: '', password: '', phone: '', company: '', address: '' })

  // Client project dialog
  const [cpOpen, setCpOpen] = useState(false)
  const [cpEditingId, setCpEditingId] = useState<string | null>(null)
  const [cpForm, setCpForm] = useState<CpForm>(emptyCp)
  const [deleteCpId, setDeleteCpId] = useState<string | null>(null)

  // Documents (edit dialog)
  const [docName, setDocName] = useState('')
  const [docUrl, setDocUrl] = useState('')

  const cpEditing = cpEditingId ? (cps ?? []).find((c) => c.id === cpEditingId) ?? null : null

  function openManage(c: AdminClientRow) {
    setManage(c)
    setNotes(c.internalNotes ?? '')
    setActiveSw(c.isActive ?? true)
  }

  function openCpNew() {
    setCpEditingId(null)
    setCpForm(emptyCp)
    setDocName('')
    setDocUrl('')
    setCpOpen(true)
  }

  function openCpEdit(cp: ClientProjectRow) {
    setCpEditingId(cp.id)
    setCpForm({
      clientId: cp.clientId ?? '',
      projectId: cp.project?.id ?? '',
      progress: String(cp.progress ?? 0),
      startedAt: toInputDate(cp.startedAt),
      dueDate: toInputDate(cp.dueDate),
      milestones: (cp.milestones ?? []).map((m) => ({
        title: m.title,
        dueDate: toInputDate(m.dueDate),
        status: m.status || 'PENDING',
      })),
    })
    setDocName('')
    setDocUrl('')
    setCpOpen(true)
  }

  async function saveClient() {
    if (!manageFresh) return
    try {
      await apiFetch(`/api/admin/clients/${manageFresh.id}`, {
        method: 'PUT',
        body: JSON.stringify({ internalNotes: notes, isActive: activeSw }),
      })
      toast.success('Client updated')
      setManage(null)
      await qc.invalidateQueries({ queryKey: ['admin-clients'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  async function addClient() {
    if (!newClient.name.trim() || !newClient.email.trim()) {
      toast.error('Name and email are required')
      return
    }
    if (newClient.password.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    try {
      await apiFetch('/api/admin/clients', {
        method: 'POST',
        body: JSON.stringify({
          name: newClient.name.trim(),
          email: newClient.email.trim(),
          password: newClient.password,
          phone: newClient.phone || undefined,
          company: newClient.company || undefined,
          address: newClient.address || undefined,
        }),
      })
      toast.success('Client created')
      setAddOpen(false)
      setNewClient({ name: '', email: '', password: '', phone: '', company: '', address: '' })
      await qc.invalidateQueries({ queryKey: ['admin-clients'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  async function saveCp() {
    const milestones = cpForm.milestones
      .filter((m) => m.title.trim())
      .map((m, i) => ({ title: m.title.trim(), dueDate: m.dueDate || undefined, status: m.status, order: i }))
    try {
      if (cpEditing) {
        await apiFetch(`/api/admin/client-projects/${cpEditing.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            progress: Number(cpForm.progress) || 0,
            startedAt: cpForm.startedAt || undefined,
            dueDate: cpForm.dueDate || undefined,
            milestones,
          }),
        })
        toast.success('Assignment updated')
      } else {
        if (!cpForm.clientId || !cpForm.projectId) {
          toast.error('Select a client and a project')
          return
        }
        await apiFetch('/api/admin/client-projects', {
          method: 'POST',
          body: JSON.stringify({
            clientId: cpForm.clientId,
            projectId: cpForm.projectId,
            progress: Number(cpForm.progress) || 0,
            startedAt: cpForm.startedAt || undefined,
            dueDate: cpForm.dueDate || undefined,
            milestones,
          }),
        })
        toast.success('Project assigned')
      }
      setCpOpen(false)
      await qc.invalidateQueries({ queryKey: ['admin-client-projects'] })
      await qc.invalidateQueries({ queryKey: ['admin-clients'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  async function removeCp() {
    if (!deleteCpId) return
    try {
      await apiFetch(`/api/admin/client-projects/${deleteCpId}`, { method: 'DELETE' })
      toast.success('Assignment removed')
      setDeleteCpId(null)
      await qc.invalidateQueries({ queryKey: ['admin-client-projects'] })
      await qc.invalidateQueries({ queryKey: ['admin-clients'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  async function addDoc() {
    if (!cpEditing || !docName.trim() || !docUrl.trim()) {
      toast.error('Document name and URL are required')
      return
    }
    try {
      await apiFetch('/api/admin/documents', {
        method: 'POST',
        body: JSON.stringify({
          clientProjectId: cpEditing.id,
          name: docName.trim(),
          url: docUrl.trim(),
          type: 'PDF',
        }),
      })
      toast.success('Document added')
      setDocName('')
      setDocUrl('')
      await qc.invalidateQueries({ queryKey: ['admin-client-projects'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  async function delDoc(id: string) {
    try {
      await apiFetch(`/api/admin/documents?id=${id}`, { method: 'DELETE' })
      await qc.invalidateQueries({ queryKey: ['admin-client-projects'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.clients')}
        action={
          <>
            <div className="flex border border-border p-1">
              <button
                type="button"
                onClick={() => setTab('clients')}
                className={cn(
                  'cursor-pointer px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors',
                  tab === 'clients' ? 'bg-charcoal text-ivory dark:bg-gold dark:text-charcoal' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {t('admin.clients')}
              </button>
              <button
                type="button"
                onClick={() => setTab('assignments')}
                className={cn(
                  'cursor-pointer px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors',
                  tab === 'assignments' ? 'bg-charcoal text-ivory dark:bg-gold dark:text-charcoal' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                Assignments
              </button>
            </div>
            {tab === 'clients' ? (
              <GoldButton onClick={() => setAddOpen(true)} className="px-5 py-3 text-[11px]">
                {t('admin.addClient')}
              </GoldButton>
            ) : (
              <GoldButton onClick={openCpNew} className="px-5 py-3 text-[11px]">
                <Plus className="size-4" />
                New Assignment
              </GoldButton>
            )}
          </>
        }
      />

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : tab === 'clients' ? (
        <ListShell empty={(clients ?? []).length === 0} emptyTitle={t('admin.noData')}>
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead>Client</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Projects</TableHead>
                <TableHead>Consultations</TableHead>
                <TableHead>Quote Value</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(clients ?? []).map((c) => (
                <TableRow key={c.id} className="border-border/60">
                  <TableCell>
                    <p className="font-medium text-foreground">{c.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{c.email}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.company || '—'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.phone || '—'}</TableCell>
                  <TableCell className="text-sm">{(c.clientProjects ?? []).length}</TableCell>
                  <TableCell className="text-sm">{(c.consultations ?? []).length}</TableCell>
                  <TableCell className="text-sm">
                    {fmtMoney((c.quotations ?? []).reduce((s, q) => s + Number(q.total), 0))}
                  </TableCell>
                  <TableCell className="text-right">
                    <IconBtn onClick={() => openManage(c)} title={t('admin.edit')}>
                      <Pencil className="size-3.5" />
                    </IconBtn>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListShell>
      ) : (
        <ListShell empty={(cps ?? []).length === 0} emptyTitle={t('admin.noData')}>
          {(cps ?? []).map((cp) => (
            <div
              key={cp.id}
              className="flex flex-col gap-3 border-b border-border/60 p-4 last:border-0 md:flex-row md:items-center"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                  {cp.client?.name ?? '—'} <span className="text-gold-deep dark:text-gold-soft">→</span>{' '}
                  {cp.project?.title ?? '—'}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {(cp.milestones ?? []).length} milestones · due {fmtDate(cp.dueDate, lang)}
                </p>
              </div>
              <div className="flex items-center gap-3 md:w-64">
                <Progress value={cp.progress ?? 0} className="h-1.5 flex-1" />
                <span className="w-10 shrink-0 text-right text-xs text-muted-foreground">{cp.progress ?? 0}%</span>
              </div>
              <div className="flex gap-1.5">
                <IconBtn onClick={() => openCpEdit(cp)} title={t('admin.edit')}>
                  <Pencil className="size-3.5" />
                </IconBtn>
                <IconBtn onClick={() => setDeleteCpId(cp.id)} title={t('admin.delete')} danger>
                  <Trash2 className="size-3.5" />
                </IconBtn>
              </div>
            </div>
          ))}
        </ListShell>
      )}

      {/* Manage client dialog */}
      <Dialog open={manage !== null} onOpenChange={(v) => !v && setManage(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">{manageFresh?.name}</DialogTitle>
            <DialogDescription className="sr-only">Client details</DialogDescription>
          </DialogHeader>
          {manageFresh && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                <InfoItem label={t('consult.email')} value={manageFresh.email} />
                <InfoItem label={t('consult.phone')} value={manageFresh.phone} />
                <InfoItem label="Company" value={manageFresh.company} />
                <InfoItem label="Address" value={manageFresh.address} />
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="border border-border/60 p-3">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Projects</p>
                  <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto">
                    {(manageFresh.clientProjects ?? []).length === 0 && (
                      <p className="text-xs text-muted-foreground">{t('admin.noData')}</p>
                    )}
                    {(manageFresh.clientProjects ?? []).map((cp) => (
                      <div key={cp.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate text-foreground">{cp.project?.title}</span>
                        <span className="shrink-0 text-muted-foreground">{cp.progress ?? 0}%</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border border-border/60 p-3">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Consultations</p>
                  <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto">
                    {(manageFresh.consultations ?? []).length === 0 && (
                      <p className="text-xs text-muted-foreground">{t('admin.noData')}</p>
                    )}
                    {(manageFresh.consultations ?? []).map((c) => (
                      <div key={c.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-mono text-foreground">{c.ref}</span>
                        <StatusPill status={c.status} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border border-border/60 p-3">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Quotations</p>
                  <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto">
                    {(manageFresh.quotations ?? []).length === 0 && (
                      <p className="text-xs text-muted-foreground">{t('admin.noData')}</p>
                    )}
                    {(manageFresh.quotations ?? []).map((q) => (
                      <div key={q.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-mono text-foreground">{q.quoteNumber}</span>
                        <span className="flex shrink-0 items-center gap-1.5">
                          <StatusPill status={q.status} />
                          <span className="text-muted-foreground">{Number(q.total).toLocaleString()}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <Field label={t('admin.notes')}>
                <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </Field>

              <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
                <Switch checked={activeSw} onCheckedChange={setActiveSw} />
                Account active
              </label>

              <div className="flex justify-end gap-2">
                <OutlineBtn onClick={() => setManage(null)}>{t('admin.cancel')}</OutlineBtn>
                <GoldButton onClick={saveClient} className="px-6 py-3 text-[11px]">
                  {t('admin.save')}
                </GoldButton>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add client dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">{t('admin.addClient')}</DialogTitle>
            <DialogDescription className="sr-only">Create a client account</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <Field label="Name *">
              <Input
                value={newClient.name}
                onChange={(e) => setNewClient((c) => ({ ...c, name: e.target.value }))}
              />
            </Field>
            <Field label={t('consult.email') + ' *'}>
              <Input
                type="email"
                value={newClient.email}
                onChange={(e) => setNewClient((c) => ({ ...c, email: e.target.value }))}
              />
            </Field>
            <Field label={t('auth.password') + ' *'} hint="Minimum 8 characters">
              <Input
                type="password"
                value={newClient.password}
                onChange={(e) => setNewClient((c) => ({ ...c, password: e.target.value }))}
              />
            </Field>
            <Field label={t('consult.phone')}>
              <Input
                value={newClient.phone}
                onChange={(e) => setNewClient((c) => ({ ...c, phone: e.target.value }))}
              />
            </Field>
            <Field label="Company">
              <Input
                value={newClient.company}
                onChange={(e) => setNewClient((c) => ({ ...c, company: e.target.value }))}
              />
            </Field>
            <Field label="Address">
              <Input
                value={newClient.address}
                onChange={(e) => setNewClient((c) => ({ ...c, address: e.target.value }))}
              />
            </Field>
          </div>
          <DialogFooter className="gap-2">
            <OutlineBtn onClick={() => setAddOpen(false)}>{t('admin.cancel')}</OutlineBtn>
            <GoldButton onClick={addClient} className="px-6 py-3 text-[11px]">
              {t('admin.create')}
            </GoldButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Client project dialog (new assignment / edit) */}
      <Dialog open={cpOpen} onOpenChange={setCpOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">
              {cpEditing ? 'Edit Assignment' : 'New Assignment'}
            </DialogTitle>
            <DialogDescription className="sr-only">Client project assignment</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Client *">
              <Select
                value={cpForm.clientId || undefined}
                onValueChange={(v) => setCpForm((f) => ({ ...f, clientId: v }))}
                disabled={!!cpEditing}
              >
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue placeholder={t('common.select')} />
                </SelectTrigger>
                <SelectContent>
                  {(clients ?? []).map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name} — {c.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Project *">
              <Select
                value={cpForm.projectId || undefined}
                onValueChange={(v) => setCpForm((f) => ({ ...f, projectId: v }))}
                disabled={!!cpEditing}
              >
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue placeholder={t('common.select')} />
                </SelectTrigger>
                <SelectContent>
                  {(projects ?? []).map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label={`${t('client.progress')} (0-100)`}>
              <Input
                type="number"
                min="0"
                max="100"
                value={cpForm.progress}
                onChange={(e) => setCpForm((f) => ({ ...f, progress: e.target.value }))}
              />
              <Progress value={Number(cpForm.progress) || 0} className="mt-2 h-1.5" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Started">
                <Input
                  type="date"
                  value={cpForm.startedAt}
                  onChange={(e) => setCpForm((f) => ({ ...f, startedAt: e.target.value }))}
                />
              </Field>
              <Field label="Due">
                <Input
                  type="date"
                  value={cpForm.dueDate}
                  onChange={(e) => setCpForm((f) => ({ ...f, dueDate: e.target.value }))}
                />
              </Field>
            </div>

            <div className="md:col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                {t('client.milestones')}
              </Label>
              <div className="mt-2">
                <RowEditor
                  items={cpForm.milestones}
                  onChange={(milestones) => setCpForm((f) => ({ ...f, milestones }))}
                  create={() => ({ title: '', dueDate: '', status: 'PENDING' })}
                  addLabel="Add milestone"
                  render={(m, update, remove) => (
                    <div className="flex flex-wrap gap-2">
                      <Input
                        placeholder="Milestone title"
                        value={m.title}
                        onChange={(e) => update({ title: e.target.value })}
                        className="min-w-40 flex-1"
                      />
                      <Input
                        type="date"
                        value={m.dueDate}
                        onChange={(e) => update({ dueDate: e.target.value })}
                        className="w-40"
                      />
                      <Select value={m.status} onValueChange={(v) => update({ status: v })}>
                        <SelectTrigger className="w-40 cursor-pointer">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {MILESTONE_STATUSES.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s.replace('_', ' ')}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <IconBtn onClick={remove} title="Remove" danger>
                        <X className="size-3.5" />
                      </IconBtn>
                    </div>
                  )}
                />
              </div>
            </div>

            {cpEditing && (
              <div className="md:col-span-2">
                <Label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                  {t('client.documents')}
                </Label>
                <div className="mt-2 space-y-1.5">
                  {(cpEditing.documents ?? []).length === 0 && (
                    <p className="text-xs text-muted-foreground">{t('admin.noData')}</p>
                  )}
                  {(cpEditing.documents ?? []).map((d) => (
                    <div key={d.id} className="flex items-center justify-between gap-2 border border-border/60 px-3 py-2">
                      <a
                        href={d.url}
                        target="_blank"
                        rel="noreferrer"
                        className="cursor-pointer truncate text-sm text-gold-deep underline-offset-4 hover:underline dark:text-gold-soft"
                      >
                        {d.name}
                      </a>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{d.type}</span>
                        <IconBtn onClick={() => delDoc(d.id)} title={t('admin.delete')} danger>
                          <X className="size-3.5" />
                        </IconBtn>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Input
                    placeholder="Document name"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    className="w-44"
                  />
                  <Input
                    placeholder="Document URL"
                    value={docUrl}
                    onChange={(e) => setDocUrl(e.target.value)}
                    className="min-w-40 flex-1"
                  />
                  <UploadBtn onUploaded={(url) => setDocUrl(url)} label="Upload" />
                  <OutlineBtn onClick={addDoc}>
                    <Plus className="size-3.5" />
                    Add
                  </OutlineBtn>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 pt-2">
            <OutlineBtn onClick={() => setCpOpen(false)}>{t('admin.cancel')}</OutlineBtn>
            <GoldButton onClick={saveCp} className="px-6 py-3 text-[11px]">
              {t('admin.save')}
            </GoldButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete open={deleteCpId !== null} onOpenChange={(v) => !v && setDeleteCpId(null)} onConfirm={removeCp} />
    </div>
  )
}
