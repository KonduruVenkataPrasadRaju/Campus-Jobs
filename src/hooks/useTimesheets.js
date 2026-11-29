import { useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function useTimesheets() {
  const { user } = useAuth()
  const [timesheets, setTimesheets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch timesheets for student
  const fetchStudentTimesheets = useCallback(async () => {
    if (!user) return []
    setLoading(true)
    setError(null)
    try {
      const { data, error: fetchError } = await supabase
        .from('timesheets')
        .select(`
          *,
          application:applications(
            id,
            job:jobs(
              id,
              title,
              department,
              hourly_pay,
              shift_timings
            )
          )
        `)
        .eq('student_id', user.id)
        .order('work_date', { ascending: false })

      if (fetchError) throw fetchError
      setTimesheets(data || [])
      return data || []
    } catch (err) {
      console.error('Error fetching student timesheets:', err)
      setError(err.message)
      return []
    } finally {
      setLoading(false)
    }
  }, [user])

  // Fetch timesheets for employer (all applications under employer's jobs)
  const fetchEmployerTimesheets = useCallback(async () => {
    if (!user) return []
    setLoading(true)
    setError(null)
    try {
      const { data: employerJobs, error: jobsErr } = await supabase
        .from('jobs')
        .select('id')
        .eq('employer_id', user.id)

      if (jobsErr) throw jobsErr
      const jobIds = employerJobs?.map(j => j.id) || []

      if (jobIds.length === 0) {
        setTimesheets([])
        return []
      }

      const { data, error: fetchError } = await supabase
        .from('timesheets')
        .select(`
          *,
          student:profiles!timesheets_student_id_fkey(
            id,
            full_name,
            student_id,
            department,
            phone
          ),
          application:applications!inner(
            id,
            job_id,
            job:jobs!inner(
              id,
              title,
              department,
              hourly_pay,
              shift_timings
            )
          )
        `)
        .in('application.job_id', jobIds)
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      setTimesheets(data || [])
      return data || []
    } catch (err) {
      console.error('Error fetching employer timesheets:', err)
      setError(err.message)
      return []
    } finally {
      setLoading(false)
    }
  }, [user])

  // Student submits timesheet with start and end times
  const submitTimesheet = async ({ applicationId, workDate, startTime, endTime, hours, task }) => {
    if (!user) throw new Error('Not authenticated')
    setLoading(true)
    setError(null)
    try {
      const { data, error: insertError } = await supabase
        .from('timesheets')
        .insert({
          application_id: applicationId,
          student_id: user.id,
          work_date: workDate,
          start_time: startTime || null,
          end_time: endTime || null,
          hours: parseFloat(hours),
          task,
          status: 'pending',
        })
        .select(`
          *,
          application:applications(
            id,
            job:jobs(id, title, department, hourly_pay, shift_timings)
          )
        `)
        .single()

      if (insertError) throw insertError
      setTimesheets(prev => [data, ...prev])
      return data
    } catch (err) {
      console.error('Error submitting timesheet:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Student edits a pending timesheet
  const updateTimesheet = async (timesheetId, { workDate, startTime, endTime, hours, task }) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: updateError } = await supabase
        .from('timesheets')
        .update({
          work_date: workDate,
          start_time: startTime || null,
          end_time: endTime || null,
          hours: parseFloat(hours),
          task,
        })
        .eq('id', timesheetId)
        .eq('status', 'pending')
        .select(`
          *,
          application:applications(
            id,
            job:jobs(id, title, department, hourly_pay, shift_timings)
          )
        `)
        .single()

      if (updateError) throw updateError
      setTimesheets(prev => prev.map(ts => (ts.id === timesheetId ? { ...ts, ...data } : ts)))
      return data
    } catch (err) {
      console.error('Error updating timesheet:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Employer approves or rejects timesheet with optional comment
  const reviewTimesheet = async (timesheetId, status, supervisorComment = '') => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: updateError } = await supabase
        .from('timesheets')
        .update({
          status,
          supervisor_comment: supervisorComment || null,
        })
        .eq('id', timesheetId)
        .select()
        .single()

      if (updateError) throw updateError

      setTimesheets(prev =>
        prev.map(ts => (ts.id === timesheetId ? { ...ts, ...data } : ts))
      )
      return data
    } catch (err) {
      console.error('Error reviewing timesheet:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Monthly earnings summary calculation
  const fetchMonthlyEarnings = async (studentId, monthDate) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: rpcError } = await supabase.rpc('monthly_earnings', {
        p_student_id: studentId,
        p_month: monthDate,
      })

      if (!rpcError && data) {
        return data
      }

      // Fallback query
      const startOfMonth = new Date(monthDate)
      startOfMonth.setDate(1)
      const endOfMonth = new Date(startOfMonth.getFullYear(), startOfMonth.getMonth() + 1, 0)

      const { data: rawTimesheets, error: rawError } = await supabase
        .from('timesheets')
        .select(`
          hours,
          work_date,
          status,
          application:applications!inner(
            job:jobs!inner(
              id,
              title,
              department,
              hourly_pay
            )
          )
        `)
        .eq('student_id', studentId)
        .eq('status', 'approved')
        .gte('work_date', startOfMonth.toISOString().split('T')[0])
        .lte('work_date', endOfMonth.toISOString().split('T')[0])

      if (rawError) throw rawError

      const summaryMap = {}
      for (const item of rawTimesheets || []) {
        const job = item.application?.job
        if (!job) continue
        if (!summaryMap[job.id]) {
          summaryMap[job.id] = {
            job_id: job.id,
            job_title: job.title,
            department: job.department,
            approved_hours: 0,
            hourly_pay: parseFloat(job.hourly_pay),
            total: 0,
          }
        }
        summaryMap[job.id].approved_hours += parseFloat(item.hours)
        summaryMap[job.id].total = summaryMap[job.id].approved_hours * summaryMap[job.id].hourly_pay
      }

      return Object.values(summaryMap)
    } catch (err) {
      console.error('Error fetching monthly earnings:', err)
      setError(err.message)
      return []
    } finally {
      setLoading(false)
    }
  }

  return {
    timesheets,
    loading,
    error,
    fetchStudentTimesheets,
    fetchEmployerTimesheets,
    submitTimesheet,
    updateTimesheet,
    reviewTimesheet,
    fetchMonthlyEarnings,
  }
}
