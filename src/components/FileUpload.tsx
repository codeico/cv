'use client'

import { useState, useCallback } from 'react'

interface FileUploadProps {
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export default function FileUpload({ onSuccess, onError }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const validateFile = (file: File) => {
    if (file.type !== 'application/pdf') {
      throw new Error('File harus berformat PDF')
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Ukuran file maksimal 5MB')
    }
  }

  const uploadFile = useCallback(async (file: File) => {
    try {
      setIsUploading(true)
      validateFile(file)

      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Gagal mengupload file')
      }

      onSuccess(result.message)
    } catch (error: unknown) {
      onError(error instanceof Error ? error.message : 'Upload failed')
    } finally {
      setIsUploading(false)
    }
  }, [onSuccess, onError])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const files = e.dataTransfer.files
    if (files.length > 0) {
      uploadFile(files[0])
    }
  }, [uploadFile])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      uploadFile(files[0])
    }
  }, [uploadFile])

  return (
    <div className="w-full">
      <div
        className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
          isDragging
            ? 'border-blue-400/50 bg-blue-500/10 scale-105'
            : 'border-white/20 hover:border-white/30 hover:bg-white/5'
        } ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Upload Icon */}
        <div className="mb-6">
          {isUploading ? (
            <div className="mx-auto w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
          ) : (
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-blue-400"
                stroke="currentColor"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
            </div>
          )}
        </div>

        <div className="mb-6">
          <p className="text-xl font-medium text-white mb-2">
            {isUploading ? 'Mengupload file...' : 'Drag & drop file PDF di sini'}
          </p>
          <p className="text-gray-400">
            atau klik tombol di bawah untuk memilih file
          </p>
        </div>

        <label className="cursor-pointer">
          <span className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium text-white transition-all duration-200 ${
            isUploading 
              ? 'bg-gray-600' 
              : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:scale-105 active:scale-95'
          }`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {isUploading ? 'Mengupload...' : 'Pilih File PDF'}
          </span>
          <input
            type="file"
            className="hidden"
            accept=".pdf"
            onChange={handleFileSelect}
            disabled={isUploading}
          />
        </label>
      </div>
      
      <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="text-sm font-medium text-yellow-400 mb-1">Format Penamaan File:</p>
            <p className="text-sm text-gray-300">
              Gunakanlah format: <span className="font-mono text-blue-300">Nama Lengkap_Posisi Yang Dilamar</span>
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Contoh: <span className="font-mono">John_Doe_Software_Engineer.pdf</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}