import { useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function useApplications() {
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch applications submitted by student
  const fetchStudentApplications = useCallback(async () => {
    if (!user) return []
    setLoading(true)
    setError(null)
    try {
      const { data, error: fetchError } = await supabase
        .from('applications')
        .select(`
          *,
          job:jobs(
            id,
            title,
            department,
            hourly_pay,
            hours_per_week,
            openings,
            deadline,
            status,
            employer:profiles!jobs_employer_id_fkey(full_name, department)
          )
        `)
        .eq('student_id', user.id)
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      setApplications(data || [])
      return data || []
    } catch (err) {
      console.error('Error fetching student applications:', err)
      setError(err.message)
      return []
    } finally {
      setLoading(false)
    }
  }, [user])

  // Fetch applications for a specific job (Employer)
  const fetchJobApplications = useCallback(async (jobId) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: fetchError } = await supabase
        .from('applications')
        .select(`
          *,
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
        .eq('job_id', jobId)
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      setApplications(data || [])
      return data || []
    } catch (err) {
      console.error('Error fetching job applications:', err)
      setError(err.message)
      return []
    } finally {
      setLoading(false)
    }
  }, [])

  // Apply to a job (Student) with phone, working email, and CV upload
  const applyToJob = async (jobIdOrData, coverNoteMaybe = '') => {
    if (!user) throw new Error('You must be logged in as a student to apply.')
    setLoading(true)
    setError(null)

    // Support both applyToJob(jobId, coverNote) and applyToJob({ jobId, coverNote, phone, contactEmail, resumeUrl, resumeName })
    let payload = {}
    if (typeof jobIdOrData === 'object' && jobIdOrData !== null) {
      payload = {
        job_id: jobIdOrData.jobId,
        student_id: user.id,
        cover_note: jobIdOrData.coverNote || '',
        phone: jobIdOrData.phone || null,
        contact_email: jobIdOrData.contactEmail || user.email,
        resume_url: jobIdOrData.resumeUrl || null,
        resume_name: jobIdOrData.resumeName || null,
        status: 'applied',
      }
    } else {
      payload = {
        job_id: jobIdOrData,
        student_id: user.id,
        cover_note: coverNoteMaybe || '',
        status: 'applied',
      }
    }

    try {
      // Check if user already applied or was rejected/concluded
      const { data: existingApp } = await supabase
        .from('applications')
        .select('id, status')
        .eq('job_id', payload.job_id)
        .eq('student_id', user.id)
        .maybeSingle()

      if (existingApp) {
        if (existingApp.status === 'rejected') {
          throw new Error('You cannot reapply for this position: your previous application was rejected or employment was concluded.')
        }
        throw new Error('You have already applied for this position.')
      }

      const { data, error: insertError } = await supabase
        .from('applications')
        .insert(payload)
        .select()
        .single()

      if (insertError) {
        if (insertError.code === '23505') {
          throw new Error('You have already submitted an application for this position.')
        }
        throw insertError
      }

      setApplications(prev => [data, ...prev])
      return data
    } catch (err) {
      console.error('Error applying to job:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Update application status (Employer: Shortlist, Confirm, Reject)
  const updateApplicationStatus = async (applicationId, newStatus) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: updateError } = await supabase
        .from('applications')
        .update({ status: newStatus })
        .eq('id', applicationId)
        .select(`
          *,
          student:profiles!applications_student_id_fkey(
            id,
            full_name,
            student_id,
            department
          )
        `)
        .single()

      if (updateError) throw updateError

      setApplications(prev =>
        prev.map(app => (app.id === applicationId ? { ...app, ...data } : app))
      )
      return data
    } catch (err) {
      console.error('Error updating application status:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return {
    applications,
    loading,
    error,
    fetchStudentApplications,
    fetchJobApplications,
    applyToJob,
    updateApplicationStatus,
  }
}
