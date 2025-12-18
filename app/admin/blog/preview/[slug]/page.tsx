"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import Link from "next/link";

export default function BlogPreviewPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const [content, setContent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug || slug === 'new') {
      setError("Please save the post first to preview");
      setLoading(false);
      return;
    }

    fetchContent(slug);
  }, [slug]);

  const fetchContent = async (contentSlug: string) => {
    try {
      // Try to fetch by slug first (for existing posts)
      let res = await fetch(`/api/cms/blog?published=false`);
      const allData = await res.json();
      
      if (allData.success) {
        const post = allData.data.find((p: any) => p.slug === contentSlug || p.id?.toString() === contentSlug);
        if (post) {
          setContent(post);
          setLoading(false);
          return;
        }
      }

      // If not found, try by ID
      res = await fetch(`/api/cms/blog/${contentSlug}`);
      const data = await res.json();

      if (data.success && data.data) {
        setContent(data.data);
      } else {
        setError("Content not found");
      }
    } catch (err) {
      console.error("Failed to fetch content:", err);
      setError("Failed to load content");
    } finally {
      setLoading(false);
    }
  };

  const stripHtml = (html: string) => {
    if (!html) return "";
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Preview Not Available</h1>
          <p className="text-slate-600">{error || "The content you're looking for doesn't exist."}</p>
          <Link href="/admin/blog" className="mt-4 inline-block text-blue-600 hover:underline">
            Back to Blog Posts
          </Link>
        </div>
      </div>
    );
  }

  const baseUrl = process.env.NEXT_PUBLIC_REACT_APP_URL || "http://localhost:3001";
  const previewUrl = `${baseUrl}/blog/${content.slug}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      {/* Preview Banner */}
      <div className="bg-yellow-500 text-white px-6 py-3 text-center font-semibold">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span>📄 Preview Mode - {content.published ? "Published" : "Draft"} Blog Post</span>
          <div className="flex items-center gap-4">
            {content.published && (
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:underline font-normal"
              >
                View on Site →
              </a>
            )}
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
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            {content.title}
          </h1>
          {content.excerpt && (
            <p className="text-xl text-slate-600 leading-relaxed">
              {stripHtml(content.excerpt)}
            </p>
          )}
          <div className="flex items-center gap-4 mt-4 text-sm text-slate-500">
            {content.author && <span>By {content.author}</span>}
            {content.category && <span>• {content.category}</span>}
            {content.publish_date && (
              <span>• {new Date(content.publish_date).toLocaleDateString()}</span>
            )}
          </div>
          {content.tags && (
            <div className="flex flex-wrap gap-2 mt-4">
              {content.tags.split(',').map((tag: string, idx: number) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium"
                >
                  {tag.trim()}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Featured Image */}
        {content.featured_image && (
          <img
            src={content.featured_image}
            alt={content.title}
            className="w-full h-auto rounded-lg mb-8"
          />
        )}

        {/* Content */}
        {content.content && (
          <div
            className="prose prose-lg max-w-none mb-8"
            dangerouslySetInnerHTML={{ __html: content.content }}
          />
        )}
      </div>
    </div>
  );
}

