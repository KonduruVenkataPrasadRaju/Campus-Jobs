import React from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, ArrowLeft, Home } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6">
        <Briefcase className="w-8 h-8" />
      </div>
      <span className="text-sm font-bold text-blue-600 uppercase tracking-widest">
        404 Error
      </span>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1 mb-3">
        Page Not Found
      </h1>
      <p className="text-slate-600 text-sm max-w-md mb-8">
        The campus jobs page or resource you are looking for doesn't exist or may have been relocated.
      </p>
      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
        >
          <Home className="w-4 h-4" />
          Go to Dashboard
        </Link>
      </div>
    </div>
  )
}
