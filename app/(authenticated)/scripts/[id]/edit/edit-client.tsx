'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { scriptOperations, scriptUtils, type Script } from '@/lib/supabase/scripts'
import { LogoutButton } from '@/components/logout-button'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Home, Loader2, FileText, ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'

interface EditScriptClientProps {
  script: Script
  userId: string
  userEmail: string
}

export function EditScriptClient({ script, userId, userEmail }: EditScriptClientProps) {
  const [name, setName] = useState(script.name)
  const [content, setContent] = useState(script.content)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!name.trim()) {
      setError('Script name is required')
      return
    }
    
    if (!content.trim()) {
      setError('Script content is required')
      return
    }

    setSaving(true)
    setError(null)

    try {
      const { data, error } = await scriptOperations.updateScript(script.id, {
        name: name.trim(),
        content: content.trim()
      })

      if (error) {
        throw error
      }

      if (data) {
        // Redirect to the script's detail page
        router.push(`/scripts/${data.id}`)
      }
    } catch (err) {
      console.error('Error updating script:', err)
      setError(err instanceof Error ? err.message : 'Failed to update script')
    } finally {
      setSaving(false)
    }
  }

  const hasChanges = name !== script.name || content !== script.content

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
            <h1 className="text-xl font-semibold">Edit Script</h1>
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
              <Link href={`/scripts/${script.id}`}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Script
              </Link>
            </Button>
            {hasChanges && (
              <span className="text-sm text-muted-foreground">
                You have unsaved changes
              </span>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Edit Script</CardTitle>
              <CardDescription>
                Make changes to your script content and settings.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="text-destructive text-sm bg-destructive/10 p-3 rounded-md">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="name">Script Name</Label>
                  <Input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter a descriptive name for your script..."
                    maxLength={100}
                    required
                  />
                  <div className="text-xs text-muted-foreground">
                    {name.length}/100 characters
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content">Script Content</Label>
                  <textarea
                    id="content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write your script content here..."
                    className="min-h-[400px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-y"
                    required
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{scriptUtils.getCharacterCount(content)} characters</span>
                    <span>{scriptUtils.getWordCount(content)} words</span>
                    <span>~{scriptUtils.getEstimatedReadingTime(content)} min read</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button type="submit" disabled={saving || !hasChanges}>
                    {saving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                  <Button type="button" variant="outline" asChild>
                    <Link href={`/scripts/${script.id}`}>Cancel</Link>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}