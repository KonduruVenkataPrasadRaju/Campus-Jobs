import React, { useState, useEffect } from 'react'
import { Clock, Calendar, AlertCircle } from 'lucide-react'

export default function TimesheetForm({
  confirmedApplications = [],
  initialData = null,
  onSubmit,
  onCancel,
  loading = false,
}) {
  const [formData, setFormData] = useState({
    applicationId: initialData?.application_id || confirmedApplications[0]?.id || '',
    workDate: initialData?.work_date || new Date().toISOString().split('T')[0],
    startTime: initialData?.start_time || '09:00',
    endTime: initialData?.end_time || '13:00',
    hours: initialData?.hours || '4.0',
    task: initialData?.task || '',
  })
  const [errors, setErrors] = useState({})

  // Automatically calculate hours when start time or end time changes
  const calculateHours = (start, end) => {
    if (!start || !end) return
    const [startH, startM] = start.split(':').map(Number)
    const [endH, endM] = end.split(':').map(Number)
    let diffMinutes = endH * 60 + endM - (startH * 60 + startM)
    if (diffMinutes < 0) {
      // Handles overnight shift if any
      diffMinutes += 24 * 60
    }
    const computed = Math.round((diffMinutes / 60) * 100) / 100
    if (computed > 0) {
      setFormData(prev => ({ ...prev, hours: computed.toString() }))
    }
  }

  const handleStartTimeChange = (newStart) => {
    setFormData(prev => ({ ...prev, startTime: newStart }))
    calculateHours(newStart, formData.endTime)
  }

  const handleEndTimeChange = (newEnd) => {
    setFormData(prev => ({ ...prev, endTime: newEnd }))
    calculateHours(formData.startTime, newEnd)
  }

  const selectedApp = confirmedApplications.find(a => a.id === formData.applicationId)

  const validate = () => {
    const errs = {}
    if (!formData.applicationId) errs.applicationId = 'Select a confirmed job'
    if (!formData.workDate) errs.workDate = 'Work date is required'
    const today = new Date().toISOString().split('T')[0]
    if (formData.workDate > today) errs.workDate = 'Work date cannot be in the future'
    if (!formData.startTime) errs.startTime = 'Shift start time is required'
    if (!formData.endTime) errs.endTime = 'Shift end time is required'
    if (
      !formData.hours ||
      parseFloat(formData.hours) <= 0 ||
      parseFloat(formData.hours) > 24
    ) {
      errs.hours = 'Hours worked must be greater than 0'
    }
    if (!formData.task.trim() || formData.task.trim().length < 10) {
      errs.task = 'Please describe the tasks completed (at least 10 characters)'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Confirmed Job Selection */}
      {!initialData && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Confirmed Campus Position *
          </label>
          <select
            value={formData.applicationId}
            onChange={(e) => setFormData({ ...formData, applicationId: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
          >
            {confirmedApplications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.job?.title} ({app.job?.department})
              </option>
            ))}
          </select>
          {errors.applicationId && (
            <p className="text-xs text-rose-600 mt-1">{errors.applicationId}</p>
          )}
        </div>
      )}

      {/* Department Specified Shift Schedule Info Banner */}
      {selectedApp?.job?.shift_timings && (
        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2">
          <Clock className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Department Designated Shift Schedule:</span>
            <p className="text-blue-800 mt-0.5 font-medium">{selectedApp.job.shift_timings}</p>
          </div>
        </div>
      )}

      {/* Date Worked */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Date Worked *
        </label>
        <div className="relative">
          <input
            type="date"
            max={new Date().toISOString().split('T')[0]}
            value={formData.workDate}
            onChange={(e) => setFormData({ ...formData, workDate: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
        {errors.workDate && <p className="text-xs text-rose-600 mt-1">{errors.workDate}</p>}
      </div>

      {/* Shift Start Time & End Time */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            Shift Start Time *
          </label>
          <input
            type="time"
            required
            value={formData.startTime}
            onChange={(e) => handleStartTimeChange(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-medium"
          />
          {errors.startTime && <p className="text-xs text-rose-600 mt-1">{errors.startTime}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
            Shift End Time *
          </label>
          <input
            type="time"
            required
            value={formData.endTime}
            onChange={(e) => handleEndTimeChange(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-medium"
          />
          {errors.endTime && <p className="text-xs text-rose-600 mt-1">{errors.endTime}</p>}
        </div>
      </div>

      {/* Calculated Total Hours */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs font-semibold text-slate-700">
            Total Worked Hours (Auto-calculated) *
          </label>
          <span className="text-[11px] text-blue-600 font-semibold">
            Based on start & end time
          </span>
        </div>
        <input
          type="number"
          step="0.25"
          min="0.25"
          max="24"
          placeholder="e.g. 4.0"
          value={formData.hours}
          onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
          className="w-full px-3 py-2 text-sm font-bold text-slate-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
        />
        {errors.hours && <p className="text-xs text-rose-600 mt-1">{errors.hours}</p>}
      </div>

      {/* Task Summary */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Tasks & Duties Performed *
        </label>
        <textarea
          rows={3}
          value={formData.task}
          onChange={(e) => setFormData({ ...formData, task: e.target.value })}
          placeholder="Describe your shift duties (e.g. Shelved 50 catalog books, assisted 12 students with loan requests)..."
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        {errors.task && <p className="text-xs text-rose-600 mt-1">{errors.task}</p>}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
        >
          {loading ? 'Submitting...' : initialData ? 'Update Timesheet' : 'Submit Hours for Approval'}
        </button>
      </div>
    </form>
  )
}
