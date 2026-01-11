// services/userService.js
import { supabase } from '../config/supabase.js'

export const getAllUsers = async () => {
  const { data, error } = await supabase.from('profiles').select('*')
  if (error) throw error
  return data
}

export const createUser = async (userData) => {
  const { data, error } = await supabase.from('profiles').insert([userData])
  return { data, error }
}