import { useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function useJobs() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState([])
  const [currentJob, setCurrentJob] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch open jobs for students with search, filters and sort
  const fetchJobs = useCallback(async (filters = {}) => {
    setLoading(true)
    setError(null)
    try {
      let query = supabase
        .from('jobs')
        .select(`
          *,
          employer:profiles!jobs_employer_id_fkey(id, full_name, department)
        `)
        .eq('status', 'open')

      // Search filter (title or department or description)
      if (filters.search && filters.search.trim()) {
        const term = `%${filters.search.trim()}%`
        query = query.or(`title.ilike.${term},department.ilike.${term},description.ilike.${term}`)
      }

      // Department filter
      if (filters.department && filters.department !== 'all') {
        query = query.eq('department', filters.department)
      }

      // Minimum Hourly Pay
      if (filters.minPay) {
        query = query.gte('hourly_pay', parseFloat(filters.minPay))
      }

      // Maximum Hourly Pay
      if (filters.maxPay) {
        query = query.lte('hourly_pay', parseFloat(filters.maxPay))
      }

      // Max Hours per week
      if (filters.maxHours) {
        query = query.lte('hours_per_week', parseInt(filters.maxHours, 10))
      }

      // Sorting
      if (filters.sortBy === 'pay_high') {
        query = query.order('hourly_pay', { ascending: false })
      } else if (filters.sortBy === 'deadline_soon') {
        query = query.order('deadline', { ascending: true })
      } else if (filters.sortBy === 'hours_low') {
        query = query.order('hours_per_week', { ascending: true })
      } else {
        // default: newest
        query = query.order('created_at', { ascending: false })
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      setJobs(data || [])
      return data || []
    } catch (err) {
      console.error('Error fetching jobs:', err)
      setError(err.message)
      return []
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch single job details
  const fetchJobById = useCallback(async (jobId) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: fetchError } = await supabase
        .from('jobs')
        .select(`
          *,
          employer:profiles!jobs_employer_id_fkey(id, full_name, department)
        `)
        .eq('id', jobId)
        .single()

      if (fetchError) throw fetchError
      setCurrentJob(data)
      return data
    } catch (err) {
      console.error('Error fetching job details:', err)
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch jobs posted by the employer
  const fetchEmployerJobs = useCallback(async () => {
    if (!user) return []
    setLoading(true)
    setError(null)
    try {
      const { data, error: fetchError } = await supabase
        .from('jobs')
        .select(`
          *,
          applications:applications(id, status)
        `)
        .eq('employer_id', user.id)
        .order('created_at', { ascending: false })

      if (fetchError) throw fetchError
      setJobs(data || [])
      return data || []
    } catch (err) {
      console.error('Error fetching employer jobs:', err)
      setError(err.message)
      return []
    } finally {
      setLoading(false)
    }
  }, [user])

  // Create a new job (employer)
  const createJob = async (jobData) => {
    if (!user) throw new Error('Not authenticated')
    setLoading(true)
    setError(null)
    try {
      const payload = {
        ...jobData,
        employer_id: user.id,
        status: 'open',
      }
      const { data, error: insertError } = await supabase
        .from('jobs')
        .insert(payload)
        .select()
        .single()

      if (insertError) throw insertError
      setJobs(prev => [data, ...prev])
      return data
    } catch (err) {
      console.error('Error creating job:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Update existing job (employer)
  const updateJob = async (jobId, updates) => {
    setLoading(true)
    setError(null)
    try {
      const { data, error: updateError } = await supabase
        .from('jobs')
        .update(updates)
        .eq('id', jobId)
        .select()
        .single()

      if (updateError) throw updateError
      setJobs(prev => prev.map(j => (j.id === jobId ? { ...j, ...data } : j)))
      if (currentJob?.id === jobId) {
        setCurrentJob(prev => ({ ...prev, ...data }))
      }
      return data
    } catch (err) {
      console.error('Error updating job:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Delete job (employer)
  const deleteJob = async (jobId) => {
    setLoading(true)
    setError(null)
    try {
      const { error: deleteError } = await supabase
        .from('jobs')
        .delete()
        .eq('id', jobId)

      if (deleteError) throw deleteError
      setJobs(prev => prev.filter(j => j.id !== jobId))
      return true
    } catch (err) {
      console.error('Error deleting job:', err)
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return {
    jobs,
    currentJob,
    loading,
    error,
    fetchJobs,
    fetchJobById,
    fetchEmployerJobs,
    createJob,
    updateJob,
    deleteJob,
  }
}
