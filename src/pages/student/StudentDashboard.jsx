import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useApplications } from '../../hooks/useApplications'
import { useTimesheets } from '../../hooks/useTimesheets'
import { useJobs } from '../../hooks/useJobs'
import {
  FileText,
  Clock,
  DollarSign,
  CheckCircle,
  Calendar,
  ArrowRight,
  Search,
  PlusCircle,
} from 'lucide-react'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import Badge from '../../components/ui/Badge'
import { formatCurrency, formatHours, formatDate, getDaysRemaining } from '../../utils/helpers'

const STATUS_COLORS = {
  applied: '#3b82f6',
  shortlisted: '#f59e0b',
  confirmed: '#10b981',
  rejected: '#f43f5e',
}

export default function StudentDashboard() {
  const { profile, user } = useAuth()
  const { applications, fetchStudentApplications, loading: appsLoading } = useApplications()
  const { timesheets, fetchStudentTimesheets, loading: tsLoading } = useTimesheets()
  const { jobs, fetchJobs, loading: jobsLoading } = useJobs()

  const [monthlyEarningsTotal, setMonthlyEarningsTotal] = useState(0)
  const [monthlyHoursTotal, setMonthlyHoursTotal] = useState(0)

  useEffect(() => {
    fetchStudentApplications()
    fetchStudentTimesheets()
    fetchJobs()
  }, [fetchStudentApplications, fetchStudentTimesheets, fetchJobs])

  // Calculate monthly stats from approved timesheets
  useEffect(() => {
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    let totalHours = 0
    let totalDollars = 0

    for (const ts of timesheets) {
      if (ts.status === 'approved') {
        const d = new Date(ts.work_date)
        if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
          const hours = parseFloat(ts.hours) || 0
          const rate = parseFloat(ts.application?.job?.hourly_pay) || 0
          totalHours += hours
          totalDollars += hours * rate
        }
      }
    }

    setMonthlyHoursTotal(totalHours)
    setMonthlyEarningsTotal(totalDollars)
  }, [timesheets])

  const loading = appsLoading || tsLoading || jobsLoading

  // Calculate counts for status breakdown chart
  const statusCounts = {
    applied: applications.filter(a => a.status === 'applied').length,
    shortlisted: applications.filter(a => a.status === 'shortlisted').length,
    confirmed: applications.filter(a => a.status === 'confirmed').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  }

  const chartData = [
    { name: 'Applied', value: statusCounts.applied, color: STATUS_COLORS.applied },
    { name: 'Shortlisted', value: statusCounts.shortlisted, color: STATUS_COLORS.shortlisted },
    { name: 'Confirmed', value: statusCounts.confirmed, color: STATUS_COLORS.confirmed },
    { name: 'Rejected', value: statusCounts.rejected, color: STATUS_COLORS.rejected },
  ].filter(item => item.value > 0)

  // Filter urgent open jobs with upcoming deadlines
  const upcomingJobs = jobs
    .filter(j => j.status === 'open' && getDaysRemaining(j.deadline) >= 0)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 4)

  if (loading && applications.length === 0) {
    return <LoadingSpinner message="Loading your dashboard..." />
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 sm:p-8 text-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-blue-200">
            Student Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Welcome back, {profile?.full_name || 'Student'}!
          </h1>
          <p className="text-blue-100 text-sm mt-1 max-w-xl">
            Track your job applications, log your approved work hours, and view your monthly campus earnings summary.
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-blue-700 hover:bg-blue-50 text-xs font-bold rounded-lg shadow-sm transition-colors"
          >
            <Search className="w-4 h-4" />
            Find Jobs
          </Link>
          <Link
            to="/timesheets"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-500/30 hover:bg-blue-500/40 text-white text-xs font-bold rounded-lg border border-white/20 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Log Hours
          </Link>
        </div>
      </div>

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Applications</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{applications.length}</h3>
            <span className="text-[11px] text-blue-600 font-medium">
              {statusCounts.confirmed} confirmed role{statusCounts.confirmed === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Active Positions</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{statusCounts.confirmed}</h3>
            <span className="text-[11px] text-emerald-600 font-medium">Eligible for timesheets</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Approved Hours (This Month)</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">
              {formatHours(monthlyHoursTotal)}
            </h3>
            <span className="text-[11px] text-slate-400">Recorded & verified</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Earnings (This Month)</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">
              {formatCurrency(monthlyEarningsTotal)}
            </h3>
            <Link to="/earnings" className="text-[11px] text-blue-600 font-medium hover:underline">
              View breakdown &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content Grid: Chart & Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Application Status Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-1">Applications by Status</h2>
          <p className="text-xs text-slate-500 mb-4">Breakdown of submitted positions</p>

          {applications.length === 0 ? (
            <div className="h-60 flex flex-col items-center justify-center text-center text-xs text-slate-400">
              <FileText className="w-8 h-8 mb-2 text-slate-300" />
              You haven't submitted any job applications yet.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name) => [`${val} application(s)`, name]}
                    contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Recent Applications List */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Applications</h2>
              <p className="text-xs text-slate-500">Your latest candidate submissions</p>
            </div>
            <Link
              to="/applications"
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {applications.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No applications to show. Browse the job board to apply!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {applications.slice(0, 4).map((app) => (
                <div key={app.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">
                      {app.job?.title || 'Campus Job'}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {app.job?.department} • Applied {formatDate(app.created_at)}
                    </p>
                  </div>
                  <Badge status={app.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Deadlines Section */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Upcoming Job Deadlines</h2>
            <p className="text-xs text-slate-500">Openings closing soon</p>
          </div>
          <Link
            to="/jobs"
            className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            Explore all open jobs
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {upcomingJobs.map((job) => {
            const daysLeft = getDaysRemaining(job.deadline)
            return (
              <div
                key={job.id}
                className="p-4 rounded-xl border border-slate-100 bg-slate-50 hover:bg-white hover:border-slate-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="text-[11px] font-semibold text-blue-600 block mb-1">
                    {job.department}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 line-clamp-1">{job.title}</h4>
                  <p className="text-xs text-slate-600 font-medium mt-1">
                    {formatCurrency(job.hourly_pay)}/hr • {job.hours_per_week} hrs/wk
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                  <span className="text-amber-700 font-semibold flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {daysLeft === 0 ? 'Due today' : `${daysLeft}d left`}
                  </span>
                  <Link
                    to={`/jobs/${job.id}`}
                    className="font-semibold text-blue-600 hover:text-blue-800"
                  >
                    View &rarr;
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
