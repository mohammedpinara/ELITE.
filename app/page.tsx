'use client';

import Link from 'next/link';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useProducts, Product } from '@/lib/hooks';

function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/product/${product.id}`} className="group block">
      <div className="relative aspect-[4/5] bg-brand-dark overflow-hidden mb-4">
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
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-bold text-lg leading-tight group-hover:text-brand-neon transition-colors">{product.name}</h3>
        </div>
        <p className="text-gray-400 text-sm mb-2">{product.category}</p>
        <p className="font-mono text-white font-medium">${Number(product.price).toFixed(2)}</p>
      </div>
    </Link>
  );
}

export default function Home() {
  const { products, loading } = useProducts();
  const featuredProducts = products.slice(0, 4);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-brand-black">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-t from-brand-black via-black/40 to-transparent z-10" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px] z-[5] opacity-20" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src="https://images.unsplash.com/photo-1518605368461-1e1e11af2c02?q=80&w=2600&auto=format&fit=crop" 
            alt="Hero Background" 
            className="w-full h-full object-cover filter contrast-125 saturate-50"
          />
        </div>
        <div className="relative z-20 text-center px-4 max-w-5xl mx-auto mt-20">
          <div className="inline-block bg-brand-neon text-brand-black px-3 py-1 text-sm font-bold uppercase tracking-widest mb-6 rotate-[-2deg]">
            New Season. No Limits.
          </div>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black font-sans tracking-tighter uppercase mb-6 leading-[0.85] text-white mix-blend-difference drop-shadow-2xl">
            DOMINATE <br/>
            <span className="text-white">THE PITCH</span>
          </h1>
          <p className="text-lg md:text-2xl text-gray-300 mb-10 max-w-2xl mx-auto font-light tracking-wide mix-blend-difference">
             Unapologetic performance gear engineered for the streets and the stadium. Stand out. Speed up.
          </p>
          <Link 
            href="/shop"
            className="inline-flex items-center px-10 py-5 bg-brand-neon text-brand-black font-black uppercase tracking-widest text-lg hover:bg-white hover:scale-105 transition-all duration-300 group"
          >
            Enter The Store
            <ArrowRight className="ml-3 h-6 w-6 transform group-hover:translate-x-2 transition-transform" />
          </Link>
        </div>
      </section>

      {/* Featured Grid */}
      <section className="py-24 px-6 lg:px-8 max-w-7xl mx-auto relative z-20 bg-brand-black">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12">
            <div>
                <h2 className="text-5xl md:text-6xl font-black font-sans tracking-tighter uppercase mb-4 text-white drop-shadow-lg">The New <span className="text-brand-neon">Standard</span></h2>
                <p className="text-gray-400 max-w-md font-mono text-sm tracking-wide">LATEST DROPS ENGINEERED TO GIVE YOU THE ULTIMATE EDGE.</p>
            </div>
            <Link href="/shop" className="group flex items-center text-sm font-bold uppercase tracking-widest mt-6 md:mt-0 pb-1 border-b-2 border-brand-neon text-brand-neon hover:text-white hover:border-white transition-all">
                Access All Gear <ArrowRight className="ml-2 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
            </Link>
        </div>
        
        {loading ? (
             <div className="flex justify-center items-center py-24">
                 <Loader2 className="h-8 w-8 animate-spin text-brand-neon" />
             </div>
        ) : featuredProducts.length === 0 ? (
             <div className="text-center py-24 text-gray-400">
                 <p>No products available yet.</p>
             </div>
        ) : (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {featuredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        )}
      </section>

      {/* Category Banner */}
      <section className="py-12 px-6 lg:px-8 max-w-screen-2xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[80vh] min-h-[600px]">
            <Link href="/shop?category=Boots" className="relative group overflow-hidden bg-brand-dark">
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors z-10 duration-500"/>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=1000&auto=format&fit=crop" className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700" alt="Boots" />
                <div className="absolute inset-0 z-20 flex flex-col justify-end p-10 md:p-16">
                    <h3 className="text-4xl md:text-6xl font-black font-sans uppercase tracking-tighter mb-4">Precision<br/>Striking</h3>
                    <span className="inline-flex items-center text-brand-neon font-bold uppercase tracking-wider text-sm">
                        Shop Boots <ArrowRight className="ml-2 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                    </span>
                </div>
            </Link>
            <div className="grid grid-rows-2 gap-6">
                <Link href="/shop?category=Apparel" className="relative group overflow-hidden bg-brand-dark">
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors z-10 duration-500"/>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="https://images.unsplash.com/photo-1517466787929-bc90951d0974?q=80&w=1000&auto=format&fit=crop" className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700" alt="Apparel" />
                    <div className="absolute inset-0 z-20 flex flex-col justify-end p-8 md:p-12">
                        <h3 className="text-3xl md:text-4xl font-black font-sans uppercase tracking-tighter mb-3">Performance<br/>Apparel</h3>
                        <span className="inline-flex items-center text-white font-bold uppercase tracking-wider text-sm">
                            Shop Clothing <ArrowRight className="ml-2 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                        </span>
                    </div>
                </Link>
                <Link href="/shop?category=Accessories" className="relative group overflow-hidden bg-brand-dark">
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors z-10 duration-500"/>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="https://plus.unsplash.com/premium_photo-1661335311246-abe5e62fba2c?q=80&w=1000&auto=format&fit=crop" className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700" alt="Accessories" />
                    <div className="absolute inset-0 z-20 flex flex-col justify-end p-8 md:p-12">
                        <h3 className="text-3xl md:text-4xl font-black font-sans uppercase tracking-tighter mb-3">Elite<br/>Accessories</h3>
                        <span className="inline-flex items-center text-white font-bold uppercase tracking-wider text-sm">
                            Shop Gear <ArrowRight className="ml-2 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                        </span>
                    </div>
                </Link>
            </div>
        </div>
      </section>

      {/* Manifesto / Culture Section */}
      <section className="py-32 px-6 lg:px-8 bg-brand-black relative overflow-hidden">
        <div className="absolute -left-[50%] top-1/2 -translate-y-1/2 text-[20vw] font-black font-sans text-brand-dark whitespace-nowrap opacity-50 z-0">
            NO EXCUSES
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
            <h2 className="text-4xl md:text-6xl font-black font-sans tracking-tighter uppercase mb-8 leading-tight">
                For players who take <br className="hidden md:block"/> <span className="text-brand-neon">the game seriously</span>.
            </h2>
            <p className="text-xl md:text-2xl text-gray-400 font-light max-w-3xl mx-auto leading-relaxed">
                We bridge the gap between high-performance athletic engineering and the raw, unapologetic energy of Western street culture. You don&apos;t just play the game. You dominate it.
            </p>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-24 px-6 lg:px-8 bg-[#111] border-t border-brand-dark">
        <div className="max-w-3xl mx-auto text-center">
             <h2 className="text-3xl md:text-4xl font-black font-sans tracking-tighter uppercase mb-4">Join The Roster</h2>
             <p className="text-gray-400 mb-8">Sign up for exclusive drops, early access, and pro-level insights.</p>
             <form className="flex flex-col sm:flex-row max-w-lg mx-auto gap-4">
                <input 
                    type="email" 
                    placeholder="ENTER YOUR EMAIL" 
                    className="flex-1 bg-brand-black border border-brand-dark px-6 py-4 text-white focus:outline-none focus:border-brand-neon transition-colors font-mono text-sm uppercase"
                    required
                />
                <button type="submit" className="px-8 py-4 bg-white text-brand-black font-bold uppercase tracking-wider text-sm hover:bg-brand-neon transition-colors">
                    Subscribe
                </button>
             </form>
        </div>
      </section>
    </div>
  );
}
