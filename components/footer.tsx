import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-brand-dark bg-brand-black pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-1">
            <Link href="/" className="text-2xl font-bold font-sans tracking-tighter text-white inline-block mb-6">
              ELITE<span className="text-brand-neon">.</span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
              Built for the elite game. Premium football gear blending performance with modern Western street culture.
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Shop</h4>
            <ul className="space-y-4 text-gray-400 text-sm">
              <li><Link href="/shop?category=Boots" className="hover:text-brand-neon transition-colors">Latest Boots</Link></li>
              <li><Link href="/shop?category=Apparel" className="hover:text-brand-neon transition-colors">Performance Apparel</Link></li>
              <li><Link href="/shop?category=Accessories" className="hover:text-brand-neon transition-colors">Elite Accessories</Link></li>
              <li><Link href="/shop" className="hover:text-brand-neon transition-colors">All Collections</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Support</h4>
            <ul className="space-y-4 text-gray-400 text-sm">
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us / Support Tickets</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Shipping & Returns</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Size Guide</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">FAQ</Link></li>
            </ul>
          </div>

          <div>
             <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Connect</h4>
             <div className="flex space-x-4 mb-6">
                {/* Social placeholders */}
                <div className="w-10 h-10 border border-brand-dark flex items-center justify-center hover:border-brand-neon hover:text-brand-neon transition-colors cursor-pointer">
                    Ig
                </div>
                <div className="w-10 h-10 border border-brand-dark flex items-center justify-center hover:border-brand-neon hover:text-brand-neon transition-colors cursor-pointer">
                    Tw
                </div>
                <div className="w-10 h-10 border border-brand-dark flex items-center justify-center hover:border-brand-neon hover:text-brand-neon transition-colors cursor-pointer">
                    Tk
                </div>
             </div>
          </div>
        </div>

        <div className="border-t border-brand-dark pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-600">
          <p>&copy; {new Date().getFullYear()} ELITE FOOTBALL. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link href="#" className="hover:text-gray-400">Privacy Policy</Link>
            <Link href="#" className="hover:text-gray-400">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
