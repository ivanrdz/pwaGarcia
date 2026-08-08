-- ============================================================
-- García Reporta — Schema de Supabase
-- Ejecuta este SQL en: Supabase Dashboard > SQL Editor
-- ============================================================

-- Tabla principal de reportes
CREATE TABLE IF NOT EXISTS reportes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  folio         TEXT GENERATED ALWAYS AS ('GRC-' || LPAD(EXTRACT(EPOCH FROM created_at)::bigint % 100000 || '', 5, '0')) STORED,
  titulo        TEXT NOT NULL,
  categoria     TEXT NOT NULL,
  descripcion   TEXT,
  estatus       TEXT NOT NULL DEFAULT 'pendiente'
                CHECK (estatus IN ('pendiente','en_proceso','resuelto','rechazado')),
  foto_url      TEXT,
  lat           DOUBLE PRECISION,
  lng           DOUBLE PRECISION,
  direccion     TEXT,
  nombre_vecino TEXT,
  tel_vecino    TEXT,
  notas_admin   TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_reportes_updated_at
  BEFORE UPDATE ON reportes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Índices útiles
CREATE INDEX IF NOT EXISTS idx_reportes_estatus   ON reportes(estatus);
CREATE INDEX IF NOT EXISTS idx_reportes_categoria ON reportes(categoria);
CREATE INDEX IF NOT EXISTS idx_reportes_created   ON reportes(created_at DESC);

-- Storage bucket para fotos
INSERT INTO storage.buckets (id, name, public)
VALUES ('reportes-fotos', 'reportes-fotos', true)
ON CONFLICT DO NOTHING;

-- Políticas de seguridad (Row Level Security)
ALTER TABLE reportes ENABLE ROW LEVEL SECURITY;

-- Cualquiera puede leer reportes
CREATE POLICY "Lectura pública" ON reportes
  FOR SELECT USING (true);

-- Cualquiera puede crear un reporte
CREATE POLICY "Insertar reporte" ON reportes
  FOR INSERT WITH CHECK (true);

-- Solo el admin puede actualizar (se controla desde el frontend con password)
-- Para mayor seguridad, puedes restringir updates a roles de Supabase Auth.
CREATE POLICY "Actualizar reporte" ON reportes
  FOR UPDATE USING (true);

-- Política de storage: subir fotos
CREATE POLICY "Subir fotos" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'reportes-fotos');

CREATE POLICY "Leer fotos" ON storage.objects
  FOR SELECT USING (bucket_id = 'reportes-fotos');
