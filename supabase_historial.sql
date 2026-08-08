-- ============================================================
-- García Reporta — Tabla de historial de cambios
-- Ejecuta en: Supabase Dashboard > SQL Editor
-- ============================================================

CREATE TABLE IF NOT EXISTS historial_reportes (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporte_id       UUID NOT NULL REFERENCES reportes(id) ON DELETE CASCADE,
  estatus_anterior TEXT,
  estatus_nuevo    TEXT,
  nota             TEXT,
  foto_url         TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_historial_reporte ON historial_reportes(reporte_id);
CREATE INDEX IF NOT EXISTS idx_historial_created ON historial_reportes(created_at DESC);

ALTER TABLE historial_reportes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura historial" ON historial_reportes FOR SELECT USING (true);
CREATE POLICY "Insertar historial" ON historial_reportes FOR INSERT WITH CHECK (true);
