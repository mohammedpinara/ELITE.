import Link from 'next/link';
import { FeaturedProducts } from '@/components/featured-products';

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      <section className="w-full h-[100dvh] bg-black flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900 to-black z-0"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/10 rounded-full blur-[100px] z-0 animate-pulse"></div>
        <div className="text-center z-10 px-4 relative">
          <h1 className="text-5xl md:text-8xl font-black uppercase tracking-tighter mb-6 text-white drop-shadow-[0_0_25px_rgba(255,255,255,0.5)] mt-16">
            Dominate<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-200 via-white to-gray-400 drop-shadow-[0_0_30px_rgba(255,255,255,0.8)]">The Pitch</span>
          </h1>
          <p className="text-xl text-gray-400 mb-10 max-w-lg mx-auto text-balance font-mono text-sm leading-relaxed">
            Engineered for elite performance. Discover the pinnacle of modern football aesthetics and revolutionary design.
          </p>
          <Link href="/shop" className="bg-white text-black px-12 py-5 font-black uppercase tracking-widest text-sm hover:bg-gray-200 transition-colors shadow-[0_0_30px_rgba(255,255,255,0.3)] inline-block">
            Access Collection
          </Link>
        </div>
        
        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
            <div className="w-[30px] h-[50px] border-2 border-white/30 rounded-full flex justify-center pt-2">
                <div className="w-1.5 h-3 bg-white rounded-full"></div>
            </div>
        </div>
      </section>

      {/* Featured Categories (Seamless block design as implemented earlier) */}
      <section className="w-full relative bg-zinc-900 pb-32">
        {/* Extends black from hero into zinc-900 */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-black to-zinc-900 pointer-events-none z-0"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-10 relative z-10">
          <h2 className="text-4xl md:text-5xl font-black mb-16 text-center text-white drop-shadow-[0_4px_15px_rgba(0,0,0,0.8)] tracking-tight relative z-20">
            Collections
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 relative z-10 pt-4">
            {[
              { id: 1, name: "Latest Boots", query: "Boots", bg: "bg-white/5 backdrop-blur-xl", border: "border-white/10", led: "from-blue-200/20 via-cyan-400/20 to-transparent", glow: "from-cyan-100/10 via-blue-300/10 to-transparent", shadow: "rgba(34,211,238,0.2)" },
              { id: 2, name: "Performance Apparel", query: "Apparel", bg: "bg-white/5 backdrop-blur-xl", border: "border-white/10", led: "from-pink-200/20 via-rose-400/20 to-transparent", glow: "from-pink-100/10 via-rose-300/10 to-transparent", shadow: "rgba(251,113,133,0.2)" },
              { id: 3, name: "Elite Accessories", query: "Accessories", bg: "bg-white/5 backdrop-blur-xl", border: "border-white/10", led: "from-amber-100/20 via-orange-400/20 to-transparent", glow: "from-amber-50/10 via-orange-300/10 to-transparent", shadow: "rgba(251,146,60,0.2)" }
            ].map(cat => (
               <div key={cat.id} className="relative group p-2 z-10 flex items-center justify-center">
                  <div className={`absolute top-1/2 left-1/2 w-[160%] h-[160%] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(circle,_var(--tw-gradient-stops))] ${cat.glow} rounded-full blur-[55px] opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-1000 animate-pulse pointer-events-none -z-10`}></div>
                  <div className={`absolute inset-4 bg-gradient-to-tr ${cat.led} rounded-3xl blur-[25px] opacity-90 group-hover:opacity-100 group-hover:blur-[35px] transition-all duration-700 pointer-events-none -z-10`}></div>
                  <div 
                    className={`relative w-full aspect-[4/5] ${cat.bg} rounded-2xl overflow-hidden border-[1px] ${cat.border} transition-all duration-500`}
                    style={{ 
                      boxShadow: `0 0 40px -10px ${cat.shadow}, inset 0 0 20px 0px rgba(255,255,255,0.05)` 
                    }}
                  >
                     <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center h-full">
                        <h3 className="text-2xl font-black uppercase tracking-tighter mb-4 text-white group-hover:-translate-y-3 transition-transform duration-500 drop-shadow-sm">{cat.name}</h3>
                        <Link href={`/shop?category=${cat.query}`} className="bg-white text-black px-8 py-4 rounded-full font-bold uppercase tracking-widest text-[11px] opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 hover:bg-gray-200 border border-transparent group-hover:scale-105">Shop {cat.query}</Link>
                     </div>
                  </div>
               </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Live Featured Products Section */}
      <section className="w-full relative bg-zinc-900 pb-32 pt-20 border-t border-zinc-800">
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <h2 className="text-4xl md:text-5xl font-black mb-16 text-center text-white drop-shadow-[0_4px_15px_rgba(0,0,0,0.8)] tracking-tight relative z-20">
            Latest Drops
          </h2>
          <div className="relative z-10">
             <FeaturedProducts />
          </div>
        </div>
      </section>
    </div>
  );
}
