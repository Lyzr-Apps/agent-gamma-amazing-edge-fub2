'use client'

import React, { useState } from 'react'
import { FiBarChart2, FiSend } from 'react-icons/fi'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area,
} from 'recharts'

interface DataPoint {
  label: string
  value: number
}

interface ChartSpec {
  chart_type: string
  title: string
  x_axis: string
  y_axis: string
  description: string
  data_points: DataPoint[]
  color_suggestion: string
}

interface VisualizationsData {
  charts?: ChartSpec[]
  summary?: string
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface VisualizationsChatProps {
  vizData: VisualizationsData | null
  isLoading: boolean
  chatMessages: ChatMessage[]
  isChatLoading: boolean
  onSendMessage: (msg: string) => void
}

const CHART_COLORS = [
  'hsl(142, 70%, 40%)',
  'hsl(160, 60%, 40%)',
  'hsl(100, 55%, 45%)',
  'hsl(180, 55%, 45%)',
  'hsl(80, 60%, 50%)',
]

const SUGGESTED_QUESTIONS = [
  'Top correlations?',
  'Any outliers?',
  'Trend summary',
  'Data quality issues?',
]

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

function ChartRenderer({ chart, index }: { chart: ChartSpec; index: number }) {
  const dataPoints = Array.isArray(chart?.data_points) ? chart.data_points : []
  const chartColor = CHART_COLORS[index % CHART_COLORS.length]
  const chartType = (chart?.chart_type ?? 'bar').toLowerCase()

  if (dataPoints.length === 0) {
    return (
      <div className="flex items-center justify-center h-48" style={{ color: 'hsl(120, 12%, 50%)' }}>
        <p className="text-xs">No data points available</p>
      </div>
    )
  }

  const tooltipStyle = {
    contentStyle: {
      background: 'hsl(150, 30%, 8%)',
      border: '1px solid hsl(150, 22%, 15%)',
      borderRadius: '0.5rem',
      color: 'hsl(120, 15%, 90%)',
      fontSize: '12px',
    },
  }

  if (chartType === 'pie' || chartType === 'donut') {
    return (
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={dataPoints}
            dataKey="value"
            nameKey="label"
            cx="50%"
            cy="50%"
            outerRadius={80}
            innerRadius={chartType === 'donut' ? 50 : 0}
            strokeWidth={0}
          >
            {dataPoints.map((_, idx) => (
              <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip {...tooltipStyle} />
        </PieChart>
      </ResponsiveContainer>
    )
  }

  if (chartType === 'line') {
    return (
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={dataPoints} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(150, 22%, 12%)" />
          <XAxis dataKey="label" tick={{ fill: 'hsl(120, 12%, 50%)', fontSize: 10 }} axisLine={{ stroke: 'hsl(150, 22%, 15%)' }} tickLine={false} />
          <YAxis tick={{ fill: 'hsl(120, 12%, 50%)', fontSize: 10 }} axisLine={{ stroke: 'hsl(150, 22%, 15%)' }} tickLine={false} />
          <Tooltip {...tooltipStyle} />
          <Line type="monotone" dataKey="value" stroke={chartColor} strokeWidth={2} dot={{ fill: chartColor, r: 3 }} activeDot={{ r: 5 }} />
        </LineChart>
      </ResponsiveContainer>
    )
  }

  if (chartType === 'area') {
    return (
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={dataPoints} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(150, 22%, 12%)" />
          <XAxis dataKey="label" tick={{ fill: 'hsl(120, 12%, 50%)', fontSize: 10 }} axisLine={{ stroke: 'hsl(150, 22%, 15%)' }} tickLine={false} />
          <YAxis tick={{ fill: 'hsl(120, 12%, 50%)', fontSize: 10 }} axisLine={{ stroke: 'hsl(150, 22%, 15%)' }} tickLine={false} />
          <Tooltip {...tooltipStyle} />
          <Area type="monotone" dataKey="value" stroke={chartColor} fill={chartColor} fillOpacity={0.2} strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    )
  }

  // Default: bar chart
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={dataPoints} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(150, 22%, 12%)" />
        <XAxis dataKey="label" tick={{ fill: 'hsl(120, 12%, 50%)', fontSize: 10 }} axisLine={{ stroke: 'hsl(150, 22%, 15%)' }} tickLine={false} />
        <YAxis tick={{ fill: 'hsl(120, 12%, 50%)', fontSize: 10 }} axisLine={{ stroke: 'hsl(150, 22%, 15%)' }} tickLine={false} />
        <Tooltip {...tooltipStyle} />
        <Bar dataKey="value" fill={chartColor} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export default function VisualizationsChat({
  vizData,
  isLoading,
  chatMessages,
  isChatLoading,
  onSendMessage,
}: VisualizationsChatProps) {
  const [chatInput, setChatInput] = useState('')

  const handleSend = () => {
    const msg = chatInput.trim()
    if (!msg) return
    onSendMessage(msg)
    setChatInput('')
  }

  const handleChip = (q: string) => {
    onSendMessage(q)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const charts = Array.isArray(vizData?.charts) ? vizData.charts : []
  const vizSummary = vizData?.summary ?? ''

  return (
    <div className="space-y-4">
      {/* Visualizations */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((k) => (
            <div key={k} className="rounded-xl p-4 animate-pulse" style={{ background: 'hsl(150, 30%, 6%)', border: '1px solid hsl(150, 22%, 15%)' }}>
              <div className="h-4 rounded w-32 mb-4" style={{ background: 'hsl(150, 22%, 15%)' }} />
              <div className="h-48 rounded-lg" style={{ background: 'hsl(150, 22%, 15%)' }} />
            </div>
          ))}
        </div>
      )}

      {!isLoading && charts.length > 0 && (
        <>
          <div className="flex items-center gap-2 mb-2">
            <FiBarChart2 size={16} style={{ color: 'hsl(142, 60%, 35%)' }} />
            <h3 className="text-sm font-semibold" style={{ color: 'hsl(120, 15%, 95%)' }}>Visualizations</h3>
            <Badge variant="outline" className="ml-auto text-xs" style={{ color: 'hsl(142, 60%, 45%)', borderColor: 'hsl(142, 60%, 35%)' }}>
              {charts.length} charts
            </Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {charts.map((chart, i) => (
              <div
                key={i}
                className="rounded-xl overflow-hidden"
                style={{
                  background: 'hsla(150, 30%, 6%, 0.85)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid hsla(255, 255, 255, 0.18)',
                }}
              >
                <div className="p-4 pb-2">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-medium" style={{ color: 'hsl(120, 15%, 95%)' }}>{chart.title ?? 'Chart'}</h4>
                    <Badge variant="outline" className="text-xs" style={{ color: 'hsl(120, 12%, 60%)', borderColor: 'hsl(150, 22%, 20%)' }}>
                      {chart.chart_type ?? 'bar'}
                    </Badge>
                  </div>
                  {(chart.x_axis || chart.y_axis) && (
                    <p className="text-xs mb-2" style={{ color: 'hsl(120, 12%, 45%)' }}>
                      {chart.x_axis ? `X: ${chart.x_axis}` : ''}{chart.x_axis && chart.y_axis ? ' | ' : ''}{chart.y_axis ? `Y: ${chart.y_axis}` : ''}
                    </p>
                  )}
                </div>
                <div className="px-2">
                  <ChartRenderer chart={chart} index={i} />
                </div>
                {chart.description && (
                  <div className="px-4 pb-3 pt-1">
                    <p className="text-xs" style={{ color: 'hsl(120, 12%, 55%)' }}>{chart.description}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
          {vizSummary && (
            <div className="rounded-xl p-4" style={{ background: 'hsla(150, 30%, 6%, 0.85)', backdropFilter: 'blur(8px)', border: '1px solid hsla(255, 255, 255, 0.18)' }}>
              <h4 className="text-xs font-medium mb-2" style={{ color: 'hsl(120, 12%, 60%)' }}>Visualization Summary</h4>
              <div>{renderMarkdown(vizSummary)}</div>
            </div>
          )}
        </>
      )}

      {/* Chat Messages */}
      {chatMessages.length > 0 && (
        <div className="space-y-3 mt-4">
          <h4 className="text-xs font-medium" style={{ color: 'hsl(120, 12%, 60%)' }}>Follow-up Conversation</h4>
          {chatMessages.map((msg, i) => (
            <div
              key={i}
              className="rounded-lg p-3"
              style={{
                background: msg.role === 'user' ? 'hsl(150, 25%, 12%)' : 'hsl(150, 30%, 8%)',
                borderLeft: msg.role === 'user' ? '3px solid hsl(142, 60%, 35%)' : '3px solid hsl(160, 60%, 40%)',
              }}
            >
              <p className="text-xs font-medium mb-1" style={{ color: msg.role === 'user' ? 'hsl(142, 60%, 45%)' : 'hsl(160, 60%, 45%)' }}>
                {msg.role === 'user' ? 'You' : 'DataLens'}
              </p>
              <div>{renderMarkdown(msg.content)}</div>
            </div>
          ))}
          {isChatLoading && (
            <div className="rounded-lg p-3" style={{ background: 'hsl(150, 30%, 8%)', borderLeft: '3px solid hsl(160, 60%, 40%)' }}>
              <p className="text-xs font-medium mb-1" style={{ color: 'hsl(160, 60%, 45%)' }}>DataLens</p>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'hsl(142, 60%, 35%)', animationDelay: '0ms' }} />
                <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'hsl(142, 60%, 35%)', animationDelay: '200ms' }} />
                <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'hsl(142, 60%, 35%)', animationDelay: '400ms' }} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bottom spacer for chat bar */}
      <div className="h-24" />

      {/* Fixed Chat Bar */}
      <div
        className="fixed bottom-0 right-0 z-40 p-4"
        style={{ left: 280, background: 'linear-gradient(transparent, hsl(150, 30%, 4%) 40%)' }}
      >
        <div
          className="rounded-xl p-3"
          style={{
            background: 'hsla(150, 30%, 6%, 0.95)',
            backdropFilter: 'blur(12px)',
            border: '1px solid hsl(150, 22%, 15%)',
          }}
        >
          {/* Suggestion Chips */}
          <div className="flex flex-wrap gap-2 mb-3">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => handleChip(q)}
                disabled={isChatLoading}
                className="px-3 py-1.5 rounded-full text-xs transition-all duration-200"
                style={{
                  background: 'hsl(150, 25%, 12%)',
                  color: 'hsl(120, 15%, 80%)',
                  border: '1px solid hsl(150, 22%, 18%)',
                }}
              >
                {q}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your data..."
              disabled={isChatLoading}
              className="flex-1 text-sm border-0 focus-visible:ring-1"
              style={{
                background: 'hsl(150, 22%, 10%)',
                color: 'hsl(120, 15%, 95%)',
                borderRadius: '0.625rem',
              }}
            />
            <Button
              onClick={handleSend}
              disabled={!chatInput.trim() || isChatLoading}
              className="flex-shrink-0"
              style={{
                background: chatInput.trim() && !isChatLoading ? 'hsl(142, 60%, 35%)' : 'hsl(150, 22%, 15%)',
                color: chatInput.trim() && !isChatLoading ? 'hsl(120, 15%, 98%)' : 'hsl(120, 12%, 45%)',
                borderRadius: '0.625rem',
              }}
            >
              <FiSend size={16} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
