'use client'

import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useT } from '@/lib/i18n'
import { apiFetch, GoldButton, PageLoader } from '@/components/app/primitives'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field, PageHead, SETTINGS_KEYS, toastErr, UploadBtn } from '@/components/admin/admin-ui'

// ─────────────────────────────── Website settings ───────────────────────────────

export function SettingsSection() {
  const t = useT()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => apiFetch<Record<string, string>>('/api/admin/settings'),
  })
  const [form, setForm] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data) setForm({ ...data })
  }, [data])

  async function save() {
    setSaving(true)
    try {
      await apiFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(form) })
      toast.success('Settings saved')
      await qc.invalidateQueries({ queryKey: ['admin-settings'] })
      await qc.invalidateQueries({ queryKey: ['settings'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    } finally {
      setSaving(false)
    }
  }

  if (isLoading) return <PageLoader label={t('common.loading')} />

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.settings')}
        action={
          <GoldButton onClick={save} disabled={saving} className="px-5 py-3 text-[11px]">
            {saving ? t('admin.saving') : t('admin.save')}
          </GoldButton>
        }
      />

      <div className="grid gap-4 border border-border bg-card p-5 md:grid-cols-2 md:p-6">
        {SETTINGS_KEYS.map((s) =>
          s.key === 'heroImage' ? (
            <Field key={s.key} label={s.label} className="md:col-span-2">
              <div className="flex flex-wrap gap-2">
                <Input
                  value={form[s.key] ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, [s.key]: e.target.value }))}
                  placeholder="https://…"
                  className="min-w-48 flex-1"
                />
                <UploadBtn onUploaded={(url) => setForm((f) => ({ ...f, heroImage: url }))} />
              </div>
              {form[s.key] && (
                <div className="mt-2 h-36 w-full max-w-md overflow-hidden border border-border/60">
                  <img src={form[s.key]} alt="Hero preview" className="h-full w-full object-cover" />
                </div>
              )}
            </Field>
          ) : (
            <Field key={s.key} label={s.label} className={s.textarea ? 'md:col-span-2' : ''}>
              {s.textarea ? (
                <Textarea
                  rows={3}
                  value={form[s.key] ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, [s.key]: e.target.value }))}
                />
              ) : (
                <Input
                  value={form[s.key] ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, [s.key]: e.target.value }))}
                />
              )}
            </Field>
          )
        )}
      </div>
    </div>
  )
}
