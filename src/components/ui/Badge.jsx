import React from 'react'

export default function Badge({ status, label }) {
  const norm = (status || '').toLowerCase()

  let style = 'bg-slate-100 text-slate-700 border-slate-200'

  switch (norm) {
    case 'open':
      style = 'bg-emerald-50 text-emerald-700 border-emerald-200'
      break
    case 'closed':
      style = 'bg-slate-100 text-slate-600 border-slate-200'
      break
    case 'applied':
      style = 'bg-blue-50 text-blue-700 border-blue-200'
      break
    case 'shortlisted':
      style = 'bg-amber-50 text-amber-700 border-amber-200'
      break
    case 'confirmed':
      style = 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold'
      break
    case 'rejected':
      style = 'bg-rose-50 text-rose-700 border-rose-200'
      break
    case 'pending':
      style = 'bg-amber-50 text-amber-700 border-amber-200'
      break
    case 'approved':
      style = 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold'
      break
    default:
      style = 'bg-slate-100 text-slate-700 border-slate-200'
  }

  const display = label || (norm.charAt(0).toUpperCase() + norm.slice(1))

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}
    >
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-70"></span>
      {display}
    </span>
  )
}
