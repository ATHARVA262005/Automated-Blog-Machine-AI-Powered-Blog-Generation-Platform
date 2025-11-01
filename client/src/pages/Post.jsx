import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

export default function Post() {
  const { id } = useParams();
  const [post, setPost] = useState(null);

  useEffect(() => {
    fetch(`https://automated-blog-backend-954750414634.asia-south1.run.app/api/posts/${id}`)
      .then(res => res.json())
      .then(data => setPost(data));
  }, [id]);

  if (!post) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="container mx-auto max-w-2xl p-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-900 text-center">{post.title}</h2>
        <p className="mb-8 text-lg text-gray-800 whitespace-pre-line">
          {post.content}
        </p>
        <div className="flex justify-between items-center mt-6">
          <span className="text-sm text-gray-400">By {post.author}</span>
          {post.createdAt && (
            <span className="text-xs text-gray-300">{new Date(post.createdAt).toLocaleString()}</span>
          )}
        </div>
      </div>
    </div>
  );
}
