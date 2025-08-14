import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { UploadPageClient } from './upload-client'

export default async function UploadPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect('/auth/login')
  }

  return <UploadPageClient userId={data.user.id} userEmail={data.user.email || ''} />
}