import React, { useState } from 'react';

export default function NewPost() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('https://automated-blog-backend-954750414634.asia-south1.run.app/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, content, author })
    });
    if (res.ok) {
      setMessage('Post created!');
      setTitle('');
      setContent('');
      setAuthor('');
    } else {
      setMessage('Error creating post');
    }
  };

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="container mx-auto max-w-xl p-8">
        <h2 className="text-3xl font-bold mb-8 text-gray-900 text-center">Create New Post</h2>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <input
            className="border border-gray-300 p-3 w-full rounded focus:outline-none"
            type="text"
            placeholder="Title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />
          <textarea
            className="border border-gray-300 p-3 w-full rounded focus:outline-none min-h-[120px]"
            placeholder="Content"
            value={content}
            onChange={e => setContent(e.target.value)}
            required
          />
          <input
            className="border border-gray-300 p-3 w-full rounded focus:outline-none"
            type="text"
            placeholder="Author"
            value={author}
            onChange={e => setAuthor(e.target.value)}
            required
          />
          <button className="bg-gray-900 text-white px-6 py-2 rounded font-semibold" type="submit">Submit</button>
        </form>
        {message && <p className="mt-4 text-green-600 text-center font-medium">{message}</p>}
      </div>
    </div>
  );
}
