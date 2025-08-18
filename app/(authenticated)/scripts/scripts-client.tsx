'use client'

import { useEffect, useState } from 'react'
import { scriptOperations, scriptUtils, type Script } from '@/lib/supabase/scripts'
import { LogoutButton } from '@/components/logout-button'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Home, Loader2, Plus, FileText, Edit, Trash2, Eye } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface ScriptsPageClientProps {
  userId: string
  userEmail: string
}

export function ScriptsPageClient({ userId, userEmail }: ScriptsPageClientProps) {
  const [scripts, setScripts] = useState<Script[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const router = useRouter()

  useEffect(() => {
    const fetchScripts = async () => {
      try {
        const { data, error } = await scriptOperations.getScripts()

        if (error) {
          throw error
        }

        setScripts(data || [])
      } catch (err) {
        console.error('Error fetching scripts:', err)
        setError(err instanceof Error ? err.message : 'Failed to load scripts')
      } finally {
        setLoading(false)
      }
    }

    fetchScripts()
  }, [])

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      return
    }

    setDeletingId(id)
    try {
      const { error } = await scriptOperations.deleteScript(id)
      
      if (error) {
        throw error
      }

      // Remove from local state
      setScripts(scripts.filter(script => script.id !== id))
    } catch (err) {
      console.error('Error deleting script:', err)
      alert('Failed to delete script. Please try again.')
    } finally {
      setDeletingId(null)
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
            <Link href="/upload" className="flex items-center gap-2 text-foreground hover:text-foreground/80 transition-colors">
              <Plus size={20} />
              <span className="font-medium">Upload</span>
            </Link>
            <span className="text-muted-foreground">|</span>
            <Link href="/files" className="flex items-center gap-2 text-foreground hover:text-foreground/80 transition-colors">
              <FileText size={20} />
              <span className="font-medium">Files</span>
            </Link>
            <span className="text-muted-foreground">|</span>
            <h1 className="text-xl font-semibold">Your Scripts</h1>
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
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle>Your Scripts</CardTitle>
                <CardDescription>
                  Manage your text scripts for audio generation.
                </CardDescription>
              </div>
              <Button asChild>
                <Link href="/scripts/create">
                  <Plus className="mr-2 h-4 w-4" />
                  New Script
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                  <span className="text-muted-foreground">Loading your scripts...</span>
                </div>
              ) : error ? (
                <div className="text-center py-8">
                  <div className="text-destructive mb-2">Error loading scripts</div>
                  <div className="text-sm text-muted-foreground">{error}</div>
                </div>
              ) : scripts.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <div className="text-lg font-medium mb-2">No scripts found</div>
                  <div className="text-muted-foreground mb-4">
                    You haven't created any scripts yet.
                  </div>
                  <Button asChild>
                    <Link href="/scripts/create">
                      <Plus className="mr-2 h-4 w-4" />
                      Create Your First Script
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-1">
                  {/* Header row */}
                  <div className="grid grid-cols-4 gap-4 pb-2 border-b font-medium text-sm text-muted-foreground">
                    <div>Script Name</div>
                    <div>Content Preview</div>
                    <div className="text-center">Word Count</div>
                    <div className="text-right">Actions</div>
                  </div>
                  
                  {/* Scripts list */}
                  {scripts.map((script) => (
                    <div key={script.id} className="grid grid-cols-4 gap-4 py-3 border-b border-border/50 last:border-b-0">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="truncate font-medium" title={script.name}>
                          {script.name}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {scriptUtils.truncateContent(script.content, 80)}
                      </div>
                      <div className="text-center text-sm text-muted-foreground">
                        {scriptUtils.getWordCount(script.content)} words
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                        >
                          <Link href={`/scripts/${script.id}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                        >
                          <Link href={`/scripts/${script.id}/edit`}>
                            <Edit className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(script.id, script.name)}
                          disabled={deletingId === script.id}
                        >
                          {deletingId === script.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4 text-destructive" />
                          )}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Script Statistics */}
          {scripts.length > 0 && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-lg">Script Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total scripts:</span>
                  <span className="font-medium">{scripts.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total words:</span>
                  <span className="font-medium">
                    {scripts.reduce((total, script) => total + scriptUtils.getWordCount(script.content), 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Estimated reading time:</span>
                  <span className="font-medium">
                    {scripts.reduce((total, script) => total + scriptUtils.getEstimatedReadingTime(script.content), 0)} minutes
                  </span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}