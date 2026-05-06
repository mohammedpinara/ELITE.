import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="pt-32 pb-24 min-h-screen flex flex-col items-center justify-center text-center px-6">
      <h2 className="text-5xl md:text-7xl font-black font-sans uppercase tracking-tighter mb-6">Not Found</h2>
      <p className="text-gray-400 text-xl font-light mb-10 text-center">
        The gear you are looking for does not exist or has been removed.
      </p>
      <Link 
        href="/shop"
        className="px-12 py-5 bg-white text-brand-black font-black uppercase tracking-widest text-sm hover:bg-brand-neon transition-colors"
      >
        Return to Shop
      </Link>
    </div>
  );
}
