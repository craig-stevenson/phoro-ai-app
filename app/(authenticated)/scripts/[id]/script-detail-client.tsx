'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { scriptOperations, scriptUtils, type Script } from '@/lib/supabase/scripts'
import { LogoutButton } from '@/components/logout-button'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Home, FileText, ArrowLeft, Edit, Trash2, Loader2 } from 'lucide-react'
import Link from 'next/link'

interface ScriptDetailClientProps {
  script: Script
  userId: string
  userEmail: string
}

export function ScriptDetailClient({ script, userId, userEmail }: ScriptDetailClientProps) {
  const [deleting, setDeleting] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${script.name}"? This action cannot be undone.`)) {
      return
    }

    setDeleting(true)
    try {
      const { error } = await scriptOperations.deleteScript(script.id)
      
      if (error) {
        throw error
      }

      // Redirect to scripts list after successful deletion
      router.push('/scripts')
    } catch (err) {
      console.error('Error deleting script:', err)
      alert('Failed to delete script. Please try again.')
      setDeleting(false)
    }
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
            <h1 className="text-xl font-semibold truncate">{script.name}</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              Welcome, <span className="font-medium text-foreground">{userEmail}</span>
            </span>
            <LogoutButton />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 flex items-center justify-between">
            <Button variant="ghost" asChild>
              <Link href="/scripts">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Scripts
              </Link>
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" asChild>
                <Link href={`/scripts/${script.id}/edit`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Link>
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </>
                )}
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {script.name}
              </CardTitle>
              <CardDescription>
                Script created on {script.created_at ? new Date(script.created_at).toLocaleDateString() : 'Unknown date'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Script Content */}
                <div className="space-y-3">
                  <h3 className="text-lg font-medium">Content</h3>
                  <div className="p-4 bg-muted rounded-md">
                    <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">
                      {script.content}
                    </pre>
                  </div>
                </div>

                {/* Script Statistics */}
                <div className="space-y-3">
                  <h3 className="text-lg font-medium">Statistics</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-2xl font-bold">{scriptUtils.getCharacterCount(script.content)}</div>
                        <p className="text-xs text-muted-foreground">Characters</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-2xl font-bold">{scriptUtils.getWordCount(script.content)}</div>
                        <p className="text-xs text-muted-foreground">Words</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-2xl font-bold">{scriptUtils.getEstimatedReadingTime(script.content)}</div>
                        <p className="text-xs text-muted-foreground">Minutes (est. reading time)</p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}