import React from 'react'
import { Link } from 'react-router-dom'
import {
  Building,
  DollarSign,
  Clock,
  Users,
  Calendar,
  AlertTriangle,
  ArrowRight,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
} from 'lucide-react'
import Badge from '../ui/Badge'
import { formatCurrency, formatDate, getDaysRemaining } from '../../utils/helpers'

export default function JobCard({
  job,
  isEmployer = false,
  onApply,
  onEdit,
  onDelete,
  onToggleStatus,
  hasApplied = false,
  applicationStatus = null,
}) {
  const daysLeft = getDaysRemaining(job.deadline)
  const isExpired = daysLeft < 0

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
      <div>
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-md mb-2">
              <Building className="w-3.5 h-3.5" />
              {job.department}
            </span>
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
              <Link to={`/jobs/${job.id}`}>{job.title}</Link>
            </h3>
          </div>
          <Badge status={job.status} />
        </div>

        {/* Description snippet */}
        <p className="text-sm text-slate-600 line-clamp-2 mb-3 leading-relaxed">
          {job.description}
        </p>

        {/* Designated Shift Timings (if specified) */}
        {job.shift_timings && (
          <div className="flex items-center gap-1.5 text-xs text-blue-800 bg-blue-50/70 px-2.5 py-1.5 rounded-lg mb-3 font-medium">
            <Clock className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
            <span className="truncate">Shifts: {job.shift_timings}</span>
          </div>
        )}

        {/* Key Attributes Grid */}
        <div className="grid grid-cols-2 gap-2.5 py-3 border-y border-slate-100 text-xs text-slate-600 mb-4">
          <div className="flex items-center gap-1.5 font-medium text-slate-800">
            <DollarSign className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{formatCurrency(job.hourly_pay)} / hr</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span>{job.hours_per_week} hrs / wk</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span>{job.days_per_week || '3 days / wk'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span>{job.openings} opening{job.openings > 1 ? 's' : ''}</span>
          </div>
        </div>

        {/* Working Days Chips */}
        {job.working_days && job.working_days.length > 0 && (
          <div className="flex items-center gap-1 mb-3 text-[11px] text-slate-500">
            <span className="font-semibold text-slate-700">Days:</span>
            <div className="flex gap-1 flex-wrap">
              {job.working_days.map(d => (
                <span key={d} className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px]">
                  {d}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Deadline Urgency Tag */}
        {daysLeft >= 0 && daysLeft <= 5 && job.status === 'open' && (
          <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md mb-3 font-medium">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
            <span>Only {daysLeft === 0 ? 'today' : `${daysLeft} day${daysLeft > 1 ? 's' : ''}`} left to apply!</span>
          </div>
        )}

        {/* Skills Tags */}
        {job.skills && job.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {job.skills.map((skill, idx) => (
              <span
                key={idx}
                className="text-[11px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="pt-2">
        {isEmployer ? (
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <Link
              to={`/employer/jobs/${job.id}/applicants`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              Applicants
              {job.applications && (
                <span className="ml-1 bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded-full">
                  {job.applications.length}
                </span>
              )}
            </Link>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onToggleStatus && onToggleStatus(job)}
                className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded"
                title={job.status === 'open' ? 'Close Job' : 'Reopen Job'}
              >
                {job.status === 'open' ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4 text-emerald-600" />}
              </button>
              <button
                type="button"
                onClick={() => onEdit && onEdit(job)}
                className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                title="Edit Job"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete && onDelete(job.id)}
                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded"
                title="Delete Job"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <Link
              to={`/jobs/${job.id}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Details
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            {applicationStatus === 'rejected' ? (
              <span
                className="text-xs font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200"
                title="Your previous application was rejected/released. Ineligible to reapply."
              >
                Ineligible (Rejected)
              </span>
            ) : applicationStatus === 'confirmed' ? (
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                Hired
              </span>
            ) : applicationStatus === 'shortlisted' ? (
              <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                Shortlisted
              </span>
            ) : hasApplied || applicationStatus === 'applied' ? (
              <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                Applied
              </span>
            ) : job.status === 'closed' || isExpired ? (
              <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                Closed
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onApply && onApply(job)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 rounded-lg shadow-sm transition-colors"
              >
                Apply Now
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
