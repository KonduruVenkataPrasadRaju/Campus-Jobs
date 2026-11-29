import React, { useEffect, useState } from 'react'
import { useTimesheets } from '../../hooks/useTimesheets'
import TimesheetCard from '../../components/timesheets/TimesheetCard'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { Clock, CheckCheck } from 'lucide-react'
import toast from 'react-hot-toast'

export default function EmployerTimesheetsPage() {
  const { timesheets, fetchEmployerTimesheets, reviewTimesheet, loading } = useTimesheets()
  const [activeTab, setActiveTab] = useState('pending')

  useEffect(() => {
    fetchEmployerTimesheets()
  }, [fetchEmployerTimesheets])

  const handleReview = async (timesheetId, status, supervisorComment) => {
    try {
      await reviewTimesheet(timesheetId, status, supervisorComment)
      toast.success(`Timesheet ${status === 'approved' ? 'approved' : 'rejected'}`)
      fetchEmployerTimesheets()
    } catch (err) {
      toast.error(err.message || 'Failed to review timesheet')
    }
  }

  const pendingCount = timesheets.filter(t => t.status === 'pending').length
  const approvedCount = timesheets.filter(t => t.status === 'approved').length
  const rejectedCount = timesheets.filter(t => t.status === 'rejected').length

  const filtered = activeTab === 'all'
    ? timesheets
    : timesheets.filter(t => t.status === activeTab)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Timesheet Approval Queue
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Review and approve logged student worker hours for department positions.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2 pb-px overflow-x-auto">
        {[
          { id: 'pending', label: 'Pending Review', count: pendingCount },
          { id: 'approved', label: 'Approved', count: approvedCount },
          { id: 'rejected', label: 'Rejected', count: rejectedCount },
          { id: 'all', label: 'All Timesheets', count: timesheets.length },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                activeTab === tab.id
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Timesheets List */}
      {loading && timesheets.length === 0 ? (
        <LoadingSpinner message="Loading submitted timesheets..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={`No ${activeTab === 'all' ? '' : activeTab} timesheets found`}
          description={
            activeTab === 'pending'
              ? 'There are currently no student work logs pending your review.'
              : `No timesheets have the status "${activeTab}".`
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((timesheet) => (
            <TimesheetCard
              key={timesheet.id}
              timesheet={timesheet}
              isEmployer={true}
              onReview={handleReview}
            />
          ))}
        </div>
      )}
    </div>
  )
}
