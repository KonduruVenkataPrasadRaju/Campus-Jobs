import React, { Suspense, lazy } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/auth/ProtectedRoute'
import LoadingSpinner from './components/ui/LoadingSpinner'

// Lazy loaded pages
const LoginPage = lazy(() => import('./pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'))
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'))

// Student pages
const StudentDashboard = lazy(() => import('./pages/student/StudentDashboard'))
const BrowseJobsPage = lazy(() => import('./pages/student/BrowseJobsPage'))
const JobDetailPage = lazy(() => import('./pages/student/JobDetailPage'))
const MyApplicationsPage = lazy(() => import('./pages/student/MyApplicationsPage'))
const StudentTimesheetsPage = lazy(() => import('./pages/student/StudentTimesheetsPage'))
const EarningsPage = lazy(() => import('./pages/student/EarningsPage'))

// Employer pages
const EmployerDashboard = lazy(() => import('./pages/employer/EmployerDashboard'))
const MyJobsPage = lazy(() => import('./pages/employer/MyJobsPage'))
const PostJobPage = lazy(() => import('./pages/employer/PostJobPage'))
const EditJobPage = lazy(() => import('./pages/employer/EditJobPage'))
const ApplicantsPage = lazy(() => import('./pages/employer/ApplicantsPage'))
const HiredStaffPage = lazy(() => import('./pages/employer/HiredStaffPage'))
const EmployerTimesheetsPage = lazy(() => import('./pages/employer/EmployerTimesheetsPage'))

// Shared pages
const ProfilePage = lazy(() => import('./pages/shared/ProfilePage'))
const NotificationsPage = lazy(() => import('./pages/shared/NotificationsPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

// Dashboard router that renders StudentDashboard or EmployerDashboard based on role
function RoleBasedDashboard() {
  const { profile } = useAuth()
  if (profile?.role === 'employer') {
    return <EmployerDashboard />
  }
  return <StudentDashboard />
}

// Timesheets router based on role
function RoleBasedTimesheets() {
  const { profile } = useAuth()
  if (profile?.role === 'employer') {
    return <EmployerTimesheetsPage />
  }
  return <StudentTimesheetsPage />
}

export default function App() {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen message="Loading Campus Jobs..." />}>
      <Routes>
        {/* Public Routes with Layout */}
        <Route element={<Layout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Root Redirect to Dashboard */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Navigate to="/dashboard" replace />
              </ProtectedRoute>
            }
          />

          {/* Role-Aware Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <RoleBasedDashboard />
              </ProtectedRoute>
            }
          />

          {/* Student Protected Routes */}
          <Route
            path="/jobs"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <BrowseJobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/jobs/:id"
            element={
              <ProtectedRoute>
                <JobDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <MyApplicationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/earnings"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <EarningsPage />
              </ProtectedRoute>
            }
          />

          {/* Shared Timesheets (auto-dispatches to student or employer view) */}
          <Route
            path="/timesheets"
            element={
              <ProtectedRoute>
                <RoleBasedTimesheets />
              </ProtectedRoute>
            }
          />

          {/* Employer Protected Routes */}
          <Route
            path="/employer/jobs"
            element={
              <ProtectedRoute allowedRoles={['employer']}>
                <MyJobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/jobs/new"
            element={
              <ProtectedRoute allowedRoles={['employer']}>
                <PostJobPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/jobs/:id/edit"
            element={
              <ProtectedRoute allowedRoles={['employer']}>
                <EditJobPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/jobs/:id/applicants"
            element={
              <ProtectedRoute allowedRoles={['employer']}>
                <ApplicantsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/staff"
            element={
              <ProtectedRoute allowedRoles={['employer']}>
                <HiredStaffPage />
              </ProtectedRoute>
            }
          />

          {/* Shared Authenticated Routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />

          {/* 404 Catch-All */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
