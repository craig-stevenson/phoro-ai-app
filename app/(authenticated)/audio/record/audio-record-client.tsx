'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Mic, MicOff, Play, Pause, Square, Upload, Trash2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface AudioRecordClientProps {
  userId: string
  userEmail: string
}

type RecordingState = 'idle' | 'recording' | 'stopped' | 'playing'

export function AudioRecordClient({ userId, userEmail }: AudioRecordClientProps) {
  const [recordingState, setRecordingState] = useState<RecordingState>('idle')
  const [recordingName, setRecordingName] = useState('')
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const supabase = createClient()

  // Request microphone permission on component mount
  useEffect(() => {
    const requestPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        setPermissionGranted(true)
        // Stop the stream immediately as we only needed it for permission
        stream.getTracks().forEach(track => track.stop())
      } catch (err) {
        setPermissionGranted(false)
        setError('Microphone permission denied. Please allow microphone access to record audio.')
      }
    }

    if (typeof navigator !== 'undefined' && 
        navigator.mediaDevices && 
        typeof navigator.mediaDevices.getUserMedia === 'function' &&
        typeof MediaRecorder !== 'undefined') {
      requestPermission()
    } else {
      setPermissionGranted(false)
      setError('Audio recording is not supported in this browser.')
    }
  }, [])

  // Start recording
  const startRecording = useCallback(async () => {
    if (!permissionGranted) return

    try {
      setError(null)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder

      const chunks: BlobPart[] = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' })
        setAudioBlob(blob)
        
        // Create URL for audio playback
        if (audioUrl) {
          URL.revokeObjectURL(audioUrl)
        }
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        
        // Stop and cleanup stream
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop())
          streamRef.current = null
        }
        
        setRecordingState('stopped')
      }

      mediaRecorder.start()
      setRecordingState('recording')
      setRecordingDuration(0)

      // Start duration counter
      intervalRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1)
      }, 1000)

    } catch (err) {
      setError('Failed to start recording. Please check your microphone permissions.')
      console.error('Recording error:', err)
    }
  }, [permissionGranted, audioUrl])

  // Stop recording
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && recordingState === 'recording') {
      mediaRecorderRef.current.stop()
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [recordingState])

  // Play/pause audio
  const togglePlayback = useCallback(() => {
    if (!audioRef.current || !audioUrl) return

    if (recordingState === 'playing') {
      audioRef.current.pause()
      setRecordingState('stopped')
    } else {
      audioRef.current.play()
      setRecordingState('playing')
    }
  }, [recordingState, audioUrl])

  // Handle audio ended
  const handleAudioEnded = useCallback(() => {
    setRecordingState('stopped')
  }, [])

  // Clear recording
  const clearRecording = useCallback(() => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
    }
    setAudioBlob(null)
    setAudioUrl(null)
    setRecordingName('')
    setRecordingDuration(0)
    setRecordingState('idle')
    setUploadSuccess(false)
    setUploadError(null)
    setError(null)
  }, [audioUrl])

  // Upload recording directly to Supabase
  const uploadRecording = useCallback(async () => {
    if (!audioBlob || !recordingName.trim()) {
      setError('Please provide a name for your recording.')
      return
    }

    setIsUploading(true)
    setUploadError(null)
    setError(null)

    try {
      // Create file name with timestamp to avoid conflicts
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
      const fileName = `${recordingName.trim()}-${timestamp}.webm`
      const filePath = `${userId}/${fileName}`

      // Upload to Supabase storage
      const { error } = await supabase.storage
        .from('user-files')
        .upload(filePath, audioBlob, {
          contentType: audioBlob.type,
          cacheControl: '3600',
          upsert: false
        })

      if (error) {
        throw error
      }

      setUploadSuccess(true)
      console.log('Audio uploaded successfully:', filePath)
    } catch (err: any) {
      console.error('Upload error:', err)
      setUploadError(err.message || 'Failed to upload recording')
    } finally {
      setIsUploading(false)
    }
  }, [audioBlob, recordingName, userId, supabase])

  // Format duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl)
      }
    }
  }, [audioUrl])

  if (permissionGranted === null) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardContent className="flex items-center justify-center p-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
                <p>Checking microphone permissions...</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (permissionGranted === false) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Microphone Access Required</CardTitle>
              <CardDescription>
                Audio recording requires microphone access to function properly.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <MicOff className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-red-600 mb-4">{error}</p>
                <p className="text-sm text-gray-600">
                  Please enable microphone permissions in your browser settings and refresh the page.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header with Back Button */}
        <div className="flex items-center gap-4">
          <Link href="/audio">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Audio List
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">Record Audio</h1>
            <p className="text-gray-600 mt-2">Record your voice and upload to your personal storage</p>
          </div>
        </div>

        {/* Recording Controls */}
        <Card>
          <CardHeader>
            <CardTitle>Record Audio</CardTitle>
            <CardDescription>
              Click the microphone button to start recording. Your audio will be saved to user-files/{userId}/
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Recording Button and Status */}
            <div className="text-center">
              {recordingState === 'idle' && (
                <Button
                  onClick={startRecording}
                  size="lg"
                  className="w-32 h-32 rounded-full bg-red-500 hover:bg-red-600 text-white"
                >
                  <Mic className="h-8 w-8" />
                </Button>
              )}
              
              {recordingState === 'recording' && (
                <div className="space-y-4">
                  <Button
                    onClick={stopRecording}
                    size="lg"
                    className="w-32 h-32 rounded-full bg-red-600 hover:bg-red-700 text-white animate-pulse"
                  >
                    <Square className="h-8 w-8" />
                  </Button>
                  <div className="text-lg font-mono">
                    🔴 Recording: {formatDuration(recordingDuration)}
                  </div>
                </div>
              )}

              {recordingState === 'stopped' && audioUrl && (
                <div className="space-y-4">
                  <div className="flex justify-center gap-4">
                    <Button
                      onClick={togglePlayback}
                      size="lg"
                      variant="outline"
                      className="w-16 h-16 rounded-full"
                    >
                      <Play className="h-6 w-6" />
                    </Button>
                    <Button
                      onClick={clearRecording}
                      size="lg"
                      variant="outline"
                      className="w-16 h-16 rounded-full"
                    >
                      <Trash2 className="h-6 w-6" />
                    </Button>
                  </div>
                  <div className="text-sm text-gray-600">
                    Recording duration: {formatDuration(recordingDuration)}
                  </div>
                </div>
              )}

              {recordingState === 'playing' && audioUrl && (
                <div className="space-y-4">
                  <div className="flex justify-center gap-4">
                    <Button
                      onClick={togglePlayback}
                      size="lg"
                      variant="outline"
                      className="w-16 h-16 rounded-full"
                    >
                      <Pause className="h-6 w-6" />
                    </Button>
                    <Button
                      onClick={clearRecording}
                      size="lg"
                      variant="outline"
                      className="w-16 h-16 rounded-full"
                    >
                      <Trash2 className="h-6 w-6" />
                    </Button>
                  </div>
                  <div className="text-sm text-gray-600">
                    🎵 Playing...
                  </div>
                </div>
              )}
            </div>

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            {/* Audio Element for Playback */}
            {audioUrl && (
              <audio
                ref={audioRef}
                src={audioUrl}
                onEnded={handleAudioEnded}
                className="hidden"
              />
            )}
          </CardContent>
        </Card>

        {/* Upload Section */}
        {audioBlob && (
          <Card>
            <CardHeader>
              <CardTitle>Upload Recording</CardTitle>
              <CardDescription>
                Give your recording a name and upload it to your personal storage.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="recording-name">Recording Name</Label>
                <Input
                  id="recording-name"
                  type="text"
                  placeholder="Enter a name for your recording"
                  value={recordingName}
                  onChange={(e) => setRecordingName(e.target.value)}
                  disabled={isUploading}
                />
              </div>

              {uploadError && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <p className="text-red-600 text-sm">{uploadError}</p>
                </div>
              )}

              {uploadSuccess && (
                <div className="bg-green-50 border border-green-200 rounded-md p-4">
                  <p className="text-green-600 text-sm">
                    Recording uploaded successfully to user-files/{userId}/
                  </p>
                  <p className="text-sm text-gray-600 mt-2">
                    <Link href="/audio" className="text-blue-600 hover:underline">
                      View all your recordings →
                    </Link>
                  </p>
                </div>
              )}

              <div className="flex gap-4">
                <Button
                  onClick={uploadRecording}
                  disabled={!recordingName.trim() || isUploading}
                  className="flex-1"
                >
                  {isUploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Recording
                    </>
                  )}
                </Button>

                {uploadSuccess && (
                  <Button
                    onClick={clearRecording}
                    variant="outline"
                  >
                    Record Another
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recording Guidelines */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recording Guidelines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-gray-600">
            <div className="flex justify-between">
              <span>Maximum file size:</span>
              <span className="font-medium">100 MB</span>
            </div>
            <div className="flex justify-between">
              <span>Audio format:</span>
              <span className="font-medium">WebM (browser optimized)</span>
            </div>
            <div className="flex justify-between">
              <span>Storage location:</span>
              <span className="font-medium">user-files/{userId}/</span>
            </div>
            <div className="flex justify-between">
              <span>Microphone required:</span>
              <span className="font-medium">Yes</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}