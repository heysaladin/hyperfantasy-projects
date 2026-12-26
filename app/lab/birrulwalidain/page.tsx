'use client'

import { useEffect, useState } from 'react'
import { format, isPast, isToday, differenceInCalendarDays } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import { Pencil, Trash2, X, Check, CalendarDays, Building2, User, ListChecks, Clock, Sparkles, ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { createBirrulwalidainClient, type Schedule, type ScheduleInput } from '@/lib/supabase/birrulwalidain'
import { cn } from '@/lib/utils'

const supabase = createBirrulwalidainClient()

const EMPTY_FORM: ScheduleInput = {
  patient_name: '',
  doctor_name: '',
  specialty: '',
  hospital: '',
  scheduled_date: '',
  notes: '',
  status: 'upcoming',
}

type Tab = 'checklist' | 'next' | 'history'

function dateObj(s: Schedule) {
  return new Date(s.scheduled_date + 'T00:00:00')
}

export default function BirrulwalidainPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('checklist')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<ScheduleInput>(EMPTY_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function fetchSchedules() {
    setLoading(true)
    const { data } = await supabase
      .from('schedules')
      .select('*')
      .order('scheduled_date', { ascending: true })
    setSchedules(data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchSchedules() }, [])

  function openEdit(s: Schedule) {
    setForm({
      patient_name: s.patient_name,
      doctor_name: s.doctor_name,
      specialty: s.specialty ?? '',
      hospital: s.hospital ?? '',
      scheduled_date: s.scheduled_date,
      notes: s.notes ?? '',
      status: s.status,
    })
    setEditingId(s.id)
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
  }

  async function handleSave() {
    if (!form.patient_name || !form.doctor_name || !form.scheduled_date) return
    setSaving(true)
    const payload = {
      ...form,
      specialty: form.specialty || null,
      hospital: form.hospital || null,
      notes: form.notes || null,
    }
    if (editingId) {
      await supabase.from('schedules').update(payload).eq('id', editingId)
    }
    await fetchSchedules()
    closeForm()
    setSaving(false)
  }

  async function handleDelete(id: string) {
    setDeletingId(id)
    await supabase.from('schedules').delete().eq('id', id)
    await fetchSchedules()
    setDeletingId(null)
  }

  async function toggleDone(s: Schedule) {
    const next: Schedule['status'] = s.status === 'upcoming' ? 'done' : 'upcoming'
    await supabase.from('schedules').update({ status: next }).eq('id', s.id)
    setSchedules(prev => prev.map(x => x.id === s.id ? { ...x, status: next } : x))
  }

  const upcoming = schedules.filter(s => s.status === 'upcoming')
  const history = schedules.filter(s => s.status !== 'upcoming').reverse()
  const nextUp = upcoming[0] ?? null

  return (
    <div className="flex flex-col bg-white dark:bg-black text-slate-900 dark:text-white" style={{ minHeight: '100dvh' }}>

      {/* Header */}
      <div className="pt-16 px-4 pb-4 border-b border-slate-100 dark:border-white/10 flex-shrink-0">
        <Link href="/lab" className="inline-flex items-center gap-1 text-xs text-slate-400 dark:text-white/30 hover:text-slate-600 dark:hover:text-white/60 transition mb-2">
          <ChevronLeft size={12} />
          /lab
        </Link>
        <div className="flex items-baseline gap-2">
          <h1 className="text-lg font-bold">Birrulwalidain</h1>
          <span className="text-xs text-slate-400 dark:text-white/30">jadwal kontrol dokter</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-24">
        {loading ? (
          <div className="flex items-center justify-center h-40 text-sm text-slate-400 dark:text-white/20">Memuat…</div>
        ) : (
          <>
            {tab === 'checklist' && (
              <ChecklistTab
                schedules={upcoming}
                onToggle={toggleDone}
                onEdit={openEdit}
                onDelete={handleDelete}
                deletingId={deletingId}
              />
            )}
            {tab === 'next' && (
              <NextTab next={nextUp} upcoming={upcoming} onEdit={openEdit} />
            )}
            {tab === 'history' && (
              <HistoryTab
                schedules={history}
                onEdit={openEdit}
                onDelete={handleDelete}
                deletingId={deletingId}
                onToggle={toggleDone}
              />
            )}
          </>
        )}
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-black/90 backdrop-blur-md border-t border-slate-100 dark:border-white/10 flex safe-pb">
        {([
          { key: 'checklist', label: 'Checklist', Icon: ListChecks, badge: upcoming.filter(s => isPast(dateObj(s)) && !isToday(dateObj(s))).length },
          { key: 'next', label: "What's Next?", Icon: Sparkles, badge: 0 },
          { key: 'history', label: 'History', Icon: Clock, badge: 0 },
        ] as const).map(({ key, label, Icon, badge }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              'flex-1 flex flex-col items-center gap-1 py-3 transition relative',
              tab === key
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-400 dark:text-white/30'
            )}
          >
            <div className="relative">
              <Icon size={20} strokeWidth={tab === key ? 2 : 1.5} />
              {badge > 0 && (
                <span className="absolute -top-1 -right-1.5 w-3.5 h-3.5 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center leading-none">
                  {badge}
                </span>
              )}
            </div>
            <span className="text-[10px] font-medium leading-none">{label}</span>
          </button>
        ))}
      </div>

      {/* Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full bg-white dark:bg-zinc-900 rounded-t-2xl shadow-xl p-5 pb-8 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Edit Jadwal</h2>
              <button onClick={closeForm} className="p-1.5 text-slate-400 dark:text-white/30">
                <X size={16} />
              </button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Pasien *">
                  <input
                    value={form.patient_name}
                    onChange={e => setForm(f => ({ ...f, patient_name: e.target.value }))}
                    placeholder="Ayah / Ibu"
                    className={inputCls}
                  />
                </Field>
                <Field label="Tanggal *">
                  <input
                    type="date"
                    value={form.scheduled_date}
                    onChange={e => setForm(f => ({ ...f, scheduled_date: e.target.value }))}
                    className={inputCls}
                  />
                </Field>
              </div>
              <Field label="Nama Dokter *">
                <input
                  value={form.doctor_name}
                  onChange={e => setForm(f => ({ ...f, doctor_name: e.target.value }))}
                  placeholder="dr. …"
                  className={inputCls}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Spesialisasi">
                  <input
                    value={form.specialty ?? ''}
                    onChange={e => setForm(f => ({ ...f, specialty: e.target.value }))}
                    placeholder="Jantung, Mata…"
                    className={inputCls}
                  />
                </Field>
                <Field label="Status">
                  <select
                    value={form.status}
                    onChange={e => setForm(f => ({ ...f, status: e.target.value as Schedule['status'] }))}
                    className={inputCls + ' bg-white dark:bg-zinc-900'}
                  >
                    <option value="upcoming">Akan datang</option>
                    <option value="done">Selesai</option>
                    <option value="cancelled">Batal</option>
                  </select>
                </Field>
              </div>
              <Field label="Rumah Sakit / Klinik">
                <input
                  value={form.hospital ?? ''}
                  onChange={e => setForm(f => ({ ...f, hospital: e.target.value }))}
                  placeholder="RS …"
                  className={inputCls}
                />
              </Field>
              <Field label="Catatan">
                <textarea
                  value={form.notes ?? ''}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder="Bawa hasil lab, puasa, dll."
                  rows={2}
                  className={inputCls + ' resize-none'}
                />
              </Field>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={closeForm} className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-sm text-slate-500 dark:text-white/40">
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.patient_name || !form.doctor_name || !form.scheduled_date}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-sm font-medium disabled:opacity-40"
              >
                {saving ? 'Menyimpan…' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const inputCls = 'w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-transparent text-sm outline-none focus:border-slate-400 dark:focus:border-white/30 transition'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs text-slate-500 dark:text-white/40 mb-1 block">{label}</label>
      {children}
    </div>
  )
}

function ChecklistTab({
  schedules,
  onToggle,
  onEdit,
  onDelete,
  deletingId,
}: {
  schedules: Schedule[]
  onToggle: (s: Schedule) => void
  onEdit: (s: Schedule) => void
  onDelete: (id: string) => void
  deletingId: string | null
}) {
  if (schedules.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 gap-2">
        <Check size={32} className="text-green-400" strokeWidth={1.5} />
        <p className="text-sm text-slate-400 dark:text-white/30">Semua jadwal sudah selesai</p>
      </div>
    )
  }

  const overdue = schedules.filter(s => isPast(dateObj(s)) && !isToday(dateObj(s)))
  const upcoming = schedules.filter(s => !isPast(dateObj(s)) || isToday(dateObj(s)))

  return (
    <div className="px-4 pt-4 space-y-5">
      {overdue.length > 0 && (
        <section>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-red-400 mb-2">Terlewat</p>
          <div className="space-y-2">
            {overdue.map(s => (
              <ChecklistItem key={s.id} s={s} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} deleting={deletingId === s.id} />
            ))}
          </div>
        </section>
      )}
      {upcoming.length > 0 && (
        <section>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-white/30 mb-2">Akan Datang</p>
          <div className="space-y-2">
            {upcoming.map(s => (
              <ChecklistItem key={s.id} s={s} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} deleting={deletingId === s.id} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function ChecklistItem({
  s,
  onToggle,
  onEdit,
  onDelete,
  deleting,
}: {
  s: Schedule
  onToggle: (s: Schedule) => void
  onEdit: (s: Schedule) => void
  onDelete: (id: string) => void
  deleting: boolean
}) {
  const d = dateObj(s)
  const overdue = isPast(d) && !isToday(d)

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-white/10 bg-white dark:bg-white/[0.02]">
      <button
        onClick={() => onToggle(s)}
        className={cn(
          'flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition active:scale-90',
          overdue
            ? 'border-red-400 active:bg-red-50'
            : 'border-slate-300 dark:border-white/20 active:bg-slate-50 dark:active:bg-white/5'
        )}
      >
        <span className="sr-only">Tandai selesai</span>
      </button>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{s.doctor_name}{s.specialty ? ` · ${s.specialty}` : ''}</p>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-white/30">
            <User size={10} />{s.patient_name}
          </span>
          <span className={cn('flex items-center gap-1 text-xs', overdue ? 'text-red-500 font-medium' : 'text-slate-400 dark:text-white/30')}>
            <CalendarDays size={10} />
            {format(d, 'd MMM yyyy', { locale: localeId })}
            {isToday(d) && ' · Hari ini'}
            {overdue && ' · Terlewat'}
          </span>
          {s.hospital && (
            <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-white/30 truncate">
              <Building2 size={10} />{s.hospital}
            </span>
          )}
        </div>
        {s.notes && <p className="text-xs text-slate-400 dark:text-white/30 mt-0.5 italic truncate">"{s.notes}"</p>}
      </div>
      <div className="flex items-center gap-0.5 flex-shrink-0">
        <button onClick={() => onEdit(s)} className="p-2 text-slate-300 dark:text-white/20 active:text-slate-600 dark:active:text-white">
          <Pencil size={13} />
        </button>
        <button onClick={() => onDelete(s.id)} disabled={deleting} className="p-2 text-slate-300 dark:text-white/20 active:text-red-500 disabled:opacity-40">
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  )
}

function NextTab({ next, upcoming, onEdit }: { next: Schedule | null; upcoming: Schedule[]; onEdit: (s: Schedule) => void }) {
  if (!next) {
    return (
      <div className="flex flex-col items-center justify-center h-48 gap-2">
        <Sparkles size={32} className="text-slate-200 dark:text-white/10" strokeWidth={1.5} />
        <p className="text-sm text-slate-400 dark:text-white/30">Tidak ada jadwal mendatang</p>
      </div>
    )
  }

  const d = dateObj(next)
  const daysLeft = differenceInCalendarDays(d, new Date())
  const isOverdue = daysLeft < 0
  const isNow = isToday(d)

  return (
    <div className="px-4 pt-5 space-y-4">
      {/* Hero card */}
      <div className={cn(
        'rounded-2xl p-5',
        isNow ? 'bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50'
          : isOverdue ? 'bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50'
          : 'bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10'
      )}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-white/30 mb-1">
              {isNow ? '— Hari Ini —' : isOverdue ? '— Terlewat —' : '— Berikutnya —'}
            </p>
            <p className="text-2xl font-bold leading-tight">{next.doctor_name}</p>
            {next.specialty && <p className="text-sm text-slate-500 dark:text-white/40">{next.specialty}</p>}
          </div>
          <button onClick={() => onEdit(next)} className="p-2 text-slate-300 dark:text-white/20 active:text-slate-600 dark:active:text-white mt-0.5">
            <Pencil size={14} />
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm">
            <CalendarDays size={14} className="text-slate-400 dark:text-white/30 flex-shrink-0" />
            <span className="font-medium">{format(d, 'EEEE, d MMMM yyyy', { locale: localeId })}</span>
          </div>
          {next.hospital && (
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-white/40">
              <Building2 size={14} className="flex-shrink-0" />
              <span>{next.hospital}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-white/40">
            <User size={14} className="flex-shrink-0" />
            <span>{next.patient_name}</span>
          </div>
        </div>

        {/* Countdown */}
        <div className={cn(
          'mt-4 rounded-xl px-4 py-2.5 text-center',
          isNow ? 'bg-amber-100 dark:bg-amber-900/40'
            : isOverdue ? 'bg-red-100 dark:bg-red-900/40'
            : 'bg-white dark:bg-white/5'
        )}>
          <p className={cn(
            'text-xl font-bold',
            isNow ? 'text-amber-700 dark:text-amber-300'
              : isOverdue ? 'text-red-600 dark:text-red-400'
              : 'text-slate-700 dark:text-white/80'
          )}>
            {isNow ? 'Hari ini' : isOverdue ? `${Math.abs(daysLeft)} hari lalu` : `${daysLeft} hari lagi`}
          </p>
        </div>

        {next.notes && (
          <p className="mt-3 text-xs text-slate-400 dark:text-white/30 italic">"{next.notes}"</p>
        )}
      </div>

      {/* Next 3 */}
      {upcoming.slice(1, 4).length > 0 && (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-white/30 mb-2">Setelah ini</p>
          <div className="space-y-2">
            {upcoming.slice(1, 4).map(s => {
              const sd = dateObj(s)
              const dl = differenceInCalendarDays(sd, new Date())
              return (
                <div key={s.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-slate-100 dark:border-white/10">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{s.doctor_name}{s.specialty ? ` · ${s.specialty}` : ''}</p>
                    <p className="text-xs text-slate-400 dark:text-white/30">{s.patient_name} · {format(sd, 'd MMM yyyy', { locale: localeId })}</p>
                  </div>
                  <span className="text-xs text-slate-400 dark:text-white/30 flex-shrink-0">
                    {dl === 0 ? 'Hari ini' : dl < 0 ? `${Math.abs(dl)}h lalu` : `${dl}h lagi`}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function HistoryTab({
  schedules,
  onEdit,
  onDelete,
  deletingId,
  onToggle,
}: {
  schedules: Schedule[]
  onEdit: (s: Schedule) => void
  onDelete: (id: string) => void
  deletingId: string | null
  onToggle: (s: Schedule) => void
}) {
  if (schedules.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 gap-2">
        <Clock size={32} className="text-slate-200 dark:text-white/10" strokeWidth={1.5} />
        <p className="text-sm text-slate-400 dark:text-white/30">Belum ada riwayat</p>
      </div>
    )
  }

  return (
    <div className="px-4 pt-4 space-y-2">
      {schedules.map(s => {
        const d = dateObj(s)
        const isDone = s.status === 'done'
        return (
          <div
            key={s.id}
            className={cn(
              'flex items-center gap-3 p-3 rounded-xl border transition',
              isDone
                ? 'border-slate-100 dark:border-white/10'
                : 'border-slate-100 dark:border-white/5 opacity-50'
            )}
          >
            <button
              onClick={() => onToggle(s)}
              className={cn(
                'flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition active:scale-90',
                isDone ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 dark:border-white/20'
              )}
            >
              {isDone && <Check size={10} strokeWidth={3} />}
            </button>
            <div className="flex-1 min-w-0">
              <p className={cn('text-sm font-medium truncate', !isDone && 'line-through')}>
                {s.doctor_name}{s.specialty ? ` · ${s.specialty}` : ''}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-slate-400 dark:text-white/30">
                  {s.patient_name} · {format(d, 'd MMM yyyy', { locale: localeId })}
                </span>
                {!isDone && <span className="text-xs text-slate-400 dark:text-white/30">· Batal</span>}
              </div>
            </div>
            <div className="flex items-center gap-0.5 flex-shrink-0">
              <button onClick={() => onEdit(s)} className="p-2 text-slate-300 dark:text-white/20 active:text-slate-600 dark:active:text-white">
                <Pencil size={13} />
              </button>
              <button onClick={() => onDelete(s.id)} disabled={deletingId === s.id} className="p-2 text-slate-300 dark:text-white/20 active:text-red-500 disabled:opacity-40">
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
