import React from 'react';
import { Link } from 'react-router-dom';

export default function PostList({ posts }) {
  if (!posts.length) return <div>No posts yet.</div>;
  return (
    <ul className="space-y-8">
      {posts.map(post => (
        <li key={post._id || post.id} className="bg-white border border-gray-200 rounded-lg p-8">
          <Link to={`/post/${post._id || post.id}`} className="text-2xl font-bold text-gray-900 hover:underline mb-2 block">
            {post.title}
          </Link>
          <p className="text-gray-700 mb-4 whitespace-pre-line">{post.content.slice(0, 180)}{post.content.length > 180 ? '...' : ''}</p>
          <span className="text-sm text-gray-400">By {post.author}</span>
        </li>
      ))}
    </ul>
  );
}
