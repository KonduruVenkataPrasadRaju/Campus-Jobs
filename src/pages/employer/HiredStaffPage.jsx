import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { useJobs } from '../../hooks/useJobs'
import Modal from '../../components/ui/Modal'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import EmptyState from '../../components/ui/EmptyState'
import {
  Users,
  UserX,
  Phone,
  Mail,
  FileText,
  Download,
  Clock,
  DollarSign,
  Calendar,
  AlertTriangle,
  Briefcase,
  Search,
} from 'lucide-react'
import { formatCurrency, formatHours, formatDate, formatTime } from '../../utils/helpers'
import toast from 'react-hot-toast'

export default function HiredStaffPage() {
  const { user } = useAuth()
  const { jobs, fetchEmployerJobs } = useJobs()

  const [hiredWorkers, setHiredWorkers] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedJobFilter, setSelectedJobFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Termination modal state
  const [workerToTerminate, setWorkerToTerminate] = useState(null)
  const [terminationReason, setTerminationReason] = useState('')
  const [terminating, setTerminating] = useState(false)

  // Fetch all confirmed student applications across all employer jobs
  const fetchHiredStaff = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      // 1. Get employer's job IDs
      const { data: employerJobs, error: jobsErr } = await supabase
        .from('jobs')
        .select('id, title, department, hourly_pay, shift_timings, days_per_week, working_days')
        .eq('employer_id', user.id)

      if (jobsErr) throw jobsErr
      const jobIds = employerJobs?.map(j => j.id) || []

      if (jobIds.length === 0) {
        setHiredWorkers([])
        return
      }

      // 2. Fetch confirmed applications joined with student profile and job
      const { data: apps, error: appsErr } = await supabase
        .from('applications')
        .select(`
          *,
          job:jobs(
            id,
            title,
            department,
            hourly_pay,
            shift_timings,
            days_per_week,
            working_days
          ),
          student:profiles!applications_student_id_fkey(
            id,
            full_name,
            student_id,
            department,
            skills,
            availability,
            phone
          )
        `)
        .in('job_id', jobIds)
        .eq('status', 'confirmed')
        .order('created_at', { ascending: false })

      if (appsErr) throw appsErr

      // 3. For each hired worker, calculate their approved hours and earnings
      const workersWithStats = await Promise.all(
        (apps || []).map(async (app) => {
          const { data: tsData } = await supabase
            .from('timesheets')
            .select('hours, status')
            .eq('application_id', app.id)
            .eq('status', 'approved')

          const approvedHours = (tsData || []).reduce(
            (sum, t) => sum + (parseFloat(t.hours) || 0),
            0
          )
          const rate = parseFloat(app.job?.hourly_pay) || 0
          const totalEarned = approvedHours * rate

          return {
            ...app,
            approvedHours,
            totalEarned,
          }
        })
      )

      setHiredWorkers(workersWithStats)
    } catch (err) {
      console.error('Error fetching hired staff:', err)
      toast.error('Failed to load active workers')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchEmployerJobs()
    fetchHiredStaff()
  }, [fetchEmployerJobs, fetchHiredStaff])

  // Terminate / release student worker from position
  const handleTerminateConfirm = async () => {
    if (!workerToTerminate) return
    setTerminating(true)

    try {
      // 1. Update application status to rejected so worker is released and job openings free up
      const { error: updateErr } = await supabase
        .from('applications')
        .update({ status: 'rejected' })
        .eq('id', workerToTerminate.id)

      if (updateErr) throw updateErr

      // 2. Insert notification to the student explaining termination
      const jobTitle = workerToTerminate.job?.title || 'Campus Position'
      let message = `Your employment for "${jobTitle}" has been concluded by your department supervisor.`
      if (terminationReason.trim()) {
        message += ` Notes: ${terminationReason.trim()}`
      }

      await supabase.from('notifications').insert({
        user_id: workerToTerminate.student_id,
        message,
      })

      toast.success(
        `Worker removed from position. The opening has been reopened for new applicants.`
      )
      setWorkerToTerminate(null)
      setTerminationReason('')
      fetchHiredStaff()
    } catch (err) {
      console.error('Termination error:', err)
      toast.error(err.message || 'Failed to remove worker')
    } finally {
      setTerminating(false)
    }
  }

  // Filter workers by job and search
  const filteredWorkers = hiredWorkers.filter((worker) => {
    const matchesJob = selectedJobFilter === 'all' || worker.job_id === selectedJobFilter
    const name = worker.student?.full_name?.toLowerCase() || ''
    const course = worker.student?.department?.toLowerCase() || ''
    const jobTitle = worker.job?.title?.toLowerCase() || ''
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch = !q || name.includes(q) || course.includes(q) || jobTitle.includes(q)
    return matchesJob && matchesSearch
  })

  const handleDownloadCV = (worker) => {
    if (!worker.resume_url) return
    const link = document.createElement('a')
    link.href = worker.resume_url
    link.download = worker.resume_name || `${worker.student?.full_name}_CV.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Hired Student Staff & Active Workers
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage students actively employed in your department roles, track their shift hours, or conclude their appointment.
          </p>
        </div>

        <div className="px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 flex items-center gap-2 self-start sm:self-auto">
          <Users className="w-5 h-5 text-blue-600" />
          <div>
            <span className="text-[11px] font-bold text-blue-800 uppercase block">Active Student Workers</span>
            <span className="text-lg font-black text-blue-950">{hiredWorkers.length} Hired</span>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        {/* Search */}
        <div className="sm:col-span-7 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search student by name, course, or job role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        {/* Filter by Job Role */}
        <div className="sm:col-span-5">
          <select
            value={selectedJobFilter}
            onChange={(e) => setSelectedJobFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-medium"
          >
            <option value="all">All Department Job Roles ({hiredWorkers.length})</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Workers Grid / List */}
      {loading ? (
        <LoadingSpinner message="Loading hired student staff..." />
      ) : filteredWorkers.length === 0 ? (
        <EmptyState
          title={
            hiredWorkers.length === 0
              ? 'No student workers currently hired'
              : 'No workers match your filter'
          }
          description={
            hiredWorkers.length === 0
              ? 'Review candidate applications in "My Postings" and click "Confirm Hire" to onboard student employees.'
              : 'Try clearing your search query or selecting "All Department Job Roles".'
          }
          actionText={hiredWorkers.length === 0 ? 'View Job Postings' : 'Reset Search'}
          onAction={() =>
            hiredWorkers.length === 0
              ? window.location.assign('/employer/jobs')
              : setSearchQuery('')
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredWorkers.map((worker) => (
            <div
              key={worker.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm hover:shadow-md transition-all space-y-4"
            >
              {/* Top Row: Worker Profile & Position */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center font-black text-lg shadow-sm">
                    {worker.student?.full_name?.charAt(0) || 'S'}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {worker.student?.full_name}
                    </h3>
                    <p className="text-xs text-blue-700 font-semibold">
                      {worker.student?.department || 'Student Worker'}
                      {worker.student?.student_id && ` • ID: ${worker.student.student_id}`}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                      Role: <span className="font-bold text-slate-800">{worker.job?.title}</span>
                    </p>
                  </div>
                </div>

                {/* Worker Metrics Badges */}
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    <span className="text-[10px] font-semibold text-emerald-600 block uppercase">
                      Earned to Date
                    </span>
                    <span className="font-bold text-sm text-emerald-700">
                      {formatCurrency(worker.totalEarned)}
                    </span>
                  </div>

                  <div className="px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-800">
                    <span className="text-[10px] font-semibold text-blue-600 block uppercase">
                      Approved Hours
                    </span>
                    <span className="font-bold text-sm text-blue-900">
                      {formatHours(worker.approvedHours)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Middle Row: Contact & Schedule Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-slate-50 rounded-xl text-xs text-slate-700 border border-slate-100">
                {/* Phone */}
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  {worker.phone ? (
                    <a href={`tel:${worker.phone}`} className="font-semibold text-blue-600 hover:underline">
                      {worker.phone}
                    </a>
                  ) : (
                    <span className="text-slate-400">Phone not provided</span>
                  )}
                </div>

                {/* Email */}
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  {worker.contact_email ? (
                    <a href={`mailto:${worker.contact_email}`} className="font-semibold text-blue-600 hover:underline truncate">
                      {worker.contact_email}
                    </a>
                  ) : (
                    <span className="text-slate-400">Email not provided</span>
                  )}
                </div>

                {/* CV Download */}
                <div className="flex items-center justify-start sm:justify-end">
                  {worker.resume_url ? (
                    <button
                      type="button"
                      onClick={() => handleDownloadCV(worker)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-blue-700 bg-white hover:bg-blue-50 border border-slate-200 transition-colors shadow-2xs"
                    >
                      <Download className="w-3.5 h-3.5 text-blue-600" />
                      View / Download CV
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400 italic">No CV attached</span>
                  )}
                </div>
              </div>

              {/* Shift Schedule Strip */}
              {worker.job?.shift_timings && (
                <div className="flex items-center gap-2 text-xs text-blue-900 bg-blue-50/60 p-2.5 rounded-lg border border-blue-100 font-medium">
                  <Clock className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                  <span>Scheduled Shifts: {worker.job.shift_timings}</span>
                </div>
              )}

              {/* Bottom Actions: Terminate Button */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <span className="text-[11px] text-slate-400">
                  Hired On: {formatDate(worker.created_at)}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setWorkerToTerminate(worker)
                    setTerminationReason('')
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors"
                >
                  <UserX className="w-3.5 h-3.5" />
                  Terminate / Release Worker
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Termination Confirmation Modal */}
      <Modal
        isOpen={!!workerToTerminate}
        onClose={() => setWorkerToTerminate(null)}
        title="Terminate Student Worker Appointment"
      >
        {workerToTerminate && (
          <div className="space-y-4">
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm">
                  Are you sure you want to release {workerToTerminate.student?.full_name}?
                </p>
                <p className="mt-1 text-rose-800 leading-relaxed">
                  This will conclude their employment for <strong>"{workerToTerminate.job?.title}"</strong>.
                  Their confirmed opening will immediately be reopened for new student applicants.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Reason / Supervisor Notes for Student (Optional)
              </label>
              <textarea
                rows={3}
                value={terminationReason}
                onChange={(e) => setTerminationReason(e.target.value)}
                placeholder="e.g. Completed semester contract, scheduling conflicts, or performance feedback..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setWorkerToTerminate(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={terminating}
                onClick={handleTerminateConfirm}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
              >
                <UserX className="w-4 h-4" />
                {terminating ? 'Concluding Appointment...' : 'Confirm Termination'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
