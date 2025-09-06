import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function GET(request: NextRequest) {
  try {
    const { data: backsounds, error } = await supabaseAdmin
      .from('backsounds')
      .select('*')
      .eq('is_active', true)
      .order('title', { ascending: true })

    if (error) {
      console.error('Error fetching backsounds:', error)
      return NextResponse.json({ error: 'Failed to fetch backsounds' }, { status: 500 })
    }

    return NextResponse.json(backsounds)
  } catch (error) {
    console.error('Error in backsounds API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, url, file_type = 'external', duration } = body

    if (!title || !url) {
      return NextResponse.json({ error: 'Title and URL are required' }, { status: 400 })
    }

    const { data: backsound, error } = await supabaseAdmin
      .from('backsounds')
      .insert([
        {
          title,
          url,
          file_type,
          duration,
          is_active: true
        }
      ])
      .select()
      .single()

    if (error) {
      console.error('Error creating backsound:', error)
      return NextResponse.json({ error: 'Failed to create backsound' }, { status: 500 })
    }

    return NextResponse.json(backsound, { status: 201 })
  } catch (error) {
    console.error('Error in backsounds POST:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}