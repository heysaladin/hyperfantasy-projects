'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { format, isPast, isToday, differenceInCalendarDays } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import { X, Check, CalendarDays, Building2, User, ListChecks, Clock, Sparkles, ChevronLeft, Plus, MoreVertical } from 'lucide-react'
import Link from 'next/link'
import { createBirrulwalidainClient, type Schedule, type ScheduleInput, type Activity } from '@/lib/supabase/birrulwalidain'
import { cn } from '@/lib/utils'

const EMPTY_FORM: ScheduleInput = {
  patient_name: '',
  doctor_name: '',
  specialty: '',
  hospital: '',
  scheduled_date: '',
  notes: '',
  status: 'upcoming',
  rujukan_status: 'aktif',
  rujukan_expires_at: null,
  jadwal_status: 'unscheduled',
  jadwal_date: null,
  antrian_status: 'unregistered',
  antrian_code: null,
  procedure_status: 'none',
  procedure_name: 'Kontrol Rutin',
  procedure_date: null,
}

type Tab = 'checklist' | 'next' | 'history'

function toDate(dateStr: string) {
  return new Date(dateStr + 'T00:00:00')
}

function fmtDate(dateStr: string | null, fmt = 'd MMM yyyy') {
  if (!dateStr) return null
  return format(toDate(dateStr), fmt, { locale: localeId })
}

