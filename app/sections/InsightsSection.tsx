'use client'

import React from 'react'
import { FiTrendingUp, FiAlertTriangle, FiActivity, FiGrid } from 'react-icons/fi'
import { Badge } from '@/components/ui/badge'

interface Trend {
  title: string
  description: string
  confidence: string
  affected_columns: string[]
}

interface Anomaly {
  title: string
  description: string
  severity: string
  affected_columns: string[]
}

interface Correlation {
  title: string
  description: string
  strength: string
  columns: string[]
}

interface Cluster {
  title: string
  description: string
}

interface PatternsAndAnomalies {
  trends?: Trend[]
  anomalies?: Anomaly[]
  correlations?: Correlation[]
  clusters?: Cluster[]
}

interface InsightsSectionProps {
  data: PatternsAndAnomalies | null
  isLoading: boolean
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1" style={{ color: 'hsl(120, 15%, 95%)' }}>{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1" style={{ color: 'hsl(120, 15%, 95%)' }}>{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-2" style={{ color: 'hsl(120, 15%, 95%)' }}>{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-xs" style={{ color: 'hsl(120, 15%, 80%)' }}>{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-xs" style={{ color: 'hsl(120, 15%, 80%)' }}>{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-xs" style={{ color: 'hsl(120, 15%, 80%)' }}>{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold" style={{ color: 'hsl(120, 15%, 95%)' }}>{part}</strong> : part)
}

function ConfidenceBadge({ level }: { level: string }) {
  const lower = (level ?? '').toLowerCase()
  let color = 'hsl(120, 12%, 50%)'
  let bg = 'hsl(150, 22%, 15%)'
  if (lower === 'high' || lower === 'strong') { color = 'hsl(142, 70%, 45%)'; bg = 'hsla(142, 60%, 35%, 0.15)' }
  else if (lower === 'medium' || lower === 'moderate') { color = 'hsl(80, 60%, 50%)'; bg = 'hsla(80, 60%, 50%, 0.15)' }
  else if (lower === 'low' || lower === 'weak') { color = 'hsl(120, 12%, 50%)'; bg = 'hsl(150, 22%, 15%)' }
  return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium" style={{ color, background: bg }}>{level ?? 'N/A'}</span>
}

function SeverityBadge({ level }: { level: string }) {
  const lower = (level ?? '').toLowerCase()
  let color = 'hsl(120, 12%, 50%)'
  let bg = 'hsl(150, 22%, 15%)'
  if (lower === 'critical' || lower === 'high') { color = 'hsl(0, 63%, 55%)'; bg = 'hsla(0, 63%, 31%, 0.2)' }
  else if (lower === 'medium' || lower === 'moderate') { color = 'hsl(40, 80%, 55%)'; bg = 'hsla(40, 80%, 55%, 0.15)' }
  else if (lower === 'low') { color = 'hsl(80, 60%, 50%)'; bg = 'hsla(80, 60%, 50%, 0.15)' }
  return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium" style={{ color, background: bg }}>{level ?? 'N/A'}</span>
}

export default function InsightsSection({ data, isLoading }: InsightsSectionProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl p-4 animate-pulse" style={{ background: 'hsl(150, 30%, 6%)', border: '1px solid hsl(150, 22%, 15%)' }}>
          <div className="h-4 rounded w-32 mb-4" style={{ background: 'hsl(150, 22%, 15%)' }} />
          <div className="space-y-3">
            {[1, 2].map((k) => (
              <div key={k} className="h-20 rounded-lg" style={{ background: 'hsl(150, 22%, 15%)' }} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!data) return null

  const trends = Array.isArray(data?.trends) ? data.trends : []
  const anomalies = Array.isArray(data?.anomalies) ? data.anomalies : []
  const correlations = Array.isArray(data?.correlations) ? data.correlations : []
  const clusters = Array.isArray(data?.clusters) ? data.clusters : []

  const hasData = trends.length > 0 || anomalies.length > 0 || correlations.length > 0 || clusters.length > 0

  if (!hasData) return null

  return (
    <div className="space-y-4">
      {/* Trends */}
      {trends.length > 0 && (
        <div
          className="rounded-xl p-4"
          style={{
            background: 'hsla(150, 30%, 6%, 0.85)',
            backdropFilter: 'blur(8px)',
            border: '1px solid hsla(255, 255, 255, 0.18)',
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <FiTrendingUp size={16} style={{ color: 'hsl(142, 60%, 35%)' }} />
            <h3 className="text-sm font-semibold" style={{ color: 'hsl(120, 15%, 95%)' }}>Trends</h3>
            <Badge variant="outline" className="ml-auto text-xs" style={{ color: 'hsl(142, 60%, 45%)', borderColor: 'hsl(142, 60%, 35%)' }}>
              {trends.length}
            </Badge>
          </div>
          <div className="space-y-3">
            {trends.map((t, i) => (
              <div key={i} className="rounded-lg p-3 transition-all duration-200" style={{ background: 'hsl(150, 30%, 8%)', borderLeft: '3px solid hsl(142, 60%, 35%)' }}>
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h4 className="text-sm font-medium" style={{ color: 'hsl(120, 15%, 95%)' }}>{t.title ?? 'Untitled'}</h4>
                  <ConfidenceBadge level={t.confidence} />
                </div>
                <div className="mb-2">{renderMarkdown(t.description ?? '')}</div>
                {Array.isArray(t.affected_columns) && t.affected_columns.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {t.affected_columns.map((c, ci) => (
                      <span key={ci} className="px-2 py-0.5 rounded text-xs" style={{ background: 'hsl(150, 25%, 12%)', color: 'hsl(120, 12%, 60%)' }}>{c}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Anomalies */}
      {anomalies.length > 0 && (
        <div
          className="rounded-xl p-4"
          style={{
            background: 'hsla(150, 30%, 6%, 0.85)',
            backdropFilter: 'blur(8px)',
            border: '1px solid hsla(255, 255, 255, 0.18)',
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <FiAlertTriangle size={16} style={{ color: 'hsl(0, 63%, 55%)' }} />
            <h3 className="text-sm font-semibold" style={{ color: 'hsl(120, 15%, 95%)' }}>Anomalies</h3>
            <Badge variant="outline" className="ml-auto text-xs" style={{ color: 'hsl(0, 63%, 55%)', borderColor: 'hsl(0, 63%, 31%)' }}>
              {anomalies.length}
            </Badge>
          </div>
          <div className="space-y-3">
            {anomalies.map((a, i) => (
              <div key={i} className="rounded-lg p-3 transition-all duration-200" style={{ background: 'hsl(150, 30%, 8%)', borderLeft: '3px solid hsl(0, 63%, 45%)' }}>
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <FiAlertTriangle size={12} style={{ color: 'hsl(0, 63%, 55%)' }} />
                    <h4 className="text-sm font-medium" style={{ color: 'hsl(120, 15%, 95%)' }}>{a.title ?? 'Untitled'}</h4>
                  </div>
                  <SeverityBadge level={a.severity} />
                </div>
                <div className="mb-2">{renderMarkdown(a.description ?? '')}</div>
                {Array.isArray(a.affected_columns) && a.affected_columns.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {a.affected_columns.map((c, ci) => (
                      <span key={ci} className="px-2 py-0.5 rounded text-xs" style={{ background: 'hsl(150, 25%, 12%)', color: 'hsl(120, 12%, 60%)' }}>{c}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Correlations */}
      {correlations.length > 0 && (
        <div
          className="rounded-xl p-4"
          style={{
            background: 'hsla(150, 30%, 6%, 0.85)',
            backdropFilter: 'blur(8px)',
            border: '1px solid hsla(255, 255, 255, 0.18)',
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <FiActivity size={16} style={{ color: 'hsl(160, 60%, 40%)' }} />
            <h3 className="text-sm font-semibold" style={{ color: 'hsl(120, 15%, 95%)' }}>Correlations</h3>
            <Badge variant="outline" className="ml-auto text-xs" style={{ color: 'hsl(160, 60%, 45%)', borderColor: 'hsl(160, 60%, 40%)' }}>
              {correlations.length}
            </Badge>
          </div>
          <div className="space-y-3">
            {correlations.map((c, i) => (
              <div key={i} className="rounded-lg p-3 transition-all duration-200" style={{ background: 'hsl(150, 30%, 8%)', borderLeft: '3px solid hsl(160, 60%, 40%)' }}>
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h4 className="text-sm font-medium" style={{ color: 'hsl(120, 15%, 95%)' }}>{c.title ?? 'Untitled'}</h4>
                  <ConfidenceBadge level={c.strength} />
                </div>
                <div className="mb-2">{renderMarkdown(c.description ?? '')}</div>
                {Array.isArray(c.columns) && c.columns.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {c.columns.map((col, ci) => (
                      <span key={ci} className="px-2 py-0.5 rounded text-xs" style={{ background: 'hsl(150, 25%, 12%)', color: 'hsl(160, 60%, 50%)' }}>{col}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Clusters */}
      {clusters.length > 0 && (
        <div
          className="rounded-xl p-4"
          style={{
            background: 'hsla(150, 30%, 6%, 0.85)',
            backdropFilter: 'blur(8px)',
            border: '1px solid hsla(255, 255, 255, 0.18)',
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <FiGrid size={16} style={{ color: 'hsl(180, 55%, 45%)' }} />
            <h3 className="text-sm font-semibold" style={{ color: 'hsl(120, 15%, 95%)' }}>Clusters</h3>
            <Badge variant="outline" className="ml-auto text-xs" style={{ color: 'hsl(180, 55%, 50%)', borderColor: 'hsl(180, 55%, 45%)' }}>
              {clusters.length}
            </Badge>
          </div>
          <div className="space-y-3">
            {clusters.map((cl, i) => (
              <div key={i} className="rounded-lg p-3 transition-all duration-200" style={{ background: 'hsl(150, 30%, 8%)', borderLeft: '3px solid hsl(180, 55%, 45%)' }}>
                <h4 className="text-sm font-medium mb-1" style={{ color: 'hsl(120, 15%, 95%)' }}>{cl.title ?? 'Untitled'}</h4>
                <div>{renderMarkdown(cl.description ?? '')}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
