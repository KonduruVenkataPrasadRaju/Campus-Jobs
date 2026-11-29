import React, { useState } from 'react'
import { Calendar, Clock, Check, X, MessageSquare, Edit2, User } from 'lucide-react'
import Badge from '../ui/Badge'
import { formatDate, formatHours, formatTime } from '../../utils/helpers'

export default function TimesheetCard({
  timesheet,
  isEmployer = false,
  onReview,
  onEdit,
}) {
  const [comment, setComment] = useState('')
  const [showReviewInput, setShowReviewInput] = useState(false)
  const isPending = timesheet.status === 'pending'

  const handleAction = (status) => {
    onReview(timesheet.id, status, comment)
    setShowReviewInput(false)
    setComment('')
  }

  const jobTitle = timesheet.application?.job?.title || 'Campus Role'
  const studentName = timesheet.student?.full_name || 'Student'
  const hasShiftTiming = timesheet.start_time && timesheet.end_time

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <span className="text-xs font-semibold text-blue-600 block">
            {isEmployer ? studentName : jobTitle}
          </span>
          <h4 className="text-sm font-bold text-slate-800">
            {isEmployer ? jobTitle : `Work on ${formatDate(timesheet.work_date)}`}
          </h4>
        </div>
        <div className="flex items-center gap-3">
          <Badge status={timesheet.status} />
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
            <Clock className="w-4 h-4 text-slate-500" />
            {formatHours(timesheet.hours)}
          </div>
        </div>
      </div>

      {/* Shift Time Badging (Start Time – End Time) */}
      <div className="my-2.5 p-2.5 rounded-lg bg-blue-50/60 border border-blue-100 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 font-semibold text-blue-950">
          <Clock className="w-3.5 h-3.5 text-blue-600" />
          {hasShiftTiming ? (
            <span>
              Shift Hours: <span className="text-blue-700">{formatTime(timesheet.start_time)}</span> &ndash;{' '}
              <span className="text-blue-700">{formatTime(timesheet.end_time)}</span>
            </span>
          ) : (
            <span>Logged Hours: {formatHours(timesheet.hours)}</span>
          )}
        </div>
        <div className="flex items-center gap-1 text-slate-500 font-medium">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>{formatDate(timesheet.work_date)}</span>
        </div>
      </div>

      {/* Task Description */}
      <div className="my-3 text-xs text-slate-700">
        <p className="font-semibold text-slate-900 mb-1">Tasks Completed During Shift:</p>
        <p className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed whitespace-pre-wrap">
          {timesheet.task}
        </p>
      </div>

      {/* Supervisor Comment (if any) */}
      {timesheet.supervisor_comment && (
        <div className="my-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
          <MessageSquare className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Supervisor Feedback:</span> {timesheet.supervisor_comment}
          </div>
        </div>
      )}

      {/* Footer Info / Actions */}
      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
        <div className="text-[11px] text-slate-400">
          {isEmployer && timesheet.student?.department && (
            <span>Degree / Program: {timesheet.student.department}</span>
          )}
        </div>

        {/* Student pending edit button */}
        {!isEmployer && isPending && onEdit && (
          <button
            type="button"
            onClick={() => onEdit(timesheet)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 self-end"
          >
            <Edit2 className="w-3.5 h-3.5" />
            Edit Shift Entry
          </button>
        )}

        {/* Employer Review Controls */}
        {isEmployer && isPending && (
          <div className="flex flex-col gap-2 w-full sm:w-auto">
            {!showReviewInput ? (
              <div className="flex items-center gap-2 self-end">
                <button
                  type="button"
                  onClick={() => setShowReviewInput(true)}
                  className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded hover:bg-slate-50"
                >
                  Add Comment
                </button>
                <button
                  type="button"
                  onClick={() => handleAction('approved')}
                  className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                >
                  <Check className="w-3.5 h-3.5" />
                  Approve Shift
                </button>
                <button
                  type="button"
                  onClick={() => handleAction('rejected')}
                  className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200"
                >
                  <X className="w-3.5 h-3.5" />
                  Reject
                </button>
              </div>
            ) : (
              <div className="space-y-2 mt-2 w-full">
                <input
                  type="text"
                  placeholder="Optional supervisor comment for student worker..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReviewInput(false)}
                    className="text-xs text-slate-500 hover:text-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction('approved')}
                    className="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction('rejected')}
                    className="px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded"
                  >
                    Reject
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
