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
}

export type ScheduleInput = Omit<Schedule, 'id' | 'created_at' | 'updated_at'>

export function createBirrulwalidainClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_BIRRULWALIDAIN_URL!,
    process.env.NEXT_PUBLIC_BIRRULWALIDAIN_ANON_KEY!
  )
}
