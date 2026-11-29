import React, { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../hooks/useNotifications'
import NotificationPanel from '../notifications/NotificationPanel'
import {
  Briefcase,
  LayoutDashboard,
  Search,
  FileText,
  Clock,
  DollarSign,
  PlusCircle,
  Bell,
  User,
  Users,
  LogOut,
  Menu,
  X,
} from 'lucide-react'

export default function Navbar() {
  const { user, profile, signOut } = useAuth()
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const isStudent = profile?.role === 'student'
  const isEmployer = profile?.role === 'employer'

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
      isActive
        ? 'bg-blue-50 text-blue-700'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`

  const mobileNavLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-base font-medium transition-colors ${
      isActive
        ? 'bg-blue-50 text-blue-700 font-semibold'
        : 'text-slate-700 hover:bg-slate-100'
    }`

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:bg-blue-700 transition-colors">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg text-slate-900 tracking-tight block leading-none">
                Campus Jobs
              </span>
              <span className="text-[11px] font-medium text-slate-500 tracking-wider uppercase block mt-0.5">
                On-Campus Work
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          {user && (
            <nav className="hidden md:flex items-center gap-1">
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </NavLink>

              {isStudent && (
                <>
                  <NavLink to="/jobs" className={navLinkClass}>
                    <Search className="w-4 h-4" />
                    Browse Jobs
                  </NavLink>
                  <NavLink to="/applications" className={navLinkClass}>
                    <FileText className="w-4 h-4" />
                    My Applications
                  </NavLink>
                  <NavLink to="/timesheets" className={navLinkClass}>
                    <Clock className="w-4 h-4" />
                    Timesheets
                  </NavLink>
                  <NavLink to="/earnings" className={navLinkClass}>
                    <DollarSign className="w-4 h-4" />
                    Earnings
                  </NavLink>
                </>
              )}

              {isEmployer && (
                <>
                  <NavLink to="/employer/jobs" className={navLinkClass}>
                    <Briefcase className="w-4 h-4" />
                    My Postings
                  </NavLink>
                  <NavLink to="/employer/staff" className={navLinkClass}>
                    <Users className="w-4 h-4" />
                    Hired Staff
                  </NavLink>
                  <NavLink to="/employer/jobs/new" className={navLinkClass}>
                    <PlusCircle className="w-4 h-4" />
                    Post a Job
                  </NavLink>
                  <NavLink to="/timesheets" className={navLinkClass}>
                    <Clock className="w-4 h-4" />
                    Review Timesheets
                  </NavLink>
                </>
              )}
            </nav>
          )}

          {/* Right Action Icons & Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                {/* Notification Bell Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen(prev => !prev)}
                    className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                    aria-label="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  <NotificationPanel
                    isOpen={notifOpen}
                    onClose={() => setNotifOpen(false)}
                    notifications={notifications}
                    onMarkRead={markAsRead}
                    onMarkAllRead={markAllAsRead}
                  />
                </div>

                {/* Profile Link */}
                <NavLink
                  to="/profile"
                  className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-semibold text-xs">
                    {profile?.full_name?.charAt(0) || <User className="w-3.5 h-3.5" />}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-semibold text-slate-900 leading-tight">
                      {profile?.full_name || 'My Profile'}
                    </p>
                    <p className="text-[10px] font-medium text-slate-500 capitalize">
                      {profile?.role || 'User'}
                    </p>
                  </div>
                </NavLink>

                {/* Logout Button */}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors focus:outline-none"
                  title="Sign out"
                >
                  <LogOut className="w-5 h-5" />
                </button>

                {/* Mobile Menu Button */}
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(prev => !prev)}
                  className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg focus:outline-none"
                  aria-label="Toggle navigation"
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {user && mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-1">
          <NavLink
            to="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className={mobileNavLinkClass}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </NavLink>

          {isStudent && (
            <>
              <NavLink
                to="/jobs"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClass}
              >
                <Search className="w-5 h-5" />
                Browse Jobs
              </NavLink>
              <NavLink
                to="/applications"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClass}
              >
                <FileText className="w-5 h-5" />
                My Applications
              </NavLink>
              <NavLink
                to="/timesheets"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClass}
              >
                <Clock className="w-5 h-5" />
                Timesheets
              </NavLink>
              <NavLink
                to="/earnings"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClass}
              >
                <DollarSign className="w-5 h-5" />
                Earnings Summary
              </NavLink>
            </>
          )}

          {isEmployer && (
            <>
              <NavLink
                to="/employer/jobs"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClass}
              >
                <Briefcase className="w-5 h-5" />
                My Job Postings
              </NavLink>
              <NavLink
                to="/employer/staff"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClass}
              >
                <Users className="w-5 h-5" />
                Hired Staff & Terminations
              </NavLink>
              <NavLink
                to="/employer/jobs/new"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClass}
              >
                <PlusCircle className="w-5 h-5" />
                Post a Job
              </NavLink>
              <NavLink
                to="/timesheets"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClass}
              >
                <Clock className="w-5 h-5" />
                Review Timesheets
              </NavLink>
            </>
          )}

          <div className="pt-4 mt-2 border-t border-slate-200">
            <NavLink
              to="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className={mobileNavLinkClass}
            >
              <User className="w-5 h-5" />
              My Profile ({profile?.full_name || 'User'})
            </NavLink>
            <button
              onClick={() => {
                setMobileMenuOpen(false)
                handleSignOut()
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-base font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
