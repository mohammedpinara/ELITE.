'use client';

import { useProducts } from '@/lib/hooks';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

export function FeaturedProducts() {
  const { products, loading } = useProducts();

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-white" />
      </div>
    );
  }

  // Filter products explicitly tagged as latest drops, fallback to recent
  let featured = products.filter((p: any) => p.isLatestDrop);
  if (featured.length === 0) {
    featured = [...products].sort((a, b) => {
        const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return tB - tA;
    });
  }
  featured = featured.slice(0, 4);

  if (featured.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {featured.map((product: any) => (
         <Link key={product.id} href={`/product/${product.id}`} className="group block z-20">
         <div className="relative aspect-[4/5] bg-zinc-800 rounded-xl overflow-hidden mb-5 border border-white/5">
           <img 
             src={product.image} 
             alt={product.name}
             className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
           />
           <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
               <span className="w-full py-4 bg-white text-black font-bold uppercase tracking-wider text-sm flex items-center justify-center translate-y-4 group-hover:translate-y-0 transition-transform duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.5)] rounded-full">
                   Shop Now
               </span>
           </div>
         </div>
         <div>
           <div className="flex justify-between items-start mb-2">
             <h3 className="font-bold text-lg leading-tight text-white transition-colors">{product.name}</h3>
           </div>
           <p className="text-gray-400 text-sm mb-3 uppercase tracking-wider">{product.category}</p>
           <p className="font-mono text-white font-medium text-lg">${Number(product.price).toFixed(2)}</p>
         </div>
       </Link>
      ))}
    </div>
  );
}
