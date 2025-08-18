import { createClient } from './client'

export interface Script {
  id: number
  name: string
  user_id: string
  content: string
  created_at?: string
  updated_at?: string
}

export interface CreateScriptData {
  name: string
  content: string
  user_id: string
}

export interface UpdateScriptData {
  name?: string
  content?: string
}

// Client-side operations
export const scriptOperations = {
  // Get all scripts for current user
  async getScripts(): Promise<{ data: Script[] | null; error: any }> {
    const supabase = createClient()
    
    const { data, error } = await supabase
      .from('scripts')
      .select('*')
      .order('created_at', { ascending: false })
    
    return { data, error }
  },

  // Get single script by ID
  async getScript(id: number): Promise<{ data: Script | null; error: any }> {
    const supabase = createClient()
    
    const { data, error } = await supabase
      .from('scripts')
      .select('*')
      .eq('id', id)
      .single()
    
    return { data, error }
  },

  // Create new script
  async createScript(scriptData: CreateScriptData): Promise<{ data: Script | null; error: any }> {
    const supabase = createClient()
    
    const { data, error } = await supabase
      .from('scripts')
      .insert([scriptData])
      .select()
      .single()
    
    return { data, error }
  },

  // Update existing script
  async updateScript(id: number, updates: UpdateScriptData): Promise<{ data: Script | null; error: any }> {
    const supabase = createClient()
    
    const { data, error } = await supabase
      .from('scripts')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    return { data, error }
  },

  // Delete script
  async deleteScript(id: number): Promise<{ error: any }> {
    const supabase = createClient()
    
    const { error } = await supabase
      .from('scripts')
      .delete()
      .eq('id', id)
    
    return { error }
  }
}


// Utility functions
export const scriptUtils = {
  // Get word count from script content
  getWordCount(content: string): number {
    return content.trim().split(/\s+/).filter(word => word.length > 0).length
  },

  // Get character count from script content
  getCharacterCount(content: string): number {
    return content.length
  },

  // Estimate reading time in minutes (average 200 words per minute)
  getEstimatedReadingTime(content: string): number {
    const wordCount = scriptUtils.getWordCount(content)
    return Math.ceil(wordCount / 200)
  },

  // Truncate content for preview
  truncateContent(content: string, maxLength: number = 150): string {
    if (content.length <= maxLength) return content
    return content.substring(0, maxLength).trim() + '...'
  }
}