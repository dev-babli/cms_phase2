import { NextRequest, NextResponse } from 'next/server';
import { blogPosts } from '@/lib/cms/api';

export async function GET(request: NextRequest) {
  try {
    // Get all blog posts (including drafts)
    const posts = await blogPosts.getAll(false);
    
    // Extract unique authors
    const authors = new Set<string>();
    posts.forEach((post: any) => {
      if (post.author && post.author.trim()) {
        authors.add(post.author.trim());
      }
    });
    
    // Extract unique categories
    const categories = new Set<string>();
    posts.forEach((post: any) => {
      if (post.category && post.category.trim()) {
        categories.add(post.category.trim());
      }
    });
    
    // Extract unique tags (from comma-separated string)
    const tags = new Set<string>();
    posts.forEach((post: any) => {
      if (post.tags && post.tags.trim()) {
        const tagList = post.tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag.length > 0);
        tagList.forEach((tag: string) => tags.add(tag));
      }
    });
    
    return NextResponse.json(
      {
        success: true,
        data: {
          authors: Array.from(authors).sort(),
          categories: Array.from(categories).sort(),
          tags: Array.from(tags).sort(),
        },
      },
      {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
      }
    );
  } catch (error: any) {
    console.error('Metadata API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'Failed to fetch metadata',
      },
      {
        status: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
      }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

