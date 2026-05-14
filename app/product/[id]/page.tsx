'use client';

import { useProduct, useAuth, useProfile, handleFirestoreError, useProducts } from '@/lib/hooks';
import { notFound, useRouter } from 'next/navigation';
import { useCart } from '@/components/cart-context';
import { useState, use, useEffect } from 'react';
import { Star, ArrowLeft, Truck, ShieldCheck, Loader2, Heart, Share2, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { db } from '@/lib/firebase';
import { doc, setDoc, onSnapshot, collection, query, orderBy, serverTimestamp, deleteDoc } from 'firebase/firestore';

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: any;
}

const swipeConfidenceThreshold = 10000;
const swipePower = (offset: number, velocity: number) => {
  return Math.abs(offset) * velocity;
};

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { product, loading, error } = useProduct(resolvedParams.id);
  const { products } = useProducts();
  const { user } = useAuth();
  const { profile } = useProfile(user);
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const router = useRouter();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
     if (!resolvedParams.id) return;
     const q = query(collection(db, 'products', resolvedParams.id, 'reviews'), orderBy('createdAt', 'desc'));
     const unsubscribe = onSnapshot(q, (snapshot) => {
         setReviews(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review)));
     });
     return () => unsubscribe();
  }, [resolvedParams.id]);

  const toggleWishlist = async () => {
      if (!user) {
          alert('Please sign in to add to wishlist.');
          return;
      }
      try {
          const currentWishlist = profile?.wishlist || [];
          let updatedWishlist;
          if (currentWishlist.includes(resolvedParams.id)) {
             updatedWishlist = currentWishlist.filter((id: string) => id !== resolvedParams.id);
          } else {
             updatedWishlist = [...currentWishlist, resolvedParams.id];
          }
          await setDoc(doc(db, 'users', user.uid), { wishlist: updatedWishlist }, { merge: true });
      } catch (e: any) {
          alert('Failed to update wishlist: ' + e.message);
      }
  };

  const submitReview = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user) {
          alert('Please sign in to leave a review.');
          return;
      }
      if (!reviewForm.comment.trim()) return;

      setSubmittingReview(true);
      try {
          const newReviewRef = doc(collection(db, 'products', resolvedParams.id, 'reviews'));
          await setDoc(newReviewRef, {
             userId: user.uid,
             userName: user.email?.split('@')[0] || 'User',
             rating: reviewForm.rating,
             comment: reviewForm.comment.trim(),
             createdAt: serverTimestamp()
          });
          setReviewForm({ rating: 5, comment: '' });
      } catch (err: any) {
          alert("Failed to submit review: " + err.message);
      } finally {
          setSubmittingReview(false);
      }
  };

  const shareProduct = () => {
      if (navigator.share) {
          navigator.share({
              title: product?.name,
              url: window.location.href
          }).catch(console.error);
      } else {
          navigator.clipboard.writeText(window.location.href);
          alert('Link copied to clipboard!');
      }
  };

  if (loading) {
     return (
       <div className="pt-32 pb-24 px-6 min-h-screen flex items-center justify-center">
         <Loader2 className="h-10 w-10 animate-spin text-black" />
       </div>
     );
  }

  if (error || !product) {
    return (
      <div className="pt-32 pb-24 px-6 min-h-screen text-center flex items-center justify-center flex-col">
        <h1 className="text-4xl font-bold uppercase mb-4 text-black">Product Not Found</h1>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">This item might have been removed, or the link is broken.</p>
        <Link href="/shop" className="px-8 py-4 bg-white text-white hover:bg-black uppercase font-bold tracking-widest text-sm transition-colors">
          Return to Archive
        </Link>
      </div>
    );
  }

  const sizes = product.hasSizes === false 
    ? []
    : product.sizes && product.sizes.length > 0 
      ? product.sizes
      : product.category === 'Boots' 
        ? ['7', '8', '8.5', '9', '9.5', '10', '10.5', '11', '12']
        : product.category === 'Apparel' 
          ? ['S', 'M', 'L', 'XL', 'XXL']
          : ['One Size'];

  const images = (product.images && product.images.length > 0) ? product.images : (product.image ? [product.image] : []);

  const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="pt-32 pb-24 px-6 lg:px-8 max-w-7xl mx-auto min-h-screen">
      <Link href="/shop" className="inline-flex items-center text-gray-600 hover:text-black transition-colors mb-10 text-sm font-bold uppercase tracking-wider">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Archive
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Image Gallery */}
        <div className="space-y-4">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="aspect-square bg-gray-100 w-full overflow-hidden relative group cursor-crosshair rounded-2xl"
            >
                {product.badge && (
                    <div className="absolute top-6 left-6 z-10 bg-white text-black text-sm font-bold uppercase tracking-wider px-4 py-1 shadow-sm">
                    {product.badge}
                    </div>
                )}
                {product.isLatestDrop && !product.badge && (
                    <div className="absolute top-6 left-6 z-10 bg-black text-white text-sm font-bold uppercase tracking-wider px-4 py-1 shadow-sm">
                    Latest Drop
                    </div>
                )}
                
                <motion.img 
                   key={currentImageIndex}
                   src={images[currentImageIndex]} 
                   alt={`${product.name} - view ${currentImageIndex + 1}`} 
                   className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" 
                   initial={{ opacity: 0.8, x: 20 }}
                   animate={{ opacity: 1, x: 0 }}
                   transition={{ duration: 0.3 }}
                   drag="x"
                   dragConstraints={{ left: 0, right: 0 }}
                   dragElastic={0.2}
                   onDragEnd={(e, { offset, velocity }) => {
                       const swipe = swipePower(offset.x, velocity.x);
                       if (swipe < -swipeConfidenceThreshold) {
                           nextImage();
                       } else if (swipe > swipeConfidenceThreshold) {
                           prevImage();
                       }
                   }}
                />

                {images.length > 1 && (
                   <>
                       <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); prevImage(); }} className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 backdrop-blur text-black flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 shadow-lg z-20">
                           <ChevronLeft className="w-6 h-6" />
                       </button>
                       <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); nextImage(); }} className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 backdrop-blur text-black flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 shadow-lg z-20">
                           <ChevronRight className="w-6 h-6" />
                       </button>
                       
                       <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
                           {images.map((_: any, idx: number) => (
                               <div key={idx} className={`w-2 h-2 rounded-full transition-all duration-300 ${idx === currentImageIndex ? 'bg-black w-6' : 'bg-black/30'}`} />
                           ))}
                       </div>
                   </>
                )}
            </motion.div>
            
            {images.length > 1 && (
                <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-none snap-x">
                    {images.map((img: string, idx: number) => (
                        <button 
                           key={idx} 
                           onClick={() => setCurrentImageIndex(idx)}
                           className={`relative w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden snap-center transition-all duration-300 ${idx === currentImageIndex ? 'ring-2 ring-black ring-offset-2' : 'opacity-60 hover:opacity-100'}`}
                        >
                            <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                        </button>
                    ))}
                </div>
            )}
        </div>

        {/* Product Info */}
        <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             className="flex flex-col"
        >
            <div className="mb-8">
                <p className="text-black font-bold uppercase tracking-widest text-sm mb-3">{product.category}</p>
                <h1 className="text-4xl md:text-5xl font-black font-sans uppercase tracking-tighter mb-4 leading-tight">
                    {product.name}
                </h1>
                <div className="flex items-center text-black font-mono text-2xl">
                    ${product.price.toFixed(2)}
                </div>
            </div>

            <p className="text-gray-600 text-lg leading-relaxed mb-10">
                {product.description}
            </p>

            {product.hasSizes !== false && (
              <div className="mb-10">
                  <div className="flex justify-between items-center mb-4">
                      <span className="font-bold uppercase tracking-wider text-sm">Select Size</span>
                      <button className="text-gray-500 hover:text-black underline text-xs uppercase tracking-wider">Size Guide</button>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                      {(product.sizes || sizes).map((size: string) => (
                          <button
                              key={size}
                              onClick={() => setSelectedSize(size)}
                              className={`py-4 text-center font-mono border transition-all ${
                                  selectedSize === size 
                                  ? 'border-black bg-black text-white font-bold' 
                                  : 'border-gray-200 hover:border-black text-gray-700'
                              }`}
                          >
                              {size}
                          </button>
                      ))}
                  </div>
              </div>
            )}

            <div className="flex flex-col gap-4">
               <div className="flex gap-4">
                   <button
                       disabled={product.hasSizes !== false && !selectedSize}
                       onClick={() => {
                          if (product.hasSizes !== false && !selectedSize) {
                             return;
                          }
                          addToCart(product);
                       }}
                       className={`flex-1 py-5 font-black uppercase tracking-widest text-lg transition-all ${
                           product.hasSizes === false || selectedSize 
                           ? 'bg-black text-white hover:bg-zinc-800' 
                           : 'bg-gray-200 text-gray-500 cursor-not-allowed border border-gray-200'
                       }`}
                   >
                       {(product.hasSizes === false || selectedSize) ? 'Add To Cart' : 'Select a Size'}
                   </button>
                   <button 
                      onClick={toggleWishlist}
                      className={`px-5 py-5 border transition-all duration-300 flex items-center justify-center ${profile?.wishlist?.includes(resolvedParams.id) ? 'border-red-500 bg-red-50 text-red-500 scale-110' : 'border-gray-200 bg-white hover:border-black text-black active:scale-95'}`}
                   >
                      <Heart className={`w-6 h-6 transition-colors duration-300 ${profile?.wishlist?.includes(resolvedParams.id) ? 'fill-red-500 text-red-500' : ''}`} />
                   </button>
                   <button 
                      onClick={shareProduct}
                      className="px-5 py-5 border border-gray-200 bg-white hover:border-black text-black transition-colors flex items-center justify-center active:scale-95"
                   >
                      <Share2 className="w-6 h-6" />
                   </button>
               </div>
               <button
                   disabled={product.hasSizes !== false && !selectedSize}
                   onClick={() => {
                      if (product.hasSizes !== false && !selectedSize) {
                         return;
                      }
                      addToCart(product);
                      router.push('/checkout');
                   }}
                   className={`w-full py-5 font-black uppercase tracking-widest text-lg transition-all border-2 ${
                       product.hasSizes === false || selectedSize 
                       ? 'border-black text-black hover:bg-black hover:text-white' 
                       : 'border-transparent bg-gray-200 text-gray-500 cursor-not-allowed'
                   }`}
               >
                   Buy Now
               </button>
            </div>

            <div className="border-t border-gray-200 mt-12 pt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                 {product.deliveryEstimate && (
                   <div className="flex items-start col-span-1 sm:col-span-2 bg-gray-50 p-4 rounded-xl">
                      <Truck className="w-5 h-5 mr-3 mt-0.5 text-black" />
                      <div>
                          <h4 className="font-bold text-sm">Delivery Estimate</h4>
                          <p className="text-sm text-gray-500 mt-1">{product.deliveryEstimate}</p>
                      </div>
                   </div>
                 )}
                 <div className="flex items-start">
                     <Truck className="w-6 h-6 text-black mr-4 flex-shrink-0" />
                     <div>
                         <h4 className="font-bold text-sm uppercase tracking-wide mb-1">Free Elite Shipping</h4>
                         <p className="text-gray-500 text-xs">On all orders over $150. Delivered in 2-3 business days.</p>
                     </div>
                 </div>
                 <div className="flex items-start">
                     <ShieldCheck className="w-6 h-6 text-black mr-4 flex-shrink-0" />
                     <div>
                         <h4 className="font-bold text-sm uppercase tracking-wide mb-1">Performance Guarantee</h4>
                         <p className="text-gray-500 text-xs">Test it on the pitch for 30 days. Not satisfied? Return it.</p>
                     </div>
                 </div>
            </div>
        </motion.div>
      </div>

      {/* Related Products Section */}
      {products.filter((p: any) => p.category === product.category && p.id !== product.id).length > 0 && (
         <div className="mt-24 border-t border-gray-200 pt-16">
            <h2 className="text-3xl font-black uppercase tracking-tighter mb-10">Related Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
               {products
                  .filter((p: any) => p.category === product.category && p.id !== product.id)
                  .slice(0, 4)
                  .map((related: any) => (
                      <Link key={related.id} href={`/product/${related.id}`} className="group block">
                         <div className="relative aspect-[4/5] bg-gray-100 rounded-xl overflow-hidden mb-5">
                            <img 
                               src={related.image} 
                               alt={related.name}
                               className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                               referrerPolicy="no-referrer"
                            />
                         </div>
                         <div>
                            <h3 className="font-bold text-lg leading-tight text-black">{related.name}</h3>
                            <p className="font-mono text-gray-500 mt-1">${Number(related.price).toFixed(2)}</p>
                         </div>
                      </Link>
                  ))
               }
            </div>
         </div>
      )}

      {/* Reviews Section */}
      <div className="mt-24 border-t border-gray-200 pt-16">
          <h2 className="text-3xl font-black uppercase tracking-tighter mb-10">Customer Reviews</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
             <div className="lg:col-span-1">
                 <div className="bg-gray-50 border border-gray-200 p-8">
                     <h3 className="font-bold uppercase tracking-wider mb-6 text-black">Leave a Review</h3>
                     {user ? (
                         <form onSubmit={submitReview} className="space-y-4">
                             <div>
                                 <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Rating</label>
                                 <div className="flex gap-2">
                                     {[1, 2, 3, 4, 5].map(star => (
                                         <button 
                                            key={star} 
                                            type="button" 
                                            onClick={() => setReviewForm({...reviewForm, rating: star})}
                                         >
                                             <Star className={`w-6 h-6 ${star <= reviewForm.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}`} />
                                         </button>
                                     ))}
                                 </div>
                             </div>
                             <div>
                                 <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Your Feedback</label>
                                 <textarea 
                                    className="w-full bg-white border border-gray-200 p-4 text-black text-sm font-mono focus:outline-none focus:border-black resize-none h-32"
                                    placeholder="How does it fit? Quality?"
                                    value={reviewForm.comment}
                                    onChange={e => setReviewForm({...reviewForm, comment: e.target.value})}
                                    required
                                 />
                             </div>
                             <button disabled={submittingReview} type="submit" className="w-full py-4 bg-white text-white font-bold uppercase tracking-widest text-xs hover:bg-black transition-colors disabled:opacity-50">
                                 {submittingReview ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Submit Review'}
                             </button>
                         </form>
                     ) : (
                         <div className="text-center">
                             <p className="text-gray-600 font-mono text-sm mb-4">You must be signed in to leave a review.</p>
                             <Link href="/profile" className="inline-block border border-black text-black px-6 py-3 uppercase font-bold text-xs">Sign In</Link>
                         </div>
                     )}
                 </div>
             </div>
             
             <div className="lg:col-span-2 space-y-6">
                 {reviews.length === 0 ? (
                     <div className="border border-gray-200 border-dashed p-12 text-center text-gray-500 font-mono text-sm">
                         No reviews yet. Be the first to review this item.
                     </div>
                 ) : (
                     reviews.map(review => (
                         <div key={review.id} className="border border-gray-200 p-6 bg-gray-50">
                             <div className="flex justify-between items-start mb-4">
                                 <div>
                                     <p className="font-bold uppercase tracking-wider text-black mb-1">{review.userName}</p>
                                     <p className="font-mono text-xs text-gray-500">
                                         {review.createdAt ? new Date(review.createdAt.toMillis()).toLocaleDateString() : 'Just now'}
                                     </p>
                                 </div>
                                 <div className="flex gap-1">
                                     {[1, 2, 3, 4, 5].map(star => (
                                         <Star key={star} className={`w-4 h-4 ${star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}`} />
                                     ))}
                                 </div>
                             </div>
                             <p className="text-gray-700 font-mono text-sm leading-relaxed">{review.comment}</p>
                         </div>
                     ))
                 )}
             </div>
          </div>
      </div>

    </div>
  );
}
