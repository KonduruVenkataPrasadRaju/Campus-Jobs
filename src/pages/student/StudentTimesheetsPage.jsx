import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTimesheets } from '../../hooks/useTimesheets'
import { useApplications } from '../../hooks/useApplications'
import TimesheetCard from '../../components/timesheets/TimesheetCard'
import TimesheetForm from '../../components/timesheets/TimesheetForm'
import Modal from '../../components/ui/Modal'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import { Clock, Plus, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function StudentTimesheetsPage() {
  const { timesheets, fetchStudentTimesheets, submitTimesheet, updateTimesheet, loading } = useTimesheets()
  const { applications, fetchStudentApplications } = useApplications()

  const [activeTab, setActiveTab] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTimesheet, setEditingTimesheet] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchStudentTimesheets()
    fetchStudentApplications()
  }, [fetchStudentTimesheets, fetchStudentApplications])

  // Filter for confirmed positions
  const confirmedApplications = applications.filter(a => a.status === 'confirmed')

  const handleCreateSubmit = async (formData) => {
    setSubmitting(true)
    try {
      await submitTimesheet(formData)
      toast.success('Work hours submitted for supervisor approval!')
      setModalOpen(false)
      fetchStudentTimesheets()
    } catch (err) {
      toast.error(err.message || 'Failed to submit timesheet')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditSubmit = async (formData) => {
    if (!editingTimesheet) return
    setSubmitting(true)
    try {
      await updateTimesheet(editingTimesheet.id, formData)
      toast.success('Timesheet entry updated!')
      setEditingTimesheet(null)
      fetchStudentTimesheets()
    } catch (err) {
      toast.error(err.message || 'Failed to update timesheet')
    } finally {
      setSubmitting(false)
    }
  }

  const filtered = activeTab === 'all'
    ? timesheets
    : timesheets.filter(t => t.status === activeTab)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Student Timesheets
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Log your daily work hours for confirmed campus positions and track supervisor sign-offs.
          </p>
        </div>

        {confirmedApplications.length > 0 ? (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Log Work Hours
          </button>
        ) : (
          <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>You need a confirmed job before logging timesheets.</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2 pb-px overflow-x-auto">
        {['all', 'pending', 'approved', 'rejected'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs font-semibold capitalize border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab}
            <span className="ml-1.5 text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full">
              {tab === 'all'
                ? timesheets.length
                : timesheets.filter(t => t.status === tab).length}
            </span>
          </button>
        ))}
      </div>

      {/* Timesheets List */}
      {loading && timesheets.length === 0 ? (
        <LoadingSpinner message="Loading your timesheets..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={`No ${activeTab === 'all' ? '' : activeTab} timesheets recorded`}
          description={
            confirmedApplications.length === 0
              ? 'Apply for campus roles to get confirmed and start logging hours.'
              : 'Click "Log Work Hours" above to submit hours for your shift.'
          }
          actionText={confirmedApplications.length > 0 ? 'Log Work Hours' : 'Browse Open Jobs'}
          onAction={() =>
            confirmedApplications.length > 0 ? setModalOpen(true) : window.location.assign('/jobs')
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((timesheet) => (
            <TimesheetCard
              key={timesheet.id}
              timesheet={timesheet}
              isEmployer={false}
              onEdit={(ts) => setEditingTimesheet(ts)}
            />
          ))}
        </div>
      )}

      {/* New Timesheet Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Log Work Hours"
      >
        <TimesheetForm
          confirmedApplications={confirmedApplications}
          onSubmit={handleCreateSubmit}
          onCancel={() => setModalOpen(false)}
          loading={submitting}
        />
      </Modal>

      {/* Edit Timesheet Modal */}
      <Modal
        isOpen={!!editingTimesheet}
        onClose={() => setEditingTimesheet(null)}
        title="Edit Pending Timesheet"
      >
        {editingTimesheet && (
          <TimesheetForm
            confirmedApplications={confirmedApplications}
            initialData={editingTimesheet}
            onSubmit={handleEditSubmit}
            onCancel={() => setEditingTimesheet(null)}
            loading={submitting}
          />
        )}
      </Modal>
    </div>
  )
}
