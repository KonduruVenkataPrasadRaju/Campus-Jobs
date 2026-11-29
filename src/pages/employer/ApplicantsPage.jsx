import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useJobs } from '../../hooks/useJobs'
import { useApplications } from '../../hooks/useApplications'
import ApplicationCard from '../../components/applications/ApplicationCard'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { ArrowLeft, Users, CheckCircle, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ApplicantsPage() {
  const { id } = useParams()
  const { currentJob, fetchJobById, loading: jobLoading } = useJobs()
  const { applications, fetchJobApplications, updateApplicationStatus, loading: appsLoading } = useApplications()
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    if (id) {
      fetchJobById(id)
      fetchJobApplications(id)
    }
  }, [id, fetchJobById, fetchJobApplications])

  const confirmedCount = applications.filter(a => a.status === 'confirmed').length
  const openings = currentJob?.openings || 1
  const isPositionFull = confirmedCount >= openings

  const handleStatusChange = async (appId, newStatus) => {
    if (newStatus === 'confirmed' && isPositionFull) {
      toast.error(`Cannot confirm: Opening limit of ${openings} has been reached!`)
      return
    }

    try {
      await updateApplicationStatus(appId, newStatus)
      toast.success(`Application status updated to ${newStatus}`)
      fetchJobApplications(id)
    } catch (err) {
      toast.error(err.message || 'Failed to update status')
    }
  }

  const tabs = [
    { id: 'all', label: 'All Applicants', count: applications.length },
    { id: 'applied', label: 'Applied', count: applications.filter(a => a.status === 'applied').length },
    { id: 'shortlisted', label: 'Shortlisted', count: applications.filter(a => a.status === 'shortlisted').length },
    { id: 'confirmed', label: 'Confirmed', count: confirmedCount },
    { id: 'rejected', label: 'Rejected', count: applications.filter(a => a.status === 'rejected').length },
  ]

  const filtered = activeTab === 'all'
    ? applications
    : applications.filter(a => a.status === activeTab)

  if (jobLoading || !currentJob) {
    return <LoadingSpinner message="Loading job details..." />
  }

  return (
    <div className="space-y-6">
      <Link
        to="/employer/jobs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to my postings
      </Link>

      {/* Job Header & Capacity Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider block">
            {currentJob.department}
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-0.5">
            Applicants: {currentJob.title}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            ${currentJob.hourly_pay}/hr • {currentJob.hours_per_week} hrs/week
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3">
            <Users className="w-5 h-5 text-slate-500" />
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Hiring Capacity</p>
              <p className="text-sm font-bold text-slate-900">
                {confirmedCount} of {openings} Openings Filled
              </p>
            </div>
          </div>

          {isPositionFull ? (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              Position Filled
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg">
              {openings - confirmedCount} Remaining
            </span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2 pb-px overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                activeTab === tab.id
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Applicants List */}
      {appsLoading ? (
        <LoadingSpinner message="Loading candidates..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={`No ${activeTab === 'all' ? '' : activeTab} applicants`}
          description={
            activeTab === 'all'
              ? 'No students have applied to this role yet.'
              : `There are currently no candidates marked as "${activeTab}".`
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              isEmployer={true}
              onStatusChange={handleStatusChange}
              isPositionFull={isPositionFull}
            />
          ))}
        </div>
      )}
    </div>
  )
}
