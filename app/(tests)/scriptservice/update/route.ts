import { redirect } from 'next/navigation'
import { ScriptService } from '@/lib/supabase/ScriptService'

export async function POST(request: Request) {
  const formData = await request.formData()
  
  const id = parseInt(formData.get('id') as string)
  const name = formData.get('name') as string
  const content = formData.get('content') as string

  if (!id) {
    redirect('/scriptservice?error=missing-id')
  }

  const updates: any = {}
  if (name) updates.name = name
  if (content) updates.content = content

  if (Object.keys(updates).length === 0) {
    redirect('/scriptservice?error=no-updates')
  }

  const { error } = await ScriptService.update(id, updates)

  if (error) {
    redirect(`/scriptservice?error=${encodeURIComponent(error.message)}`)
  }

  redirect('/scriptservice?success=updated')
}