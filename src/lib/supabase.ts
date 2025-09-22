import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseKey)

// Tipos de datos basados en el esquema
export type UserRole = 'alumno' | 'docente' | 'padre' | 'admin'

export interface Usuario {
  id: string
  rol: UserRole
  nombres: string
  apellidos: string
  correo_institucional: string
  telefono?: string
  foto_url?: string
  created_at: string
  updated_at: string
}

export interface Curso {
  id: string
  periodo_id: string
  seccion_id: string
  materia_id: string
  docente_id: string
  titulo_visible?: string
  cover_url?: string
  created_at: string
  updated_at: string
}

export interface Matricula {
  id: string
  curso_id: string
  alumno_id: string
  estado: 'activo' | 'retirado'
  created_at: string
}

export interface Parentesco {
  id: string
  padre_id: string
  hijo_id: string
  relacion: string
  created_at: string
}

export interface Evaluacion {
  id: string
  curso_id: string
  titulo: string
  fecha: string
  puntaje_maximo: number
  comentario?: string
  publicada: boolean
  publicada_at?: string
  publicada_por?: string
  created_at: string
}

export interface Nota {
  id: string
  evaluacion_id: string
  curso_id: string
  alumno_id: string
  puntaje_obtenido: number
  comentario?: string
  version: number
  created_at: string
  updated_at: string
}