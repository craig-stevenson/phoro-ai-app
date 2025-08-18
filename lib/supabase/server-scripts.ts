import { createClient } from './server'
import type { Script, CreateScriptData } from './scripts'
import { redirect } from 'next/navigation'

// Server-side operations
export const serverScriptOperations = {
  // Get all scripts for current user (server-side)
  async getScripts(): Promise<{ data: Script[] | null; error: any }> {
    const supabase = await createClient()
    
    const { data, error } = await supabase
      .from('scripts')
      .select('*')
      .order('created_at', { ascending: false })
    
    return { data, error }
  },

  // Get single script by ID (server-side)
  async getScript(id: number): Promise<{ data: Script | null; error: any }> {
    const supabase = await createClient()
    
    const { data, error } = await supabase
      .from('scripts')
      .select('*')
      .eq('id', id)
      .single()
    
    return { data, error }
  },

  // Create new script (server-side)
  async createScript(scriptData: CreateScriptData): Promise<{ data: Script | null; error: any }> {
    const supabase = await createClient()
    
    const { data, error } = await supabase
      .from('scripts')
      .insert([scriptData])
      .select()
      .single()
    
    return { data, error }
  }
}

// Server actions
