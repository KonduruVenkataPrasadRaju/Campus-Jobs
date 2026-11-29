import React from 'react'
import { FolderOpen } from 'lucide-react'

export default function EmptyState({
  title = 'No items found',
  description = 'There are no records to display at this moment.',
  icon: Icon = FolderOpen,
  actionText,
  onAction,
}) {
  return (
    <div className="text-center py-12 px-4 bg-white rounded-xl border border-slate-200 shadow-sm max-w-lg mx-auto my-6">
      <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-800">{title}</h3>
      <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">{description}</p>
      {actionText && onAction && (
        <div className="mt-5">
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
          >
            {actionText}
          </button>
        </div>
      )}
    </div>
  )
}
