import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function GET(request: NextRequest) {
  try {
    const { data: banks, error } = await supabaseAdmin
      .from('banks')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true })

    if (error) {
      console.error('Error fetching banks:', error)
      return NextResponse.json({ error: 'Failed to fetch banks' }, { status: 500 })
    }

    return NextResponse.json(banks)
  } catch (error) {
    console.error('Error in banks API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}