'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Play, Pause, Download, Trash2, Plus, Volume2 } from 'lucide-react'
import Link from 'next/link'

interface AudioFile {
  name: string
  id: string
  created_at: string
  updated_at: string
  last_accessed_at: string
  metadata: {
    size?: number
    mimetype?: string
    cacheControl?: string
  } | null
}

interface AudioListClientProps {
  userId: string
  userEmail: string
}

export function AudioListClient({ userId, userEmail }: AudioListClientProps) {
  const [audioFiles, setAudioFiles] = useState<AudioFile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [playingAudio, setPlayingAudio] = useState<string | null>(null)
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null)
  const [deletingFile, setDeletingFile] = useState<string | null>(null)

  const supabase = createClient()

  // Fetch audio files from Supabase storage
  const fetchAudioFiles = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase.storage
        .from('user-files')
        .list(userId, {
          limit: 100,
          sortBy: { column: 'created_at', order: 'desc' }
        })

      if (error) {
        throw error
      }

      // Filter for audio files only
      const audioFiles = (data?.filter(file =>
        file.metadata?.mimetype?.startsWith('audio/') ||
        file.name.endsWith('.webm') ||
        file.name.endsWith('.mp3') ||
        file.name.endsWith('.wav') ||
        file.name.endsWith('.ogg')
      ) || []) as AudioFile[]

      setAudioFiles(audioFiles)
    } catch (err: any) {
      console.error('Error fetching audio files:', err)
      setError(err.message || 'Failed to load audio files')
    } finally {
      setLoading(false)
    }
  }, [supabase, userId])

  // Load audio files on component mount
  useEffect(() => {
    fetchAudioFiles()
  }, [fetchAudioFiles])

  // Play audio file
  const playAudio = useCallback(async (fileName: string) => {
    try {
      // Stop current audio if playing
      if (currentAudio) {
        currentAudio.pause()
        currentAudio.currentTime = 0
      }

      // Get signed URL for the audio file
      const { data, error } = await supabase.storage
        .from('user-files')
        .createSignedUrl(`${userId}/${fileName}`, 3600) // 1 hour expiry

      if (error) {
        throw error
      }

      const audio = new Audio(data.signedUrl)
      
      audio.onplay = () => setPlayingAudio(fileName)
      audio.onpause = () => setPlayingAudio(null)
      audio.onended = () => {
        setPlayingAudio(null)
        setCurrentAudio(null)
      }
      audio.onerror = () => {
        setError('Failed to play audio file')
        setPlayingAudio(null)
        setCurrentAudio(null)
      }

      setCurrentAudio(audio)
      await audio.play()
    } catch (err: any) {
      console.error('Error playing audio:', err)
      setError(err.message || 'Failed to play audio file')
    }
  }, [supabase, userId, currentAudio])

  // Pause audio
  const pauseAudio = useCallback(() => {
    if (currentAudio) {
      currentAudio.pause()
      setPlayingAudio(null)
    }
  }, [currentAudio])

  // Download audio file
  const downloadAudio = useCallback(async (fileName: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('user-files')
        .createSignedUrl(`${userId}/${fileName}`, 3600)

      if (error) {
        throw error
      }

      // Create a temporary link and trigger download
      const link = document.createElement('a')
      link.href = data.signedUrl
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err: any) {
      console.error('Error downloading audio:', err)
      setError(err.message || 'Failed to download audio file')
    }
  }, [supabase, userId])

  // Delete audio file
  const deleteAudio = useCallback(async (fileName: string) => {
    if (!confirm(`Are you sure you want to delete "${fileName}"? This action cannot be undone.`)) {
      return
    }

    try {
      setDeletingFile(fileName)
      
      const { error } = await supabase.storage
        .from('user-files')
        .remove([`${userId}/${fileName}`])

      if (error) {
        throw error
      }

      // Refresh the list
      await fetchAudioFiles()
      
      // Stop playing if this was the current audio
      if (playingAudio === fileName) {
        pauseAudio()
      }
    } catch (err: any) {
      console.error('Error deleting audio:', err)
      setError(err.message || 'Failed to delete audio file')
    } finally {
      setDeletingFile(null)
    }
  }, [supabase, userId, fetchAudioFiles, playingAudio, pauseAudio])

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Get display name (remove timestamp if present)
  const getDisplayName = (fileName: string) => {
    // Remove file extension
    const nameWithoutExt = fileName.replace(/\.[^/.]+$/, '')
    
    // Try to remove timestamp pattern (e.g., "-2024-01-01T12-00-00-000Z")
    const cleanName = nameWithoutExt.replace(/-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/, '')
    
    return cleanName || nameWithoutExt
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="flex items-center justify-center p-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
                <p>Loading your audio recordings...</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Your Audio Recordings</h1>
            <p className="text-gray-600 mt-2">
              {audioFiles.length} recording{audioFiles.length !== 1 ? 's' : ''} in your library
            </p>
          </div>
          <Link href="/audio/record">
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              New Recording
            </Button>
          </Link>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-600 text-sm">{error}</p>
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-2"
              onClick={() => setError(null)}
            >
              Dismiss
            </Button>
          </div>
        )}

        {/* Audio Files List */}
        {audioFiles.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Volume2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No recordings yet</h3>
              <p className="text-gray-600 mb-6">
                Start by creating your first audio recording.
              </p>
              <Link href="/audio/record">
                <Button className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Record Your First Audio
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {audioFiles.map((file) => (
              <Card key={file.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-medium text-gray-900 truncate">
                        {getDisplayName(file.name)}
                      </h3>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                        <span>{formatFileSize(file.metadata?.size || 0)}</span>
                        <span>•</span>
                        <span>{formatDate(file.created_at)}</span>
                        <span>•</span>
                        <span className="capitalize">
                          {file.metadata?.mimetype?.replace('audio/', '') || 'audio'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      {/* Play/Pause Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (playingAudio === file.name) {
                            pauseAudio()
                          } else {
                            playAudio(file.name)
                          }
                        }}
                        disabled={Boolean(playingAudio && playingAudio !== file.name)}
                      >
                        {playingAudio === file.name ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>

                      {/* Download Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadAudio(file.name)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>

                      {/* Delete Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteAudio(file.name)}
                        disabled={deletingFile === file.name}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        {deletingFile === file.name ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Refresh Button */}
        <div className="text-center">
          <Button variant="outline" onClick={fetchAudioFiles} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh List'}
          </Button>
        </div>
      </div>
    </div>
  )
}