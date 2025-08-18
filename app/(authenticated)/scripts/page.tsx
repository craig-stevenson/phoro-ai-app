import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ScriptService } from '@/lib/supabase/ScriptService'
import { scriptUtils } from '@/lib/supabase/scripts'
import { LogoutButton } from '@/components/logout-button'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Home, Plus, FileText, Edit, Trash2, Eye } from 'lucide-react'
import Link from 'next/link'

export default async function ScriptsPage() {
  const supabase = await createClient()

  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData?.user) {
    redirect('/auth/login')
  }

  const user = userData.user

  // Fetch scripts on the server
  const { data: scripts, error: scriptsError } = await ScriptService.readAll()

  if (scriptsError) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardContent className="text-center py-8">
              <div className="text-destructive mb-2">Error loading scripts</div>
              <div className="text-sm text-muted-foreground">{scriptsError.message}</div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const userScripts = scripts || []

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
              Welcome, <span className="font-medium text-foreground">{user.email}</span>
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
              {userScripts.length === 0 ? (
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
                  {userScripts.map((script) => (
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
                          asChild
                        >
                          <Link href={`/scripts/${script.id}/edit?action=delete`}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Script Statistics */}
          {userScripts.length > 0 && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-lg">Script Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total scripts:</span>
                  <span className="font-medium">{userScripts.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total words:</span>
                  <span className="font-medium">
                    {userScripts.reduce((total, script) => total + scriptUtils.getWordCount(script.content), 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Estimated reading time:</span>
                  <span className="font-medium">
                    {userScripts.reduce((total, script) => total + scriptUtils.getEstimatedReadingTime(script.content), 0)} minutes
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