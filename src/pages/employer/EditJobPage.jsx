import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useJobs } from '../../hooks/useJobs'
import JobForm from '../../components/jobs/JobForm'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import { ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

export default function EditJobPage() {
  const { id } = useParams()
  const { currentJob, fetchJobById, updateJob, loading: fetching } = useJobs()
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (id) {
      fetchJobById(id)
    }
  }, [id, fetchJobById])

  const handleSubmit = async (formData) => {
    setSaving(true)
    try {
      await updateJob(id, formData)
      toast.success('Job posting updated!')
      navigate('/employer/jobs')
    } catch (err) {
      toast.error(err.message || 'Failed to update job')
    } finally {
      setSaving(false)
    }
  }

  if (fetching || !currentJob) {
    return <LoadingSpinner message="Loading job posting..." />
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link
        to="/employer/jobs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to my postings
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="mb-6 pb-4 border-b border-slate-100">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Edit Job: {currentJob.title}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Update role descriptions, deadlines, hourly rates, or close the position.
          </p>
        </div>

        <JobForm
          initialData={currentJob}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/employer/jobs')}
          loading={saving}
        />
      </div>
    </div>
  )
}
