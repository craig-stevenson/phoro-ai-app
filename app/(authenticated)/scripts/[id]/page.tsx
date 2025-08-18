import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { serverScriptOperations } from '@/lib/supabase/server-scripts'
import { ScriptDetailClient } from './script-detail-client'

interface ScriptDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function ScriptDetailPage({ params }: ScriptDetailPageProps) {
  const { id } = await params
  const scriptId = parseInt(id)
  
  if (isNaN(scriptId)) {
    notFound()
  }

  const supabase = await createClient()

  const { data: user, error: userError } = await supabase.auth.getUser()
  if (userError || !user?.user) {
    redirect('/auth/login')
  }

  const { data: script, error: scriptError } = await serverScriptOperations.getScript(scriptId)
  
  if (scriptError || !script) {
    notFound()
  }

  return (
    <ScriptDetailClient 
      script={script} 
      userId={user.user.id} 
      userEmail={user.user.email || ''} 
    />
  )
}