import React from 'react'
import { Link } from 'react-router-dom'
import {
  Building,
  Calendar,
  Clock,
  User,
  Check,
  X,
  AlertCircle,
  Phone,
  Mail,
  FileText,
  Download,
} from 'lucide-react'
import Badge from '../ui/Badge'
import { formatDate } from '../../utils/helpers'

export default function ApplicationCard({
  application,
  isEmployer = false,
  onStatusChange,
  isPositionFull = false,
}) {
  const steps = ['applied', 'shortlisted', 'confirmed']
  const currentStatus = application.status

  const handleDownloadCV = () => {
    if (!application.resume_url) return
    const link = document.createElement('a')
    link.href = application.resume_url
    link.download = application.resume_name || 'Student_CV.pdf'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        {isEmployer ? (
          <div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                {application.student?.full_name?.charAt(0) || <User className="w-4 h-4" />}
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  {application.student?.full_name || 'Applicant'}
                </h4>
                <p className="text-xs text-slate-600 font-medium">
                  {application.student?.department && (
                    <span className="text-blue-700 font-semibold">{application.student.department} • </span>
                  )}
                  {application.student?.student_id && `ID: ${application.student.student_id}`}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded mb-1">
              <Building className="w-3.5 h-3.5" />
              {application.job?.department}
            </span>
            <h4 className="text-base font-bold text-slate-900">
              <Link to={`/jobs/${application.job?.id}`} className="hover:text-blue-600">
                {application.job?.title}
              </Link>
            </h4>
          </div>
        )}

        <div className="flex items-center gap-3">
          <Badge status={currentStatus} />
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(application.created_at)}
          </span>
        </div>
      </div>

      {/* Candidate Contact Details (Phone, Email, Attached CV) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 my-3 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700">
        {/* Phone */}
        <div className="flex items-center gap-2">
          <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          {application.phone ? (
            <a href={`tel:${application.phone}`} className="font-semibold text-blue-600 hover:underline">
              {application.phone}
            </a>
          ) : (
            <span className="text-slate-400">Phone not provided</span>
          )}
        </div>

        {/* Email */}
        <div className="flex items-center gap-2">
          <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          {application.contact_email ? (
            <a href={`mailto:${application.contact_email}`} className="font-semibold text-blue-600 hover:underline truncate">
              {application.contact_email}
            </a>
          ) : (
            <span className="text-slate-400">Email not provided</span>
          )}
        </div>

        {/* Attached CV Download */}
        <div className="flex items-center justify-start sm:justify-end">
          {application.resume_url ? (
            <button
              type="button"
              onClick={handleDownloadCV}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              Download CV ({application.resume_name || 'Resume'})
            </button>
          ) : (
            <span className="text-[11px] text-slate-400 italic">No CV file attached</span>
          )}
        </div>
      </div>

      {/* Cover Note */}
      {application.cover_note && (
        <div className="my-2.5 p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed">
          <span className="font-semibold text-slate-900 block mb-1">Cover Note:</span>
          {application.cover_note}
        </div>
      )}

      {/* Student View: Visual Progress Tracker */}
      {!isEmployer && currentStatus !== 'rejected' && (
        <div className="mt-4 pt-3 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-600 mb-2">Application Progress</p>
          <div className="flex items-center justify-between relative max-w-sm">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 -z-0" />
            {steps.map((step, idx) => {
              const isPassed =
                steps.indexOf(currentStatus) >= idx || currentStatus === 'confirmed'
              const isCurrent = currentStatus === step
              return (
                <div key={step} className="flex flex-col items-center z-10">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      isPassed
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border-2 border-slate-300 text-slate-400'
                    }`}
                  >
                    {isPassed ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                  </div>
                  <span
                    className={`text-[11px] capitalize mt-1 ${
                      isCurrent
                        ? 'font-bold text-slate-900'
                        : isPassed
                        ? 'text-slate-600 font-medium'
                        : 'text-slate-400'
                    }`}
                  >
                    {step}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Student View: Rejected Alert */}
      {!isEmployer && currentStatus === 'rejected' && (
        <div className="mt-3 flex items-start gap-2.5 text-xs text-rose-800 bg-rose-50 px-3.5 py-2.5 rounded-lg border border-rose-200">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-rose-900">Application Concluded &bull; Ineligible to Reapply</p>
            <p className="text-[11px] text-rose-700 mt-0.5">
              Your application was not selected or your employment concluded. You cannot reapply for this specific job role even if openings are available.
            </p>
          </div>
        </div>
      )}

      {/* Employer Actions */}
      {isEmployer && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-500">
            {application.student?.skills && application.student.skills.length > 0 && (
              <span>Skills: {application.student.skills.join(', ')}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {currentStatus === 'confirmed' ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Confirmed Active Worker
                </span>
                <Link
                  to="/employer/staff"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                >
                  Manage in Hired Staff &rarr;
                </Link>
              </div>
            ) : (
              <>
                {currentStatus === 'applied' && (
                  <button
                    type="button"
                    onClick={() => onStatusChange(application.id, 'shortlisted')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200 transition-colors"
                  >
                    Shortlist
                  </button>
                )}

                <button
                  type="button"
                  disabled={isPositionFull}
                  onClick={() => onStatusChange(application.id, 'confirmed')}
                  title={isPositionFull ? 'Job openings limit reached' : 'Confirm candidate for job'}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg shadow-sm transition-colors"
                >
                  <Check className="w-3.5 h-3.5" />
                  Confirm Hire
                </button>

                {currentStatus !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => onStatusChange(application.id, 'rejected')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
