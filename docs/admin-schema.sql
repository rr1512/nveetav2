-- Admin system schema additions
-- Run this after the main schema.sql

-- Add role column to users table
ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin', 'super_admin'));

-- Add is_suspended column to users table
ALTER TABLE users ADD COLUMN is_suspended BOOLEAN DEFAULT false;

-- Create templates table for template management
CREATE TABLE templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  price DECIMAL(10,2) DEFAULT 0,
  is_premium BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  version VARCHAR(20) DEFAULT '1.0.0',
  author_id UUID REFERENCES users(id),
  
  -- File path relative to src/templates/
  template_path VARCHAR(500) NOT NULL,
  
  -- Metadata
  thumbnail_url VARCHAR(500),
  preview_url VARCHAR(500),
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create template usage analytics table
CREATE TABLE template_usage (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  template_id UUID REFERENCES templates(id),
  invitation_id UUID REFERENCES invitations(id),
  user_id UUID REFERENCES users(id),
  used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create template assets table for uploaded assets
CREATE TABLE template_assets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  template_id UUID REFERENCES templates(id),
  file_name VARCHAR(255) NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  file_type VARCHAR(50) NOT NULL, -- 'image', 'font', 'icon', 'other'
  file_size INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_templates_active ON templates(is_active);
CREATE INDEX idx_templates_category ON templates(category);
CREATE INDEX idx_templates_premium ON templates(is_premium);
CREATE INDEX idx_template_usage_template_id ON template_usage(template_id);
CREATE INDEX idx_template_usage_user_id ON template_usage(user_id);
CREATE INDEX idx_template_usage_used_at ON template_usage(used_at DESC);
CREATE INDEX idx_template_assets_template_id ON template_assets(template_id);

-- Disable RLS for new tables
ALTER TABLE templates DISABLE ROW LEVEL SECURITY;
ALTER TABLE template_usage DISABLE ROW LEVEL SECURITY;
ALTER TABLE template_assets DISABLE ROW LEVEL SECURITY;

-- Grant permissions
GRANT ALL ON templates TO anon;
GRANT ALL ON templates TO authenticated;
GRANT ALL ON templates TO service_role;

GRANT ALL ON template_usage TO anon;
GRANT ALL ON template_usage TO authenticated;
GRANT ALL ON template_usage TO service_role;

GRANT ALL ON template_assets TO anon;
GRANT ALL ON template_assets TO authenticated;
GRANT ALL ON template_assets TO service_role;

-- Insert default admin user (password: admin123)
-- You should change this password after first login
INSERT INTO users (email, password, name, role) 
VALUES ('admin@nveeta.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin Nveeta', 'super_admin')
ON CONFLICT (email) DO NOTHING;