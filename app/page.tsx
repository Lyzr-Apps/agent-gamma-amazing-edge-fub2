'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiUpload, FiRefreshCw } from 'react-icons/fi'

import Sidebar from './sections/Sidebar'
import type { FileItem } from './sections/Sidebar'
import DataProfile from './sections/DataProfile'
import InsightsSection from './sections/InsightsSection'
import VisualizationsChat from './sections/VisualizationsChat'

// --- Types ---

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

interface ChartDataPoint {
  label: string
  value: number
}

interface ChartSpec {
  chart_type: string
  title: string
  x_axis: string
  y_axis: string
  description: string
  data_points: ChartDataPoint[]
  color_suggestion: string
}

interface VisualizationsData {
  charts?: ChartSpec[]
  summary?: string
}

interface AnalysisResult {
  analysis_summary?: string
  data_profile?: DataProfileData
  patterns_and_anomalies?: PatternsAndAnomalies
  visualizations?: VisualizationsData
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

// --- Constants ---

const AGENT_ID = '69a1809c71517abcd697bd23'

const SAMPLE_DATA: AnalysisResult = {
  analysis_summary: 'Comprehensive analysis of the employee dataset reveals 1,000 records across 12 columns. The data shows strong patterns in compensation distribution, clear departmental trends, and several notable anomalies in overtime patterns. Overall data quality is good with only 3.5% missing values.',
  data_profile: {
    summary: {
      total_rows: 1000,
      total_columns: 12,
      missing_values_percentage: 3.5,
      data_types: [
        { column: 'employee_id', type: 'integer', unique_count: 1000, missing_count: 0 },
        { column: 'name', type: 'string', unique_count: 987, missing_count: 0 },
        { column: 'department', type: 'string', unique_count: 8, missing_count: 5 },
        { column: 'salary', type: 'float', unique_count: 450, missing_count: 12 },
        { column: 'hire_date', type: 'date', unique_count: 365, missing_count: 3 },
        { column: 'age', type: 'integer', unique_count: 65, missing_count: 8 },
        { column: 'performance_score', type: 'float', unique_count: 50, missing_count: 7 },
      ],
    },
    column_statistics: [
      { column_name: 'salary', mean: '72,450', median: '68,000', std_dev: '18,320', min_value: '32,000', max_value: '185,000', distribution_description: 'Right-skewed distribution with peak around $60K-$75K range, long tail toward executive compensation levels' },
      { column_name: 'age', mean: '35.4', median: '34', std_dev: '12.2', min_value: '22', max_value: '67', distribution_description: 'Approximately normal distribution centered around mid-30s' },
      { column_name: 'performance_score', mean: '7.2', median: '7.5', std_dev: '1.8', min_value: '1.0', max_value: '10.0', distribution_description: 'Left-skewed, most employees score between 6 and 9' },
    ],
    key_observations: [
      'Dataset contains 1,000 employee records across 12 attributes with 3.5% overall missing values',
      'Salary distribution is right-skewed indicating a few high-earners pulling the average up',
      'The Engineering department has the highest average salary at $89,200',
      'Missing values are concentrated in the department and performance_score columns',
      'Age distribution is well-balanced across the 22-67 range',
    ],
  },
  patterns_and_anomalies: {
    trends: [
      { title: 'Salary Growth by Tenure', description: 'Clear upward trend in salary with years of tenure. Employees with 10+ years earn 45% more on average than those with less than 3 years.', confidence: 'high', affected_columns: ['salary', 'hire_date'] },
      { title: 'Performance Improvement', description: 'Performance scores show a 12% year-over-year improvement trend across all departments, suggesting effective training programs.', confidence: 'medium', affected_columns: ['performance_score', 'hire_date'] },
    ],
    anomalies: [
      { title: 'Salary Outliers in Marketing', description: 'Three employees in the Marketing department have salaries 3x above the department average, potentially indicating misclassification or senior leadership roles.', severity: 'medium', affected_columns: ['salary', 'department'] },
      { title: 'Missing Performance Data Cluster', description: 'All missing performance_score values correspond to employees hired in Q4 2023, likely due to incomplete review cycles.', severity: 'low', affected_columns: ['performance_score', 'hire_date'] },
    ],
    correlations: [
      { title: 'Age-Salary Correlation', description: 'Strong positive correlation (r=0.72) between age and salary, reflecting tenure-based compensation growth.', strength: 'strong', columns: ['age', 'salary'] },
      { title: 'Performance-Salary Link', description: 'Moderate positive correlation (r=0.45) between performance scores and salary, indicating merit-based pay adjustments.', strength: 'moderate', columns: ['performance_score', 'salary'] },
    ],
    clusters: [
      { title: 'High-Performers Segment', description: 'A cluster of 120 employees with performance scores above 8.5 and tenure over 5 years, representing top talent.' },
      { title: 'Entry-Level Cohort', description: 'Group of 200 employees with age under 28, salary under $55K, and tenure under 2 years.' },
    ],
  },
  visualizations: {
    charts: [
      {
        chart_type: 'bar',
        title: 'Average Salary by Department',
        x_axis: 'Department',
        y_axis: 'Average Salary ($)',
        description: 'Engineering leads with $89.2K average, followed by Product at $78.5K. Support has the lowest at $52.1K.',
        data_points: [
          { label: 'Engineering', value: 89200 },
          { label: 'Product', value: 78500 },
          { label: 'Sales', value: 71300 },
          { label: 'Marketing', value: 65800 },
          { label: 'HR', value: 58400 },
          { label: 'Support', value: 52100 },
        ],
        color_suggestion: '#22c55e',
      },
      {
        chart_type: 'line',
        title: 'Hiring Trend Over Time',
        x_axis: 'Quarter',
        y_axis: 'New Hires',
        description: 'Hiring peaked in Q2 2023 with 85 new hires, showing strong growth momentum.',
        data_points: [
          { label: 'Q1 2022', value: 32 },
          { label: 'Q2 2022', value: 45 },
          { label: 'Q3 2022', value: 38 },
          { label: 'Q4 2022', value: 52 },
          { label: 'Q1 2023', value: 61 },
          { label: 'Q2 2023', value: 85 },
          { label: 'Q3 2023', value: 72 },
          { label: 'Q4 2023', value: 68 },
        ],
        color_suggestion: '#10b981',
      },
      {
        chart_type: 'pie',
        title: 'Employee Distribution by Department',
        x_axis: 'Department',
        y_axis: 'Count',
        description: 'Engineering is the largest department at 28%, followed by Sales at 22%.',
        data_points: [
          { label: 'Engineering', value: 280 },
          { label: 'Sales', value: 220 },
          { label: 'Product', value: 150 },
          { label: 'Marketing', value: 130 },
          { label: 'HR', value: 120 },
          { label: 'Support', value: 100 },
        ],
        color_suggestion: '#14b8a6',
      },
      {
        chart_type: 'area',
        title: 'Performance Score Distribution',
        x_axis: 'Score Range',
        y_axis: 'Employee Count',
        description: 'Most employees cluster in the 7-9 performance score range.',
        data_points: [
          { label: '1-2', value: 15 },
          { label: '3-4', value: 45 },
          { label: '5-6', value: 180 },
          { label: '7-8', value: 420 },
          { label: '9-10', value: 340 },
        ],
        color_suggestion: '#06b6d4',
      },
    ],
    summary: 'Generated 4 charts covering salary distribution, hiring trends, departmental breakdown, and performance scores. Key insight: Engineering dominates in both headcount and compensation.',
  },
}

// --- ErrorBoundary ---

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center" style={{ background: 'hsl(150, 30%, 4%)', color: 'hsl(120, 15%, 95%)' }}>
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-sm mb-4" style={{ color: 'hsl(120, 12%, 60%)' }}>{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 rounded-md text-sm"
              style={{ background: 'hsl(142, 60%, 35%)', color: 'hsl(120, 15%, 98%)' }}
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Helpers ---

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1" style={{ color: 'hsl(120, 15%, 95%)' }}>{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1" style={{ color: 'hsl(120, 15%, 95%)' }}>{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2" style={{ color: 'hsl(120, 15%, 95%)' }}>{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm" style={{ color: 'hsl(120, 15%, 80%)' }}>{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm" style={{ color: 'hsl(120, 15%, 80%)' }}>{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm" style={{ color: 'hsl(120, 15%, 80%)' }}>{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold" style={{ color: 'hsl(120, 15%, 95%)' }}>{part}</strong> : part)
}

function parseCSV(text: string): { headers: string[]; rows: string[][] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  if (lines.length === 0) return { headers: [], rows: [] }
  const headers = lines[0].split(',').map((h) => h.trim().replace(/^["']|["']$/g, ''))
  const rows = lines.slice(1).map((line) => {
    const cells: string[] = []
    let current = ''
    let inQuotes = false
    for (let ch = 0; ch < line.length; ch++) {
      const c = line[ch]
      if (c === '"') { inQuotes = !inQuotes }
      else if (c === ',' && !inQuotes) { cells.push(current.trim()); current = '' }
      else { current += c }
    }
    cells.push(current.trim())
    return cells
  })
  return { headers, rows }
}

// --- Main Page ---

export default function Page() {
  const [files, setFiles] = useState<FileItem[]>([])
  const [activeFileIndex, setActiveFileIndex] = useState(0)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [sessionId, setSessionId] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  useEffect(() => {
    setSessionId(crypto.randomUUID())
  }, [])

  const handleFileUpload = useCallback(async (file: File) => {
    setIsUploading(true)
    setError(null)

    // Parse CSV client-side for preview
    let headers: string[] = []
    let previewData: string[][] = []
    let rowCount = 0
    let colCount = 0

    const isCSV = file.name.toLowerCase().endsWith('.csv')

    if (isCSV) {
      try {
        const text = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result as string)
          reader.onerror = () => reject(new Error('Failed to read file'))
          reader.readAsText(file)
        })
        const parsed = parseCSV(text)
        headers = parsed.headers
        previewData = parsed.rows.slice(0, 10)
        rowCount = parsed.rows.length
        colCount = headers.length
      } catch {
        // Fallback: just show file info
      }
    }

    // Upload to server
    try {
      const uploadResult = await uploadFiles(file)
      if (uploadResult.success && uploadResult.asset_ids.length > 0) {
        const newFile: FileItem = {
          name: file.name,
          size: file.size,
          rows: rowCount,
          cols: colCount,
          headers,
          previewData,
          assetId: uploadResult.asset_ids[0],
          file,
        }
        setFiles((prev) => [...prev, newFile])
        setActiveFileIndex((prev) => {
          const newLen = files.length + 1
          return newLen - 1
        })
      } else {
        setError(uploadResult.error ?? 'Upload failed')
      }
    } catch {
      setError('Failed to upload file')
    }

    setIsUploading(false)
  }, [files.length])

  const handleAnalyze = useCallback(async () => {
    if (files.length === 0) return
    const activeFile = files[activeFileIndex]
    if (!activeFile) return

    setIsAnalyzing(true)
    setError(null)
    setAnalysisResult(null)
    setChatMessages([])
    setActiveAgentId(AGENT_ID)

    try {
      const result = await callAIAgent(
        'Analyze this dataset comprehensively. Provide data profiling, pattern/anomaly detection, and visualization specifications.',
        AGENT_ID,
        { session_id: sessionId, assets: [activeFile.assetId] }
      )

      if (result.success) {
        const raw = result?.response?.result
        let parsed: AnalysisResult | null = null

        if (typeof raw === 'string') {
          try {
            parsed = JSON.parse(raw)
          } catch {
            // Try to extract text response
            parsed = { analysis_summary: raw } as AnalysisResult
          }
        } else if (typeof raw === 'object' && raw !== null) {
          if (raw.analysis_summary || raw.data_profile || raw.patterns_and_anomalies || raw.visualizations) {
            parsed = raw as AnalysisResult
          } else {
            // Look for nested result
            const keys = Object.keys(raw)
            if (keys.length === 1 && typeof raw[keys[0]] === 'object') {
              parsed = raw[keys[0]] as AnalysisResult
            } else {
              parsed = raw as AnalysisResult
            }
          }
        }

        if (parsed) {
          setAnalysisResult(parsed)
        } else {
          setError('Unable to parse analysis results')
        }
      } else {
        setError(result.error ?? 'Analysis failed')
      }
    } catch {
      setError('Failed to run analysis')
    }

    setIsAnalyzing(false)
    setActiveAgentId(null)
  }, [files, activeFileIndex, sessionId])

  const handleSendMessage = useCallback(async (msg: string) => {
    setChatMessages((prev) => [...prev, { role: 'user', content: msg }])
    setIsChatLoading(true)
    setActiveAgentId(AGENT_ID)

    try {
      const activeFile = files[activeFileIndex]
      const assets = activeFile?.assetId ? [activeFile.assetId] : undefined
      const result = await callAIAgent(msg, AGENT_ID, { session_id: sessionId, assets })

      if (result.success) {
        const raw = result?.response?.result
        let responseText = ''

        if (typeof raw === 'string') {
          try {
            const parsed = JSON.parse(raw)
            // If follow-up returns a full analysis, update the main result
            if (parsed?.analysis_summary || parsed?.data_profile || parsed?.patterns_and_anomalies || parsed?.visualizations) {
              setAnalysisResult(parsed)
              responseText = parsed.analysis_summary ?? 'Analysis updated with new results.'
            } else {
              responseText = JSON.stringify(parsed, null, 2)
            }
          } catch {
            responseText = raw
          }
        } else if (typeof raw === 'object' && raw !== null) {
          if (raw.analysis_summary || raw.data_profile || raw.patterns_and_anomalies || raw.visualizations) {
            setAnalysisResult(raw as AnalysisResult)
            responseText = (raw as AnalysisResult).analysis_summary ?? 'Analysis updated.'
          } else if (raw.text) {
            responseText = raw.text
          } else if (raw.message) {
            responseText = raw.message
          } else {
            responseText = JSON.stringify(raw, null, 2)
          }
        }

        // Also try extracting from response.message
        if (!responseText && result?.response?.message) {
          responseText = result.response.message
        }

        setChatMessages((prev) => [...prev, { role: 'assistant', content: responseText || 'No response received.' }])
      } else {
        setChatMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${result.error ?? 'Failed to get response'}` }])
      }
    } catch {
      setChatMessages((prev) => [...prev, { role: 'assistant', content: 'Failed to connect to the analysis agent.' }])
    }

    setIsChatLoading(false)
    setActiveAgentId(null)
  }, [files, activeFileIndex, sessionId])

  const handleNewAnalysis = useCallback(() => {
    setFiles([])
    setActiveFileIndex(0)
    setAnalysisResult(null)
    setChatMessages([])
    setError(null)
    setShowSampleData(false)
    setSessionId(crypto.randomUUID())
  }, [])

  const handleRemoveFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
    setActiveFileIndex(0)
  }, [])

  const displayData = showSampleData ? SAMPLE_DATA : analysisResult
  const activeFile = files[activeFileIndex] ?? null

  const filePreview = activeFile
    ? { name: activeFile.name, size: activeFile.size, rows: activeFile.rows, cols: activeFile.cols, headers: activeFile.headers, previewData: activeFile.previewData }
    : showSampleData
    ? { name: 'employee_data.csv', size: 245760, rows: 1000, cols: 12, headers: ['employee_id', 'name', 'department', 'salary', 'hire_date', 'age', 'performance_score', 'email', 'location', 'team', 'role', 'status'], previewData: [['1', 'Alice Johnson', 'Engineering', '92000', '2020-03-15', '32', '8.5', 'alice@co.com', 'SF', 'Backend', 'Senior', 'Active'], ['2', 'Bob Smith', 'Sales', '68000', '2021-06-01', '28', '7.2', 'bob@co.com', 'NYC', 'Enterprise', 'Associate', 'Active'], ['3', 'Carol Williams', 'Product', '81000', '2019-11-20', '35', '9.1', 'carol@co.com', 'SF', 'Core', 'Lead', 'Active']] }
    : null

  const hasResults = displayData !== null
  const showEmptyState = !hasResults && !isAnalyzing && files.length === 0 && !showSampleData

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex font-sans" style={{ background: 'hsl(150, 30%, 4%)', color: 'hsl(120, 15%, 95%)', lineHeight: 1.6 }}>
        {/* Sidebar */}
        <Sidebar
          files={files}
          activeFileIndex={activeFileIndex}
          isAnalyzing={isAnalyzing}
          isUploading={isUploading}
          onFileUpload={handleFileUpload}
          onSelectFile={setActiveFileIndex}
          onRemoveFile={handleRemoveFile}
          onAnalyze={handleAnalyze}
          onNewAnalysis={handleNewAnalysis}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Top Bar */}
          <div
            className="flex items-center justify-between px-6 py-3 flex-shrink-0"
            style={{ borderBottom: '1px solid hsl(150, 22%, 12%)', background: 'hsl(150, 30%, 4%)' }}
          >
            <div className="flex items-center gap-3">
              <h1 className="text-lg font-semibold" style={{ color: 'hsl(120, 15%, 95%)' }}>DataLens</h1>
              {activeAgentId && (
                <span className="flex items-center gap-2 text-xs px-2.5 py-1 rounded-full" style={{ background: 'hsla(142, 60%, 35%, 0.12)', color: 'hsl(142, 60%, 45%)' }}>
                  <FiRefreshCw size={10} className="animate-spin" />
                  Analyzing...
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs cursor-pointer" style={{ color: 'hsl(120, 12%, 60%)' }}>
                Sample Data
              </Label>
              <Switch
                id="sample-toggle"
                checked={showSampleData}
                onCheckedChange={setShowSampleData}
              />
            </div>
          </div>

          {/* Scrollable Content Area */}
          <ScrollArea className="flex-1">
            <div className="p-6 space-y-6 pb-32">
              {/* Error Alert */}
              {error && (
                <div
                  className="rounded-xl p-4 flex items-start gap-3"
                  style={{ background: 'hsla(0, 63%, 31%, 0.15)', border: '1px solid hsl(0, 63%, 31%)' }}
                >
                  <span className="text-sm" style={{ color: 'hsl(0, 63%, 55%)' }}>Error:</span>
                  <p className="text-sm flex-1" style={{ color: 'hsl(0, 63%, 65%)' }}>{error}</p>
                  <button
                    onClick={() => setError(null)}
                    className="text-xs px-3 py-1 rounded-md transition-colors"
                    style={{ background: 'hsl(0, 63%, 31%)', color: 'hsl(120, 15%, 95%)' }}
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Empty State */}
              {showEmptyState && (
                <div className="flex flex-col items-center justify-center py-24">
                  <div
                    className="flex items-center justify-center rounded-2xl mb-6"
                    style={{ width: 80, height: 80, background: 'hsla(142, 60%, 35%, 0.1)', border: '2px dashed hsl(150, 22%, 20%)' }}
                  >
                    <FiUpload size={32} style={{ color: 'hsl(142, 60%, 35%)' }} />
                  </div>
                  <h2 className="text-xl font-semibold mb-2" style={{ color: 'hsl(120, 15%, 95%)' }}>Welcome to DataLens</h2>
                  <p className="text-sm mb-1 max-w-md text-center" style={{ color: 'hsl(120, 12%, 60%)' }}>
                    Upload a CSV or Excel file to get comprehensive data profiling, pattern detection, anomaly identification, and auto-generated visualizations.
                  </p>
                  <p className="text-xs max-w-md text-center" style={{ color: 'hsl(120, 12%, 45%)' }}>
                    Use the sidebar to upload your file, or toggle &quot;Sample Data&quot; to explore a demo analysis.
                  </p>
                </div>
              )}

              {/* Analysis Summary */}
              {displayData?.analysis_summary && (
                <div
                  className="rounded-xl p-5"
                  style={{
                    background: 'hsla(150, 30%, 6%, 0.85)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid hsla(255, 255, 255, 0.18)',
                  }}
                >
                  <h2 className="text-sm font-semibold mb-3" style={{ color: 'hsl(120, 15%, 95%)' }}>Analysis Summary</h2>
                  <div>{renderMarkdown(displayData.analysis_summary)}</div>
                </div>
              )}

              {/* Dataset Preview + Data Profile */}
              <DataProfile
                profile={displayData?.data_profile ?? null}
                filePreview={filePreview}
                isLoading={isAnalyzing}
              />

              {/* Insights Section */}
              <InsightsSection
                data={displayData?.patterns_and_anomalies ?? null}
                isLoading={isAnalyzing}
              />

              {/* Visualizations + Chat */}
              <VisualizationsChat
                vizData={displayData?.visualizations ?? null}
                isLoading={isAnalyzing}
                chatMessages={showSampleData ? [] : chatMessages}
                isChatLoading={isChatLoading}
                onSendMessage={handleSendMessage}
              />
            </div>
          </ScrollArea>
        </div>
      </div>
    </ErrorBoundary>
  )
}
