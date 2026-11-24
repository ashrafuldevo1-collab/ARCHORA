'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Pencil } from 'lucide-react'
import { useApp } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { apiFetch, GoldButton, PageLoader, StatusPill } from '@/components/app/primitives'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { ConsultationDTO } from '@/lib/types'
import {
  Field,
  fmtDate,
  IconBtn,
  InfoItem,
  ListShell,
  OutlineBtn,
  PageHead,
  toastErr,
  toInputDateTime,
} from '@/components/admin/admin-ui'

// ─────────────────────────────── Consultations ───────────────────────────────

export function ConsultationsSection() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const qc = useQueryClient()
  const { data: items, isLoading } = useQuery({
    queryKey: ['admin-consultations'],
    queryFn: () => apiFetch<ConsultationDTO[]>('/api/consultations'),
  })

  const [active, setActive] = useState<ConsultationDTO | null>(null)
  const [notes, setNotes] = useState('')
  const [scheduleAt, setScheduleAt] = useState('')
  const [mode, setMode] = useState('IN_PERSON')
  const [meetingNote, setMeetingNote] = useState('')
  const [busy, setBusy] = useState(false)

  const activeFresh = active ? (items ?? []).find((c) => c.id === active.id) ?? active : null

  function openDialog(c: ConsultationDTO) {
    setActive(c)
    setNotes(c.adminNotes ?? '')
    setScheduleAt(toInputDateTime(c.appointment?.scheduledAt))
    setMode(c.appointment?.mode || 'IN_PERSON')
    setMeetingNote(c.appointment?.meetingNote ?? '')
  }

  async function put(id: string, body: Record<string, unknown>, msg: string): Promise<boolean> {
    setBusy(true)
    try {
      await apiFetch(`/api/admin/consultations/${id}`, { method: 'PUT', body: JSON.stringify(body) })
      toast.success(msg)
      await qc.invalidateQueries({ queryKey: ['admin-consultations'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
      return true
    } catch (e) {
      toastErr(e, t('common.error'))
      return false
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHead title={t('admin.consultations')} />

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : (
        <ListShell empty={(items ?? []).length === 0} emptyTitle={t('admin.noData')}>
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead>Ref</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>{t('consult.budget')}</TableHead>
                <TableHead>{t('consult.preferredDate')}</TableHead>
                <TableHead>{t('admin.status')}</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(items ?? []).map((c) => (
                <TableRow key={c.id} className="border-border/60">
                  <TableCell className="font-mono text-xs text-muted-foreground">{c.ref}</TableCell>
                  <TableCell>
                    <p className="font-medium text-foreground">{c.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{c.email}</p>
                    <p className="text-xs text-muted-foreground">{c.phone}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.projectType}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.budget || '—'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.preferredDate || '—'}</TableCell>
                  <TableCell>
                    <StatusPill status={c.status} />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{fmtDate(c.createdAt, lang)}</TableCell>
                  <TableCell className="text-right">
                    <IconBtn onClick={() => openDialog(c)} title={t('admin.edit')}>
                      <Pencil className="size-3.5" />
                    </IconBtn>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListShell>
      )}

      {/* Detail dialog */}
      <Dialog open={active !== null} onOpenChange={(v) => !v && setActive(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">
              {activeFresh?.name} <span className="font-mono text-sm text-muted-foreground">{activeFresh?.ref}</span>
            </DialogTitle>
            <DialogDescription className="sr-only">Consultation detail</DialogDescription>
          </DialogHeader>

          {activeFresh && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-3">
                <InfoItem label={t('consult.email')} value={activeFresh.email} />
                <InfoItem label={t('consult.phone')} value={activeFresh.phone} />
                <InfoItem label={t('consult.projectType')} value={activeFresh.projectType} />
                <InfoItem label={t('consult.propertyType')} value={activeFresh.propertyType} />
                <InfoItem label={t('consult.size')} value={activeFresh.size} />
                <InfoItem label={t('consult.location')} value={activeFresh.location} />
                <InfoItem label={t('consult.budget')} value={activeFresh.budget} />
                <InfoItem label={t('consult.preferredDate')} value={activeFresh.preferredDate} />
                <InfoItem label="Assigned to" value={activeFresh.assignedTo?.name} />
              </div>

              {activeFresh.message && (
                <div className="whitespace-pre-wrap border border-border/60 bg-muted/40 p-3 text-sm text-foreground/80">
                  {activeFresh.message}
                </div>
              )}

              {(activeFresh.refImages ?? []).length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {activeFresh.refImages!.map((u) => (
                    <div key={u} className="h-20 w-20 overflow-hidden border border-border/60">
                      <img src={u} alt="Reference" className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              )}

              {activeFresh.appointment && (
                <div className="border border-gold/40 bg-gold/5 p-3 text-sm">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-deep dark:text-gold-soft">
                    Scheduled
                  </p>
                  <p className="mt-1 text-foreground">
                    {new Date(activeFresh.appointment.scheduledAt).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                    {' — '}
                    {activeFresh.appointment.mode.replace('_', ' ')}
                  </p>
                  {activeFresh.appointment.meetingNote && (
                    <p className="mt-1 text-xs text-muted-foreground">{activeFresh.appointment.meetingNote}</p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <OutlineBtn disabled={busy} onClick={() => put(activeFresh.id, { status: 'APPROVED' }, 'Approved')}>
                  {t('admin.approve')}
                </OutlineBtn>
                <OutlineBtn disabled={busy} onClick={() => put(activeFresh.id, { status: 'REJECTED' }, 'Rejected')}>
                  {t('admin.reject')}
                </OutlineBtn>
                <OutlineBtn disabled={busy} onClick={() => put(activeFresh.id, { status: 'COMPLETED' }, 'Completed')}>
                  Complete
                </OutlineBtn>
              </div>

              <Field label={t('admin.notes')}>
                <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </Field>
              <OutlineBtn disabled={busy} onClick={() => put(activeFresh.id, { adminNotes: notes }, 'Notes saved')}>
                {t('admin.save')}
              </OutlineBtn>

              <div className="space-y-3 border border-border p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {t('admin.schedule')}
                </p>
                <div className="grid gap-3 md:grid-cols-2">
                  <Field label="Date & time">
                    <Input type="datetime-local" value={scheduleAt} onChange={(e) => setScheduleAt(e.target.value)} />
                  </Field>
                  <Field label="Mode">
                    <Select value={mode} onValueChange={setMode}>
                      <SelectTrigger className="w-full cursor-pointer">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="IN_PERSON">In person</SelectItem>
                        <SelectItem value="VIDEO">Video call</SelectItem>
                        <SelectItem value="PHONE">Phone call</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Meeting note" className="md:col-span-2">
                    <Textarea rows={2} value={meetingNote} onChange={(e) => setMeetingNote(e.target.value)} />
                  </Field>
                </div>
                <GoldButton
                  disabled={busy || !scheduleAt}
                  className="px-6 py-3 text-[11px]"
                  onClick={() => {
                    if (!activeFresh || !scheduleAt) return
                    put(
                      activeFresh.id,
                      { scheduledAt: new Date(scheduleAt).toISOString(), mode, meetingNote },
                      'Appointment scheduled'
                    )
                  }}
                >
                  {t('admin.schedule')}
                </GoldButton>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
