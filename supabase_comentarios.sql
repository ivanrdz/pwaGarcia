-- ============================================================
-- García Reporta — Comentarios y Calificaciones
-- Ejecuta en: Supabase Dashboard > SQL Editor
-- ============================================================

-- Comentarios de vecinos
CREATE TABLE IF NOT EXISTS comentarios_reportes (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporte_id UUID NOT NULL REFERENCES reportes(id) ON DELETE CASCADE,
  nombre     TEXT,
  texto      TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comentarios_reporte ON comentarios_reportes(reporte_id);

ALTER TABLE comentarios_reportes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Leer comentarios"    ON comentarios_reportes FOR SELECT USING (true);
CREATE POLICY "Insertar comentario" ON comentarios_reportes FOR INSERT WITH CHECK (true);

-- Calificaciones (1-5 estrellas)
CREATE TABLE IF NOT EXISTS calificaciones_reportes (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporte_id UUID NOT NULL REFERENCES reportes(id) ON DELETE CASCADE,
  estrellas  INTEGER NOT NULL CHECK (estrellas BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_calificaciones_reporte ON calificaciones_reportes(reporte_id);

ALTER TABLE calificaciones_reportes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Leer calificaciones"    ON calificaciones_reportes FOR SELECT USING (true);
CREATE POLICY "Insertar calificacion"  ON calificaciones_reportes FOR INSERT WITH CHECK (true);
