'use client'

import { useEffect } from 'react'

interface ToastProps {
  message: string
  type: 'success' | 'error'
  onClose: () => void
}

export default function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose()
    }, 5000)

    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in">
      <div
        className={`px-6 py-4 rounded-xl shadow-2xl backdrop-blur-sm border ${
          type === 'success'
            ? 'bg-green-900/90 text-green-100 border-green-500/30'
            : 'bg-red-900/90 text-red-100 border-red-500/30'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
            type === 'success' ? 'bg-green-500/20' : 'bg-red-500/20'
          }`}>
            {type === 'success' ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
          </div>
          <span className="font-medium">{message}</span>
          <button
            onClick={onClose}
            className={`ml-2 text-xl leading-none opacity-70 hover:opacity-100 transition-opacity ${
              type === 'success' ? 'hover:text-green-200' : 'hover:text-red-200'
            }`}
          >
            ×
          </button>
        </div>
      </div>
    </div>
  )
}