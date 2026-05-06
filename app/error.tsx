'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="pt-32 pb-24 min-h-screen flex flex-col items-center justify-center text-center px-6">
      <h2 className="text-5xl md:text-7xl font-black font-sans uppercase tracking-tighter mb-6">Error</h2>
      <p className="text-gray-400 text-xl font-light mb-10 text-center">
        Something went wrong on our end. Please try again or return home.
      </p>
      <div className="flex gap-4">
        <button
          onClick={() => reset()}
          className="px-8 py-4 bg-brand-neon text-brand-black font-black uppercase tracking-widest text-sm hover:bg-white transition-colors"
        >
          Try Again
        </button>
        <Link 
          href="/"
          className="px-8 py-4 bg-brand-dark text-white font-black uppercase tracking-widest text-sm hover:bg-white hover:text-black transition-colors"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
