import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="pt-32 pb-24 min-h-screen w-full">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 mb-24">
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black font-sans uppercase tracking-tighter mb-8 leading-none max-w-4xl">
            We build for the <span className="text-brand-neon">obsessed</span>.
        </h1>
        <p className="text-xl md:text-2xl text-gray-400 font-light max-w-2xl leading-relaxed">
            ELITE was born from a singular vision: to merge the clinical precision of professional football gear with the unapologetic swagger of Western street culture. 
        </p>
      </div>

      <div className="w-full h-[60vh] bg-brand-dark relative mb-24">
          <img src="https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?q=80&w=2600&auto=format&fit=crop" alt="Football Culture" className="w-full h-full object-cover grayscale opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-black via-transparent to-brand-black" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8">
         <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
            <div>
                 <h2 className="text-3xl md:text-4xl font-black font-sans uppercase tracking-tighter mb-6">The Philosophy</h2>
                 <p className="text-gray-400 text-lg leading-relaxed mb-6">
                    We don&apos;t do basics. Every stitch, every stud, every fiber is engineered with purpose. We look at football not just as a game, but as an arena for self-expression. 
                 </p>
                 <p className="text-gray-400 text-lg leading-relaxed">
                    Our gear is designed to perform at the highest levels of the sport while looking devastatingly sharp. It’s for the player who wants to dominate their opponent and look better doing it.
                 </p>
            </div>
            <div>
                <div className="border border-brand-dark p-12 bg-[#0a0a0a]">
                     <h3 className="text-brand-neon font-bold uppercase tracking-widest text-sm mb-4">Our Mission</h3>
                     <p className="text-2xl font-bold font-sans uppercase tracking-tighter leading-snug">
                        &quot;To equip athletes who refuse to compromise on performance or aesthetic.&quot;
                     </p>
                </div>
            </div>
         </div>
      </div>
    </div>
  );
}
