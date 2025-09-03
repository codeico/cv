import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function POST() {
  try {
    const adminEmail = 'admin@admin.com'
    const adminPassword = '@@@Top876@@@'

    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true
    })

    if (error) throw error

    return NextResponse.json(
      { 
        message: 'Admin user created successfully',
        user: data.user 
      },
      { status: 200 }
    )
  } catch (error: unknown) {
    console.error('Create admin error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create admin user' },
      { status: 500 }
    )
  }
}