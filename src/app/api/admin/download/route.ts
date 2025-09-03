import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import JSZip from 'jszip'

export async function POST(request: NextRequest) {
  try {
    const { month } = await request.json()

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

    const { data: files, error: dbError } = await supabaseAdmin
      .from('cv_files')
      .select('*')
      .gte('tanggal_upload', startDate)
      .lt('tanggal_upload', endDate)

    if (dbError) throw dbError

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'Tidak ada file untuk bulan tersebut' },
        { status: 404 }
      )
    }

    const zip = new JSZip()

    // Get storage files
    const { data: storageFiles, error: storageError } = await supabaseAdmin.storage
      .from('cv-files')
      .list('')

    if (storageError) throw storageError

    for (const file of files) {
      const fileName = file.nama_file
      
      // Find matching storage file
      const matchingFile = storageFiles?.find(storageFile => 
        storageFile.name.includes(fileName.replace('.pdf', ''))
      )
      
      if (matchingFile) {
        const { data: fileData, error: downloadError } = await supabaseAdmin.storage
          .from('cv-files')
          .download(matchingFile.name)

        if (!downloadError && fileData) {
          const arrayBuffer = await fileData.arrayBuffer()
          zip.file(fileName, arrayBuffer)
        }
      }
    }

    const zipBuffer = await zip.generateAsync({ type: 'arraybuffer' })
    
    return new NextResponse(zipBuffer, {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="cv-files-${month}.zip"`
      }
    })

  } catch (error) {
    console.error('Download error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}