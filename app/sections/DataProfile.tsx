'use client'

import React, { useState } from 'react'
import { FiDatabase, FiColumns, FiAlertTriangle, FiHash, FiChevronDown, FiChevronUp, FiEye } from 'react-icons/fi'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'

interface DataType {
  column: string
  type: string
  unique_count: number
  missing_count: number
}

interface ColumnStat {
  column_name: string
  mean: string
  median: string
  std_dev: string
  min_value: string
  max_value: string
  distribution_description: string
}

interface DataProfileData {
  summary?: {
    total_rows?: number
    total_columns?: number
    missing_values_percentage?: number
    data_types?: DataType[]
  }
  column_statistics?: ColumnStat[]
  key_observations?: string[]
}

interface FilePreview {
  name: string
  size: number
  rows: number
  cols: number
  headers: string[]
  previewData: string[][]
}

interface DataProfileProps {
  profile: DataProfileData | null
  filePreview: FilePreview | null
  isLoading: boolean
}

export default function DataProfile({ profile, filePreview, isLoading }: DataProfileProps) {
  const [showPreview, setShowPreview] = useState(false)
  const [expandedCol, setExpandedCol] = useState<string | null>(null)

  if (isLoading) {
    return (
      <div className="space-y-4">
        {/* Skeleton for preview bar */}
        <div className="rounded-xl p-4 animate-pulse" style={{ background: 'hsl(150, 30%, 6%)', border: '1px solid hsl(150, 22%, 15%)' }}>
          <div className="h-4 rounded w-48" style={{ background: 'hsl(150, 22%, 15%)' }} />
        </div>
        {/* Skeleton for stat tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((k) => (
            <div key={k} className="rounded-xl p-4 animate-pulse" style={{ background: 'hsl(150, 30%, 6%)', border: '1px solid hsl(150, 22%, 15%)' }}>
              <div className="h-3 rounded w-16 mb-3" style={{ background: 'hsl(150, 22%, 15%)' }} />
              <div className="h-7 rounded w-12" style={{ background: 'hsl(150, 22%, 15%)' }} />
            </div>
          ))}
        </div>
        {/* Skeleton for column stats */}
        <div className="rounded-xl p-4 animate-pulse" style={{ background: 'hsl(150, 30%, 6%)', border: '1px solid hsl(150, 22%, 15%)' }}>
          <div className="h-4 rounded w-40 mb-4" style={{ background: 'hsl(150, 22%, 15%)' }} />
          <div className="space-y-3">
            {[1, 2, 3].map((k) => (
              <div key={k} className="h-12 rounded-lg" style={{ background: 'hsl(150, 22%, 15%)' }} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!profile && !filePreview) return null

  const summary = profile?.summary
  const columnStats = Array.isArray(profile?.column_statistics) ? profile.column_statistics : []
  const observations = Array.isArray(profile?.key_observations) ? profile.key_observations : []
  const dataTypes = Array.isArray(summary?.data_types) ? summary.data_types : []

  const statTiles = [
    { icon: FiDatabase, label: 'Total Rows', value: summary?.total_rows ?? filePreview?.rows ?? '-', color: 'hsl(142, 70%, 40%)' },
    { icon: FiColumns, label: 'Columns', value: summary?.total_columns ?? filePreview?.cols ?? '-', color: 'hsl(160, 60%, 40%)' },
    { icon: FiAlertTriangle, label: 'Missing %', value: summary?.missing_values_percentage != null ? `${summary.missing_values_percentage}%` : '-', color: 'hsl(0, 63%, 45%)' },
    { icon: FiHash, label: 'Data Types', value: dataTypes.length > 0 ? dataTypes.length : '-', color: 'hsl(180, 55%, 45%)' },
  ]

  return (
    <div className="space-y-4">
      {/* Dataset Preview Bar */}
      {filePreview && (
        <div
          className="rounded-xl transition-all duration-200"
          style={{
            background: 'hsla(150, 30%, 6%, 0.85)',
            backdropFilter: 'blur(8px)',
            border: '1px solid hsla(255, 255, 255, 0.18)',
          }}
        >
          <div
            className="flex items-center justify-between p-4 cursor-pointer"
            onClick={() => setShowPreview(!showPreview)}
          >
            <div className="flex items-center gap-4 flex-wrap">
              <span className="text-sm font-medium" style={{ color: 'hsl(120, 15%, 95%)' }}>{filePreview.name}</span>
              <Badge variant="outline" className="text-xs" style={{ color: 'hsl(142, 60%, 45%)', borderColor: 'hsl(142, 60%, 35%)' }}>
                {filePreview.rows} rows
              </Badge>
              <Badge variant="outline" className="text-xs" style={{ color: 'hsl(160, 60%, 45%)', borderColor: 'hsl(160, 60%, 40%)' }}>
                {filePreview.cols} columns
              </Badge>
              <span className="text-xs" style={{ color: 'hsl(120, 12%, 50%)' }}>
                {filePreview.size < 1024 * 1024 ? `${(filePreview.size / 1024).toFixed(1)} KB` : `${(filePreview.size / (1024 * 1024)).toFixed(1)} MB`}
              </span>
            </div>
            <button className="flex items-center gap-1 px-3 py-1.5 rounded-md text-xs transition-colors" style={{ background: 'hsl(150, 25%, 12%)', color: 'hsl(120, 15%, 80%)' }}>
              <FiEye size={12} />
              Preview
              {showPreview ? <FiChevronUp size={12} /> : <FiChevronDown size={12} />}
            </button>
          </div>
          {showPreview && filePreview.headers.length > 0 && (
            <div className="px-4 pb-4">
              <ScrollArea className="w-full" style={{ maxHeight: 260 }}>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
                    <thead>
                      <tr>
                        {filePreview.headers.map((h, i) => (
                          <th key={i} className="text-left px-3 py-2 font-medium whitespace-nowrap sticky top-0" style={{ background: 'hsl(150, 25%, 12%)', color: 'hsl(120, 15%, 80%)', borderBottom: '1px solid hsl(150, 22%, 15%)' }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {Array.isArray(filePreview.previewData) && filePreview.previewData.slice(0, 10).map((row, ri) => (
                        <tr key={ri}>
                          {Array.isArray(row) && row.map((cell, ci) => (
                            <td key={ci} className="px-3 py-1.5 whitespace-nowrap" style={{ color: 'hsl(120, 12%, 60%)', borderBottom: '1px solid hsl(150, 22%, 12%)' }}>
                              {cell ?? ''}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </ScrollArea>
            </div>
          )}
        </div>
      )}

      {/* Stat Tiles */}
      {profile && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {statTiles.map((tile, i) => {
              const Icon = tile.icon
              return (
                <div
                  key={i}
                  className="rounded-xl p-4 transition-all duration-200"
                  style={{
                    background: 'hsla(150, 30%, 6%, 0.85)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid hsla(255, 255, 255, 0.18)',
                  }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Icon size={14} style={{ color: tile.color }} />
                    <span className="text-xs" style={{ color: 'hsl(120, 12%, 60%)' }}>{tile.label}</span>
                  </div>
                  <p className="text-xl font-semibold" style={{ color: 'hsl(120, 15%, 95%)' }}>
                    {String(tile.value)}
                  </p>
                </div>
              )
            })}
          </div>

          {/* Column Statistics */}
          {columnStats.length > 0 && (
            <div
              className="rounded-xl p-4"
              style={{
                background: 'hsla(150, 30%, 6%, 0.85)',
                backdropFilter: 'blur(8px)',
                border: '1px solid hsla(255, 255, 255, 0.18)',
              }}
            >
              <h3 className="text-sm font-semibold mb-3" style={{ color: 'hsl(120, 15%, 95%)' }}>Column Statistics</h3>
              <div className="space-y-2">
                {columnStats.map((col, i) => (
                  <div key={i}>
                    <div
                      className="flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors"
                      style={{ background: expandedCol === col.column_name ? 'hsl(150, 25%, 12%)' : 'hsl(150, 30%, 8%)' }}
                      onClick={() => setExpandedCol(expandedCol === col.column_name ? null : col.column_name)}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium" style={{ color: 'hsl(120, 15%, 90%)' }}>{col.column_name ?? 'Unknown'}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs" style={{ color: 'hsl(120, 12%, 50%)' }}>
                          Mean: {col.mean ?? '-'} | Med: {col.median ?? '-'}
                        </span>
                        {expandedCol === col.column_name ? <FiChevronUp size={14} style={{ color: 'hsl(120, 12%, 50%)' }} /> : <FiChevronDown size={14} style={{ color: 'hsl(120, 12%, 50%)' }} />}
                      </div>
                    </div>
                    {expandedCol === col.column_name && (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-3 ml-2" style={{ borderLeft: '2px solid hsl(142, 60%, 35%)' }}>
                        {[
                          { label: 'Mean', val: col.mean },
                          { label: 'Median', val: col.median },
                          { label: 'Std Dev', val: col.std_dev },
                          { label: 'Min', val: col.min_value },
                          { label: 'Max', val: col.max_value },
                        ].map((s) => (
                          <div key={s.label} className="rounded-md p-2" style={{ background: 'hsl(150, 30%, 6%)' }}>
                            <p className="text-xs" style={{ color: 'hsl(120, 12%, 50%)' }}>{s.label}</p>
                            <p className="text-sm font-medium" style={{ color: 'hsl(120, 15%, 90%)' }}>{s.val ?? '-'}</p>
                          </div>
                        ))}
                        {col.distribution_description && (
                          <div className="col-span-2 md:col-span-3 rounded-md p-2" style={{ background: 'hsl(150, 30%, 6%)' }}>
                            <p className="text-xs" style={{ color: 'hsl(120, 12%, 50%)' }}>Distribution</p>
                            <p className="text-xs" style={{ color: 'hsl(120, 15%, 80%)' }}>{col.distribution_description}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Data Types */}
          {dataTypes.length > 0 && (
            <div
              className="rounded-xl p-4"
              style={{
                background: 'hsla(150, 30%, 6%, 0.85)',
                backdropFilter: 'blur(8px)',
                border: '1px solid hsla(255, 255, 255, 0.18)',
              }}
            >
              <h3 className="text-sm font-semibold mb-3" style={{ color: 'hsl(120, 15%, 95%)' }}>Data Types</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
                  <thead>
                    <tr>
                      {['Column', 'Type', 'Unique', 'Missing'].map((h) => (
                        <th key={h} className="text-left px-3 py-2 font-medium" style={{ color: 'hsl(120, 12%, 60%)', borderBottom: '1px solid hsl(150, 22%, 15%)' }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {dataTypes.map((dt, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2 font-medium" style={{ color: 'hsl(120, 15%, 90%)', borderBottom: '1px solid hsl(150, 22%, 12%)' }}>{dt.column ?? '-'}</td>
                        <td className="px-3 py-2" style={{ borderBottom: '1px solid hsl(150, 22%, 12%)' }}>
                          <Badge variant="outline" className="text-xs" style={{ color: 'hsl(142, 60%, 45%)', borderColor: 'hsl(142, 60%, 35%)' }}>
                            {dt.type ?? '-'}
                          </Badge>
                        </td>
                        <td className="px-3 py-2" style={{ color: 'hsl(120, 12%, 60%)', borderBottom: '1px solid hsl(150, 22%, 12%)' }}>{dt.unique_count ?? '-'}</td>
                        <td className="px-3 py-2" style={{ color: (dt.missing_count ?? 0) > 0 ? 'hsl(0, 63%, 55%)' : 'hsl(120, 12%, 60%)', borderBottom: '1px solid hsl(150, 22%, 12%)' }}>
                          {dt.missing_count ?? 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Key Observations */}
          {observations.length > 0 && (
            <div
              className="rounded-xl p-4"
              style={{
                background: 'hsla(150, 30%, 6%, 0.85)',
                backdropFilter: 'blur(8px)',
                border: '1px solid hsla(255, 255, 255, 0.18)',
              }}
            >
              <h3 className="text-sm font-semibold mb-3" style={{ color: 'hsl(120, 15%, 95%)' }}>Key Observations</h3>
              <div className="space-y-2">
                {observations.map((obs, i) => (
                  <div key={i} className="flex items-start gap-2 p-2 rounded-lg" style={{ background: 'hsl(150, 30%, 8%)' }}>
                    <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: 'hsl(142, 60%, 35%)' }} />
                    <p className="text-xs leading-relaxed" style={{ color: 'hsl(120, 15%, 80%)' }}>{obs}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
