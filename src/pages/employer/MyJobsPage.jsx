import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useJobs } from '../../hooks/useJobs'
import JobCard from '../../components/jobs/JobCard'
import Modal from '../../components/ui/Modal'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { Plus, Trash2, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function MyJobsPage() {
  const { jobs, fetchEmployerJobs, updateJob, deleteJob, loading } = useJobs()
  const navigate = useNavigate()
  const [jobToDelete, setJobToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    fetchEmployerJobs()
  }, [fetchEmployerJobs])

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open'
    try {
      await updateJob(job.id, { status: nextStatus })
      toast.success(`Job marked as ${nextStatus}`)
      fetchEmployerJobs()
    } catch (err) {
      toast.error('Failed to update job status')
    }
  }

  const handleDeleteConfirm = async () => {
    if (!jobToDelete) return
    setDeleting(true)
    try {
      await deleteJob(jobToDelete.id)
      toast.success('Job posting deleted')
      setJobToDelete(null)
    } catch (err) {
      toast.error(err.message || 'Failed to delete job')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            My Job Postings
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Create and maintain your department's part-time openings.
          </p>
        </div>

        <Link
          to="/employer/jobs/new"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Post a New Job
        </Link>
      </div>

      {/* Job Grid */}
      {loading && jobs.length === 0 ? (
        <LoadingSpinner message="Loading your job postings..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No job postings yet"
          description="You haven't created any on-campus positions yet. Post your first opening to begin recruiting student workers."
          actionText="Post Your First Job"
          onAction={() => navigate('/employer/jobs/new')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              isEmployer={true}
              onEdit={() => navigate(`/employer/jobs/${job.id}/edit`)}
              onDelete={() => setJobToDelete(job)}
              onToggleStatus={handleToggleStatus}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!jobToDelete}
        onClose={() => setJobToDelete(null)}
        title="Delete Job Posting"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Are you sure you want to permanently delete this job?</p>
              <p className="mt-1">
                This will delete "{jobToDelete?.title}" and any associated student applications and timesheets.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setJobToDelete(null)}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleDeleteConfirm}
              className="px-5 py-2 text-sm font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
            >
              {deleting ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
