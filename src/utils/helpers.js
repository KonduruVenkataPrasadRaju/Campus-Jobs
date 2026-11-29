/**
 * Format currency numbers to standard USD string
 */
export function formatCurrency(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) return '$0.00'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount)
}

/**
 * Format dates into readable string
 */
export function formatDate(dateString) {
  if (!dateString) return 'N/A'
  try {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date)
  } catch {
    return dateString
  }
}

/**
 * Format hours to display string
 */
export function formatHours(hours) {
  if (hours === undefined || hours === null || isNaN(hours)) return '0 hrs'
  const num = parseFloat(hours)
  return `${num % 1 === 0 ? num.toFixed(0) : num.toFixed(1)} hrs`
}

/**
 * Calculate days remaining until deadline
 */
export function getDaysRemaining(deadlineDate) {
  if (!deadlineDate) return 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const deadline = new Date(deadlineDate)
  deadline.setHours(0, 0, 0, 0)
  const diffTime = deadline - today
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

/**
 * Convert data array to CSV and trigger file download
 */
export function downloadCSV(data, filename = 'campus-jobs-export.csv') {
  if (!data || !data.length) return

  const headers = Object.keys(data[0])
  const csvRows = []

  // Add header row
  csvRows.push(headers.join(','))

  // Add data rows
  for (const row of data) {
    const values = headers.map(header => {
      const escaped = ('' + (row[header] ?? '')).replace(/"/g, '""')
      return `"${escaped}"`
    })
    csvRows.push(values.join(','))
  }

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Format 24-hour time string (e.g. "14:30") to readable 12-hour format ("2:30 PM")
 */
export function formatTime(timeStr) {
  if (!timeStr) return ''
  try {
    const parts = timeStr.split(':')
    if (parts.length < 2) return timeStr
    const hour = parseInt(parts[0], 10)
    const minutes = parts[1]
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const formattedHour = hour % 12 || 12
    return `${formattedHour}:${minutes} ${ampm}`
  } catch {
    return timeStr
  }
}

/**
 * Generate last 12 months for selector
 */
export function getLast12Months() {
  const months = []
  const today = new Date()

  for (let i = 0; i < 12; i++) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1)
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const value = `${year}-${month}-01`
    const label = d.toLocaleString('en-US', { month: 'long', year: 'numeric' })
    months.push({ value, label })
  }

  return months
}
