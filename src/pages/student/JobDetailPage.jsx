import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useJobs } from '../../hooks/useJobs'
import { useApplications } from '../../hooks/useApplications'
import { useAuth } from '../../context/AuthContext'
import {
  Building,
  DollarSign,
  Clock,
  Users,
  Calendar,
  ArrowLeft,
  CheckCircle,
  XCircle,
  Ban,
  AlertCircle,
  Upload,
  FileText,
  Phone,
  Mail,
  X,
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { formatCurrency, formatDate, getDaysRemaining } from '../../utils/helpers'
import toast from 'react-hot-toast'

export default function JobDetailPage() {
  const { id } = useParams()
  const { currentJob, fetchJobById, loading: jobLoading } = useJobs()
  const { applications, fetchStudentApplications, applyToJob } = useApplications()
  const { profile, user } = useAuth()

  const [coverNote, setCoverNote] = useState('')
  const [phone, setPhone] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [cvFile, setCvFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (id) {
      fetchJobById(id)
      fetchStudentApplications()
    }
  }, [id, fetchJobById, fetchStudentApplications])

  useEffect(() => {
    if (profile?.phone) setPhone(profile.phone)
    if (user?.email) setContactEmail(user.email)
  }, [profile, user])

  const existingApp = applications.find(a => a.job_id === id)
  const isEmployer = profile?.role === 'employer'

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be under 5MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setCvFile({
        name: file.name,
        size: (file.size / 1024).toFixed(0) + ' KB',
        dataUrl: reader.result,
      })
    }
    reader.readAsDataURL(file)
  }

  const handleApply = async (e) => {
    e.preventDefault()
    if (existingApp?.status === 'rejected') {
      toast.error('You cannot reapply for this position: your previous application was rejected or employment was concluded.')
      return
    }
    if (existingApp) {
      toast.error('You have already applied for this position.')
      return
    }
    if (!phone.trim()) {
      toast.error('Please provide a contact phone number.')
      return
    }
    if (!cvFile) {
      toast.error('Please upload your CV / Resume (PDF or DOCX).')
      return
    }
    if (!coverNote.trim()) {
      toast.error('Please include a brief note explaining your qualifications.')
      return
    }

    setSubmitting(true)
    try {
      await applyToJob({
        jobId: id,
        coverNote,
        phone,
        contactEmail,
        resumeUrl: cvFile.dataUrl,
        resumeName: cvFile.name,
      })
      toast.success('Your application and CV have been submitted!')
      fetchStudentApplications()
    } catch (err) {
      toast.error(err.message || 'Failed to submit application')
    } finally {
      setSubmitting(false)
    }
  }

  if (jobLoading || !currentJob) {
    return <LoadingSpinner message="Loading job posting details..." />
  }

  const daysLeft = getDaysRemaining(currentJob.deadline)
  const isExpired = daysLeft < 0

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to all jobs
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md mb-2">
              <Building className="w-4 h-4" />
              {currentJob.department}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {currentJob.title}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Posted on {formatDate(currentJob.created_at)} • Supervisor:{' '}
              {currentJob.employer?.full_name || 'Department Supervisor'}
            </p>
          </div>
          <Badge status={currentJob.status} />
        </div>

        {/* Quick Attributes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-slate-100 text-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Hourly Pay</p>
              <p className="font-bold text-slate-900">{formatCurrency(currentJob.hourly_pay)} / hr</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Weekly Hours</p>
              <p className="font-bold text-slate-900">{currentJob.hours_per_week} hrs / wk</p>
              <span className="text-[10px] text-blue-700 font-semibold">{currentJob.days_per_week || '3 days / wk'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Openings</p>
              <p className="font-bold text-slate-900">{currentJob.openings} position(s)</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Deadline</p>
              <p className="font-bold text-slate-900">{formatDate(currentJob.deadline)}</p>
            </div>
          </div>
        </div>

        {/* Full Description */}
        <div className="py-6 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900 mb-2">Role Overview & Responsibilities</h2>
          <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
            {currentJob.description}
          </div>
        </div>

        {/* Designated Shift Timings Schedule */}
        {(currentJob.shift_timings || currentJob.working_days?.length > 0) && (
          <div className="py-5 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              Available Shift Timings & Weekly Work Schedule
            </h2>
            <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-xl space-y-2 text-xs text-blue-950 font-medium leading-relaxed">
              {currentJob.shift_timings && (
                <p><span className="font-bold text-blue-900">Shift Timings:</span> {currentJob.shift_timings}</p>
              )}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-blue-900">Working Days Commitment:</span>
                <span>{currentJob.days_per_week || '3 days / week'}</span>
                {currentJob.working_days?.length > 0 && (
                  <div className="flex gap-1 ml-2">
                    {currentJob.working_days.map(d => (
                      <span key={d} className="px-2 py-0.5 rounded bg-blue-600 text-white font-bold text-[10px]">
                        {d}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Skills Tag Cloud */}
        {currentJob.skills && currentJob.skills.length > 0 && (
          <div className="py-6 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900 mb-2">Desired Skills & Qualifications</h2>
            <div className="flex flex-wrap gap-2">
              {currentJob.skills.map((skill, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Application Form with Phone, Email, and CV Upload */}
        <div className="pt-6">
          {existingApp ? (
            existingApp.status === 'rejected' ? (
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-5 flex items-start gap-3.5 shadow-sm">
                <Ban className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-rose-900">
                    Application Concluded &bull; Ineligible to Reapply
                  </h4>
                  <p className="text-xs text-rose-800 mt-1 leading-relaxed">
                    Your previous application for this position was not selected or your employment was concluded by the department. Under university campus employment policy, you cannot reapply for this same job role even if the application posting is currently open.
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <Link
                      to="/applications"
                      className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 hover:text-rose-900 hover:underline"
                    >
                      View in My Applications &rarr;
                    </Link>
                    <Link
                      to="/jobs"
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900 hover:underline"
                    >
                      Browse other available campus jobs &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            ) : existingApp.status === 'confirmed' ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex items-start gap-3.5 shadow-sm">
                <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-emerald-900">
                    Confirmed Active Worker
                  </h4>
                  <p className="text-xs text-emerald-800 mt-1">
                    You have been hired for this on-campus role! Log your shifts and record your hours in your Timesheets portal.
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <Link
                      to="/timesheets"
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                    >
                      Go to Timesheets &rarr;
                    </Link>
                    <Link
                      to="/applications"
                      className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:underline"
                    >
                      View Application Details
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-blue-900">
                    You have applied for this position!
                  </h4>
                  <p className="text-xs text-blue-800 mt-1">
                    Current Application Status:{' '}
                    <span className="font-bold uppercase tracking-wider">{existingApp.status}</span>
                  </p>
                  <div className="mt-3">
                    <Link
                      to="/applications"
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
                    >
                      View in My Applications &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            )
          ) : isExpired || currentJob.status === 'closed' ? (
            <div className="p-4 bg-slate-100 text-slate-600 rounded-xl text-xs text-center font-medium">
              This position is closed and no longer accepting candidate applications.
            </div>
          ) : isEmployer ? (
            <div className="p-4 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl text-xs text-center">
              You are logged in as an employer. You cannot apply for student jobs.
            </div>
          ) : (
            <form onSubmit={handleApply} className="space-y-4">
              <h2 className="text-lg font-black text-slate-900">Submit Your Candidate Application</h2>

              {/* Working Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Working Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="student@university.edu"
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Contact Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 234-5678"
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* CV File Upload */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Upload CV / Resume (PDF or DOCX) *
                </label>

                {!cvFile ? (
                  <label className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50/50 rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer transition-colors group">
                    <Upload className="w-7 h-7 text-slate-400 group-hover:text-blue-600 mb-2" />
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700">
                      Click to upload or drag your CV here
                    </span>
                    <span className="text-xs text-slate-400 mt-0.5">
                      PDF, DOC, DOCX up to 5MB
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="p-3.5 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{cvFile.name}</p>
                        <p className="text-xs text-slate-500">{cvFile.size}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCvFile(null)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                      title="Remove attached CV"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Cover Note */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Why are you interested in this position? *
                </label>
                <textarea
                  rows={4}
                  required
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Explain your relevant course skills, lab experience, and how your schedule fits..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
              >
                {submitting ? 'Submitting Application...' : 'Submit Application & Attached CV'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
