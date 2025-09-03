import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename: rawFilename } = await params
    const filename = decodeURIComponent(rawFilename)

    // Find the file in storage
    const { data: storageFiles, error: listError } = await supabaseAdmin.storage
      .from('cv-files')
      .list('')

    if (listError) throw listError

    const matchingFile = storageFiles?.find(file => 
      file.name.includes(filename.replace('.pdf', ''))
    )

    if (!matchingFile) {
      return NextResponse.json(
        { error: 'File tidak ditemukan' },
        { status: 404 }
      )
    }

    // Download the file
    const { data: fileData, error: downloadError } = await supabaseAdmin.storage
      .from('cv-files')
      .download(matchingFile.name)

    if (downloadError) throw downloadError

    if (!fileData) {
      return NextResponse.json(
        { error: 'File tidak ditemukan' },
        { status: 404 }
      )
    }

    const headers = new Headers()
    headers.set('Content-Type', 'application/pdf')
    headers.set('Content-Disposition', `attachment; filename="${filename}"`)

    return new NextResponse(fileData, { headers })
  } catch (error) {
    console.error('Download error:', error)
    return NextResponse.json(
      { error: 'Gagal mendownload file' },
      { status: 500 }
    )
  }
}