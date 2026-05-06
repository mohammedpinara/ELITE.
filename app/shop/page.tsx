'use client';

import { CATEGORIES } from '@/lib/data';
import { useProducts } from '@/lib/hooks';
import { useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

export default function ShopPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const { products, loading } = useProducts();

  const filteredProducts = activeCategory === "All" 
    ? products 
    : products.filter(p => p.category === activeCategory);

  return (
    <div className="pt-32 pb-24 px-6 lg:px-8 max-w-7xl mx-auto min-h-screen">
      <div className="mb-12 md:mb-16">
        <h1 className="text-5xl md:text-7xl font-black font-sans uppercase tracking-tighter mb-6">Archive</h1>
        
        {/* Filters */}
        <div className="flex flex-wrap gap-4 items-center">
            {CATEGORIES.map(cat => (
                <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-6 py-2 rounded-full font-bold uppercase tracking-wider text-xs transition-colors border ${
                        activeCategory === cat 
                        ? 'border-brand-neon bg-brand-neon text-brand-black' 
                        : 'border-brand-dark text-gray-400 hover:border-white hover:text-white'
                    }`}
                >
                    {cat}
                </button>
            ))}
        </div>
      </div>

      {loading ? (
          <div className="flex justify-center items-center py-32">
             <Loader2 className="h-10 w-10 animate-spin text-brand-neon" />
          </div>
      ) : filteredProducts.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
             <p>No products available yet.</p>
          </div>
      ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 gap-y-16">
        {filteredProducts.map((product) => (
             <Link key={product.id} href={`/product/${product.id}`} className="group block">
             <div className="relative aspect-[4/5] bg-brand-dark overflow-hidden mb-5">
               {product.badge && (
                 <div className="absolute top-4 left-4 z-10 bg-white text-brand-black text-xs font-bold uppercase tracking-wider px-3 py-1">
                   {product.badge}
                 </div>
               )}
               {product.isNew && !product.badge && (
                 <div className="absolute top-4 left-4 z-10 bg-brand-neon text-brand-black text-xs font-bold uppercase tracking-wider px-3 py-1">
                   New Drop
                 </div>
               )}
               {/* eslint-disable-next-line @next/next/no-img-element */}
               <img 
                 src={product.image} 
                 alt={product.name}
                 className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
               />
               <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                   <span className="w-full py-4 bg-brand-neon text-brand-black font-bold uppercase tracking-wider text-sm flex items-center justify-center translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                       Quick View
                   </span>
               </div>
             </div>
             <div>
               <div className="flex justify-between items-start mb-2">
                 <h3 className="font-bold text-lg leading-tight group-hover:text-brand-neon transition-colors pr-4">{product.name}</h3>
               </div>
               <p className="text-gray-400 text-sm mb-3">{product.category}</p>
               <p className="font-mono text-white font-medium text-lg">${Number(product.price).toFixed(2)}</p>
             </div>
           </Link>
        ))}
      </div>
      )}
    </div>
  );
}
