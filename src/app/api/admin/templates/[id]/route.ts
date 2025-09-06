import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin'
import { supabaseAdmin } from '@/lib/supabase-admin'

// GET /api/admin/templates/[id] - Get specific template
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()

    const { id } = await params

    const { data: template, error } = await supabaseAdmin
      .from('templates')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching template:', error)
      return NextResponse.json({ error: 'Template not found' }, { status: 404 })
    }

    // Get template usage statistics
    const { data: usage } = await supabaseAdmin
      .from('template_usage')
      .select(`
        id,
        used_at,
        invitations!inner(
          id,
          title,
          users!inner(
            id,
            name,
            email
          )
        )
      `)
      .eq('template_id', id)
      .order('used_at', { ascending: false })

    return NextResponse.json({
      template,
      usage: usage || []
    })
  } catch (error) {
    console.error('Error in GET /api/admin/templates/[id]:', error)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

// PUT /api/admin/templates/[id] - Update template
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()

    const { id } = await params
    const updates = await request.json()

    // Remove fields that shouldn't be updated directly
    delete updates.id
    delete updates.created_at
    delete updates.template_path

    // Validate price if being updated
    if (updates.price !== undefined) {
      updates.price = parseFloat(updates.price)
      if (isNaN(updates.price) || updates.price < 0) {
        return NextResponse.json({ error: 'Invalid price' }, { status: 400 })
      }
    }

    const { data: template, error } = await supabaseAdmin
      .from('templates')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating template:', error)
      return NextResponse.json({ error: 'Failed to update template' }, { status: 500 })
    }

    return NextResponse.json({ template })
  } catch (error) {
    console.error('Error in PUT /api/admin/templates/[id]:', error)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

// DELETE /api/admin/templates/[id] - Delete template
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()
    const { id } = await params

    // Check if template exists
    const { data: template } = await supabaseAdmin
      .from('templates')
      .select('id, name, template_path')
      .eq('id', id)
      .single()

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 })
    }

    // Check if template is being used
    const { data: usage } = await supabaseAdmin
      .from('template_usage')
      .select('id')
      .eq('template_id', id)
      .limit(1)

    if (usage && usage.length > 0) {
      return NextResponse.json({ 
        error: 'Cannot delete template that is being used. Deactivate it instead.' 
      }, { status: 400 })
    }

    // Delete template (cascade will handle related data)
    const { error } = await supabaseAdmin
      .from('templates')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting template:', error)
      return NextResponse.json({ error: 'Failed to delete template' }, { status: 500 })
    }

    return NextResponse.json({ message: 'Template deleted successfully' })
  } catch (error) {
    console.error('Error in DELETE /api/admin/templates/[id]:', error)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}