-- Migration script to convert templates table to use JSONB preferences
-- Run this in your Supabase SQL editor

-- Step 1: Add new preferences column
ALTER TABLE public.templates 
ADD COLUMN preferences jsonb DEFAULT '{}'::jsonb;

-- Step 2: Migrate existing data to preferences JSONB (only metadata for listing & analytics)
UPDATE public.templates 
SET preferences = jsonb_build_object(
  'pricing', jsonb_build_object(
    'price', COALESCE(price, 0),
    'is_premium', COALESCE(is_premium, false),
    'currency', 'IDR'
  ),
  'analytics', jsonb_build_object(
    'views', 0,
    'downloads', 0,
    'usage_count', 0,
    'last_used', null
  ),
  'status', jsonb_build_object(
    'is_featured', false,
    'is_new', true,
    'is_trending', false
  ),
  'tags', ARRAY[COALESCE(category, 'general')],
  'notes', 'Migrated from old schema'
);

-- Step 3: Create index on preferences for better query performance
CREATE INDEX idx_templates_preferences_gin ON public.templates USING gin (preferences);

-- Step 4: Create index on specific JSONB fields for common queries
CREATE INDEX idx_templates_preferences_premium ON public.templates USING btree ((preferences->'pricing'->>'is_premium'));
CREATE INDEX idx_templates_preferences_price ON public.templates USING btree ((preferences->'pricing'->>'price'));
CREATE INDEX idx_templates_preferences_active ON public.templates USING btree (is_active);

-- Step 5: Add constraints to ensure preferences structure
ALTER TABLE public.templates 
ADD CONSTRAINT templates_preferences_pricing_check 
CHECK (preferences ? 'pricing' AND preferences->'pricing' ? 'price');

-- Step 6: (Optional) Drop old columns after confirming everything works
-- Uncomment these lines after testing the new structure
-- ALTER TABLE public.templates DROP COLUMN name;
-- ALTER TABLE public.templates DROP COLUMN description;
-- ALTER TABLE public.templates DROP COLUMN category;
-- ALTER TABLE public.templates DROP COLUMN price;
-- ALTER TABLE public.templates DROP COLUMN is_premium;
-- ALTER TABLE public.templates DROP COLUMN version;
-- ALTER TABLE public.templates DROP COLUMN thumbnail_url;
-- ALTER TABLE public.templates DROP COLUMN preview_url;

-- Step 7: Verify the migration
-- Note: customization and fields are now read from config.json, not stored in database

-- Verify the migration
SELECT 
  id,
  template_path,
  preferences->>'name' as name,
  preferences->'pricing'->>'price' as price,
  preferences->'pricing'->>'is_premium' as is_premium,
  preferences->>'category' as category
FROM public.templates 
LIMIT 5;