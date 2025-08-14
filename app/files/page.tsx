import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { FilesPageClient } from './files-client'

export default async function FilesPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect('/auth/login')
  }

  return <FilesPageClient userId={data.user.id} userEmail={data.user.email || ''} />
}