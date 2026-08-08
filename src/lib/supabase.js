import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️  Faltan variables de entorno de Supabase. Copia .env.example a .env y configura tus credenciales.')
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder'
)

// Categorías de reporte
export const CATEGORIAS = [
  { id: 'bache',      label: 'Bache',              emoji: '🕳️' },
  { id: 'graffiti',   label: 'Graffiti / Rayado',  emoji: '🎨' },
  { id: 'poste',      label: 'Poste caído',         emoji: '⚡' },
  { id: 'parque',     label: 'Parque deteriorado',  emoji: '🌳' },
  { id: 'alumbrado',  label: 'Falla de alumbrado',  emoji: '💡' },
  { id: 'basura',     label: 'Acumulación de basura', emoji: '🗑️' },
  { id: 'agua',       label: 'Fuga de agua',        emoji: '💧' },
  { id: 'otro',       label: 'Otro',                emoji: '📋' },
]

// Estatus de ticket
export const ESTATUS = {
  pendiente:   { label: 'Pendiente',   color: 'bg-yellow-100 text-yellow-800', dot: 'bg-yellow-400' },
  en_proceso:  { label: 'En proceso',  color: 'bg-blue-100 text-blue-800',     dot: 'bg-blue-400'   },
  resuelto:    { label: 'Resuelto',    color: 'bg-brand-100 text-brand-800',   dot: 'bg-brand-500'  },
  rechazado:   { label: 'Rechazado',   color: 'bg-red-100 text-red-800',       dot: 'bg-red-400'    },
}

// Helpers
export const getCatLabel = (id) => CATEGORIAS.find(c => c.id === id)?.label || id
export const getCatEmoji = (id) => CATEGORIAS.find(c => c.id === id)?.emoji || '📋'
