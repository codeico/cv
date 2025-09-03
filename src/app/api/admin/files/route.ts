import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const month = searchParams.get('month')

    if (!month) {
      return NextResponse.json(
        { error: 'Month parameter required' },
        { status: 400 }
      )
    }

    const startDate = `${month}-01T00:00:00.000Z`
    const nextMonth = new Date(month + '-01')
    nextMonth.setMonth(nextMonth.getMonth() + 1)
    const endDate = nextMonth.toISOString()

    const { data: files, error } = await supabaseAdmin
      .from('cv_files')
      .select('*')
      .gte('tanggal_upload', startDate)
      .lt('tanggal_upload', endDate)
      .order('tanggal_upload', { ascending: true })

    if (error) throw error

    return NextResponse.json(files || [])
  } catch (error) {
    console.error('Error fetching files:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data file', details: error },
      { status: 500 }
    )
  }
}