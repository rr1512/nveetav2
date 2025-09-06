-- Final Templates Schema Migration
-- Run this in your Supabase SQL editor

-- Step 1: Create the new simplified templates table structure
-- First backup existing data if any
CREATE TABLE IF NOT EXISTS public.templates_backup AS 
SELECT * FROM public.templates;

-- Step 2: Drop existing templates table and recreate with new structure
DROP TABLE IF EXISTS public.templates CASCADE;

CREATE TABLE public.templates (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  
  -- Basic Info (editable via frontend)
  name text NOT NULL,                    -- Nama Tema
  category text NOT NULL,                -- Kategori  
  description text,                      -- Deskripsi
  price numeric DEFAULT 0,               -- Harga
  is_active boolean DEFAULT true,        -- Status aktif
  sort_order integer DEFAULT 0,          -- Urutan tampil
  
  -- File System
  template_path text NOT NULL UNIQUE,    -- Path ke folder template
  thumbnail_url text,                    -- URL thumbnail
  
  -- Analytics (JSONB)
  analytics jsonb DEFAULT '{
    "views": 0,
    "downloads": 0,
    "usage_count": 0,
    "last_used": null,
    "popularity_score": 0
  }'::jsonb,
  
  -- Status (JSONB) 
  status jsonb DEFAULT '{
    "is_featured": false,
    "is_new": true,
    "is_trending": false,
    "is_premium": false,
    "tags": []
  }'::jsonb,
  
  -- Other Config (JSONB) - untuk kebutuhan nanti
  other_config jsonb DEFAULT '{}'::jsonb,
  
  -- Timestamps
  created_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  
  -- Foreign Key
  author_id uuid,
  
  CONSTRAINT templates_pkey PRIMARY KEY (id),
  CONSTRAINT templates_author_id_fkey FOREIGN KEY (author_id) REFERENCES public.users(id),
  CONSTRAINT templates_name_check CHECK (name IS NOT NULL AND length(trim(name)) > 0),
  CONSTRAINT templates_category_check CHECK (category IS NOT NULL AND length(trim(category)) > 0),
  CONSTRAINT templates_price_check CHECK (price >= 0)
);

-- Step 3: Create indexes for better query performance
CREATE INDEX idx_templates_name ON public.templates USING btree (name);
CREATE INDEX idx_templates_category ON public.templates USING btree (category);
CREATE INDEX idx_templates_price ON public.templates USING btree (price);
CREATE INDEX idx_templates_is_active ON public.templates USING btree (is_active);
CREATE INDEX idx_templates_sort_order ON public.templates USING btree (sort_order);
CREATE INDEX idx_templates_created_at ON public.templates USING btree (created_at);

-- JSONB indexes
CREATE INDEX idx_templates_analytics_gin ON public.templates USING gin (analytics);
CREATE INDEX idx_templates_status_gin ON public.templates USING gin (status);
CREATE INDEX idx_templates_other_config_gin ON public.templates USING gin (other_config);

-- Specific JSONB field indexes for common queries
CREATE INDEX idx_templates_status_featured ON public.templates USING btree ((status->>'is_featured'));
CREATE INDEX idx_templates_status_premium ON public.templates USING btree ((status->>'is_premium'));
CREATE INDEX idx_templates_status_new ON public.templates USING btree ((status->>'is_new'));
CREATE INDEX idx_templates_analytics_usage ON public.templates USING btree ((analytics->>'usage_count'));

-- Step 4: Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_templates_updated_at 
    BEFORE UPDATE ON public.templates 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Step 5: Insert sample data (optional)
INSERT INTO public.templates (
  name,
  category,
  description,
  price,
  is_active,
  sort_order,
  template_path,
  thumbnail_url,
  analytics,
  status,
  other_config
) VALUES 
(
  'Classic Wedding',
  'Wedding',
  'Template pernikahan klasik dengan desain elegan dan timeless',
  0,
  true,
  1,
  'src/templates/classic-wedding',
  '/templates/classic-wedding/thumbnail.jpg',
  '{
    "views": 0,
    "downloads": 0,
    "usage_count": 0,
    "last_used": null,
    "popularity_score": 0
  }'::jsonb,
  '{
    "is_featured": true,
    "is_new": false,
    "is_trending": true,
    "is_premium": false,
    "tags": ["wedding", "classic", "elegant"]
  }'::jsonb,
  '{
    "color_scheme": "classic",
    "layout_type": "single_page"
  }'::jsonb
);

-- Step 6: Create RLS policies (if needed)
-- ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;

-- Policy for public read access
-- CREATE POLICY "Templates are viewable by everyone" 
-- ON public.templates FOR SELECT 
-- USING (is_active = true);

-- Policy for admin access
-- CREATE POLICY "Templates are manageable by admins" 
-- ON public.templates FOR ALL 
-- USING (auth.jwt() ->> 'role' IN ('admin', 'super_admin'));

-- Verify the new structure
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'templates' 
AND table_schema = 'public'
ORDER BY ordinal_position;