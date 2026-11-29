import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useJobs } from '../../hooks/useJobs'
import { useTimesheets } from '../../hooks/useTimesheets'
import {
  Briefcase,
  Users,
  Clock,
  CheckSquare,
  PlusCircle,
  ArrowRight,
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
import Badge from '../../components/ui/Badge'
import { formatHours, formatDate } from '../../utils/helpers'

export default function EmployerDashboard() {
  const { profile } = useAuth()
  const { jobs, fetchEmployerJobs, loading: jobsLoading } = useJobs()
  const { timesheets, fetchEmployerTimesheets, loading: tsLoading } = useTimesheets()

  useEffect(() => {
    fetchEmployerJobs()
    fetchEmployerTimesheets()
  }, [fetchEmployerJobs, fetchEmployerTimesheets])

  const loading = jobsLoading || tsLoading

  // Active jobs count
  const activeJobs = jobs.filter(j => j.status === 'open')

  // Total applicants across all jobs
  let totalApplicantsCount = 0
  const applicantsChartData = jobs.map(j => {
    const count = j.applications ? j.applications.length : 0
    totalApplicantsCount += count
    return {
      title: j.title.length > 15 ? `${j.title.slice(0, 15)}...` : j.title,
      fullTitle: j.title,
      applicants: count,
    }
  })

  // Pending timesheets count
  const pendingTimesheets = timesheets.filter(t => t.status === 'pending')

  // Approved hours this current month
  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  let approvedHoursThisMonth = 0
  for (const ts of timesheets) {
    if (ts.status === 'approved') {
      const d = new Date(ts.work_date)
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        approvedHoursThisMonth += parseFloat(ts.hours) || 0
      }
    }
  }

  if (loading && jobs.length === 0) {
    return <LoadingSpinner message="Loading employer dashboard..." />
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-blue-950 rounded-2xl p-6 sm:p-8 text-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-blue-400">
            Employer & Supervisor Console
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            {profile?.full_name || 'Supervisor'} &mdash; {profile?.department || 'Department'}
          </h1>
          <p className="text-slate-300 text-sm mt-1 max-w-xl">
            Manage your on-campus job openings, review student candidates, and verify work timesheets for campus payroll.
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link
            to="/employer/staff"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
          >
            <Users className="w-4 h-4" />
            Hired Staff
          </Link>
          <Link
            to="/employer/jobs/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Post New Job
          </Link>
          <Link
            to="/timesheets"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg border border-slate-700 transition-colors"
          >
            <Clock className="w-4 h-4" />
            Review Queue ({pendingTimesheets.length})
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Active Postings</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{activeJobs.length}</h3>
            <span className="text-[11px] text-slate-400">{jobs.length} total created</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Applicants</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{totalApplicantsCount}</h3>
            <span className="text-[11px] text-indigo-600 font-medium">Across all roles</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Pending Timesheets</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">
              {pendingTimesheets.length}
            </h3>
            <span className="text-[11px] text-amber-600 font-medium">Awaiting your approval</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Approved Hours (Month)</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">
              {formatHours(approvedHoursThisMonth)}
            </h3>
            <span className="text-[11px] text-emerald-600 font-medium">Verified by supervisor</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Applicants Chart & Pending Timesheets Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart: Applicants per Job */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Applicants per Job Posting</h2>
              <p className="text-xs text-slate-500">Candidate interest across your department's listings</p>
            </div>
            <Link
              to="/employer/jobs"
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              Manage all jobs
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {jobs.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center text-xs text-slate-400">
              <Briefcase className="w-8 h-8 mb-2 text-slate-300" />
              You haven't posted any jobs yet. Click "Post New Job" above.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={applicantsChartData} margin={{ top: 10, right: 20, left: -10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="title" tick={{ fontSize: 11, fill: '#64748b' }} interval={0} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(val, name, item) => [`${val} candidates`, item.payload.fullTitle]}
                    contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                  />
                  <Bar dataKey="applicants" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Quick Review Queue */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Pending Timesheets</h2>
                <p className="text-xs text-slate-500">Student hours waiting for sign-off</p>
              </div>
              <Link
                to="/timesheets"
                className="text-xs font-semibold text-blue-600 hover:text-blue-800"
              >
                Review all
              </Link>
            </div>

            {pendingTimesheets.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                All submitted timesheets are up to date!
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingTimesheets.slice(0, 4).map((ts) => (
                  <div key={ts.id} className="py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        {ts.student?.full_name || 'Student Worker'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {ts.application?.job?.title} • {formatDate(ts.work_date)}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {formatHours(ts.hours)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4">
            <Link
              to="/timesheets"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
            >
              Open Timesheet Queue ({pendingTimesheets.length})
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
