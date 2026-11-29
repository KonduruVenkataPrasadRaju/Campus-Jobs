import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isConfigured] = useState(isSupabaseConfigured())

  // Fetch or create profile for authenticated user
  const fetchProfile = async (userId, userMetadata = null) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error && error.code !== 'PGRST116') {
        console.warn('Error fetching profile:', error.message)
      }

      if (data) {
        // Sync phone from signup metadata if profile row was created without it
        if (!data.phone && userMetadata?.phone) {
          const { data: synced, error: syncError } = await supabase
            .from('profiles')
            .update({ phone: userMetadata.phone })
            .eq('id', userId)
            .select()
            .single()

          if (!syncError && synced) {
            setProfile(synced)
            return synced
          }
        }
        setProfile(data)
        return data
      }

      // Fallback: If trigger hasn't fired yet or profile wasn't found, insert profile
      if (userMetadata) {
        const fallbackProfile = {
          id: userId,
          role: userMetadata.role || 'student',
          full_name: userMetadata.full_name || 'Campus User',
          student_id: userMetadata.student_id || null,
          department: userMetadata.department || null,
          phone: userMetadata.phone || null,
        }
        const { data: inserted, error: insertError } = await supabase
          .from('profiles')
          .upsert(fallbackProfile)
          .select()
          .single()

        if (!insertError && inserted) {
          setProfile(inserted)
          return inserted
        }
      }
      return null
    } catch (err) {
      console.error('Profile fetch exception:', err)
      return null
    }
  }

  useEffect(() => {
    let mounted = true

    async function initializeAuth() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user && mounted) {
          setUser(session.user)
          await fetchProfile(session.user.id, session.user.user_metadata)
        }
      } catch (err) {
        console.error('Session initialization error:', err)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    initializeAuth()

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return

      if (session?.user) {
        setUser(session.user)
        await fetchProfile(session.user.id, session.user.user_metadata)
      } else {
        setUser(null)
        setProfile(null)
      }
      setLoading(false)
    })

    return () => {
      mounted = false
      authListener?.subscription?.unsubscribe()
    }
  }, [])

  // Sign In with email & password
  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    if (data.user) {
      setUser(data.user)
      await fetchProfile(data.user.id, data.user.user_metadata)
    }
    return data
  }

  // Sign Up with user metadata for profile trigger
  const signUp = async ({ email, password, role, fullName, studentId, department, phone }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: {
          role: role || 'student',
          full_name: fullName,
          student_id: studentId || null,
          department: department || null,
          phone: phone || null,
        },
      },
    })
    if (error) throw error

    // Supabase returns an empty identities array when the email is already registered (with email confirmation on)
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('An account with this email already exists. Please sign in or reset your password.')
    }

    // Only establish an authenticated session if Supabase returned one (i.e. email confirmation is not pending)
    if (data.session && data.user) {
      setUser(data.user)
      await fetchProfile(data.user.id, data.user.user_metadata)
    }
    return data
  }

  // Sign Out
  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) console.error('Sign out error:', error.message)
    setUser(null)
    setProfile(null)
  }

  // Update profile
  const updateProfile = async (updates) => {
    if (!user) throw new Error('Not authenticated')

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single()

    if (error) throw error
    setProfile(data)
    return data
  }

  const value = {
    user,
    profile,
    loading,
    isConfigured,
    signIn,
    signUp,
    signOut,
    updateProfile,
    refreshProfile: () => user && fetchProfile(user.id),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
