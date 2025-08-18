import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CreateScriptForm } from './create-script-form'
import { LogoutButton } from '@/components/logout-button'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Home, FileText, ArrowLeft } from 'lucide-react'
import Link from 'next/link'


export async function createScriptAction(formData: FormData) {
  'use server'
  const supabase = await createClient()
  
  // Get current user
  const getUserResponse = await supabase.auth.getUser()
  if (getUserResponse.error || getUserResponse.data.user) {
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

  if (createResponse.data) {
    redirect(`/scripts/${createResponse.data.id}`)
  }
}

export default async function CreateScriptPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect('/auth/login')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 text-foreground hover:text-foreground/80 transition-colors">
              <Home size={20} />
              <span className="font-medium">Home</span>
            </Link>
            <span className="text-muted-foreground">|</span>
            <Link href="/scripts" className="flex items-center gap-2 text-foreground hover:text-foreground/80 transition-colors">
              <FileText size={20} />
              <span className="font-medium">Scripts</span>
            </Link>
            <span className="text-muted-foreground">|</span>
            <h1 className="text-xl font-semibold">Create New Script</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              Welcome, <span className="font-medium text-foreground">{data.user.email}</span>
            </span>
            <LogoutButton />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <Button variant="ghost" asChild>
              <Link href="/scripts">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Scripts
              </Link>
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Create New Script</CardTitle>
              <CardDescription>
                Write a new script that can be converted to audio using AI.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CreateScriptForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}