import { createClient } from './server'
import type { Script, CreateScriptData, UpdateScriptData } from './scripts'

/**
 * ScriptService - Server-side operations for script management
 * This service should only be used on the server side
 */
export class ScriptService {
  /**
   * Create a new script
   */
  static async create(scriptData: CreateScriptData): Promise<{ data: Script | null; error: any }> {
    const supabase = await createClient()
    
    const { data, error } = await supabase
      .from('scripts')
      .insert([scriptData])
      .select()
      .single()
    
    return { data, error }
  }

  /**
   * Read all scripts for the current user (RLS handles user filtering)
   */
  static async readAll(): Promise<{ data: Script[] | null; error: any }> {
    const supabase = await createClient()
    
    const { data, error } = await supabase
      .from('scripts')
      .select('*')
    
    return { data, error }
  }

  /**
   * Read a single script by ID
   */
  static async readById(id: number): Promise<{ data: Script | null; error: any }> {
    const supabase = await createClient()
    
    const { data, error } = await supabase
      .from('scripts')
      .select('*')
      .eq('id', id)
      .single()
    
    return { data, error }
  }

  /**
   * Update an existing script
   */
  static async update(id: number, updates: UpdateScriptData): Promise<{ data: Script | null; error: any }> {
    const supabase = await createClient()
    
    const { data, error } = await supabase
      .from('scripts')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    return { data, error }
  }

  /**
   * Delete a script by ID
   */
  static async delete(id: number): Promise<{ error: any }> {
    const supabase = await createClient()
    
    const { error } = await supabase
      .from('scripts')
      .delete()
      .eq('id', id)
    
    return { error }
  }
}