import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import {
  Briefcase,
  Lock,
  Mail,
  AlertCircle,
  ArrowRight,
  Clock,
  DollarSign,
  GraduationCap,
  Building2,
  Sparkles,
  KeyRound,
  CheckCircle2,
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [forgotMode, setForgotMode] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  const from = location.state?.from?.pathname || '/dashboard'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setLoading(true)
    try {
      await signIn(email, password)
      toast.success('Signed in successfully!')
      navigate(from, { replace: true })
    } catch (err) {
      console.error('Login error:', err)
      setErrorMsg(err.message || 'Invalid email or password.')
      toast.error('Failed to sign in')
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async (e) => {
    e.preventDefault()
    if (!email.trim()) {
      setErrorMsg('Please enter your registered email address.')
      return
    }
    setResetLoading(true)
    setErrorMsg('')
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) throw error
      setResetSent(true)
      toast.success('Password reset link sent! Check your email.')
    } catch (err) {
      console.error('Password reset error:', err)
      const msg = err.message || ''
      if (msg.toLowerCase().includes('rate limit')) {
        setErrorMsg('Email rate limit exceeded. Please wait a while before requesting another reset link (Supabase limits default emails per hour).')
      } else {
        setErrorMsg(msg || 'Failed to send password reset email.')
      }
      toast.error('Failed to send reset email')
    } finally {
      setResetLoading(false)
    }
  }

  return (
    <div className="py-4 sm:py-8">
      {/* Main Two-Column Container */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

        {/* Left Column: Rich Visual Brand & Description */}
        <div className="lg:col-span-7 space-y-6 text-slate-800 pr-0 lg:pr-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100 text-blue-800 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            Official University Student Employment Network
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Work On Campus. <br />
            <span className="text-blue-600">Earn While You Learn.</span>
          </h1>

          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            Campus Jobs connects university students with part-time positions across academic
            departments, scientific research laboratories, athletic centers, and administrative offices.
            Flexible hours tailored specifically around your class and exam schedules.
          </p>

          {/* 3 Pillars / Feature Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900">Flexible Hours</h3>
              <p className="text-xs text-slate-500 mt-1 leading-snug">
                Shift schedules structured around your course lectures and lab sessions.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                <DollarSign className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900">Verified Pay</h3>
              <p className="text-xs text-slate-500 mt-1 leading-snug">
                Automated supervisor timesheet approvals with downloadable monthly payroll statements.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900">On Campus</h3>
              <p className="text-xs text-slate-500 mt-1 leading-snug">
                No off-campus commutes. Work right here in libraries, IT centers, and departmental offices.
              </p>
            </div>
          </div>

          {/* Quick Stats Strip */}
          <div className="p-4 rounded-xl bg-slate-100/80 border border-slate-200 flex flex-wrap items-center justify-around gap-4 text-center">
            <div>
              <p className="text-xl font-black text-slate-900">45+</p>
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Departments</p>
            </div>
            <div className="h-8 w-px bg-slate-300 hidden sm:block" />
            <div>
              <p className="text-xl font-black text-blue-600">$5 – $7/hr</p>
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Hourly Pay Rate</p>
            </div>
            <div className="h-8 w-px bg-slate-300 hidden sm:block" />
            <div>
              <p className="text-xl font-black text-emerald-600">100%</p>
              <p className="text-[11px] font-semibold text-slate-500 uppercase">On-Campus Safety</p>
            </div>
          </div>

          {/* Testimonial Quote */}
          <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 flex items-start gap-3">
            <GraduationCap className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-900 italic">
              "Working at the campus IT helpdesk allowed me to apply my Computer Science skills in the real world while earning money between my morning and afternoon lectures."
              <span className="font-bold not-italic block mt-1 text-blue-950">&mdash; Alex C., B.Tech CSE (Full Stack)</span>
            </p>
          </div>
        </div>

        {/* Right Column: High Quality Login Card */}
        <div className="lg:col-span-5 w-full">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-lg shadow-slate-200/50">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-md shadow-blue-500/25 mb-3">
                <Briefcase className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                {forgotMode ? 'Reset Password' : 'Sign In to Portal'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {forgotMode
                  ? 'Enter your registered email to receive a password reset link'
                  : 'Access your student job board or department supervisor console'}
              </p>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {forgotMode ? (
              resetSent ? (
                <div className="text-center space-y-4 py-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-900">Check your inbox</p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      We&apos;ve sent a password reset link to <span className="font-semibold text-slate-800">{email}</span>.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(false)
                      setResetSent(false)
                      setErrorMsg('')
                    }}
                    className="w-full py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    Return to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Registered Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@university.edu"
                        className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
                  >
                    {resetLoading ? 'Sending Reset Link...' : 'Send Password Reset Link'}
                    <KeyRound className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(false)
                      setErrorMsg('')
                    }}
                    className="w-full text-xs font-medium text-slate-600 hover:text-blue-600 transition-colors pt-1"
                  >
                    &larr; Back to Sign In
                  </button>
                </form>
              )
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    University / Campus Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(true)
                        setResetSent(false)
                        setErrorMsg('')
                      }}
                      className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
                >
                  {loading ? 'Authenticating...' : 'Sign In to Campus Jobs'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}



            <div className="mt-6 pt-4 border-t border-slate-100 text-center text-xs text-slate-600">
              New to the portal?{' '}
              <Link to="/register" className="font-bold text-blue-600 hover:text-blue-700">
                Create an account
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
