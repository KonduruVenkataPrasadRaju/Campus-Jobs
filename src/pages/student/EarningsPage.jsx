import React, { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useTimesheets } from '../../hooks/useTimesheets'
import {
  DollarSign,
  Clock,
  Download,
  Calendar,
  Building,
  TrendingUp,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { formatCurrency, formatHours, downloadCSV, getLast12Months } from '../../utils/helpers'
import toast from 'react-hot-toast'

export default function EarningsPage() {
  const { user, profile } = useAuth()
  const { fetchMonthlyEarnings, loading } = useTimesheets()

  const months = getLast12Months()
  const [selectedMonth, setSelectedMonth] = useState(months[0].value)
  const [earningsData, setEarningsData] = useState([])

  useEffect(() => {
    if (user?.id) {
      loadEarnings(selectedMonth)
    }
  }, [user, selectedMonth])

  const loadEarnings = async (monthDate) => {
    try {
      const data = await fetchMonthlyEarnings(user.id, monthDate)
      setEarningsData(data || [])
    } catch (err) {
      console.error('Error loading earnings:', err)
      toast.error('Failed to load earnings summary')
    }
  }

  // Calculate totals
  const totalHours = earningsData.reduce((acc, row) => acc + (parseFloat(row.approved_hours) || 0), 0)
  const totalEarnings = earningsData.reduce((acc, row) => acc + (parseFloat(row.total) || 0), 0)

  const handleDownloadCSV = () => {
    if (earningsData.length === 0) {
      toast.error('No earnings data available to export.')
      return
    }

    const exportRows = earningsData.map(row => ({
      'Job Title': row.job_title,
      'Department': row.department || '',
      'Approved Hours': row.approved_hours,
      'Hourly Pay Rate ($)': row.hourly_pay,
      'Total Earned ($)': row.total,
      'Month Period': selectedMonth,
      'Student Name': profile?.full_name || '',
      'Student ID': profile?.student_id || '',
    }))

    downloadCSV(exportRows, `CampusJobs_Earnings_${selectedMonth}.csv`)
    toast.success('Earnings CSV downloaded!')
  }

  const selectedMonthLabel = months.find(m => m.value === selectedMonth)?.label || 'Selected Month'

  return (
    <div className="space-y-6">
      {/* Header with Month Selector & Export Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Monthly Earnings Summary
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Aggregated earnings breakdown based exclusively on supervisor-approved timesheets.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Month Dropdown */}
          <div className="relative">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3.5 py-2 text-xs font-semibold border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-slate-800"
            >
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Export CSV */}
          <button
            type="button"
            onClick={handleDownloadCSV}
            disabled={earningsData.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-40 rounded-lg shadow-sm transition-colors"
          >
            <Download className="w-4 h-4 text-slate-500" />
            Download CSV
          </button>
        </div>
      </div>

      {/* Monthly Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <DollarSign className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Approved Earnings ({selectedMonthLabel})
            </p>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-1">
              {formatCurrency(totalEarnings)}
            </h3>
            <span className="text-xs text-emerald-600 font-medium">Ready for payroll disbursement</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Clock className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Approved Hours ({selectedMonthLabel})
            </p>
            <h3 className="text-3xl font-extrabold text-slate-900 mt-1">
              {formatHours(totalHours)}
            </h3>
            <span className="text-xs text-blue-600 font-medium">Across all campus departments</span>
          </div>
        </div>
      </div>

      {/* Breakdown Table & Visual Bar Chart */}
      {loading ? (
        <LoadingSpinner message="Calculating monthly earnings..." />
      ) : earningsData.length === 0 ? (
        <EmptyState
          title={`No approved timesheets for ${selectedMonthLabel}`}
          description="Hours logged must be reviewed and approved by your supervisor to be counted toward monthly earnings."
          actionText="View Timesheets"
          onAction={() => window.location.assign('/timesheets')}
        />
      ) : (
        <div className="space-y-6">
          {/* Table Breakdown */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Per-Job Breakdown</h2>
              <span className="text-xs text-slate-500">{selectedMonthLabel}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase">
                    <th className="px-6 py-3">Campus Job Title</th>
                    <th className="px-6 py-3">Department</th>
                    <th className="px-6 py-3 text-right">Approved Hours</th>
                    <th className="px-6 py-3 text-right">Hourly Rate</th>
                    <th className="px-6 py-3 text-right">Total Earnings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {earningsData.map((row) => (
                    <tr key={row.job_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900">{row.job_title}</td>
                      <td className="px-6 py-4 text-slate-600">{row.department || 'Campus Department'}</td>
                      <td className="px-6 py-4 text-right font-medium">{formatHours(row.approved_hours)}</td>
                      <td className="px-6 py-4 text-right">{formatCurrency(row.hourly_pay)}/hr</td>
                      <td className="px-6 py-4 text-right font-bold text-emerald-600">
                        {formatCurrency(row.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50/60 font-bold border-t border-slate-200 text-slate-900">
                    <td className="px-6 py-3" colSpan={2}>
                      Grand Total
                    </td>
                    <td className="px-6 py-3 text-right">{formatHours(totalHours)}</td>
                    <td className="px-6 py-3 text-right">&mdash;</td>
                    <td className="px-6 py-3 text-right text-emerald-700 text-sm">
                      {formatCurrency(totalEarnings)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Bar Chart Visualization */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 mb-1">Earnings by Position</h2>
            <p className="text-xs text-slate-500 mb-6">Visual distribution of monthly pay across campus jobs</p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={earningsData} margin={{ top: 10, right: 30, left: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="job_title"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    interval={0}
                    tickFormatter={(val) => (val.length > 18 ? `${val.slice(0, 18)}...` : val)}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickFormatter={(val) => `$${val}`}
                  />
                  <Tooltip
                    formatter={(val) => [formatCurrency(val), 'Earnings']}
                    contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                  />
                  <Bar dataKey="total" fill="#2563eb" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
