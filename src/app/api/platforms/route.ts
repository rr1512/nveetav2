import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function GET(request: NextRequest) {
  try {
    // Fetch all active platforms
    const { data: platforms, error } = await supabaseAdmin
      .from('platforms')
      .select('*')
      .eq('is_active', true)
      .order('name')

    if (error) {
      console.error('Error fetching platforms:', error)
      return NextResponse.json(
        { error: 'Failed to fetch platforms' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      platforms: platforms || []
    })

  } catch (error) {
    console.error('Unexpected error in platforms API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}