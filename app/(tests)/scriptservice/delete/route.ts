import { redirect } from 'next/navigation'
import { ScriptService } from '@/lib/supabase/ScriptService'

export async function POST(request: Request) {
  const formData = await request.formData()
  
  const id = parseInt(formData.get('id') as string)

  if (!id) {
    redirect('/scriptservice?error=missing-id')
  }

  const { error } = await ScriptService.delete(id)

  if (error) {
    redirect(`/scriptservice?error=${encodeURIComponent(error.message)}`)
  }

  redirect('/scriptservice?success=deleted')
}