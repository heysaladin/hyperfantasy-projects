import { createBrowserClient } from '@supabase/ssr'

export type Schedule = {
  id: string
  patient_name: string
  doctor_name: string
  specialty: string | null
  hospital: string | null
  scheduled_date: string
  notes: string | null
  status: 'upcoming' | 'done' | 'cancelled'
  created_at: string
  updated_at: string
  // Sub-activities
  rujukan_status: 'aktif' | 'expired'
  rujukan_expires_at: string | null
  jadwal_status: 'unscheduled' | 'scheduled'
  jadwal_date: string | null
  antrian_status: 'unregistered' | 'registered'
  antrian_code: string | null
  procedure_status: 'none' | 'unscheduled' | 'scheduled'
  procedure_name: string
  procedure_date: string | null
}

export type ScheduleInput = Omit<Schedule, 'id' | 'created_at' | 'updated_at'>

export type Activity = {
  id: string
  schedule_id: string | null
  sub_activity: 'rujukan' | 'jadwal' | 'antrian' | 'prosedur'
  note: string
  activity_date: string | null
  activity_time: string | null
  created_at: string
}

export function createBirrulwalidainClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_BIRRULWALIDAIN_URL!,
    process.env.NEXT_PUBLIC_BIRRULWALIDAIN_ANON_KEY!
  )
}