export default function BirrulwalidainPage() {
  const supabase = createBirrulwalidainClient()
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('checklist')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<ScheduleInput>(EMPTY_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [showActivityForm, setShowActivityForm] = useState(false)
  const [activityForm, setActivityForm] = useState({ schedule_id: '', sub_activity: 'rujukan' as Activity['sub_activity'], note: '', activity_date: '', activity_time: '' })
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null)
  const [savingActivity, setSavingActivity] = useState(false)
  const [activityMenu, setActivityMenu] = useState<string | null>(null)
  const [deleteActivityId, setDeleteActivityId] = useState<string | null>(null)
  const [deletingActivity, setDeletingActivity] = useState(false)

  async function fetchSchedules() {
    setLoading(true)
    const [{ data: sched }, { data: acts }] = await Promise.all([
      supabase.from('schedules').select('*').order('scheduled_date', { ascending: true }),
      supabase.from('activities').select('*').order('created_at', { ascending: false }),
    ])
    setSchedules(sched ?? [])
    setActivities(acts ?? [])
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
      rujukan_status: s.rujukan_status,
      rujukan_expires_at: s.rujukan_expires_at,
      jadwal_status: s.jadwal_status,
      jadwal_date: s.jadwal_date,
      antrian_status: s.antrian_status,
      antrian_code: s.antrian_code,
      procedure_status: s.procedure_status,
      procedure_name: s.procedure_name,
      procedure_date: s.procedure_date,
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
      antrian_code: form.antrian_code || null,
    }
    if (editingId) {
      await supabase.from('schedules').update(payload).eq('id', editingId)
    }
    await fetchSchedules()
    closeForm()
    setSaving(false)
  }

  async function toggleDone(s: Schedule) {
    const next: Schedule['status'] = s.status === 'upcoming' ? 'done' : 'upcoming'
    await supabase.from('schedules').update({ status: next }).eq('id', s.id)
    setSchedules(prev => prev.map(x => x.id === s.id ? { ...x, status: next } : x))
  }

  function openEditActivity(a: Activity) {
    setActivityForm({
      schedule_id: a.schedule_id ?? 'lain-lain',
      sub_activity: a.sub_activity,
      note: a.note,
      activity_date: a.activity_date ?? '',
      activity_time: a.activity_time ?? '',
    })
    setEditingActivityId(a.id)
    setActivityMenu(null)
    setShowActivityForm(true)
  }

  async function handleSaveActivity() {
    if (!activityForm.note.trim()) return
    setSavingActivity(true)
    const scheduleId = activityForm.schedule_id === 'lain-lain' || !activityForm.schedule_id ? null : activityForm.schedule_id
    const payload = {
      schedule_id: scheduleId,
      sub_activity: activityForm.sub_activity,
      note: activityForm.note.trim(),
      activity_date: activityForm.activity_date || null,
      activity_time: activityForm.activity_time || null,
    }
    if (editingActivityId) {
      const { error } = await supabase.from('activities').update(payload).eq('id', editingActivityId)
      if (error) { console.error('update activity error:', error); setSavingActivity(false); return }
    } else {
      const { error } = await supabase.from('activities').insert(payload)
      if (error) { console.error('insert activity error:', error); setSavingActivity(false); return }
    }
    await fetchSchedules()
    setShowActivityForm(false)
    setEditingActivityId(null)
    setActivityForm({ schedule_id: '', sub_activity: 'rujukan', note: '', activity_date: '', activity_time: '' })
    setSavingActivity(false)
  }

  async function handleDeleteActivity() {
    if (!deleteActivityId) return
    setDeletingActivity(true)
    await supabase.from('activities').delete().eq('id', deleteActivityId)
    await fetchSchedules()
    setDeleteActivityId(null)
    setDeletingActivity(false)
  }

  const upcoming = schedules.filter(s => s.status === 'upcoming')
  const history = schedules.filter(s => s.status !== 'upcoming').slice().reverse()
  const nextUp = upcoming[0] ?? null

  const overdueCount = upcoming.filter(s => isPast(toDate(s.scheduled_date)) && !isToday(toDate(s.scheduled_date))).length

  return (
    <div className="flex flex-col bg-white dark:bg-black text-slate-900 dark:text-white" style={{ minHeight: '100dvh' }}>

      {/* Header */}
      <div className="sticky top-0 z-20 pt-5 px-4 pb-4 border-b border-slate-100 dark:border-white/10 bg-white dark:bg-black">
        <Link href="/lab" className="inline-flex items-center gap-1 text-xs text-slate-400 dark:text-white/30 hover:text-slate-600 dark:hover:text-white/60 transition mb-2">
          <ChevronLeft size={12} />
          /lab
        </Link>
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <h1 className="text-lg font-bold">Birrulwalidain</h1>
            <span className="text-xs text-slate-400 dark:text-white/30">jadwal kontrol dokter</span>
          </div>
          <button
            onClick={() => { setEditingActivityId(null); setActivityForm({ schedule_id: upcoming[0]?.id ?? '', sub_activity: 'rujukan', note: '', activity_date: '', activity_time: '' }); setShowActivityForm(true) }}
            className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-black flex items-center justify-center active:scale-90 transition"
          >
            <Plus size={15} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-24" onClick={() => setActivityMenu(null)}>
        {loading ? (
          <div className="flex items-center justify-center h-40 text-sm text-slate-400 dark:text-white/20">Memuat…</div>
        ) : (
          <>
            {tab === 'checklist' && <ChecklistTab schedules={upcoming} activities={activities} onToggle={toggleDone} onEdit={openEdit} />}
            {tab === 'next' && <NextTab next={nextUp} upcoming={upcoming} onEdit={openEdit} />}
            {tab === 'history' && <HistoryTab schedules={history} allSchedules={schedules} activities={activities} onToggle={toggleDone} activityMenu={activityMenu} setActivityMenu={setActivityMenu} onEditActivity={openEditActivity} onDeleteActivity={id => { setDeleteActivityId(id); setActivityMenu(null) }} />}
          </>
        )}
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-black/90 backdrop-blur-md border-t border-slate-100 dark:border-white/10 flex pb-safe">
        {([
          { key: 'checklist', label: 'Checklist', Icon: ListChecks, badge: overdueCount },
          { key: 'next', label: "What's Next?", Icon: Sparkles, badge: 0 },
          { key: 'history', label: 'History', Icon: Clock, badge: 0 },
        ] as const).map(({ key, label, Icon, badge }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              'flex-1 flex flex-col items-center gap-1 py-3 transition relative',
              tab === key ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-white/30'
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

      {/* Activity Modal */}
      {showActivityForm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full bg-white dark:bg-zinc-900 rounded-t-2xl shadow-xl p-5 pb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">{editingActivityId ? 'Edit Aktivitas' : 'Tambah Aktivitas'}</h2>
              <button onClick={() => { setShowActivityForm(false); setEditingActivityId(null) }} className="p-1.5 text-slate-400 dark:text-white/30"><X size={16} /></button>
            </div>
            <div className="space-y-3">
              <Field label="Jadwal">
                <select
                  value={activityForm.schedule_id}
                  onChange={e => setActivityForm(f => ({ ...f, schedule_id: e.target.value }))}
                  className={iCls + ' bg-white dark:bg-zinc-900'}
                >
                  <option value="">Pilih jadwal…</option>
                  {upcoming.map(s => (
                    <option key={s.id} value={s.id}>{s.patient_name} · {s.doctor_name}</option>
                  ))}
                  <option value="lain-lain">Lain-lain</option>
                </select>
              </Field>
              <Field label="Sub-activity">
                <div className="grid grid-cols-4 gap-1.5">
                  {(['rujukan', 'jadwal', 'antrian', 'prosedur'] as const).map(sa => (
                    <button
                      key={sa}
                      onClick={() => setActivityForm(f => ({ ...f, sub_activity: sa }))}
                      className={cn(
                        'py-2 rounded-lg text-xs font-medium capitalize transition',
                        activityForm.sub_activity === sa
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-black'
                          : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/40'
                      )}
                    >
                      {sa}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Catatan *">
                <textarea
                  value={activityForm.note}
                  onChange={e => setActivityForm(f => ({ ...f, note: e.target.value }))}
                  placeholder="Deskripsi aktivitas…"
                  rows={3}
                  className={iCls + ' resize-none'}
                  autoFocus
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Tanggal">
                  <input
                    type="date"
                    value={activityForm.activity_date}
                    onChange={e => setActivityForm(f => ({ ...f, activity_date: e.target.value }))}
                    className={iCls}
                  />
                </Field>
                <Field label="Waktu">
                  <input
                    type="time"
                    value={activityForm.activity_time}
                    onChange={e => setActivityForm(f => ({ ...f, activity_time: e.target.value }))}
                    className={iCls}
                  />
                </Field>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowActivityForm(false)} className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-sm text-slate-500 dark:text-white/40">Batal</button>
              <button
                onClick={handleSaveActivity}
                disabled={savingActivity || !activityForm.note.trim()}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-sm font-medium disabled:opacity-40"
              >
                {savingActivity ? 'Menyimpan…' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Activity Confirm */}
      {deleteActivityId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-6">
          <div className="w-full max-w-sm bg-white dark:bg-zinc-900 rounded-2xl shadow-xl p-5">
            <h2 className="font-semibold text-sm mb-1">Hapus aktivitas?</h2>
            <p className="text-xs text-slate-400 dark:text-white/30 mb-5">Aktivitas ini akan dihapus permanen dan tidak bisa dikembalikan.</p>
            <div className="flex gap-2">
              <button onClick={() => setDeleteActivityId(null)} className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-sm text-slate-500 dark:text-white/40">Batal</button>
              <button
                onClick={handleDeleteActivity}
                disabled={deletingActivity}
                className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium disabled:opacity-40"
              >
                {deletingActivity ? 'Menghapus…' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-full bg-white dark:bg-zinc-900 rounded-t-2xl shadow-xl p-5 pb-8 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Edit Jadwal</h2>
              <button onClick={closeForm} className="p-1.5 text-slate-400 dark:text-white/30"><X size={16} /></button>
            </div>

            <div className="space-y-3">
              {/* Main info */}
              <div className="grid grid-cols-2 gap-3">
                <Field label="Pasien *">
                  <input value={form.patient_name} onChange={e => setForm(f => ({ ...f, patient_name: e.target.value }))} placeholder="Ayah / Ibu" className={iCls} />
                </Field>
                <Field label="Tanggal *">
                  <input type="date" value={form.scheduled_date} onChange={e => setForm(f => ({ ...f, scheduled_date: e.target.value }))} className={iCls} />
                </Field>
              </div>
              <Field label="Nama Dokter *">
                <input value={form.doctor_name} onChange={e => setForm(f => ({ ...f, doctor_name: e.target.value }))} placeholder="dr. …" className={iCls} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Spesialisasi">
                  <input value={form.specialty ?? ''} onChange={e => setForm(f => ({ ...f, specialty: e.target.value }))} placeholder="Ortopedi…" className={iCls} />
                </Field>
                <Field label="Status">
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Schedule['status'] }))} className={iCls + ' bg-white dark:bg-zinc-900'}>
                    <option value="upcoming">Akan datang</option>
                    <option value="done">Selesai</option>
                    <option value="cancelled">Batal</option>
                  </select>
                </Field>
              </div>
              <Field label="Rumah Sakit / Klinik">
                <input value={form.hospital ?? ''} onChange={e => setForm(f => ({ ...f, hospital: e.target.value }))} placeholder="RS …" className={iCls} />
              </Field>

              {/* Divider */}
              <div className="border-t border-slate-100 dark:border-white/10 pt-3">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-white/30 mb-3">Sub-activity</p>

                {/* Rujukan */}
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <Field label="Rujukan">
                    <select value={form.rujukan_status} onChange={e => setForm(f => ({ ...f, rujukan_status: e.target.value as Schedule['rujukan_status'] }))} className={iCls + ' bg-white dark:bg-zinc-900'}>
                      <option value="aktif">Aktif</option>
                      <option value="expired">Expired</option>
                    </select>
                  </Field>
                  <Field label="Berlaku sampai">
                    <input type="date" value={form.rujukan_expires_at ?? ''} onChange={e => setForm(f => ({ ...f, rujukan_expires_at: e.target.value || null }))} className={iCls} />
                  </Field>
                </div>

                {/* Jadwal Kontrol */}
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <Field label="Jadwal Kontrol">
                    <select value={form.jadwal_status} onChange={e => setForm(f => ({ ...f, jadwal_status: e.target.value as Schedule['jadwal_status'] }))} className={iCls + ' bg-white dark:bg-zinc-900'}>
                      <option value="unscheduled">Belum dijadwalkan</option>
                      <option value="scheduled">Sudah dijadwalkan</option>
                    </select>
                  </Field>
                  <Field label="Tanggal Jadwal">
                    <input type="date" value={form.jadwal_date ?? ''} onChange={e => setForm(f => ({ ...f, jadwal_date: e.target.value || null }))} className={iCls} />
                  </Field>
                </div>

                {/* Antrian */}
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <Field label="Antrian">
                    <select value={form.antrian_status} onChange={e => setForm(f => ({ ...f, antrian_status: e.target.value as Schedule['antrian_status'] }))} className={iCls + ' bg-white dark:bg-zinc-900'}>
                      <option value="unregistered">Belum daftar</option>
                      <option value="registered">Sudah daftar</option>
                    </select>
                  </Field>
                  <Field label="Kode Antrian">
                    <input value={form.antrian_code ?? ''} onChange={e => setForm(f => ({ ...f, antrian_code: e.target.value || null }))} placeholder="32423" className={iCls} />
                  </Field>
                </div>

                {/* Prosedur */}
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <Field label="Prosedur">
                    <select value={form.procedure_status} onChange={e => setForm(f => ({ ...f, procedure_status: e.target.value as Schedule['procedure_status'] }))} className={iCls + ' bg-white dark:bg-zinc-900'}>
                      <option value="none">Tidak ada</option>
                      <option value="unscheduled">Belum dijadwalkan</option>
                      <option value="scheduled">Dijadwalkan</option>
                    </select>
                  </Field>
                  <Field label="Nama Prosedur">
                    <input value={form.procedure_name} onChange={e => setForm(f => ({ ...f, procedure_name: e.target.value }))} placeholder="Kontrol" className={iCls} />
                  </Field>
                </div>
                {form.procedure_status === 'scheduled' && (
                  <Field label="Tanggal Prosedur">
                    <input type="date" value={form.procedure_date ?? ''} onChange={e => setForm(f => ({ ...f, procedure_date: e.target.value || null }))} className={iCls} />
                  </Field>
                )}
              </div>

              <Field label="Catatan">
                <textarea value={form.notes ?? ''} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Bawa hasil lab, puasa, dll." rows={2} className={iCls + ' resize-none'} />
              </Field>
            </div>

            <div className="flex gap-2 mt-5">
              <button onClick={closeForm} className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-sm text-slate-500 dark:text-white/40">Batal</button>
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

const iCls = 'w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-transparent text-sm outline-none focus:border-slate-400 dark:focus:border-white/30 transition'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs text-slate-500 dark:text-white/40 mb-1 block">{label}</label>
      {children}
    </div>
  )
}

// ─── Sub-activities grid ──────────────────────────────────────────────────────

type SubStatus = 'active' | 'scheduled' | 'pending' | 'warn' | 'none'

function SubItem({ label, status, primary, secondary }: {
  label: string
  status: SubStatus
  primary: string
  secondary?: string | null
}) {
  const dot: Record<SubStatus, string> = {
    active:    'bg-emerald-500',
    scheduled: 'bg-blue-500',
    pending:   'bg-slate-300 dark:bg-white/20',
    warn:      'bg-red-500',
    none:      'bg-slate-200 dark:bg-white/10',
  }
  const text: Record<SubStatus, string> = {
    active:    'text-emerald-700 dark:text-emerald-400',
    scheduled: 'text-blue-700 dark:text-blue-400',
    pending:   'text-slate-400 dark:text-white/30',
    warn:      'text-red-600 dark:text-red-400',
    none:      'text-slate-300 dark:text-white/20',
  }

  return (
    <div className="bg-slate-50 dark:bg-white/[0.03] rounded-lg p-2.5">
      <p className="text-[9px] font-semibold uppercase tracking-widest text-slate-400 dark:text-white/25 mb-1.5">{label}</p>
      <div className="flex items-center gap-1.5">
        <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0 mt-px', dot[status])} />
        <span className={cn('text-[11px] font-medium leading-tight', text[status])}>{primary}</span>
      </div>
      {secondary && <p className="text-[10px] text-slate-400 dark:text-white/25 mt-0.5 ml-3 leading-tight">{secondary}</p>}
    </div>
  )
}

function SubActivities({ s }: { s: Schedule }) {
  const rujukanExpiry = fmtDate(s.rujukan_expires_at, 'd MMM yyyy')

  return (
    <div className="grid grid-cols-2 gap-1.5 mt-3">
      <SubItem
        label="Rujukan"
        status={s.rujukan_status === 'aktif' ? 'active' : 'warn'}
        primary={s.rujukan_status === 'aktif' ? 'Aktif' : 'Expired'}
        secondary={rujukanExpiry ? `s/d ${rujukanExpiry}` : null}
      />
      <SubItem
        label="Jadwal Kontrol"
        status={
          s.jadwal_status === 'scheduled' && s.jadwal_date && isPast(toDate(s.jadwal_date)) && !isToday(toDate(s.jadwal_date))
            ? 'warn'
            : s.jadwal_status === 'scheduled'
            ? 'scheduled'
            : 'pending'
        }
        primary={s.jadwal_status === 'scheduled' ? (fmtDate(s.jadwal_date) ?? '—') : 'Belum dijadwalkan'}
      />
      <SubItem
        label="Antrian"
        status={s.antrian_status === 'registered' ? 'active' : 'pending'}
        primary={s.antrian_status === 'registered' ? `Code: ${s.antrian_code}` : 'Belum daftar'}
      />
      <SubItem
        label="Prosedur"
        status={s.procedure_status === 'scheduled' ? 'scheduled' : s.procedure_status === 'unscheduled' ? 'pending' : 'none'}
        primary={s.procedure_name || 'Kontrol Rutin'}
        secondary={s.procedure_status === 'scheduled' ? fmtDate(s.procedure_date) : null}
      />
    </div>
  )
}

// ─── Tabs ─────────────────────────────────────────────────────────────────────

function ChecklistTab({ schedules, activities, onToggle, onEdit }: {
  schedules: Schedule[]
  activities: Activity[]
  onToggle: (s: Schedule) => void
  onEdit: (s: Schedule) => void
}) {
  if (schedules.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 gap-2">
        <Check size={32} className="text-green-400" strokeWidth={1.5} />
        <p className="text-sm text-slate-400 dark:text-white/30">Semua jadwal sudah selesai</p>
      </div>
    )
  }

  const overdue = schedules.filter(s => isPast(toDate(s.scheduled_date)) && !isToday(toDate(s.scheduled_date)))
  const upcoming = schedules.filter(s => !isPast(toDate(s.scheduled_date)) || isToday(toDate(s.scheduled_date)))

  return (
    <div className="px-4 pt-4 space-y-5">
      {overdue.length > 0 && (
        <section>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-red-400 mb-2">Terlewat</p>
          <div className="space-y-3">
            {overdue.map(s => <ScheduleCard key={s.id} s={s} onToggle={onToggle} onEdit={onEdit} />)}
          </div>
        </section>
      )}
      {upcoming.length > 0 && (
        <section>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-white/30 mb-2">Akan Datang</p>
          <div className="space-y-3">
            {upcoming.map(s => <ScheduleCard key={s.id} s={s} onToggle={onToggle} onEdit={onEdit} />)}
          </div>
        </section>
      )}
    </div>
  )
}

const SA_LABEL: Record<Activity['sub_activity'], string> = {
  rujukan: 'Rujukan', jadwal: 'Jadwal', antrian: 'Antrian', prosedur: 'Prosedur',
}
const SA_COLOR: Record<Activity['sub_activity'], string> = {
  rujukan:  'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
  jadwal:   'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400',
  antrian:  'bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-400',
  prosedur: 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
}

function ScheduleCard({ s, onToggle, onEdit }: {
  s: Schedule
  onToggle: (s: Schedule) => void
  onEdit: (s: Schedule) => void
}) {
  const d = toDate(s.scheduled_date)
  const overdue = isPast(d) && !isToday(d)

  return (
    <div
      className="p-3.5 rounded-xl border border-slate-100 dark:border-white/10 bg-white dark:bg-white/[0.02] active:bg-slate-50 dark:active:bg-white/[0.04] transition cursor-pointer"
      onClick={() => onEdit(s)}
    >
      {/* Header row */}
      <div className="flex items-start gap-3">
        <button
          onClick={e => { e.stopPropagation(); onToggle(s) }}
          className={cn(
            'mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition active:scale-90',
            overdue ? 'border-red-400' : 'border-slate-300 dark:border-white/20'
          )}
        >
          <span className="sr-only">Tandai selesai</span>
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold leading-tight">{s.doctor_name}{s.specialty ? ` · ${s.specialty}` : ''}</p>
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
        </div>
      </div>

      {/* Sub-activities */}
      <SubActivities s={s} />
    </div>
  )
}

function NextTab({ next, upcoming, onEdit }: {
  next: Schedule | null
  upcoming: Schedule[]
  onEdit: (s: Schedule) => void
}) {
  if (!next) {
    return (
      <div className="flex flex-col items-center justify-center h-48 gap-2">
        <Sparkles size={32} className="text-slate-200 dark:text-white/10" strokeWidth={1.5} />
        <p className="text-sm text-slate-400 dark:text-white/30">Tidak ada jadwal mendatang</p>
      </div>
    )
  }

  const d = toDate(next.scheduled_date)
  const daysLeft = differenceInCalendarDays(d, new Date())
  const isOverdue = daysLeft < 0
  const isNow = isToday(d)

  return (
    <div className="px-4 pt-5 space-y-4">
      {/* Hero card */}
      <div
        className={cn(
          'rounded-2xl p-5 cursor-pointer active:opacity-80 transition',
          isNow    ? 'bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50'
          : isOverdue ? 'bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50'
          : 'bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10'
        )}
        onClick={() => onEdit(next)}
      >
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-white/30 mb-1">
          {isNow ? '— Hari Ini —' : isOverdue ? '— Terlewat —' : '— Berikutnya —'}
        </p>
        <p className="text-2xl font-bold leading-tight">{next.doctor_name}</p>
        {next.specialty && <p className="text-sm text-slate-500 dark:text-white/40 mb-3">{next.specialty}</p>}

        <div className="space-y-1 mt-2">
          <div className="flex items-center gap-2 text-sm">
            <CalendarDays size={13} className="text-slate-400 dark:text-white/30 flex-shrink-0" />
            <span className="font-medium">{format(d, 'EEEE, d MMMM yyyy', { locale: localeId })}</span>
          </div>
          {next.hospital && (
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-white/40">
              <Building2 size={13} className="flex-shrink-0" /><span>{next.hospital}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-white/40">
            <User size={13} className="flex-shrink-0" /><span>{next.patient_name}</span>
          </div>
        </div>

        {/* Countdown */}
        <div className={cn(
          'mt-4 rounded-xl px-4 py-2.5 text-center',
          isNow ? 'bg-amber-100 dark:bg-amber-900/40' : isOverdue ? 'bg-red-100 dark:bg-red-900/40' : 'bg-white dark:bg-white/5'
        )}>
          <p className={cn(
            'text-xl font-bold',
            isNow ? 'text-amber-700 dark:text-amber-300' : isOverdue ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-white/80'
          )}>
            {isNow ? 'Hari ini' : isOverdue ? `${Math.abs(daysLeft)} hari lalu` : `${daysLeft} hari lagi`}
          </p>
        </div>

        {/* Sub-activities */}
        <SubActivities s={next} />

        {next.notes && <p className="mt-3 text-xs text-slate-400 dark:text-white/30 italic">"{next.notes}"</p>}
      </div>

      {/* Next 3 */}
      {upcoming.slice(1, 4).length > 0 && (
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-white/30 mb-2">Setelah ini</p>
          <div className="space-y-2">
            {upcoming.slice(1, 4).map(s => {
              const sd = toDate(s.scheduled_date)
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

function HistoryTab({ schedules, allSchedules, activities, onToggle, activityMenu, setActivityMenu, onEditActivity, onDeleteActivity }: {
  schedules: Schedule[]
  allSchedules: Schedule[]
  activities: Activity[]
  onToggle: (s: Schedule) => void
  activityMenu: string | null
  setActivityMenu: (id: string | null) => void
  onEditActivity: (a: Activity) => void
  onDeleteActivity: (id: string) => void
}) {
  if (schedules.length === 0 && activities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 gap-2">
        <Clock size={32} className="text-slate-200 dark:text-white/10" strokeWidth={1.5} />
        <p className="text-sm text-slate-400 dark:text-white/30">Belum ada riwayat</p>
      </div>
    )
  }

  return (
    <div className="px-4 pt-4 space-y-5">
      {schedules.map(s => {
        const isDone = s.status === 'done'
        return (
          <div
            key={s.id}
            className={cn(
              'flex items-center gap-3 p-3 rounded-xl border transition',
              isDone ? 'border-slate-100 dark:border-white/10' : 'border-slate-100 dark:border-white/5 opacity-50'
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
              <p className="text-xs text-slate-400 dark:text-white/30">
                {s.patient_name} · {fmtDate(s.scheduled_date)}{!isDone && ' · Batal'}
              </p>
            </div>
          </div>
        )
      })}

      {/* Activities log */}
      {activities.length > 0 && (
        <section>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-white/30 mb-2">Aktivitas</p>
          <div className="space-y-2">
            {activities.map(a => {
              const linkedSchedule = a.schedule_id ? allSchedules.find(s => s.id === a.schedule_id) : null
              return (
              <div key={a.id} className="relative flex items-start gap-2 p-3 rounded-xl border border-slate-100 dark:border-white/10">
                <span className={cn('mt-0.5 text-[9px] font-semibold px-1.5 py-0.5 rounded flex-shrink-0', SA_COLOR[a.sub_activity])}>
                  {SA_LABEL[a.sub_activity]}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-600 dark:text-white/60 leading-snug">{a.note}</p>
                  {(a.activity_date || a.activity_time) && (
                    <p className="text-[10px] text-slate-400 dark:text-white/25 mt-0.5">
                      {[a.activity_date ? fmtDate(a.activity_date) : null, a.activity_time ? a.activity_time.slice(0, 5) : null].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {linkedSchedule && (
                    <div className="mt-2 flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.06]">
                      <CalendarDays size={9} className="text-slate-400 dark:text-white/25 flex-shrink-0" />
                      <span className="text-[10px] text-slate-500 dark:text-white/35 truncate">
                        {linkedSchedule.patient_name} · {linkedSchedule.doctor_name}
                        {linkedSchedule.specialty ? ` · ${linkedSchedule.specialty}` : ''}
                      </span>
                    </div>
                  )}
                </div>
                <button
                  onClick={e => { e.stopPropagation(); setActivityMenu(activityMenu === a.id ? null : a.id) }}
                  className="p-1 -mr-0.5 text-slate-300 dark:text-white/20 hover:text-slate-500 dark:hover:text-white/40 flex-shrink-0 transition"
                >
                  <MoreVertical size={14} />
                </button>
                {activityMenu === a.id && (
                  <div onClick={e => e.stopPropagation()} className="absolute right-2 top-9 z-20 bg-white dark:bg-zinc-800 border border-slate-100 dark:border-white/10 rounded-xl shadow-lg overflow-hidden min-w-[110px]">
                    <button
                      onClick={() => onEditActivity(a)}
                      className="w-full px-4 py-2.5 text-sm text-left hover:bg-slate-50 dark:hover:bg-white/5 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDeleteActivity(a.id)}
                      className="w-full px-4 py-2.5 text-sm text-left text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition"
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>
            )})}
          </div>
        </section>
      )}
    </div>
  )
}
