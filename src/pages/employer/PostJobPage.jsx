import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useJobs } from '../../hooks/useJobs'
import { useAuth } from '../../context/AuthContext'
import JobForm from '../../components/jobs/JobForm'
import { ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

export default function PostJobPage() {
  const { createJob } = useJobs()
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (formData) => {
    setLoading(true)
    try {
      await createJob(formData)
      toast.success('Job posted successfully!')
      navigate('/employer/jobs')
    } catch (err) {
      toast.error(err.message || 'Failed to create job posting')
    } finally {
      setLoading(false)
    }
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
            Post a New On-Campus Job
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Specify job hours, hourly compensation, opening capacity, and candidate requirements.
          </p>
        </div>

        <JobForm
          initialData={{ department: profile?.department || '' }}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/employer/jobs')}
          loading={loading}
        />
      </div>
    </div>
  )
}
