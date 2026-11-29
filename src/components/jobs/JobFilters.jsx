import React from 'react'
import { Search, Filter, RotateCcw } from 'lucide-react'

const DEPARTMENTS = [
  'All Departments',
  'University Library',
  'IT Services',
  'Athletics & Recreation',
  'Campus Life & Activities',
  'Natural Sciences Dept',
  'School of Computing & IT',
  'Registrar & Student Records',
  'Student Center',
  'Dining Services',
]

export default function JobFilters({ filters, onFilterChange, onReset }) {
  const handleChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value })
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm mb-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 sm:gap-4">
        {/* Search */}
        <div className="md:col-span-2 relative">
          <label htmlFor="search" className="block text-xs font-semibold text-slate-600 mb-1">
            Search Keyword
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="search"
              type="text"
              placeholder="Title, department, keywords..."
              value={filters.search || ''}
              onChange={(e) => handleChange('search', e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Department */}
        <div>
          <label htmlFor="department" className="block text-xs font-semibold text-slate-600 mb-1">
            Department
          </label>
          <select
            id="department"
            value={filters.department || 'all'}
            onChange={(e) => handleChange('department', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept === 'All Departments' ? 'all' : dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {/* Sort By */}
        <div>
          <label htmlFor="sortBy" className="block text-xs font-semibold text-slate-600 mb-1">
            Sort Order
          </label>
          <select
            id="sortBy"
            value={filters.sortBy || 'newest'}
            onChange={(e) => handleChange('sortBy', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="newest">Newest First</option>
            <option value="pay_high">Highest Pay ($/hr)</option>
            <option value="deadline_soon">Soonest Deadline</option>
            <option value="hours_low">Fewest Hours/Wk</option>
          </select>
        </div>
      </div>

      {/* Row 2: Range filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mt-3 pt-3 border-t border-slate-100 items-end">
        <div>
          <label htmlFor="minPay" className="block text-xs font-semibold text-slate-600 mb-1">
            Min Pay ($/hr)
          </label>
          <input
            id="minPay"
            type="number"
            min="0"
            step="0.5"
            placeholder="e.g. 5.00"
            value={filters.minPay || ''}
            onChange={(e) => handleChange('minPay', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label htmlFor="maxHours" className="block text-xs font-semibold text-slate-600 mb-1">
            Max Hours / Week
          </label>
          <input
            id="maxHours"
            type="number"
            min="1"
            max="40"
            placeholder="e.g. 20"
            value={filters.maxHours || ''}
            onChange={(e) => handleChange('maxHours', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        </div>
      </div>
    </div>
  )
}
