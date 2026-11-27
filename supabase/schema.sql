-- ========================================================
-- METALFLOW DATABASE SCHEMA (SUPABASE / POSTGRESQL)
-- ========================================================

-- 1. Tabla de Flowsheets de Procesos Mineros
CREATE TABLE IF NOT EXISTS public.flowsheets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL DEFAULT 'Flowsheet Sin Título',
    description TEXT DEFAULT '',
    nodes JSONB NOT NULL DEFAULT '[]'::jsonb,
    edges JSONB NOT NULL DEFAULT '[]'::jsonb,
    thumbnail TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Habilitar Seguridad por Filas (Row Level Security - RLS)
ALTER TABLE public.flowsheets ENABLE ROW LEVEL SECURITY;

-- 3. Políticas de Acceso RLS:
-- Los usuarios solo pueden ver sus propios flowsheets
CREATE POLICY "Users can view own flowsheets" 
ON public.flowsheets 
FOR SELECT 
USING (auth.uid() = user_id);

-- Los usuarios solo pueden insertar flowsheets respetando el límite Freemium (máximo 2 para usuarios free)
CREATE POLICY "Users can insert own flowsheets" 
ON public.flowsheets 
FOR INSERT 
WITH CHECK (
    auth.uid() = user_id AND (
        (SELECT count(*) FROM public.flowsheets WHERE user_id = auth.uid()) < 2
    )
);

-- Los usuarios pueden actualizar sus propios flowsheets
CREATE POLICY "Users can update own flowsheets" 
ON public.flowsheets 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Los usuarios pueden eliminar sus propios flowsheets
CREATE POLICY "Users can delete own flowsheets" 
ON public.flowsheets 
FOR DELETE 
USING (auth.uid() = user_id);

-- 4. Índice para búsquedas rápidas por usuario y fecha
CREATE INDEX IF NOT EXISTS idx_flowsheets_user_updated 
ON public.flowsheets (user_id, updated_at DESC);
