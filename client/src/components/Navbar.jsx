import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="border-b border-gray-200 bg-white mb-8">
      <div className="container mx-auto flex justify-between items-center py-4">
        <Link to="/" className="font-bold text-xl text-gray-900">Blog Machine</Link>
        <div className="space-x-6">
          <Link to="/" className="text-gray-700 hover:underline">Home</Link>
          <Link to="/new" className="text-gray-700 hover:underline">New Post</Link>
        </div>
      </div>
    </nav>
  );
}
