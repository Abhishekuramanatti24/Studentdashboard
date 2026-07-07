// components/Skeletons.jsx
import React from 'react';

export function DashboardSkeleton() {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-pulse">
      {/* Welcome Banner Skeleton */}
      <div className="space-y-2">
        <div className="h-8 w-64 bg-slate-200 rounded-lg" />
        <div className="h-4 w-96 bg-slate-200 rounded-md" />
      </div>

      {/* Continue Learning + Overall Progress Skeletons */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="h-48 bg-white rounded-xl border border-slate-100 p-5 space-y-4">
          <div className="h-4 w-24 bg-slate-200 rounded-md" />
          <div className="h-6 w-3/4 bg-slate-200 rounded-lg" />
          <div className="h-4 w-1/2 bg-slate-200 rounded-md" />
          <div className="h-2.5 w-full bg-slate-200 rounded-full" />
        </div>
        <div className="h-48 bg-white rounded-xl border border-slate-100 p-5 space-y-4">
          <div className="h-4 w-28 bg-slate-200 rounded-md" />
          <div className="flex gap-4 items-center">
            <div className="w-16 h-16 rounded-full bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 bg-slate-200 rounded-md" />
              <div className="h-3 w-1/2 bg-slate-200 rounded-md" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Statistics Skeleton */}
      <div className="space-y-3">
        <div className="h-4 w-32 bg-slate-200 rounded-md" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-white rounded-xl border border-slate-100 p-4 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-slate-200" />
              <div className="h-4 w-1/2 bg-slate-200 rounded-md" />
              <div className="h-3 w-2/3 bg-slate-200 rounded-md" />
            </div>
          ))}
        </div>
      </div>

      {/* Recent Subjects Skeleton */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <div className="h-4 w-36 bg-slate-200 rounded-md" />
          <div className="h-4 w-16 bg-slate-200 rounded-md" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-48 bg-white rounded-xl border border-slate-100 p-4 space-y-3">
              <div className="h-24 bg-slate-200 rounded-lg w-full" />
              <div className="h-4 w-2/3 bg-slate-200 rounded-md" />
              <div className="h-3 w-1/2 bg-slate-200 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export function SubjectsSkeleton() {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-pulse">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded bg-slate-200" />
        <div className="h-8 w-40 bg-slate-200 rounded-lg" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-56 bg-white rounded-xl border border-slate-100 p-4 space-y-4">
            <div className="h-28 bg-slate-200 rounded-lg w-full" />
            <div className="space-y-2">
              <div className="h-4 w-3/4 bg-slate-200 rounded-md" />
              <div className="h-3 w-full bg-slate-200 rounded-md" />
            </div>
            <div className="h-2.5 bg-slate-200 rounded-full w-full" />
          </div>
        ))}
      </div>
    </main>
  );
}

export function TopicsSkeleton() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-pulse">
      <div className="h-4 w-24 bg-slate-200 rounded-md" />
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded bg-slate-200" />
        <div className="h-8 w-48 bg-slate-200 rounded-lg" />
      </div>

      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 bg-white rounded-xl border border-slate-100 p-4 flex justify-between items-center">
            <div className="space-y-2 flex-1">
              <div className="h-4 w-1/3 bg-slate-200 rounded-md" />
              <div className="h-3 w-1/4 bg-slate-200 rounded-md" />
            </div>
            <div className="w-20 h-8 bg-slate-200 rounded-lg" />
          </div>
        ))}
      </div>
    </main>
  );
}
