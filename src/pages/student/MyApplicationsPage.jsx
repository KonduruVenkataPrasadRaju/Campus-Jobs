import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApplications } from '../../hooks/useApplications'
import ApplicationCard from '../../components/applications/ApplicationCard'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { Search } from 'lucide-react'

export default function MyApplicationsPage() {
  const { applications, fetchStudentApplications, loading } = useApplications()
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    fetchStudentApplications()
  }, [fetchStudentApplications])

  const tabs = [
    { id: 'all', label: 'All Applications', count: applications.length },
    { id: 'applied', label: 'Applied', count: applications.filter(a => a.status === 'applied').length },
    { id: 'shortlisted', label: 'Shortlisted', count: applications.filter(a => a.status === 'shortlisted').length },
    { id: 'confirmed', label: 'Confirmed', count: applications.filter(a => a.status === 'confirmed').length },
    { id: 'rejected', label: 'Rejected', count: applications.filter(a => a.status === 'rejected').length },
  ]

  const filtered = activeTab === 'all'
    ? applications
    : applications.filter(a => a.status === activeTab)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          My Applications
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Review your submitted applications and track hiring status across departments.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2 pb-px">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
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

      {/* Content */}
      {loading && applications.length === 0 ? (
        <LoadingSpinner message="Loading your applications..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={`No ${activeTab === 'all' ? '' : activeTab} applications found`}
          description={
            activeTab === 'all'
              ? "You haven't submitted any job applications yet."
              : `You have no applications with status "${activeTab}".`
          }
          actionText="Browse Available Jobs"
          onAction={() => window.location.assign('/jobs')}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              isEmployer={false}
            />
          ))}
        </div>
      )}
    </div>
  )
}
