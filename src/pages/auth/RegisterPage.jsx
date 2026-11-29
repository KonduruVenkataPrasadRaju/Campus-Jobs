import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import {
  Briefcase,
  Lock,
  Mail,
  User,
  Building,
  GraduationCap,
  Phone,
  AlertCircle,
  ArrowRight,
  BookOpen,
  MailCheck,
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [role, setRole] = useState('student')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [studentId, setStudentId] = useState('')
  const [departmentOrCourse, setDepartmentOrCourse] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [verificationSent, setVerificationSent] = useState(false)
  const [resending, setResending] = useState(false)

  const isStudent = role === 'student'

  const handleRoleChange = (newRole) => {
    if (newRole === role) return
    setRole(newRole)
    setFullName('')
    setEmail('')
    setPassword('')
    setPhone('')
    setStudentId('')
    setDepartmentOrCourse('')
    setErrorMsg('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.')
      return
    }
    setLoading(true)
    try {
      const data = await signUp({
        email,
        password,
        role,
        fullName,
        studentId: isStudent ? studentId : null,
        department: departmentOrCourse,
        phone,
      })

      if (data?.session) {
        toast.success('Registration successful! Welcome to Campus Jobs.')
        navigate('/dashboard')
      } else {
        setVerificationSent(true)
        toast.success('Verification email sent! Please check your inbox.')
      }
    } catch (err) {
      console.error('Registration error:', err)
      const msg = err.message || ''
      if (msg.toLowerCase().includes('rate limit')) {
        setErrorMsg('Email rate limit exceeded. Please wait a while before registering again (Supabase limits default emails per hour).')
      } else {
        setErrorMsg(msg || 'Failed to create account.')
      }
      toast.error('Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const handleResendVerification = async () => {
    setResending(true)
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
        },
      })
      if (error) throw error
      toast.success('Verification email resent!')
    } catch (err) {
      toast.error(err.message || 'Failed to resend verification email.')
    } finally {
      setResending(false)
    }
  }

  if (verificationSent) {
    return (
      <div className="min-h-[80vh] flex flex-col justify-center items-center py-8 px-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <MailCheck className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Verify Your Email
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We&apos;ve sent a verification link to{' '}
              <span className="font-semibold text-slate-900">{email}</span>. Please open your
              inbox and click the link to activate your account before signing in.
            </p>
          </div>
          <div className="pt-2 space-y-3">
            <Link
              to="/login"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
            >
              Go to Sign In
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resending}
              className="w-full py-2 text-xs font-semibold text-slate-600 hover:text-blue-600 disabled:opacity-50 transition-colors"
            >
              {resending ? 'Resending...' : "Didn't receive the email? Resend verification link"}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[85vh] flex flex-col justify-center items-center py-6 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-md shadow-blue-500/25 mb-3">
            <Briefcase className="w-6 h-6" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Create an Account
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Join the campus jobs network as a student worker or department supervisor
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Toggle */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Registering As:
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleRoleChange('student')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${isStudent
                    ? 'bg-blue-50 text-blue-700 border-blue-500 ring-1 ring-blue-500'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  Student Worker
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleChange('employer')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${!isStudent
                    ? 'bg-blue-50 text-blue-700 border-blue-500 ring-1 ring-blue-500'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                >
                  <Building className="w-4 h-4" />
                  Employer / Department
                </button>
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isStudent ? 'e.g. Manoj Kumar' : 'e.g. Dr. V.K. Sharma'}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mobile Number *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 1234567890"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Student: Current Course/Degree Pursuing */}
            {isStudent ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Course *
                  </label>
                  <div className="relative">
                    <BookOpen className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={departmentOrCourse}
                      onChange={(e) => setDepartmentOrCourse(e.target.value)}
                      placeholder="e.g. CSE Full Stack Development, Data Science, Mechanical, MBA"
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Reg No. *
                  </label>
                  <input
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g. 12345678"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              /* Employer: Hiring Department / Administrative Office */
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Hiring Department *
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={departmentOrCourse}
                    onChange={(e) => setDepartmentOrCourse(e.target.value)}
                    placeholder="e.g. University Library, School of Computing & IT, Athletics & Recreation"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
            >
              {loading ? 'Creating Account...' : 'Complete Registration'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-blue-600 hover:text-blue-700">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
