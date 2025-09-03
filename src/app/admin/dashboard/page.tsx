'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { CVFile } from '@/types/database'
import StatsChart from '@/components/StatsChart'
import PDFViewer from '@/components/PDFViewer'

export default function AdminDashboard() {
  const [files, setFiles] = useState<CVFile[]>([])
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7))
  const [isLoading, setIsLoading] = useState(true)
  const [isDownloading, setIsDownloading] = useState(false)
  const [downloadingFiles, setDownloadingFiles] = useState<Set<string>>(new Set())
  const [viewingFile, setViewingFile] = useState<string>('')
  const router = useRouter()

  const checkAuth = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push('/admin')
    }
  }, [router])

  const fetchFiles = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/admin/files?month=${selectedMonth}`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch files')
      }
      
      const files = await response.json()
      setFiles(files)
    } catch (error) {
      console.error('Error fetching files:', error)
    } finally {
      setIsLoading(false)
    }
  }, [selectedMonth])

  useEffect(() => {
    checkAuth()
    fetchFiles()
  }, [selectedMonth, checkAuth, fetchFiles])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/admin')
  }

  const downloadAllFiles = async () => {
    if (files.length === 0) return

    setIsDownloading(true)
    try {
      const response = await fetch('/api/admin/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ month: selectedMonth }),
      })

      if (!response.ok) throw new Error('Gagal mendownload file')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `cv-files-${selectedMonth}.zip`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Download error:', error)
    } finally {
      setIsDownloading(false)
    }
  }

  const downloadIndividualFile = async (filename: string) => {
    setDownloadingFiles(prev => new Set(prev).add(filename))
    try {
      const response = await fetch(`/api/admin/file/${encodeURIComponent(filename)}`)
      
      if (!response.ok) throw new Error('Gagal mendownload file')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Download error:', error)
    } finally {
      setDownloadingFiles(prev => {
        const newSet = new Set(prev)
        newSet.delete(filename)
        return newSet
      })
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-700">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Logout
            </button>
          </div>

          <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div>
              <label htmlFor="month" className="block text-sm font-medium text-gray-300 mb-2">
                Pilih Bulan:
              </label>
              <input
                id="month"
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {files.length > 0 && (
              <button
                onClick={downloadAllFiles}
                disabled={isDownloading}
                className="bg-green-600 hover:bg-green-700 disabled:bg-green-800 disabled:opacity-50 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                {isDownloading ? 'Mendownload...' : 'Download Semua (ZIP)'}
              </button>
            )}
          </div>

          {/* Stats Chart */}
          <div className="mb-6">
            <StatsChart selectedMonth={selectedMonth} />
          </div>

          {isLoading ? (
            <div className="text-center py-8">
              <div className="text-gray-400">Memuat data...</div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-600">
                <thead>
                  <tr className="bg-gray-700">
                    <th className="border border-gray-600 px-4 py-2 text-left text-white">No</th>
                    <th className="border border-gray-600 px-4 py-2 text-left text-white">Nama File</th>
                    <th className="border border-gray-600 px-4 py-2 text-left text-white">Tanggal Upload</th>
                    <th className="border border-gray-600 px-4 py-2 text-left text-white">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {files.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="border border-gray-600 px-4 py-8 text-center text-gray-400 bg-gray-800">
                        Tidak ada file yang diupload pada bulan {selectedMonth}
                      </td>
                    </tr>
                  ) : (
                    files.map((file, index) => (
                      <tr key={file.id} className={`${index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-750'} hover:bg-gray-700 transition-colors`}>
                        <td className="border border-gray-600 px-4 py-2 text-gray-200 text-center">
                          {index + 1}
                        </td>
                        <td className="border border-gray-600 px-4 py-2 text-gray-200">
                          {file.nama_file}
                        </td>
                        <td className="border border-gray-600 px-4 py-2 text-gray-300">
                          {new Date(file.tanggal_upload).toLocaleString('id-ID')}
                        </td>
                        <td className="border border-gray-600 px-4 py-2">
                          <div className="flex gap-2">
                            <button
                              onClick={() => setViewingFile(file.nama_file)}
                              className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-sm font-medium transition-colors"
                            >
                              View
                            </button>
                            <button
                              onClick={() => downloadIndividualFile(file.nama_file)}
                              disabled={downloadingFiles.has(file.nama_file)}
                              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:opacity-50 text-white px-3 py-1 rounded text-sm font-medium transition-colors"
                            >
                              {downloadingFiles.has(file.nama_file) ? 'Downloading...' : 'Download'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* PDF Viewer Modal */}
      <PDFViewer
        filename={viewingFile}
        isOpen={!!viewingFile}
        onClose={() => setViewingFile('')}
      />
    </div>
  )
}