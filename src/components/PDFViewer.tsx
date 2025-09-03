'use client'

interface PDFViewerProps {
  filename: string
  isOpen: boolean
  onClose: () => void
}

export default function PDFViewer({ filename, isOpen, onClose }: PDFViewerProps) {
  if (!isOpen) return null

  const pdfUrl = `/api/admin/view/${encodeURIComponent(filename)}`

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg w-full max-w-6xl h-full max-h-[90vh] flex flex-col border border-gray-700">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h3 className="text-lg font-medium text-white truncate">{filename}</h3>
          <div className="flex gap-2">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm font-medium transition-colors"
            >
              Buka di Tab Baru
            </a>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white text-2xl leading-none px-2"
            >
              ×
            </button>
          </div>
        </div>

        {/* PDF Content */}
        <div className="flex-1 bg-gray-900 rounded-b-lg overflow-hidden">
          <iframe
            src={pdfUrl}
            className="w-full h-full border-0"
            title={`PDF Viewer - ${filename}`}
          />
        </div>
      </div>
    </div>
  )
}