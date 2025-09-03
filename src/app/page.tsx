'use client'

import { useState } from 'react'
import FileUpload from '@/components/FileUpload'
import Toast from '@/components/Toast'

export default function Home() {
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const handleSuccess = (message: string) => {
    setToast({ message, type: 'success' })
  }

  const handleError = (message: string) => {
    setToast({ message, type: 'error' })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center px-4">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-32 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
      </div>
      
      <div className="relative w-full max-w-2xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-blue-400 bg-clip-text text-transparent mb-4">
            Upload Lamaran Anda
          </h1>
          <p className="text-gray-400 text-lg">
            Kirimkan CV Anda dengan mudah dan aman
          </p>
        </div>
        
        <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-2xl p-8 shadow-2xl">
          <FileUpload onSuccess={handleSuccess} onError={handleError} />
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}
