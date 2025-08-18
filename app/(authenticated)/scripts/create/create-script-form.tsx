import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Save } from 'lucide-react'
import Link from 'next/link'

export async function createScriptAction(formData: FormData) {
  'use server'
  const supabase = await createClient()
  
  // Get current user
  const getUserResponse = await supabase.auth.getUser()
  if (getUserResponse.error || !getUserResponse.data.user) {
    redirect('/auth/login')
  }

  
  const name = formData.get('name') as string
  const content = formData.get('content') as string
  const id = getUserResponse.data.user.id

  const scriptData = {
    name: name,
    content: content,
    user_id: id
  }

  const createResponse = await supabase
      .from('scripts')
      .insert([scriptData])
      .select()
      .single()

  console.log(createResponse)
  
  if (createResponse.data) {
    redirect(`/scripts/${createResponse.data.id}`)
  }
}

export function CreateScriptForm() {
  return (
    <form action={createScriptAction} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Script Name</Label>
        <Input
          id="name"
          name="name"
          type="text"
          placeholder="Enter a descriptive name for your script..."
          maxLength={100}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Script Content</Label>
        <textarea
          id="content"
          name="content"
          placeholder="Write your script content here..."
          className="min-h-[400px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-y"
          required
        />
      </div>

      <div className="flex gap-3">
        <Button type="submit">
          <Save className="mr-2 h-4 w-4" />
          Create Script
        </Button>
        <Button type="button" variant="outline" asChild>
          <Link href="/scripts">Cancel</Link>
        </Button>
      </div>
    </form>
  )
}