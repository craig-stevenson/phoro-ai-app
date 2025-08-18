'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { LogoutButton } from '@/components/logout-button'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatBytes } from '@/components/dropzone'
import { Home, Loader2, Upload, FileText, FileEdit } from 'lucide-react'
import Link from 'next/link'

interface FilesPageClientProps {
  userId: string
  userEmail: string
}

interface FileItem {
  name: string
  id: string
  updated_at: string
  size?: number
  metadata?: {
    size?: number
    [key: string]: any
  }
}

export function FilesPageClient({ userId, userEmail }: FilesPageClientProps) {
  const [files, setFiles] = useState<FileItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const supabase = createClient()
        const { data, error } = await supabase.storage
          .from('user-files')
          .list(userId, {
            limit: 100,
            offset: 0,
          })

        if (error) {
          throw error
        }

        // Filter out any folders and keep only files
        const fileObjects = (data || []).filter(item => item.name && (item.metadata?.size || (item as any).size))
        setFiles(fileObjects.map(item => ({
          name: item.name,
          id: item.id,
          updated_at: item.updated_at,
          size: item.metadata?.size || (item as any).size || 0
        })))
      } catch (err) {
        console.error('Error fetching files:', err)
        setError(err instanceof Error ? err.message : 'Failed to load files')
      } finally {
        setLoading(false)
      }
    }

    fetchFiles()
  }, [userId])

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
              <Upload size={20} />
              <span className="font-medium">Upload</span>
            </Link>
            <span className="text-muted-foreground">|</span>
            <Link href="/scripts" className="flex items-center gap-2 text-foreground hover:text-foreground/80 transition-colors">
              <FileEdit size={20} />
              <span className="font-medium">Scripts</span>
            </Link>
            <span className="text-muted-foreground">|</span>
            <h1 className="text-xl font-semibold">Your Files</h1>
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
            <CardHeader>
              <CardTitle>Your Files</CardTitle>
              <CardDescription>
                Files you have uploaded are displayed below.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                  <span className="text-muted-foreground">Loading your files...</span>
                </div>
              ) : error ? (
                <div className="text-center py-8">
                  <div className="text-destructive mb-2">Error loading files</div>
                  <div className="text-sm text-muted-foreground">{error}</div>
                </div>
              ) : files.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <div className="text-lg font-medium mb-2">No files found</div>
                  <div className="text-muted-foreground mb-4">
                    You haven't uploaded any files yet.
                  </div>
                  <Button asChild>
                    <Link href="/upload">
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Your First File
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-1">
                  {/* Header row */}
                  <div className="grid grid-cols-2 gap-4 pb-2 border-b font-medium text-sm text-muted-foreground">
                    <div>File Name</div>
                    <div className="text-right">File Size</div>
                  </div>
                  
                  {/* Files list */}
                  {files.map((file) => (
                    <div key={file.id} className="grid grid-cols-2 gap-4 py-3 border-b border-border/50 last:border-b-0">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="truncate" title={file.name}>
                          {file.name}
                        </span>
                      </div>
                      <div className="text-right text-muted-foreground">
                        {formatBytes(file.size || 0)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* File Statistics */}
          {files.length > 0 && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-lg">File Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total files:</span>
                  <span className="font-medium">{files.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total size:</span>
                  <span className="font-medium">
                    {formatBytes(files.reduce((total, file) => total + (file.size || 0), 0))}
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