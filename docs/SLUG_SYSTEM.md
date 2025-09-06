# Slug System Documentation

## Overview

Slug system memungkinkan undangan digital dapat diakses melalui URL sederhana tanpa perlu ID yang panjang dan sulit diingat.

## Format URL

```
https://your-domain.com/slug-undangan
```

Contoh:
- `https://undangan-saya.com/pernikahan-ayu-dan-budi`
- `https://undangan-saya.com/wisuda-sarah`
- `https://undangan-saya.com/ulang-tahun-mama`

## Cara Kerja

### 1. Auto Generate Slug

Ketika user membuat undangan baru:
- Slug di-generate otomatis dari judul undangan
- Karakter non-alfanumerik dihapus
- Spasi diganti dengan tanda strip (-)
- Slug selalu lowercase
- Jika slug sudah ada, ditambahkan angka random

```javascript
// Contoh generate slug
"Undangan Pernikahan Ayu & Budi" → "undangan-pernikahan-ayu-budi"
"Pesta Ulang Tahun Mama" → "pesta-ulang-tahun-mama"
```

### 2. Copy Link

Di halaman `/invitations`, user dapat:
- Melihat link publik undangan
- Copy link dengan satu klik
- Link otomatis menggunakan domain dari `NEXT_PUBLIC_SITE_URL`

### 3. Akses Publik

Undangan dapat diakses publik jika:
- Undangan sudah dipublish (`is_published = true`)
- Slug valid dan terdaftar di database
- Template masih tersedia

### 4. SEO Optimization

Setiap halaman undangan publik memiliki:
- Title dari judul undangan
- Meta description
- Open Graph image (jika ada foto)
- Canonical URL

## Setup Domain

### 1. Environment Variable

```env
# .env.local
NEXT_PUBLIC_SITE_URL=https://undangan-saya.com
```

### 2. Domain Configuration

Pastikan domain mengarah ke aplikasi Next.js:
- Production: Domain utama
- Development: `http://localhost:3000`

### 3. Custom Domain Support

Sistem mendukung custom domain untuk setiap undangan (fitur advanced):
- Set custom domain per undangan
- DNS configuration
- SSL certificate management

## Database Structure

### Table: invitations

```sql
CREATE TABLE invitations (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,  -- URL slug
  template_name TEXT NOT NULL,
  detail_undangan JSONB NOT NULL,  -- Detail mempelai & acara
  music_url TEXT,  -- URL musik latar
  love_story JSONB DEFAULT '[]'::jsonb,  -- Array cerita cinta
  cover_image_id UUID REFERENCES files(id),
  is_published BOOLEAN DEFAULT false,
  views_count INTEGER DEFAULT 0,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

#### Struktur love_story JSONB:
```json
[
  {
    "date": "2020-01-15",
    "title": "Pertemuan Pertama",
    "description": "Cerita pertemuan pertama di kafe...",
    "image_url": "https://example.com/photo1.jpg"
  },
  {
    "date": "2021-02-14",
    "title": "Lamaran",
    "description": "Moment spesial saat lamaran...",
    "image_url": "https://example.com/photo2.jpg"
  }
]
```

## API Endpoints

### Public Access
- `GET /[slug]` - Akses undangan publik
- `GET /api/templates/[id]/preview` - Preview template

### Management
- `GET /api/invitations` - List user invitations
- `POST /api/invitations` - Create new invitation
- `GET /api/invitations/[id]` - Get invitation details
- `PUT /api/invitations/[id]` - Update invitation
- `DELETE /api/invitations/[id]` - Delete invitation

## Security

### Access Control
- Hanya undangan yang `is_published = true` dapat diakses publik
- User hanya bisa mengelola undangan miliknya sendiri
- Rate limiting untuk mencegah abuse

### View Tracking
- Setiap akses undangan tercatat di `views_count`
- Data view dapat digunakan untuk analytics

## Examples

### Membuat Undangan Baru

```bash
POST /api/invitations
{
  "title": "Pernikahan Sarah & John",
  "template_name": "classic-wedding",
  "detail_undangan": {
    "bride_name": "Sarah",
    "groom_name": "John",
    "event_date": "2024-12-25",
    "venue_name": "Gedung Serbaguna"
  }
}
```

Response:
```json
{
  "invitation": {
    "id": "uuid-here",
    "slug": "pernikahan-sarah-john",
    "title": "Pernikahan Sarah & John",
    "is_published": false
  }
}
```

### Publish Undangan

```bash
PUT /api/invitations/uuid-here
{
  "is_published": true
}
```

### Akses Undangan Publik

```
GET https://your-domain.com/pernikahan-sarah-john
```

## Error Handling

### 404 Not Found
- Slug tidak ditemukan
- Undangan tidak dipublish
- Template tidak tersedia

### 500 Internal Server Error
- Database connection error
- Template rendering error
- File system error

## Performance

### Caching
- Template files di-cache
- Database queries di-optimize dengan indexes
- Static assets di-serve dari CDN

### Optimization
- Lazy loading untuk images
- Minified HTML output
- Compressed responses

## Monitoring

### Analytics
- View count tracking
- Popular templates
- User engagement metrics

### Logging
- Error logs
- Access logs
- Performance metrics