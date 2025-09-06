-- Drop tables jika ada
DROP TABLE IF EXISTS invitations CASCADE;
DROP TABLE IF EXISTS files CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Create users table
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create files table untuk menyimpan info file yang diupload ke R2
CREATE TABLE files (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  file_type TEXT NOT NULL, -- 'image', 'video', 'document'
  file_size INTEGER NOT NULL,
  r2_url TEXT NOT NULL, -- URL file di R2 Cloudflare
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create banks table untuk data bank
CREATE TABLE banks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE, -- nama bank (BCA, Mandiri, BNI, dll)
  code TEXT UNIQUE, -- kode bank (bca, mandiri, bni, dll)
  logo_url TEXT, -- URL logo bank
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create backsounds table untuk audio library
CREATE TABLE backsounds (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  file_type TEXT DEFAULT 'external'::text,
  duration INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create platforms table untuk platform live streaming
CREATE TABLE platforms (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  logo_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create guests table untuk daftar tamu undangan (SIMPLIFIED - all in one)
CREATE TABLE guests (
  id SERIAL PRIMARY KEY,
  invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,

  -- Basic guest information
  guest_name VARCHAR(255) NOT NULL,
  guest_address TEXT, -- alamat lengkap tamu
  guest_phone VARCHAR(50),
  guest_slug VARCHAR(255) UNIQUE, -- unique slug untuk link undangan

  -- Guest management fields
  guest_category VARCHAR(50) DEFAULT 'general', -- keluarga, teman, kerja, dll
  notes TEXT,
  is_confirmed BOOLEAN,

  -- RSVP response fields (nullable - filled when guest RSVPs)
  attendance_status VARCHAR(20) CHECK (attendance_status IN ('confirmed', 'declined', 'pending')),
  number_of_guests INTEGER CHECK (number_of_guests >= 0), -- actual attending guests
  rsvp_responded_at TIMESTAMP WITH TIME ZONE, -- when they RSVPed

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create wishes table untuk ucapan dan doa tamu (simplified - only guest_id)
CREATE TABLE wishes (
  id SERIAL PRIMARY KEY,
  invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  guest_id INTEGER,
  guest_name VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  is_approved BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  CONSTRAINT wishes_guest_id_fkey FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE CASCADE
);

-- Create invitations table
CREATE TABLE invitations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  template_name TEXT NOT NULL, -- nama folder template di src/templates/
  detail_mempelai JSONB NOT NULL DEFAULT '{}', -- detail mempelai dalam format JSON
  detail_acara JSONB DEFAULT '{}'::jsonb, -- detail acara dalam format JSON
  gallery JSONB DEFAULT '{}'::jsonb, -- gallery foto dan video dalam format JSON
  music_url TEXT, -- URL musik latar untuk undangan
  love_story JSONB DEFAULT '[]'::jsonb, -- cerita cinta dalam format JSON array
  gift_box JSONB DEFAULT '{}'::jsonb, -- gift box dengan rekening dan alamat dalam format JSON
  live_streaming JSONB, -- live streaming platforms dalam format JSON
  backsound JSONB DEFAULT '{}'::jsonb, -- backsound dalam format JSON
  settings JSONB DEFAULT '{}'::jsonb, -- pengaturan SEO dan social media
  cover_image_id UUID REFERENCES files(id), -- foto utama undangan
  is_published BOOLEAN DEFAULT false,
  views_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create indexes untuk performa
CREATE INDEX idx_invitations_user_id ON invitations(user_id);
CREATE INDEX idx_invitations_slug ON invitations(slug);
CREATE INDEX idx_invitations_published ON invitations(is_published);
CREATE INDEX idx_invitations_music_url ON invitations(music_url);
CREATE INDEX idx_invitations_love_story ON invitations USING GIN (love_story);
CREATE INDEX idx_invitations_detail_mempelai ON invitations USING GIN (detail_mempelai);
CREATE INDEX idx_invitations_detail_acara ON invitations USING GIN (detail_acara);
CREATE INDEX idx_invitations_gallery ON invitations USING GIN (gallery);
CREATE INDEX idx_invitations_gift_box ON invitations USING GIN (gift_box);
CREATE INDEX idx_invitations_live_streaming ON invitations USING GIN (live_streaming);
CREATE INDEX idx_invitations_backsound ON invitations USING GIN (backsound);
CREATE INDEX idx_invitations_settings ON invitations USING GIN (settings);
CREATE INDEX idx_files_user_id ON files(user_id);
CREATE INDEX idx_banks_code ON banks(code);
CREATE INDEX idx_banks_active ON banks(is_active);
CREATE INDEX idx_platforms_active ON platforms(is_active);
-- Indexes untuk guests table (simplified - all fields included)
CREATE INDEX idx_guests_invitation_id ON guests(invitation_id);
CREATE INDEX idx_guests_slug ON guests(guest_slug);
CREATE INDEX idx_guests_category ON guests(guest_category);
CREATE INDEX idx_guests_invitation_status ON guests(invitation_status);
CREATE INDEX idx_guests_attendance_status ON guests(attendance_status);

-- Indexes untuk wishes table (simplified - only guest_id)
CREATE INDEX idx_wishes_invitation_id ON wishes(invitation_id);
CREATE INDEX idx_wishes_guest_id ON wishes(guest_id);
CREATE INDEX idx_wishes_created_at ON wishes(created_at DESC);
CREATE INDEX idx_wishes_is_approved ON wishes(is_approved);

-- Disable RLS completely
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE files DISABLE ROW LEVEL SECURITY;
ALTER TABLE invitations DISABLE ROW LEVEL SECURITY;
ALTER TABLE guests DISABLE ROW LEVEL SECURITY;
ALTER TABLE banks DISABLE ROW LEVEL SECURITY;
ALTER TABLE backsounds DISABLE ROW LEVEL SECURITY;
ALTER TABLE platforms DISABLE ROW LEVEL SECURITY;
ALTER TABLE wishes DISABLE ROW LEVEL SECURITY;

-- Grant full access
GRANT ALL ON users TO anon;
GRANT ALL ON users TO authenticated;
GRANT ALL ON users TO service_role;

GRANT ALL ON files TO anon;
GRANT ALL ON files TO authenticated;
GRANT ALL ON files TO service_role;

GRANT ALL ON invitations TO anon;
GRANT ALL ON invitations TO authenticated;
GRANT ALL ON invitations TO service_role;

GRANT ALL ON guests TO anon;
GRANT ALL ON guests TO authenticated;
GRANT ALL ON guests TO service_role;

GRANT ALL ON banks TO anon;
GRANT ALL ON banks TO authenticated;
GRANT ALL ON banks TO service_role;

GRANT ALL ON backsounds TO anon;
GRANT ALL ON backsounds TO authenticated;
GRANT ALL ON backsounds TO service_role;

GRANT ALL ON platforms TO anon;
GRANT ALL ON platforms TO authenticated;
GRANT ALL ON platforms TO service_role;

GRANT ALL ON wishes TO anon;
GRANT ALL ON wishes TO authenticated;
GRANT ALL ON wishes TO service_role;