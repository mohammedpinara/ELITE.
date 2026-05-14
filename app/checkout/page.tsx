'use client';

import { useCart } from '@/components/cart-context';
import Link from 'next/link';
import { useState } from 'react';
import { db, auth } from '@/lib/firebase';
import { doc, setDoc, collection, addDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const { items, cartTotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const taxes = cartTotal * 0.08; // 8% dummy tax
  const shipping = cartTotal > 150 ? 0 : 15;
  const finalTotal = cartTotal + taxes + shipping;

  const handleCompleteOrder = async () => {
     if (items.length === 0) {
       alert("Your cart is empty.");
       return;
     }
     setLoading(true);
     try {
       const user = auth.currentUser;
       const orderId = Date.now().toString() + Math.floor(Math.random() * 1000).toString();
       await setDoc(doc(db, 'orders', orderId), {
          userId: user?.uid || 'guest',
          userEmail: user?.email || 'guest',
          items: items.map(i => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity, image: i.image, deliveryEstimate: i.deliveryEstimate || null })),
          subtotal: cartTotal,
          shipping,
          taxes,
          total: finalTotal,
          status: 'Processing',
          createdAt: new Date()
       });
       
       if (user?.email) {
          try {
             await addDoc(collection(db, 'mail'), {
                to: user.email,
                message: {
                   subject: `Order Confirmation: #${orderId.slice(-6)}`,
                   html: `
                      <h3>Thank you for your order!</h3>
                      <p>Your order <strong>#${orderId.slice(-6)}</strong> has been received and is now processing.</p>
                      <p><strong>Total:</strong> $${finalTotal.toFixed(2)}</p>
                      <p>We will notify you when it ships.</p>
                   `
                },
                createdAt: new Date()
             });
          } catch(e) {
             console.error("Failed to queue email", e);
          }
       }
       
       clearCart();
       alert("Order completed successfully!");
       if (user) {
         router.push('/profile');
       } else {
         router.push('/');
       }
     } catch (err) {
       console.error("Error creating order", err);
       alert("Failed to complete order: " + (err instanceof Error ? err.message : String(err)));
     } finally {
       setLoading(false);
     }
  };

  return (
    <div className="pt-32 pb-24 max-w-7xl mx-auto px-6 lg:px-8 min-h-screen">
      <h1 className="text-4xl md:text-5xl font-black font-sans uppercase tracking-tighter mb-12">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
         {/* Form Section */}
         <div className="lg:col-span-7 space-y-12">
            
            {/* Contact */}
            <section>
                <h2 className="text-xl font-bold uppercase tracking-wider mb-6 border-b border-gray-200 pb-4">1. Contact Information</h2>
                <div className="space-y-4">
                     <input 
                        type="email" 
                        placeholder="Email Address" 
                        className="w-full bg-gray-50 border border-gray-200 px-4 py-3 text-black focus:outline-none focus:border-black transition-colors"
                     />
                     <div className="flex items-center space-x-2">
                        <input type="checkbox" id="news" className="accent-black bg-gray-50 border-gray-200 w-4 h-4 cursor-pointer" />
                        <label htmlFor="news" className="text-sm text-gray-600 cursor-pointer">Email me with news and offers</label>
                     </div>
                </div>
            </section>

            {/* Shipping */}
            <section>
                <h2 className="text-xl font-bold uppercase tracking-wider mb-6 border-b border-gray-200 pb-4">2. Shipping Address</h2>
                <div className="grid grid-cols-2 gap-4">
                     <input 
                        type="text" 
                        placeholder="First Name" 
                        className="w-full bg-gray-50 border border-gray-200 px-4 py-3 text-black focus:outline-none focus:border-black transition-colors"
                     />
                     <input 
                        type="text" 
                        placeholder="Last Name" 
                        className="w-full bg-gray-50 border border-gray-200 px-4 py-3 text-black focus:outline-none focus:border-black transition-colors"
                     />
                     <input 
                        type="text" 
                        placeholder="Address" 
                        className="w-full col-span-2 bg-gray-50 border border-gray-200 px-4 py-3 text-black focus:outline-none focus:border-black transition-colors"
                     />
                     <input 
                        type="text" 
                        placeholder="City" 
                        className="w-full bg-gray-50 border border-gray-200 px-4 py-3 text-black focus:outline-none focus:border-black transition-colors"
                     />
                     <input 
                        type="text" 
                        placeholder="Postal Code" 
                        className="w-full bg-gray-50 border border-gray-200 px-4 py-3 text-black focus:outline-none focus:border-black transition-colors"
                     />
                </div>
            </section>

             {/* Payment Mock */}
             <section>
                <h2 className="text-xl font-bold uppercase tracking-wider mb-6 border-b border-gray-200 pb-4">3. Payment</h2>
                <div className="p-6 border border-gray-200 bg-gray-50 text-center">
                     <p className="text-gray-600 mb-4">This is a mock checkout. However, clicking below WILL create a live order in the database.</p>
                     <button 
                        disabled={loading}
                        onClick={handleCompleteOrder}
                        className="w-full py-4 bg-black text-white font-black uppercase tracking-widest text-sm hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        {loading ? "Processing..." : "Complete Order"}
                     </button>
                </div>
            </section>
         </div>

         {/* Order Summary */}
         <div className="lg:col-span-5 relative">
            <div className="sticky top-32 border border-gray-200 bg-gray-100 p-8">
                 <h2 className="text-xl font-bold uppercase tracking-wider mb-6">Order Summary</h2>
                 
                 <div className="space-y-6 mb-8 max-h-[40vh] overflow-y-auto scrollbar-hide">
                    {items.length === 0 ? (
                        <p className="text-gray-500">Your cart is empty.</p>
                    ) : (
                        items.map(item => (
                            <div key={item.id} className="flex gap-4">
                                <div className="w-16 h-16 bg-gray-200 relative flex-shrink-0">
                                     <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                     <span className="absolute -top-2 -right-2 bg-gray-200 border border-gray-600 rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-mono">{item.quantity}</span>
                                </div>
                                <div className="flex-1 flex justify-between">
                                    <div>
                                         <h4 className="font-bold text-sm tracking-tight">{item.name}</h4>
                                         <p className="text-xs text-gray-500">{item.category}</p>
                                         {item.deliveryEstimate && <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider">Est. Delivery: {item.deliveryEstimate}</p>}
                                    </div>
                                    <p className="font-mono text-sm">${(item.price * item.quantity).toFixed(2)}</p>
                                </div>
                            </div>
                        ))
                    )}
                 </div>

                 <div className="border-t border-gray-200 pt-6 space-y-3 text-sm">
                     <div className="flex justify-between text-gray-600">
                         <span>Subtotal</span>
                         <span className="font-mono text-black">${cartTotal.toFixed(2)}</span>
                     </div>
                     <div className="flex justify-between text-gray-600">
                         <span>Shipping</span>
                         <span className="font-mono text-black">{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                     </div>
                     <div className="flex justify-between text-gray-600">
                         <span>Estimated Tax</span>
                         <span className="font-mono text-black">${taxes.toFixed(2)}</span>
                     </div>
                 </div>

                 <div className="border-t border-gray-200 mt-6 pt-6 flex justify-between items-end">
                     <span className="font-bold uppercase tracking-wider">Total</span>
                     <span className="font-mono text-2xl font-black text-black">${finalTotal.toFixed(2)}</span>
                 </div>
            </div>
         </div>
      </div>
    </div>
  );
}
