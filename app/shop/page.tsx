'use client';

import { CATEGORIES } from '@/lib/data';
import { useProducts } from '@/lib/hooks';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Loader2, SlidersHorizontal, Search, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/components/cart-context';

import { Suspense } from 'react';

function ShopContent() {
  const searchParams = useSearchParams();
  const initCategory = searchParams.get('category') || 'All';
  const initSearch = searchParams.get('q') || '';
  
  const [activeCategory, setActiveCategory] = useState(initCategory);
  const [searchQuery, setSearchQuery] = useState(initSearch);
  const [sortOption, setSortOption] = useState('Newest');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [showFilters, setShowFilters] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<any>(null);
  
  const { products, loading } = useProducts();
  const { addToCart } = useCart();

  useEffect(() => {
     if (searchParams.get('category')) {
         // eslint-disable-next-line react-hooks/set-state-in-effect
         setActiveCategory(searchParams.get('category')!);
     }
  }, [searchParams]);

  let filteredProducts = [...products];

  if (activeCategory !== 'All') {
      filteredProducts = filteredProducts.filter(p => p.category === activeCategory);
  }
  if (searchQuery.trim() !== '') {
      filteredProducts = filteredProducts.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }
  filteredProducts = filteredProducts.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);
  
  if (sortOption === 'Price: Low to High') {
      filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortOption === 'Price: High to Low') {
      filteredProducts.sort((a, b) => b.price - a.price);
  } else {
      // Newest (assuming useProducts returns them sorted by newest already, but let's be safe)
      filteredProducts.sort((a, b) => {
         const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
         const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
         return tB - tA;
      });
  }

  return (
    <>
      {quickViewProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
             <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setQuickViewProduct(null)}></div>
             <div className="relative bg-white w-full max-w-5xl h-[85vh] flex shadow-2xl animate-in fade-in zoom-in-95 duration-300">
                <button onClick={() => setQuickViewProduct(null)} className="absolute top-4 right-4 z-10 w-10 h-10 bg-white shadow-lg flex items-center justify-center rounded-full hover:bg-black hover:text-white transition-colors">
                   <X className="w-5 h-5" />
                </button>
                <div className="w-1/2 aspect-[4/5] bg-gray-100 hidden md:block h-full">
                   <img src={(quickViewProduct.images && quickViewProduct.images.length > 0) ? quickViewProduct.images[0] : quickViewProduct.image} alt={quickViewProduct.name} className="w-full h-full object-cover" />
                </div>
                <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center overflow-y-auto">
                   <div className="mb-2 uppercase tracking-widest text-xs font-bold text-gray-400">{quickViewProduct.category}</div>
                   <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter mb-4 leading-tight">{quickViewProduct.name}</h2>
                   <p className="font-mono text-2xl mb-6">${Number(quickViewProduct.price).toFixed(2)}</p>
                   <p className="text-gray-600 mb-8 leading-relaxed line-clamp-4">{quickViewProduct.description || "Premium performance gear. Engineered for the modern game."}</p>
                   
                   <div className="flex flex-col gap-4 mt-auto">
                     <button
                        onClick={() => {
                            addToCart(quickViewProduct);
                            setQuickViewProduct(null);
                        }}
                        className="w-full text-center bg-gray-200 text-black font-black uppercase tracking-widest text-lg py-5 hover:bg-gray-300 transition-colors"
                     >
                        Add to Cart
                     </button>
                     <Link href={`/product/${quickViewProduct.id}`} className="w-full text-center bg-black text-white font-black uppercase tracking-widest text-lg py-5 hover:bg-zinc-800 transition-colors">
                        View Full Details
                     </Link>
                   </div>
                </div>
             </div>
          </div>
      )}

    <div className="pt-32 pb-24 px-6 lg:px-8 max-w-7xl mx-auto min-h-screen">
      <div className="mb-12 md:mb-16">
        <h1 className="text-5xl md:text-7xl font-black font-sans uppercase tracking-tighter mb-6">Shop</h1>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
            {/* Categories */}
            <div className="flex flex-wrap gap-3 items-center">
                {CATEGORIES.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-6 py-2 rounded-full font-bold uppercase tracking-wider text-xs transition-colors border ${
                            activeCategory === cat 
                            ? 'border-black bg-black text-white' 
                            : 'border-gray-200 text-gray-600 hover:border-black hover:text-black'
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Top Bar Actions */}
            <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
                <div className="relative border border-gray-200 bg-gray-50 flex-1 md:w-64">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                   <input 
                      type="text" 
                      placeholder="Search archive..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-transparent border-none py-2 pl-10 pr-4 text-black text-sm font-mono focus:outline-none focus:ring-1 focus:ring-brand-neon focus:ring-inset"
                   />
                </div>
                <button 
                   onClick={() => setShowFilters(!showFilters)}
                   className="flex items-center gap-2 border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-bold uppercase text-black hover:border-black hover:text-black transition-colors"
                >
                   <SlidersHorizontal className="w-4 h-4" /> Filters
                </button>
            </div>
        </div>

        {/* Advanced Filters Drawer/Panel */}
        {showFilters && (
            <div className="bg-gray-50 border border-gray-200 p-6 mb-8 animate-in slide-in-from-top-4 duration-300">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <div>
                        <h4 className="text-black font-bold uppercase tracking-wider text-xs mb-4">Sort By</h4>
                        <select 
                            value={sortOption}
                            onChange={(e) => setSortOption(e.target.value)}
                            className="w-full bg-white border border-gray-200 text-black p-3 font-mono text-sm focus:outline-none focus:border-black"
                        >
                            <option>Newest</option>
                            <option>Price: Low to High</option>
                            <option>Price: High to Low</option>
                        </select>
                    </div>
                    <div>
                        <h4 className="text-black font-bold uppercase tracking-wider text-xs mb-4">Price Range (Max: ${priceRange[1]})</h4>
                        <input 
                            type="range"
                            min="0"
                            max="10000"
                            step="10"
                            value={priceRange[1]}
                            onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                            className="w-full accent-black"
                        />
                        <div className="flex justify-between text-gray-500 font-mono text-xs mt-2">
                           <span>$0</span>
                           <span>$10000</span>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>

      {loading ? (
          <div className="flex justify-center items-center py-32">
             <Loader2 className="h-10 w-10 animate-spin text-black" />
          </div>
      ) : filteredProducts.length === 0 ? (
          <div className="text-center py-24 text-gray-600">
             <p>No products available yet.</p>
          </div>
      ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 gap-y-16">
        {filteredProducts.map((product) => (
             <div key={product.id} className="group block relative cursor-pointer">
             <div className="relative aspect-[4/5] bg-gray-200 overflow-hidden mb-5">
               {product.badge && (
                 <div className="absolute top-4 left-4 z-10 bg-white text-white text-xs font-bold uppercase tracking-wider px-3 py-1">
                   {product.badge}
                 </div>
               )}
               {product.isNew && !product.badge && (
                 <div className="absolute top-4 left-4 z-10 bg-black text-white text-xs font-bold uppercase tracking-wider px-3 py-1">
                   New Drop
                 </div>
               )}
               {/* eslint-disable-next-line @next/next/no-img-element */}
               <Link href={`/product/${product.id}`} className="block w-full h-full">
                 <img 
                   src={(product.images && product.images.length > 0) ? product.images[0] : product.image} 
                   alt={product.name}
                   className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                 />
               </Link>
               <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6 pointer-events-none">
                   <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQuickViewProduct(product); }} className="w-full py-4 bg-black text-white font-bold uppercase tracking-wider text-sm flex items-center justify-center translate-y-4 group-hover:translate-y-0 transition-transform duration-300 pointer-events-auto shadow-xl">
                       Quick View
                   </button>
               </div>
             </div>
             <Link href={`/product/${product.id}`} className="block">
               <div className="flex justify-between items-start mb-2">
                 <h3 className="font-bold text-lg leading-tight group-hover:text-gray-700 transition-colors pr-4">{product.name}</h3>
               </div>
               <p className="text-gray-600 text-sm mb-3">{product.category}</p>
               <p className="font-mono text-black font-medium text-lg">${Number(product.price).toFixed(2)}</p>
             </Link>
           </div>
        ))}
      </div>
      )}
    </div>
    </>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 pb-24 flex items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-black" /></div>}>
      <ShopContent />
    </Suspense>
  )
}
