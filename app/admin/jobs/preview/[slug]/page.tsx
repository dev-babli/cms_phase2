"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import Link from "next/link";

export default function JobPreviewPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug || slug === 'new') {
      setError("Please save the job posting first to preview");
      setLoading(false);
      return;
    }

    fetchJob(slug);
  }, [slug]);

  const fetchJob = async (jobSlug: string) => {
    try {
      // Try to fetch by slug first
      let res = await fetch(`/api/cms/jobs`);
      const allData = await res.json();
      
      if (allData.success) {
        const foundJob = allData.data.find((j: any) => j.slug === jobSlug || j.id?.toString() === jobSlug);
        if (foundJob) {
          setJob(foundJob);
          setLoading(false);
          return;
        }
      }

      // If not found, try by ID
      res = await fetch(`/api/cms/jobs/${jobSlug}`);
      const data = await res.json();

      if (data.success && data.data) {
        setJob(data.data);
      } else {
        setError("Job posting not found");
      }
    } catch (err) {
      console.error("Failed to fetch job:", err);
      setError("Failed to load job posting");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Preview Not Available</h1>
          <p className="text-slate-600">{error || "The job posting you're looking for doesn't exist."}</p>
          <Link href="/admin/jobs" className="mt-4 inline-block text-blue-600 hover:underline">
            Back to Job Postings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      {/* Preview Banner */}
      <div className="bg-yellow-500 text-white px-6 py-3 text-center font-semibold">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span>📄 Preview Mode - {job.published ? "Published" : "Draft"} Job Posting</span>
          <div className="flex items-center gap-4">
            <button
              onClick={() => window.close()}
              className="text-white hover:underline font-normal"
            >
              Close Preview
            </button>
          </div>
        </div>
      </div>

      {/* Content Preview */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="bg-white rounded-lg shadow-sm border p-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            {job.title}
          </h1>
          
          <div className="flex flex-wrap gap-4 mb-6 text-sm text-slate-600">
            {job.location && <span>📍 {job.location}</span>}
            {job.employment_type && <span>💼 {job.employment_type}</span>}
            {job.remote && <span>🏠 Remote</span>}
            {job.salary_range && <span>💰 {job.salary_range}</span>}
          </div>

          {job.categories && (
            <div className="flex flex-wrap gap-2 mb-6">
              {job.categories.split(',').map((cat: string, idx: number) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium"
                >
                  {cat.trim()}
                </span>
              ))}
            </div>
          )}

          {job.description && (
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Description</h2>
              <div
                className="prose prose-lg max-w-none"
                dangerouslySetInnerHTML={{ __html: job.description }}
              />
            </div>
          )}

          {job.requirements && (
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Requirements</h2>
              <div
                className="prose prose-lg max-w-none"
                dangerouslySetInnerHTML={{ __html: job.requirements }}
              />
            </div>
          )}

          {job.skills && (
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Skills</h2>
              <div
                className="prose prose-lg max-w-none"
                dangerouslySetInnerHTML={{ __html: job.skills }}
              />
            </div>
          )}

          {job.apply_url && (
            <div className="mt-8 pt-8 border-t">
              <a
                href={job.apply_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                Apply Now →
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

