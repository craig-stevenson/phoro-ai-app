import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AudioRecordClient } from './audio-record-client'

export default async function AudioRecordPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect('/auth/login')
  }

  return <AudioRecordClient userId={data.user.id} userEmail={data.user.email || ''} />
}