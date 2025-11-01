import React, { useEffect, useState } from 'react';
import PostList from '../components/PostList';

export default function Home() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetch('https://automated-blog-backend-954750414634.asia-south1.run.app/api/posts')
      .then(res => res.json())
      .then(data => setPosts(data));
  }, []);

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="container mx-auto max-w-3xl p-6">
        <h1 className="text-4xl font-extrabold mb-8 text-gray-900 text-center">Automated Blog Machine</h1>
        <PostList posts={posts} />
      </div>
    </div>
  );
}
