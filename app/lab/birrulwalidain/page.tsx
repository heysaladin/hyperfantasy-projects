'use client'

import { useEffect, useState } from 'react'
import { format, isPast, isToday } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import { Plus, Pencil, Trash2, X, Check, CalendarDays, Stethoscope, Building2, User, ChevronLeft } from 'lucide-react'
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

const STATUS_LABEL: Record<Schedule['status'], string> = {
  upcoming: 'Akan datang',
  done: 'Selesai',
  cancelled: 'Batal',
}

const STATUS_COLOR: Record<Schedule['status'], string> = {
  upcoming: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
  done: 'bg-green-50 text-green-700 dark:bg-green-950/50 dark:text-green-300',
  cancelled: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-white/30',
}

export default function BirrulwalidainPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<ScheduleInput>(EMPTY_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<Schedule['status'] | 'all'>('all')
  const [filterPatient, setFilterPatient] = useState<string>('all')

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

  const patients = Array.from(new Set(schedules.map(s => s.patient_name))).sort()

  const filtered = schedules.filter(s => {
    if (filterStatus !== 'all' && s.status !== filterStatus) return false
    if (filterPatient !== 'all' && s.patient_name !== filterPatient) return false
    return true
  })

  function openAdd() {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setShowForm(true)
  }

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
    } else {
      await supabase.from('schedules').insert(payload)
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

  async function toggleStatus(s: Schedule) {
    const next: Schedule['status'] = s.status === 'upcoming' ? 'done' : 'upcoming'
    await supabase.from('schedules').update({ status: next }).eq('id', s.id)
    await fetchSchedules()
  }

  const upcoming = filtered.filter(s => s.status === 'upcoming')
  const past = filtered.filter(s => s.status !== 'upcoming')

  return (
    <div className="min-h-screen bg-white dark:bg-black text-slate-900 dark:text-white pt-16">
      <div className="max-w-2xl mx-auto px-4 py-10">

        {/* Back */}
        <Link href="/lab" className="inline-flex items-center gap-1.5 text-xs text-slate-400 dark:text-white/30 hover:text-slate-600 dark:hover:text-white/60 transition mb-6">
          <ChevronLeft size={13} />
          /lab
        </Link>

        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Birrulwalidain</h1>
            <p className="text-sm text-slate-500 dark:text-white/40 mt-1">Jadwal kontrol dokter orang tua</p>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-black text-sm font-medium hover:opacity-80 transition"
          >
            <Plus size={14} />
            Tambah
          </button>
        </div>

        {/* Stats */}
        {!loading && schedules.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-6">
            {(['upcoming', 'done', 'cancelled'] as const).map(st => (
              <div key={st} className="rounded-xl border border-slate-100 dark:border-white/10 p-4">
                <p className="text-2xl font-bold">{schedules.filter(s => s.status === st).length}</p>
                <p className="text-xs text-slate-400 dark:text-white/30 mt-0.5">{STATUS_LABEL[st]}</p>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        {!loading && schedules.length > 0 && (
          <div className="flex gap-2 flex-wrap mb-6">
            {(['all', 'upcoming', 'done', 'cancelled'] as const).map(st => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium transition',
                  filterStatus === st
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-black'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/40 hover:bg-slate-200 dark:hover:bg-white/10'
                )}
              >
                {st === 'all' ? 'Semua' : STATUS_LABEL[st]}
              </button>
            ))}
            {patients.length > 1 && (
              <select
                value={filterPatient}
                onChange={e => setFilterPatient(e.target.value)}
                className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/40 border-none outline-none cursor-pointer"
              >
                <option value="all">Semua pasien</option>
                {patients.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            )}
          </div>
        )}

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-semibold">{editingId ? 'Edit Jadwal' : 'Jadwal Baru'}</h2>
                <button onClick={closeForm} className="text-slate-400 hover:text-slate-600 dark:text-white/30 dark:hover:text-white/60 transition">
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-500 dark:text-white/40 mb-1 block">Pasien *</label>
                    <input
                      value={form.patient_name}
                      onChange={e => setForm(f => ({ ...f, patient_name: e.target.value }))}
                      placeholder="Ayah / Ibu"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-transparent text-sm outline-none focus:border-slate-400 dark:focus:border-white/30 transition"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 dark:text-white/40 mb-1 block">Tanggal *</label>
                    <input
                      type="date"
                      value={form.scheduled_date}
                      onChange={e => setForm(f => ({ ...f, scheduled_date: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-transparent text-sm outline-none focus:border-slate-400 dark:focus:border-white/30 transition"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-500 dark:text-white/40 mb-1 block">Nama Dokter *</label>
                  <input
                    value={form.doctor_name}
                    onChange={e => setForm(f => ({ ...f, doctor_name: e.target.value }))}
                    placeholder="dr. ..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-transparent text-sm outline-none focus:border-slate-400 dark:focus:border-white/30 transition"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-500 dark:text-white/40 mb-1 block">Spesialisasi</label>
                    <input
                      value={form.specialty ?? ''}
                      onChange={e => setForm(f => ({ ...f, specialty: e.target.value }))}
                      placeholder="Jantung, Mata…"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-transparent text-sm outline-none focus:border-slate-400 dark:focus:border-white/30 transition"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 dark:text-white/40 mb-1 block">Status</label>
                    <select
                      value={form.status}
                      onChange={e => setForm(f => ({ ...f, status: e.target.value as Schedule['status'] }))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-sm outline-none focus:border-slate-400 dark:focus:border-white/30 transition"
                    >
                      <option value="upcoming">Akan datang</option>
                      <option value="done">Selesai</option>
                      <option value="cancelled">Batal</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-500 dark:text-white/40 mb-1 block">Rumah Sakit / Klinik</label>
                  <input
                    value={form.hospital ?? ''}
                    onChange={e => setForm(f => ({ ...f, hospital: e.target.value }))}
                    placeholder="RS …"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-transparent text-sm outline-none focus:border-slate-400 dark:focus:border-white/30 transition"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500 dark:text-white/40 mb-1 block">Catatan</label>
                  <textarea
                    value={form.notes ?? ''}
                    onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                    placeholder="Bawa hasil lab, puasa, dll."
                    rows={2}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-transparent text-sm outline-none focus:border-slate-400 dark:focus:border-white/30 transition resize-none"
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-5">
                <button
                  onClick={closeForm}
                  className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-white/10 text-sm text-slate-500 dark:text-white/40 hover:bg-slate-50 dark:hover:bg-white/5 transition"
                >
                  Batal
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !form.patient_name || !form.doctor_name || !form.scheduled_date}
                  className="flex-1 px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-black text-sm font-medium hover:opacity-80 disabled:opacity-40 transition"
                >
                  {saving ? 'Menyimpan…' : 'Simpan'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-16 text-slate-400 dark:text-white/20 text-sm">Memuat…</div>
        )}

        {/* Empty */}
        {!loading && schedules.length === 0 && (
          <div className="text-center py-16">
            <p className="text-slate-400 dark:text-white/20 text-sm">Belum ada jadwal.</p>
            <button onClick={openAdd} className="mt-3 text-sm text-slate-600 dark:text-white/50 underline underline-offset-2">
              Tambah jadwal pertama
            </button>
          </div>
        )}

        {/* Upcoming */}
        {upcoming.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xs font-semibold text-slate-400 dark:text-white/30 uppercase tracking-widest mb-3">Akan Datang</h2>
            <div className="space-y-2">
              {upcoming.map(s => <ScheduleCard key={s.id} s={s} onEdit={openEdit} onDelete={handleDelete} onToggle={toggleStatus} deleting={deletingId === s.id} />)}
            </div>
          </section>
        )}

        {/* Past */}
        {past.length > 0 && (
          <section>
            <h2 className="text-xs font-semibold text-slate-400 dark:text-white/30 uppercase tracking-widest mb-3">Riwayat</h2>
            <div className="space-y-2">
              {past.map(s => <ScheduleCard key={s.id} s={s} onEdit={openEdit} onDelete={handleDelete} onToggle={toggleStatus} deleting={deletingId === s.id} />)}
            </div>
          </section>
        )}

      </div>
    </div>
  )
}

function ScheduleCard({
  s,
  onEdit,
  onDelete,
  onToggle,
  deleting,
}: {
  s: Schedule
  onEdit: (s: Schedule) => void
  onDelete: (id: string) => void
  onToggle: (s: Schedule) => void
  deleting: boolean
}) {
  const dateObj = new Date(s.scheduled_date + 'T00:00:00')
  const isOverdue = s.status === 'upcoming' && isPast(dateObj) && !isToday(dateObj)

  return (
    <div className={cn(
      'group flex gap-4 p-4 rounded-xl border transition',
      s.status === 'cancelled'
        ? 'border-slate-100 dark:border-white/5 opacity-50'
        : 'border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
    )}>
      {/* Toggle done */}
      <button
        onClick={() => onToggle(s)}
        title={s.status === 'upcoming' ? 'Tandai selesai' : 'Tandai belum'}
        className={cn(
          'mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition',
          s.status === 'done'
            ? 'bg-green-500 border-green-500 text-white'
            : isOverdue
            ? 'border-red-400 hover:border-red-500'
            : 'border-slate-300 dark:border-white/20 hover:border-slate-500 dark:hover:border-white/40'
        )}
      >
        {s.status === 'done' && <Check size={10} strokeWidth={3} />}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm">{s.doctor_name}</span>
              {s.specialty && (
                <span className="text-xs text-slate-400 dark:text-white/30">{s.specialty}</span>
              )}
              <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', STATUS_COLOR[s.status])}>
                {STATUS_LABEL[s.status]}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1 flex-wrap">
              <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-white/40">
                <User size={11} />
                {s.patient_name}
              </span>
              <span className={cn('flex items-center gap-1 text-xs', isOverdue ? 'text-red-500' : 'text-slate-500 dark:text-white/40')}>
                <CalendarDays size={11} />
                {format(dateObj, 'EEEE, d MMMM yyyy', { locale: localeId })}
                {isOverdue && ' — terlewat'}
              </span>
              {s.hospital && (
                <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-white/30">
                  <Building2 size={11} />
                  {s.hospital}
                </span>
              )}
            </div>
            {s.notes && (
              <p className="text-xs text-slate-400 dark:text-white/30 mt-1 italic">"{s.notes}"</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition flex-shrink-0">
            <button
              onClick={() => onEdit(s)}
              className="p-1.5 rounded-lg text-slate-400 dark:text-white/30 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition"
            >
              <Pencil size={12} />
            </button>
            <button
              onClick={() => onDelete(s.id)}
              disabled={deleting}
              className="p-1.5 rounded-lg text-slate-400 dark:text-white/30 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition disabled:opacity-40"
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
