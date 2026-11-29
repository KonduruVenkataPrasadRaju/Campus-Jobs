import React, { useState } from 'react'
import { Plus, X, Clock, Calendar, Sparkles } from 'lucide-react'

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const DAYS_PRESETS = [
  '2-3 days / week',
  '3 days / week',
  '3-4 days / week',
  '4-5 days / week',
  'Flexible (Between Classes)',
]

export default function JobForm({ initialData = null, onSubmit, loading = false, onCancel }) {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    department: initialData?.department || '',
    description: initialData?.description || '',
    hourly_pay: initialData?.hourly_pay || '',
    hours_per_week: initialData?.hours_per_week || '',
    days_per_week: initialData?.days_per_week || '3 days / week',
    working_days: initialData?.working_days || ['Mon', 'Wed', 'Fri'],
    openings: initialData?.openings || 1,
    deadline: initialData?.deadline || '',
    shift_timings: initialData?.shift_timings || '',
    skills: initialData?.skills || [],
    status: initialData?.status || 'open',
  })

  const [skillInput, setSkillInput] = useState('')
  const [errors, setErrors] = useState({})

  const SHIFT_PRESETS = [
    '🌅 Morning (8:30 AM - 12:30 PM)',
    '☀️ Afternoon (1:00 PM - 5:00 PM)',
    '🌙 Evening (5:00 PM - 9:00 PM)',
    '🔄 Flexible / Between Classes',
  ]

  const handleApplyPreset = (preset) => {
    setFormData(prev => {
      if (!prev.shift_timings) return { ...prev, shift_timings: preset }
      if (prev.shift_timings.includes(preset)) return prev
      return { ...prev, shift_timings: `${prev.shift_timings}; ${preset}` }
    })
  }

  const toggleWorkingDay = (day) => {
    setFormData(prev => {
      const exists = prev.working_days.includes(day)
      const next = exists
        ? prev.working_days.filter(d => d !== day)
        : [...prev.working_days, day]
      return { ...prev, working_days: next }
    })
  }

  const validate = () => {
    const errs = {}
    if (!formData.title.trim()) errs.title = 'Job title is required'
    if (!formData.department.trim()) errs.department = 'Department is required'
    if (!formData.description.trim() || formData.description.length < 30) {
      errs.description = 'Please provide a detailed description (at least 30 characters)'
    }
    if (!formData.hourly_pay || parseFloat(formData.hourly_pay) <= 0) {
      errs.hourly_pay = 'Hourly pay must be greater than $0'
    }
    if (
      !formData.hours_per_week ||
      parseInt(formData.hours_per_week, 10) < 1 ||
      parseInt(formData.hours_per_week, 10) > 40
    ) {
      errs.hours_per_week = 'Hours per week must be between 1 and 40'
    }
    if (!formData.openings || parseInt(formData.openings, 10) < 1) {
      errs.openings = 'Openings must be at least 1'
    }
    if (!formData.deadline) {
      errs.deadline = 'Application deadline is required'
    } else {
      const today = new Date().toISOString().split('T')[0]
      if (formData.deadline < today) {
        errs.deadline = 'Deadline cannot be in the past'
      }
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      ...formData,
      hourly_pay: parseFloat(formData.hourly_pay),
      hours_per_week: parseInt(formData.hours_per_week, 10),
      openings: parseInt(formData.openings, 10),
    })
  }

  const addSkill = () => {
    const trimmed = skillInput.trim()
    if (trimmed && !formData.skills.includes(trimmed)) {
      setFormData(prev => ({ ...prev, skills: [...prev.skills, trimmed] }))
      setSkillInput('')
    }
  }

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skillToRemove),
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Title */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Job Title *
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="e.g. Student Research Assistant, Library Desk Attendant"
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        {errors.title && <p className="text-xs text-rose-600 mt-1">{errors.title}</p>}
      </div>

      {/* Department */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Department / Office *
        </label>
        <input
          type="text"
          value={formData.department}
          onChange={(e) => setFormData({ ...formData, department: e.target.value })}
          placeholder="e.g. University Library, School of Computing, Athletics & Recreation"
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        {errors.department && <p className="text-xs text-rose-600 mt-1">{errors.department}</p>}
      </div>

      {/* Shift Timings & Schedule */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
        <label className="block text-xs font-bold text-slate-900 flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-blue-600" />
          Designated Shift Timings (Pre-specified for Students)
        </label>
        <input
          type="text"
          value={formData.shift_timings}
          onChange={(e) => setFormData({ ...formData, shift_timings: e.target.value })}
          placeholder="e.g. Morning Shift: 9:00 AM - 1:00 PM; Afternoon: 1:30 PM - 5:30 PM"
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-medium"
        />
        <div className="flex flex-wrap gap-2 pt-1">
          {SHIFT_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-slate-700 hover:text-blue-700 transition-colors shadow-2xs"
            >
              + {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Weekly Work Commitment: Hours & Days per Week */}
      <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 space-y-3">
        <h4 className="text-xs font-bold text-blue-950 uppercase tracking-wider flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-blue-600" />
          Weekly Work Commitment (How much student works per week)
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Hours Per Week */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Hours Per Week *
            </label>
            <input
              type="number"
              min="1"
              max="40"
              value={formData.hours_per_week}
              onChange={(e) => setFormData({ ...formData, hours_per_week: e.target.value })}
              placeholder="e.g. 12 or 15 or 20"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-medium"
            />
            {errors.hours_per_week && (
              <p className="text-xs text-rose-600 mt-1">{errors.hours_per_week}</p>
            )}
          </div>

          {/* Days Per Week */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Working Days Per Week *
            </label>
            <input
              type="text"
              value={formData.days_per_week}
              onChange={(e) => setFormData({ ...formData, days_per_week: e.target.value })}
              placeholder="e.g. 3 days / week or 2-3 days / week"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-medium"
            />
          </div>
        </div>

        {/* Days of Week Selection */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
            Expected Working Days (Click to select/unselect):
          </label>
          <div className="flex flex-wrap gap-1.5">
            {DAYS_OF_WEEK.map((day) => {
              const selected = formData.working_days.includes(day)
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleWorkingDay(day)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg border transition-all ${
                    selected
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
                  }`}
                >
                  {day}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Job Description & Responsibilities *
        </label>
        <textarea
          rows={4}
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Detail the daily duties, equipment used, and supervisor expectations..."
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
        {errors.description && <p className="text-xs text-rose-600 mt-1">{errors.description}</p>}
      </div>

      {/* Numbers Grid: Pay & Openings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Hourly Pay ($) *
          </label>
          <input
            type="number"
            step="0.25"
            min="0"
            value={formData.hourly_pay}
            onChange={(e) => setFormData({ ...formData, hourly_pay: e.target.value })}
            placeholder="6.00"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          {errors.hourly_pay && <p className="text-xs text-rose-600 mt-1">{errors.hourly_pay}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Available Openings *
          </label>
          <input
            type="number"
            min="1"
            value={formData.openings}
            onChange={(e) => setFormData({ ...formData, openings: e.target.value })}
            placeholder="2"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          {errors.openings && <p className="text-xs text-rose-600 mt-1">{errors.openings}</p>}
        </div>
      </div>

      {/* Deadline & Status */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Application Deadline *
          </label>
          <input
            type="date"
            value={formData.deadline}
            onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          {errors.deadline && <p className="text-xs text-rose-600 mt-1">{errors.deadline}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Listing Status
          </label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
          >
            <option value="open">Open (Accepting Applications)</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Desired Skills */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Desired Skills / Tags
        </label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addSkill()
              }
            }}
            placeholder="e.g. Python, Customer Service, Lab Prep, CPR..."
            className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={addSkill}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
        {formData.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {formData.skills.map((skill, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="hover:text-rose-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
        >
          {loading ? 'Saving...' : initialData ? 'Update Job' : 'Post Job'}
        </button>
      </div>
    </form>
  )
}
