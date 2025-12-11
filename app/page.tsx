'use client';

import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center">
      <div className="text-center text-white">
        <h1 className="text-5xl font-bold mb-4">Debate Diaries</h1>
        <p className="text-xl mb-8 max-w-lg">AI-Powered Community Debate Platform with Real-Time Fact-Checking</p>
        <div className="flex gap-4 justify-center">
          <Link href="/auth/login" className="px-8 py-3 bg-white text-blue-600 font-bold rounded-lg hover:bg-gray-100 transition">
            Login
          </Link>
          <Link href="/auth/signup" className="px-8 py-3 bg-yellow-400 text-gray-800 font-bold rounded-lg hover:bg-yellow-300 transition">
            Sign Up
          </Link>
        </div>
      </div>
    </main>
  );
}
