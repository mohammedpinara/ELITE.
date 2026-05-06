'use client';

import { useProduct } from '@/lib/hooks';
import { notFound } from 'next/navigation';
import { useCart } from '@/components/cart-context';
import { useState, use } from 'react';
import { Star, ArrowLeft, Truck, ShieldCheck, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'motion/react';

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { product, loading, error } = useProduct(resolvedParams.id);
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  if (loading) {
     return (
       <div className="pt-32 pb-24 px-6 min-h-screen flex items-center justify-center">
         <Loader2 className="h-10 w-10 animate-spin text-brand-neon" />
       </div>
     );
  }

  if (error || !product) {
    return (
      <div className="pt-32 pb-24 px-6 min-h-screen text-center flex items-center justify-center flex-col">
        <h1 className="text-4xl font-bold uppercase mb-4 text-brand-neon">Product Not Found</h1>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">This item might have been removed, or the link is broken.</p>
        <Link href="/shop" className="px-8 py-4 bg-white text-brand-black hover:bg-brand-neon uppercase font-bold tracking-widest text-sm transition-colors">
          Return to Archive
        </Link>
      </div>
    );
  }

  const sizes = product.category === 'Boots' 
    ? ['7', '8', '8.5', '9', '9.5', '10', '10.5', '11', '12']
    : product.category === 'Apparel' 
      ? ['S', 'M', 'L', 'XL', 'XXL']
      : ['One Size'];

  return (
    <div className="pt-32 pb-24 px-6 lg:px-8 max-w-7xl mx-auto min-h-screen">
      <Link href="/shop" className="inline-flex items-center text-gray-400 hover:text-brand-neon transition-colors mb-10 text-sm font-bold uppercase tracking-wider">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Archive
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Image Gallery (Simplified for demo) */}
        <div className="space-y-4">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="aspect-square bg-brand-dark w-full overflow-hidden relative"
            >
                {product.badge && (
                    <div className="absolute top-6 left-6 z-10 bg-white text-brand-black text-sm font-bold uppercase tracking-wider px-4 py-1">
                    {product.badge}
                    </div>
                )}
                {product.isNew && !product.badge && (
                    <div className="absolute top-6 left-6 z-10 bg-brand-neon text-brand-black text-sm font-bold uppercase tracking-wider px-4 py-1">
                    New Drop
                    </div>
                )}
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            </motion.div>
        </div>

        {/* Product Info */}
        <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             className="flex flex-col"
        >
            <div className="mb-8">
                <p className="text-brand-neon font-bold uppercase tracking-widest text-sm mb-3">{product.category}</p>
                <h1 className="text-4xl md:text-5xl font-black font-sans uppercase tracking-tighter mb-4 leading-tight">
                    {product.name}
                </h1>
                <div className="flex items-center text-white font-mono text-2xl">
                    ${product.price.toFixed(2)}
                </div>
            </div>

            <p className="text-gray-400 text-lg leading-relaxed mb-10">
                {product.description}
            </p>

            <div className="mb-10">
                <div className="flex justify-between items-center mb-4">
                    <span className="font-bold uppercase tracking-wider text-sm">Select Size</span>
                    <button className="text-gray-500 hover:text-white underline text-xs uppercase tracking-wider">Size Guide</button>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                    {sizes.map(size => (
                        <button
                            key={size}
                            onClick={() => setSelectedSize(size)}
                            className={`py-4 text-center font-mono border transition-all ${
                                selectedSize === size 
                                ? 'border-brand-neon bg-brand-neon text-brand-black font-bold' 
                                : 'border-brand-dark hover:border-white text-gray-300'
                            }`}
                        >
                            {size}
                        </button>
                    ))}
                </div>
            </div>

            <button
                onClick={() => {
                   if (!selectedSize) {
                      alert("Please select a size first.");
                      return;
                   }
                   addToCart(product);
                }}
                className={`w-full py-5 font-black uppercase tracking-widest text-lg transition-all ${
                    selectedSize 
                    ? 'bg-white text-brand-black hover:bg-brand-neon hover:text-black' 
                    : 'bg-brand-dark text-gray-500 cursor-not-allowed border border-brand-dark'
                }`}
            >
                {selectedSize ? 'Add To Cart' : 'Select a Size'}
            </button>

            <div className="border-t border-brand-dark mt-12 pt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                 <div className="flex items-start">
                     <Truck className="w-6 h-6 text-brand-neon mr-4 flex-shrink-0" />
                     <div>
                         <h4 className="font-bold text-sm uppercase tracking-wide mb-1">Free Elite Shipping</h4>
                         <p className="text-gray-500 text-xs">On all orders over $150. Delivered in 2-3 business days.</p>
                     </div>
                 </div>
                 <div className="flex items-start">
                     <ShieldCheck className="w-6 h-6 text-brand-neon mr-4 flex-shrink-0" />
                     <div>
                         <h4 className="font-bold text-sm uppercase tracking-wide mb-1">Performance Guarantee</h4>
                         <p className="text-gray-500 text-xs">Test it on the pitch for 30 days. Not satisfied? Return it.</p>
                     </div>
                 </div>
            </div>
        </motion.div>
      </div>
    </div>
  );
}
