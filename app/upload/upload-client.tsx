'use client'

import { useSupabaseUpload } from '@/hooks/use-supabase-upload'
import { Dropzone, DropzoneContent, DropzoneEmptyState } from '@/components/dropzone'
import { LogoutButton } from '@/components/logout-button'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Home, FileText } from 'lucide-react'
import Link from 'next/link'

interface UploadPageClientProps {
  userId: string
  userEmail: string
}

export function UploadPageClient({ userId, userEmail }: UploadPageClientProps) {
  const uploadProps = useSupabaseUpload({
    bucketName: 'user-files',
    path: userId, // User-specific folder
    maxFileSize: 1024 * 1024 * 1024, // 1GB in bytes
    maxFiles: 1,
    upsert: false,
  })

  const handleNewUpload = () => {
    uploadProps.setFiles([])
    uploadProps.setErrors([])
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
            <Link href="/files" className="flex items-center gap-2 text-foreground hover:text-foreground/80 transition-colors">
              <FileText size={20} />
              <span className="font-medium">Your Files</span>
            </Link>
            <span className="text-muted-foreground">|</span>
            <h1 className="text-xl font-semibold">File Upload</h1>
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
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Upload File</CardTitle>
              <CardDescription>
                Upload a single file up to 1GB in size. Files are stored securely in your personal folder.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Dropzone {...uploadProps} className="min-h-[200px]">
                <DropzoneEmptyState />
                <DropzoneContent />
              </Dropzone>
              
              {uploadProps.isSuccess && (
                <div className="mt-4 flex justify-center">
                  <Button onClick={handleNewUpload} variant="outline">
                    Upload Another File
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upload Information */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Upload Guidelines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Maximum file size:</span>
                <span className="font-medium">1 GB</span>
              </div>
              <div className="flex justify-between">
                <span>Files per upload:</span>
                <span className="font-medium">1 file</span>
              </div>
              <div className="flex justify-between">
                <span>Supported formats:</span>
                <span className="font-medium">All file types</span>
              </div>
              <div className="flex justify-between">
                <span>Storage location:</span>
                <span className="font-medium">Your personal folder</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}