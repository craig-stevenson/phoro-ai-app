import { redirect } from 'next/navigation'
import { ScriptService } from '@/lib/supabase/ScriptService'

export async function POST(request: Request) {
  const formData = await request.formData()
  
  const name = formData.get('name') as string
  const content = formData.get('content') as string
  const user_id = formData.get('user_id') as string

  if (!name || !content || !user_id) {
    redirect('/scriptservice?error=missing-fields')
  }

  const { error } = await ScriptService.create({
    name,
    content,
    user_id
  })

  if (error) {
    redirect(`/scriptservice?error=${encodeURIComponent(error.message)}`)
  }

  redirect('/scriptservice?success=created')
}