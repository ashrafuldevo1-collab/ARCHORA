'use client'

import { useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Copy, Pencil, Plus, Send, Trash2, X } from 'lucide-react'
import { useApp } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { apiFetch, GoldButton, PageLoader, StatusPill } from '@/components/app/primitives'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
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
import type { ConsultationDTO, QuotationDTO } from '@/lib/types'
import {
  ConfirmDelete,
  Field,
  fmtDate,
  IconBtn,
  ListShell,
  NONE,
  OutlineBtn,
  PageHead,
  RowEditor,
  toastErr,
  toInputDate,
} from '@/components/admin/admin-ui'
import type { AdminClientRow, QuoteForm } from '@/components/admin/admin-ui'

// ─────────────────────────────── Quotations ───────────────────────────────

const emptyQuote: QuoteForm = {
  clientId: '',
  consultationId: '',
  title: '',
  projectScope: '',
  timeline: '',
  validUntil: '',
  currency: 'USD',
  taxRate: '0',
  discount: '0',
  terms: '',
  noteToClient: '',
  items: [],
}

export function QuotationsSection() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const qc = useQueryClient()
  const { data: quotes, isLoading } = useQuery({
    queryKey: ['admin-quotations'],
    queryFn: () => apiFetch<QuotationDTO[]>('/api/admin/quotations'),
  })
  const { data: clients } = useQuery({
    queryKey: ['admin-clients'],
    queryFn: () => apiFetch<AdminClientRow[]>('/api/admin/clients'),
  })
  const { data: consultations } = useQuery({
    queryKey: ['admin-consultations'],
    queryFn: () => apiFetch<ConsultationDTO[]>('/api/consultations'),
  })

  const [dlgOpen, setDlgOpen] = useState(false)
  const [editing, setEditing] = useState<QuotationDTO | null>(null)
  const [form, setForm] = useState<QuoteForm>(emptyQuote)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const computed = useMemo(() => {
    const subtotal = form.items.reduce((s, it) => s + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0), 0)
    const taxRate = Number(form.taxRate) || 0
    const discount = Number(form.discount) || 0
    return { subtotal, tax: (subtotal * taxRate) / 100, discount, total: subtotal + (subtotal * taxRate) / 100 - discount }
  }, [form])

  function openNew() {
    setEditing(null)
    setForm(emptyQuote)
    setDlgOpen(true)
  }

  function openEdit(q: QuotationDTO) {
    setEditing(q)
    setForm({
      clientId: q.client?.id ?? '',
      consultationId: q.consultationId ?? '',
      title: q.title,
      projectScope: q.projectScope ?? '',
      timeline: q.timeline ?? '',
      validUntil: q.validUntil ?? '',
      currency: q.currency || 'USD',
      taxRate: String(q.taxRate ?? 0),
      discount: String(q.discount ?? 0),
      terms: q.terms ?? '',
      noteToClient: q.noteToClient ?? '',
      items: (q.items ?? []).map((it) => ({
        description: it.description,
        detail: it.detail ?? '',
        quantity: String(it.quantity),
        unit: it.unit ?? 'lot',
        unitPrice: String(it.unitPrice),
      })),
    })
    setDlgOpen(true)
  }

  function buildBody() {
    return {
      clientId: form.clientId,
      title: form.title.trim() || undefined,
      consultationId: form.consultationId || undefined,
      projectScope: form.projectScope || undefined,
      timeline: form.timeline || undefined,
      validUntil: form.validUntil || undefined,
      currency: form.currency || 'USD',
      taxRate: Number(form.taxRate) || 0,
      discount: Number(form.discount) || 0,
      terms: form.terms || undefined,
      noteToClient: form.noteToClient || undefined,
      items: form.items
        .filter((it) => it.description.trim() || Number(it.unitPrice) > 0)
        .map((it, i) => ({
          description: it.description.trim() || 'Service',
          detail: it.detail || undefined,
          quantity: Number(it.quantity) || 1,
          unit: it.unit || 'lot',
          unitPrice: Number(it.unitPrice) || 0,
          order: i,
        })),
    }
  }

  async function save() {
    if (!form.clientId) {
      toast.error('Select a client')
      return
    }
    setSaving(true)
    try {
      if (editing) {
        await apiFetch(`/api/admin/quotations/${editing.id}`, { method: 'PUT', body: JSON.stringify(buildBody()) })
        toast.success('Quotation updated')
      } else {
        await apiFetch('/api/admin/quotations', { method: 'POST', body: JSON.stringify(buildBody()) })
        toast.success('Quotation created')
      }
      setDlgOpen(false)
      await qc.invalidateQueries({ queryKey: ['admin-quotations'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    } finally {
      setSaving(false)
    }
  }

  async function sendQuote(q: QuotationDTO) {
    try {
      await apiFetch(`/api/admin/quotations/${q.id}/send`, { method: 'POST' })
      toast.success('Proposal sent to client portal')
      await qc.invalidateQueries({ queryKey: ['admin-quotations'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  async function copyLink(q: QuotationDTO) {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/#/quotation/${q.accessToken}`)
      toast.success(t('admin.copied'))
    } catch {
      toast.error(t('common.error'))
    }
  }

  async function remove() {
    if (!deleteId) return
    try {
      await apiFetch(`/api/admin/quotations/${deleteId}`, { method: 'DELETE' })
      toast.success('Quotation deleted')
      setDeleteId(null)
      await qc.invalidateQueries({ queryKey: ['admin-quotations'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.quotations')}
        action={
          <GoldButton onClick={openNew} className="px-5 py-3 text-[11px]">
            <Plus className="size-4" />
            New Proposal
          </GoldButton>
        }
      />

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : (
        <ListShell empty={(quotes ?? []).length === 0} emptyTitle={t('admin.noData')}>
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead>No.</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>{t('quote.total')}</TableHead>
                <TableHead>{t('admin.status')}</TableHead>
                <TableHead>{t('admin.sent')}</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(quotes ?? []).map((q) => (
                <TableRow key={q.id} className="border-border/60">
                  <TableCell className="font-mono text-xs text-muted-foreground">{q.quoteNumber}</TableCell>
                  <TableCell className="font-medium text-foreground">{q.title}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{q.client?.name ?? '—'}</TableCell>
                  <TableCell className="text-sm">
                    {q.currency} {Number(q.total).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <StatusPill status={q.status} />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{fmtDate(q.sentAt, lang)}</TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-1.5">
                      {q.status === 'DRAFT' && (
                        <IconBtn onClick={() => sendQuote(q)} title={t('admin.send')}>
                          <Send className="size-3.5" />
                        </IconBtn>
                      )}
                      <IconBtn onClick={() => copyLink(q)} title={t('admin.copyLink')}>
                        <Copy className="size-3.5" />
                      </IconBtn>
                      <IconBtn onClick={() => openEdit(q)} title={t('admin.edit')}>
                        <Pencil className="size-3.5" />
                      </IconBtn>
                      <IconBtn onClick={() => setDeleteId(q.id)} title={t('admin.delete')} danger>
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
              {editing ? editing.quoteNumber : t('quote.title')}
            </DialogTitle>
            <DialogDescription className="sr-only">Quotation editor</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Client *">
              <Select
                value={form.clientId || undefined}
                onValueChange={(v) => setForm((f) => ({ ...f, clientId: v }))}
                disabled={!!editing}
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
            <Field label="Linked consultation">
              <Select
                value={form.consultationId || NONE}
                onValueChange={(v) => setForm((f) => ({ ...f, consultationId: v === NONE ? '' : v }))}
              >
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue placeholder={t('common.select')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>—</SelectItem>
                  {(consultations ?? []).map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.ref} — {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Title" className="md:col-span-2">
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </Field>
            <Field label={t('quote.scope')} className="md:col-span-2">
              <Textarea
                rows={3}
                value={form.projectScope}
                onChange={(e) => setForm((f) => ({ ...f, projectScope: e.target.value }))}
              />
            </Field>
            <Field label={t('quote.timeline')}>
              <Input value={form.timeline} onChange={(e) => setForm((f) => ({ ...f, timeline: e.target.value }))} />
            </Field>
            <Field label={t('quote.validUntil')}>
              <Input
                type="date"
                value={toInputDate(form.validUntil)}
                onChange={(e) => setForm((f) => ({ ...f, validUntil: e.target.value }))}
              />
            </Field>
            <Field label="Currency">
              <Select value={form.currency} onValueChange={(v) => setForm((f) => ({ ...f, currency: v }))}>
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                  <SelectItem value="BDT">BDT</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label={`${t('quote.tax')} (%)`}>
              <Input
                type="number"
                min="0"
                step="any"
                value={form.taxRate}
                onChange={(e) => setForm((f) => ({ ...f, taxRate: e.target.value }))}
              />
            </Field>
            <Field label={t('quote.discount')}>
              <Input
                type="number"
                min="0"
                step="any"
                value={form.discount}
                onChange={(e) => setForm((f) => ({ ...f, discount: e.target.value }))}
              />
            </Field>
            <Field label={t('quote.terms')} className="md:col-span-2">
              <Textarea rows={3} value={form.terms} onChange={(e) => setForm((f) => ({ ...f, terms: e.target.value }))} />
            </Field>
            <Field label={t('quote.note')} className="md:col-span-2">
              <Textarea
                rows={2}
                value={form.noteToClient}
                onChange={(e) => setForm((f) => ({ ...f, noteToClient: e.target.value }))}
              />
            </Field>

            <div className="md:col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">{t('quote.items')}</Label>
              <div className="mt-2">
                <RowEditor
                  items={form.items}
                  onChange={(items) => setForm((f) => ({ ...f, items }))}
                  create={() => ({ description: '', detail: '', quantity: '1', unit: 'lot', unitPrice: '0' })}
                  addLabel="Add item"
                  render={(it, update, remove) => (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <Input
                          placeholder={t('quote.item')}
                          value={it.description}
                          onChange={(e) => update({ description: e.target.value })}
                          className="min-w-48 flex-1"
                        />
                        <Input
                          placeholder="Detail"
                          value={it.detail}
                          onChange={(e) => update({ detail: e.target.value })}
                          className="min-w-36 flex-1"
                        />
                        <IconBtn onClick={remove} title="Remove" danger>
                          <X className="size-3.5" />
                        </IconBtn>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Input
                          type="number"
                          min="0"
                          step="any"
                          placeholder={t('quote.qty')}
                          value={it.quantity}
                          onChange={(e) => update({ quantity: e.target.value })}
                          className="w-24"
                        />
                        <Input
                          placeholder="Unit"
                          value={it.unit}
                          onChange={(e) => update({ unit: e.target.value })}
                          className="w-28"
                        />
                        <Input
                          type="number"
                          min="0"
                          step="any"
                          placeholder={t('quote.unitPrice')}
                          value={it.unitPrice}
                          onChange={(e) => update({ unitPrice: e.target.value })}
                          className="w-32"
                        />
                        <span className="ml-auto text-sm text-muted-foreground">
                          {((Number(it.quantity) || 0) * (Number(it.unitPrice) || 0)).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  )}
                />
              </div>
            </div>

            <div className="border border-border bg-muted/40 p-4 text-sm md:col-span-2 md:ml-auto md:w-72">
              <div className="flex justify-between py-0.5">
                <span className="text-muted-foreground">{t('quote.subtotal')}</span>
                <span>{computed.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-muted-foreground">{t('quote.tax')}</span>
                <span>{computed.tax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-muted-foreground">{t('quote.discount')}</span>
                <span>-{computed.discount.toLocaleString()}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between py-0.5 font-semibold">
                <span>{t('quote.total')}</span>
                <span>{computed.total.toLocaleString()}</span>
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
