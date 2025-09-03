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

    // Current month stats
    const currentStartDate = `${month}-01T00:00:00.000Z`
    const currentNextMonth = new Date(month + '-01')
    currentNextMonth.setMonth(currentNextMonth.getMonth() + 1)
    const currentEndDate = currentNextMonth.toISOString()

    const { count: currentCount, error: currentError } = await supabaseAdmin
      .from('cv_files')
      .select('*', { count: 'exact', head: true })
      .gte('tanggal_upload', currentStartDate)
      .lt('tanggal_upload', currentEndDate)

    if (currentError) throw currentError

    // Previous month stats
    const prevDate = new Date(month + '-01')
    prevDate.setMonth(prevDate.getMonth() - 1)
    const prevMonth = prevDate.toISOString().slice(0, 7)
    
    const prevStartDate = `${prevMonth}-01T00:00:00.000Z`
    const prevNextMonth = new Date(prevMonth + '-01')
    prevNextMonth.setMonth(prevNextMonth.getMonth() + 1)
    const prevEndDate = prevNextMonth.toISOString()

    const { count: prevCount, error: prevError } = await supabaseAdmin
      .from('cv_files')
      .select('*', { count: 'exact', head: true })
      .gte('tanggal_upload', prevStartDate)
      .lt('tanggal_upload', prevEndDate)

    if (prevError) throw prevError

    return NextResponse.json({
      currentMonth: {
        month,
        count: currentCount || 0
      },
      previousMonth: {
        month: prevMonth,
        count: prevCount || 0
      }
    })
  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil statistik' },
      { status: 500 }
    )
  }
}