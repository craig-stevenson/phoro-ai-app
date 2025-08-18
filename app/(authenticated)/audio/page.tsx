import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AudioListClient } from './audio-list-client'

export default async function AudioPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect('/auth/login')
  }

  return <AudioListClient userId={data.user.id} userEmail={data.user.email || ''} />
}