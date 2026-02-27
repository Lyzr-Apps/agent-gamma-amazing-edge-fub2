'use client'

import React, { useRef, useState } from 'react'
import { FiUpload, FiFile, FiX, FiPlus, FiDatabase } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'

export interface FileItem {
  name: string
  size: number
  rows: number
  cols: number
  headers: string[]
  previewData: string[][]
  assetId: string
  file: File
}

interface SidebarProps {
  files: FileItem[]
  activeFileIndex: number
  isAnalyzing: boolean
  isUploading: boolean
  onFileUpload: (file: File) => void
  onSelectFile: (index: number) => void
  onRemoveFile: (index: number) => void
  onAnalyze: () => void
  onNewAnalysis: () => void
}

export default function Sidebar({
  files,
  activeFileIndex,
  isAnalyzing,
  isUploading,
  onFileUpload,
  onSelectFile,
  onRemoveFile,
  onAnalyze,
  onNewAnalysis,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragOver, setIsDragOver] = useState(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) {
      const ext = droppedFile.name.toLowerCase()
      if (ext.endsWith('.csv') || ext.endsWith('.xlsx') || ext.endsWith('.xls')) {
        onFileUpload(droppedFile)
      }
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = () => setIsDragOver(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) onFileUpload(f)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div
      className="flex flex-col h-full"
      style={{
        width: 280,
        minWidth: 280,
        background: 'hsl(150, 30%, 5%)',
        borderRight: '1px solid hsl(150, 22%, 12%)',
      }}
    >
      {/* Header */}
      <div className="p-4 flex items-center gap-2" style={{ borderBottom: '1px solid hsl(150, 22%, 12%)' }}>
        <div
          className="flex items-center justify-center rounded-lg"
          style={{ width: 32, height: 32, background: 'hsl(142, 60%, 35%)', color: 'hsl(120, 15%, 98%)' }}
        >
          <FiDatabase size={16} />
        </div>
        <span className="font-semibold text-sm" style={{ color: 'hsl(120, 15%, 95%)' }}>DataLens</span>
      </div>

      {/* Upload Zone */}
      <div className="p-4">
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center justify-center gap-2 rounded-xl cursor-pointer transition-all duration-200 p-6"
          style={{
            border: isDragOver ? '2px dashed hsl(142, 60%, 35%)' : '2px dashed hsl(150, 22%, 20%)',
            background: isDragOver ? 'hsla(142, 60%, 35%, 0.08)' : 'hsla(150, 30%, 6%, 0.5)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <div
            className="flex items-center justify-center rounded-full"
            style={{ width: 40, height: 40, background: 'hsl(150, 25%, 12%)', color: 'hsl(142, 60%, 35%)' }}
          >
            <FiUpload size={18} />
          </div>
          <p className="text-xs text-center" style={{ color: 'hsl(120, 12%, 60%)' }}>
            Drop your CSV or Excel file to get started
          </p>
          <p className="text-xs" style={{ color: 'hsl(120, 12%, 45%)' }}>
            .csv, .xlsx, .xls (max 50MB)
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* File List */}
      <ScrollArea className="flex-1 px-4">
        <div className="space-y-2 pb-4">
          {files.length === 0 && (
            <p className="text-xs text-center py-6" style={{ color: 'hsl(120, 12%, 45%)' }}>
              No files uploaded yet
            </p>
          )}
          {files.map((f, i) => (
            <div
              key={i}
              onClick={() => onSelectFile(i)}
              className="flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all duration-200"
              style={{
                background: i === activeFileIndex ? 'hsla(142, 60%, 35%, 0.12)' : 'hsl(150, 30%, 6%)',
                border: i === activeFileIndex ? '1px solid hsl(142, 60%, 35%)' : '1px solid hsl(150, 22%, 15%)',
              }}
            >
              <div
                className="flex items-center justify-center rounded-md flex-shrink-0"
                style={{
                  width: 32,
                  height: 32,
                  background: i === activeFileIndex ? 'hsla(142, 60%, 35%, 0.2)' : 'hsl(150, 25%, 12%)',
                  color: i === activeFileIndex ? 'hsl(142, 60%, 45%)' : 'hsl(120, 12%, 60%)',
                }}
              >
                <FiFile size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate" style={{ color: 'hsl(120, 15%, 95%)' }}>
                  {f.name}
                </p>
                <p className="text-xs" style={{ color: 'hsl(120, 12%, 50%)' }}>
                  {formatSize(f.size)} {f.rows > 0 ? `| ${f.rows} rows` : ''}
                </p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); onRemoveFile(i) }}
                className="flex items-center justify-center rounded-md p-1 transition-colors"
                style={{ color: 'hsl(120, 12%, 45%)' }}
              >
                <FiX size={12} />
              </button>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Actions */}
      <div className="p-4 space-y-2" style={{ borderTop: '1px solid hsl(150, 22%, 12%)' }}>
        <Button
          onClick={onAnalyze}
          disabled={files.length === 0 || isAnalyzing || isUploading}
          className="w-full font-medium text-sm"
          style={{
            background: files.length > 0 && !isAnalyzing && !isUploading ? 'hsl(142, 60%, 35%)' : 'hsl(150, 22%, 15%)',
            color: files.length > 0 && !isAnalyzing && !isUploading ? 'hsl(120, 15%, 98%)' : 'hsl(120, 12%, 45%)',
            borderRadius: '0.625rem',
          }}
        >
          {isUploading ? 'Uploading...' : isAnalyzing ? 'Analyzing...' : 'Analyze Dataset'}
        </Button>
        <Button
          onClick={onNewAnalysis}
          variant="outline"
          className="w-full font-medium text-sm"
          style={{
            background: 'transparent',
            color: 'hsl(120, 12%, 60%)',
            border: '1px solid hsl(150, 22%, 15%)',
            borderRadius: '0.625rem',
          }}
        >
          <FiPlus size={14} className="mr-2" /> New Analysis
        </Button>
      </div>

      {/* Agent Info */}
      <div className="px-4 pb-4">
        <div className="rounded-lg p-3" style={{ background: 'hsl(150, 30%, 6%)', border: '1px solid hsl(150, 22%, 12%)' }}>
          <p className="text-xs font-medium mb-2" style={{ color: 'hsl(120, 12%, 60%)' }}>Powered by</p>
          <div className="space-y-1.5">
            {[
              { name: 'Analysis Coordinator', role: 'Manager' },
              { name: 'Data Profiler', role: 'Profiling' },
              { name: 'Pattern & Anomaly', role: 'Insights' },
              { name: 'Visualization', role: 'Charts' },
            ].map((a) => (
              <div key={a.name} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'hsl(142, 60%, 35%)' }} />
                <span className="text-xs" style={{ color: 'hsl(120, 15%, 85%)' }}>{a.name}</span>
                <span className="text-xs ml-auto" style={{ color: 'hsl(120, 12%, 45%)' }}>{a.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
