import React, { useEffect, useState } from 'react'
import { useJobs } from '../../hooks/useJobs'
import { useApplications } from '../../hooks/useApplications'
import { useAuth } from '../../context/AuthContext'
import JobCard from '../../components/jobs/JobCard'
import JobFilters from '../../components/jobs/JobFilters'
import Modal from '../../components/ui/Modal'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import {
  Upload,
  FileText,
  Phone,
  Mail,
  AlertCircle,
  X,
  CheckCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function BrowseJobsPage() {
  const { jobs, loading: jobsLoading, fetchJobs } = useJobs()
  const { applications, fetchStudentApplications, applyToJob } = useApplications()
  const { profile, user } = useAuth()

  const [filters, setFilters] = useState({
    search: '',
    department: 'all',
    minPay: '',
    maxPay: '',
    maxHours: '',
    sortBy: 'newest',
  })

  // Apply modal form state
  const [selectedJob, setSelectedJob] = useState(null)
  const [coverNote, setCoverNote] = useState('')
  const [phone, setPhone] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [cvFile, setCvFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchJobs(filters)
    fetchStudentApplications()
  }, [filters, fetchJobs, fetchStudentApplications])

  const appliedStatusMap = new Map(applications.map(a => [a.job_id, a.status]))

  const handleApplyClick = (job) => {
    const status = appliedStatusMap.get(job.id)
    if (status === 'rejected') {
      toast.error('You cannot reapply for this position: your previous application was rejected or employment concluded.')
      return
    }
    if (status) {
      toast.error('You have already submitted an application for this position.')
      return
    }

    setSelectedJob(job)
    setCoverNote('')
    setPhone(profile?.phone || '')
    setContactEmail(user?.email || '')
    setCvFile(null)
  }

  // Handle CV file selection & convert to base64 data URL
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

  const handleModalSubmit = async (e) => {
    e.preventDefault()
    if (!selectedJob) return
    if (!phone.trim()) {
      toast.error('Please provide a valid contact phone number.')
      return
    }
    if (!cvFile) {
      toast.error('Please upload your CV / Resume (PDF or DOCX).')
      return
    }

    setSubmitting(true)
    try {
      await applyToJob({
        jobId: selectedJob.id,
        coverNote,
        phone,
        contactEmail,
        resumeUrl: cvFile.dataUrl,
        resumeName: cvFile.name,
      })
      toast.success(`Application submitted for ${selectedJob.title}!`)
      setSelectedJob(null)
      fetchStudentApplications()
    } catch (err) {
      toast.error(err.message || 'Failed to apply')
    } finally {
      setSubmitting(false)
    }
  }

  const handleResetFilters = () => {
    setFilters({
      search: '',
      department: 'all',
      minPay: '',
      maxPay: '',
      maxHours: '',
      sortBy: 'newest',
    })
  }

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Browse On-Campus Jobs
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Explore flexible part-time positions across university departments, academic labs, and student facilities.
        </p>
      </div>

      {/* Filter Toolbar */}
      <JobFilters
        filters={filters}
        onFilterChange={setFilters}
        onReset={handleResetFilters}
      />

      {/* Job Grid / States */}
      {jobsLoading && jobs.length === 0 ? (
        <LoadingSpinner message="Searching open jobs..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No jobs match your criteria"
          description="Try relaxing your search terms, removing filters, or resetting the filter options."
          actionText="Reset All Filters"
          onAction={handleResetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              isEmployer={false}
              hasApplied={appliedStatusMap.has(job.id)}
              applicationStatus={appliedStatusMap.get(job.id)}
              onApply={handleApplyClick}
            />
          ))}
        </div>
      )}

      {/* Enhanced Apply Modal (Cover Note + Phone + Working Email + CV Upload) */}
      <Modal
        isOpen={!!selectedJob}
        onClose={() => setSelectedJob(null)}
        title={selectedJob ? `Apply: ${selectedJob.title}` : 'Apply for Job'}
        maxWidth="max-w-xl"
      >
        {selectedJob && (
          <form onSubmit={handleModalSubmit} className="space-y-4">
            <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900">
              <p className="font-bold text-sm text-blue-950">{selectedJob.title}</p>
              <p className="font-medium text-blue-800 mt-0.5">{selectedJob.department}</p>
              <p className="mt-1 font-semibold text-emerald-700">
                ${selectedJob.hourly_pay}/hr • {selectedJob.hours_per_week} hrs/wk • {selectedJob.openings} opening(s)
              </p>
            </div>

            {/* Working Email & Phone Number */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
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
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* CV / Resume File Upload */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Upload CV / Resume (PDF or DOCX) *
              </label>

              {!cvFile ? (
                <label className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50/50 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-colors group">
                  <Upload className="w-6 h-6 text-slate-400 group-hover:text-blue-600 mb-1" />
                  <span className="text-xs font-semibold text-slate-700 group-hover:text-blue-700">
                    Click to browse or drop your CV here
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5">
                    Supports PDF, DOC, DOCX up to 5MB
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 line-clamp-1">{cvFile.name}</p>
                      <p className="text-[10px] text-slate-500">{cvFile.size}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCvFile(null)}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded"
                    title="Remove attached CV"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Cover Note */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cover Note / Why are you interested in this position? *
              </label>
              <textarea
                rows={3}
                required
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                placeholder="State your relevant experience, current course schedule flexibility, and why you are a great match..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
              >
                {submitting ? 'Submitting Application...' : 'Submit Application & CV'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  )
}
