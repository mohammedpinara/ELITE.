'use client';

import { useAuth, useAdmin, useProfile, useProducts, useOrders } from '@/lib/hooks';
import { useState } from 'react';
import { ShieldAlert, LogOut, Package, Clock, Settings, User, LayoutDashboard, Heart, X, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { db } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';

export default function ProfilePage() {
  const { user, loading, login, logout } = useAuth();
  const { isAdmin } = useAdmin(user);
  const { profile } = useProfile(user);
  const { products } = useProducts();
  const { orders } = useOrders(user?.uid);
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'wishlist' | 'settings'>('profile');

  const [addressForm, setAddressForm] = useState({ street: '', city: '', zip: '', country: '' });
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const saveAddress = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user) return;
      setSavingAddress(true);
      try {
          const newAddress = {
              id: 'default',
              label: 'DEFAULT SHIPPING',
              ...addressForm
          };
          const updatedAddresses = [newAddress]; // simplified to 1 address for now
          await setDoc(doc(db, 'users', user.uid), { addresses: updatedAddresses }, { merge: true });
          setIsEditingAddress(false);
      } catch (err: any) {
          alert("Failed to save address: " + err.message);
      } finally {
          setSavingAddress(false);
      }
  };

  if (loading) {
    return <div className="pt-32 pb-24 min-h-screen text-center flex items-center justify-center bg-white text-black">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="pt-32 pb-24 px-6 min-h-screen flex flex-col items-center justify-center font-sans text-center bg-white">
         <ShieldAlert className="h-16 w-16 text-black mb-6" />
         <h1 className="text-5xl font-black uppercase tracking-tighter mb-4 text-black">Access Denied</h1>
         <p className="text-gray-600 mb-8 max-w-sm mx-auto font-mono text-sm leading-relaxed">You must be authenticated to view passenger data and cargo history.</p>
         <button onClick={login} className="px-10 py-5 bg-black text-white uppercase font-black tracking-widest text-sm hover:bg-white transition-colors">
            Sign In with Google
         </button>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 min-h-screen bg-white text-black">
       <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col md:flex-row gap-12">
          
          <aside className="w-full md:w-64 shrink-0">
             <div className="sticky top-32">
                <div className="mb-8">
                   <h2 className="text-3xl font-black uppercase tracking-tighter mb-2">My Profile</h2>
                   <p className="text-gray-600 font-mono text-xs">{user.email}</p>
                </div>
                
                <nav className="flex flex-col space-y-2 font-bold uppercase tracking-wider text-sm">
                   <button onClick={() => setActiveTab('profile')} className={`flex items-center text-left p-4 transition-colors ${activeTab === 'profile' ? 'bg-black text-white' : 'bg-gray-50 hover:bg-[#1a1a1a] text-gray-600 hover:text-black'}`}>
                      <User className="w-5 h-5 mr-4" /> Account Details
                   </button>
                   <button onClick={() => setActiveTab('orders')} className={`flex items-center text-left p-4 transition-colors ${activeTab === 'orders' ? 'bg-black text-white' : 'bg-gray-50 hover:bg-[#1a1a1a] text-gray-600 hover:text-black'}`}>
                      <Package className="w-5 h-5 mr-4" /> Your Orders
                   </button>
                   <button onClick={() => setActiveTab('wishlist')} className={`flex items-center text-left p-4 transition-colors ${activeTab === 'wishlist' ? 'bg-black text-white' : 'bg-gray-50 hover:bg-[#1a1a1a] text-gray-600 hover:text-black'}`}>
                      <Heart className="w-5 h-5 mr-4" /> Wishlist
                   </button>
                   <button onClick={() => setActiveTab('settings')} className={`flex items-center text-left p-4 transition-colors ${activeTab === 'settings' ? 'bg-black text-white' : 'bg-gray-50 hover:bg-[#1a1a1a] text-gray-600 hover:text-black'}`}>
                      <Settings className="w-5 h-5 mr-4" /> Settings
                   </button>
                   
                   {isAdmin && (
                     <div className="pt-4 pb-2">
                       <Link href="/admin" className="flex items-center w-full text-left p-4 bg-black/10 text-black hover:bg-black hover:text-white transition-colors border border-black/20">
                         <LayoutDashboard className="w-5 h-5 mr-4" /> Admin Dashboard
                       </Link>
                     </div>
                   )}
                   
                   <div className="pt-4">
                      <button onClick={logout} className="flex items-center w-full text-left p-4 bg-transparent border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-black transition-colors">
                         <LogOut className="w-5 h-5 mr-4" /> Sign Out
                      </button>
                   </div>
                </nav>
             </div>
          </aside>

          <main className="flex-1 min-w-0">
             {activeTab === 'profile' && (
                <div className="animate-in fade-in duration-500">
                    <h3 className="text-4xl font-black uppercase tracking-tighter mb-8">Account Details</h3>
                    <div className="bg-gray-50 border border-gray-200 p-8">
                        <div className="space-y-6 max-w-lg font-mono text-sm">
                           <div>
                              <p className="text-gray-500 uppercase font-bold tracking-widest mb-2 text-xs">Email Address</p>
                              <p className="text-black bg-white p-4 border border-gray-200">{user.email}</p>
                           </div>
                           <div>
                              <p className="text-gray-500 uppercase font-bold tracking-widest mb-2 text-xs">User ID</p>
                              <p className="text-gray-600 text-xs bg-white p-4 border border-gray-200">{user.uid}</p>
                           </div>
                        </div>
                    </div>
                </div>
             )}

             {activeTab === 'orders' && (
                <div className="animate-in fade-in duration-500">
                    <h3 className="text-4xl font-black uppercase tracking-tighter mb-8">Active Orders</h3>
                    {orders.filter(o => o.userId === user.uid).length === 0 ? (
                        <div className="bg-gray-50 border border-gray-200 p-12 text-center">
                            <Package className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                            <h4 className="text-xl font-bold uppercase text-black mb-2">No Active Orders</h4>
                            <p className="text-gray-500 font-mono text-sm max-w-sm mx-auto mb-6">You haven&apos;t placed any orders yet. Once you make a purchase, it will appear here.</p>
                            <Link href="/shop" className="inline-block px-8 py-4 bg-white text-white font-black uppercase tracking-widest text-xs hover:bg-black transition-colors">
                            Start Shopping
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {orders.filter(o => o.userId === user.uid).map(order => (
                                <div key={order.id} className="bg-gray-50 border border-gray-200 p-6">
                                    <div className="flex justify-between items-start mb-4 border-b border-gray-200 pb-4">
                                        <div>
                                            <p className="text-xs text-gray-500 font-mono mb-1">Order #{order.id.slice(-8)}</p>
                                            <p className="font-bold text-black">{order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : (typeof order.createdAt === 'string' ? new Date(order.createdAt).toLocaleDateString() : 'Just now')}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-mono font-bold">${order.total?.toFixed(2)}</p>
                                            <p className="text-xs font-bold text-green-600 uppercase tracking-widest">{order.status}</p>
                                        </div>
                                    </div>

                                    {/* Order Tracking Bar */}
                                     {order.status !== 'Cancelled' && (
                                     <div className="relative pt-2 mb-8 mt-4 hidden sm:block">
                                         <div className="overflow-hidden h-1 mb-4 text-xs flex rounded bg-gray-200">
                                             <div style={{ width: order.status === 'Processing' ? '25%' : order.status === 'Packed' ? '50%' : order.status === 'Shipped' ? '70%' : order.status === 'Out for Delivery' ? '90%' : order.status === 'Delivered' ? '100%' : '0%' }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-black transition-all duration-500"></div>
                                         </div>
                                         <div className="flex justify-between text-[10px] sm:text-xs font-bold uppercase tracking-wider text-gray-400">
                                            <span className={(order.status === 'Processing' || order.status === 'Packed' || order.status === 'Shipped' || order.status === 'Out for Delivery' || order.status === 'Delivered') ? 'text-black' : ''}>Processing</span>
                                            <span className={(order.status === 'Packed' || order.status === 'Shipped' || order.status === 'Out for Delivery' || order.status === 'Delivered') ? 'text-black' : ''}>Packed</span>
                                            <span className={(order.status === 'Shipped' || order.status === 'Out for Delivery' || order.status === 'Delivered') ? 'text-black' : ''}>Shipped</span>
                                            <span className={(order.status === 'Out for Delivery' || order.status === 'Delivered') ? 'text-black' : ''}>Out for Delivery</span>
                                            <span className={order.status === 'Delivered' ? 'text-black' : ''}>Delivered</span>
                                         </div>
                                     </div>
                                     )}

                                    <div className="space-y-4">
                                        {/* @ts-ignore */}
                                        {order.items?.map((item, idx) => (
                                            <div key={idx} className="flex gap-4">
                                                <div className="w-16 h-16 bg-gray-200 bg-cover bg-center" style={{ backgroundImage: `url(${item.image})`}}></div>
                                                <div>
                                                    <p className="font-bold text-sm tracking-tight">{item.name}</p>
                                                    <p className="text-xs text-gray-500 font-mono">Qty: {item.quantity} | ${item.price}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
             )}

             {activeTab === 'wishlist' && (
                <div className="animate-in fade-in duration-500">
                    <h3 className="text-4xl font-black uppercase tracking-tighter mb-8">Wishlist</h3>
                    {profile?.wishlist && profile.wishlist.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                           {profile.wishlist.map((id: string) => {
                              const product = products.find(p => p.id === id);
                              if (!product) return null;
                              return (
                                 <Link key={id} href={`/product/${id}`} className="block border border-gray-200 bg-gray-50 hover:border-black transition-colors p-4">
                                     <div className="h-40 bg-gray-200 mb-4 bg-cover bg-center" style={{ backgroundImage: `url(${(product.images && product.images.length > 0) ? product.images[0] : product.image})`}}></div>
                                     <h4 className="font-bold text-black mb-1 truncate">{product.name}</h4>
                                     <p className="text-gray-600 font-mono text-sm">${product.price.toFixed(2)}</p>
                                 </Link>
                              )
                           })}
                        </div>
                    ) : (
                        <div className="bg-gray-50 border border-gray-200 p-12 text-center">
                            <Heart className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                            <h4 className="text-xl font-bold uppercase text-black mb-2">Wishlist is Empty</h4>
                            <p className="text-gray-500 font-mono text-sm">You haven&apos;t saved any items yet.</p>
                        </div>
                    )}
                </div>
             )}

             {activeTab === 'settings' && (
                <div className="animate-in fade-in duration-500">
                    <h3 className="text-4xl font-black uppercase tracking-tighter mb-8">Settings</h3>
                    
                    <div className="space-y-8">
                       <div className="bg-gray-50 border border-gray-200 p-8">
                           <h4 className="font-bold text-lg uppercase tracking-wider mb-6 text-black border-b border-gray-200 pb-4">Saved Addresses</h4>
                           <div className="space-y-4 font-mono text-sm">
                               {isEditingAddress ? (
                                   <form onSubmit={saveAddress} className="space-y-4 border border-gray-200 p-4 bg-white">
                                       <div className="flex justify-between items-center mb-2">
                                           <p className="text-black font-bold font-sans tracking-wide">EDIT DEFAULT SHIPPING</p>
                                           <button type="button" onClick={() => setIsEditingAddress(false)} className="text-gray-500 hover:text-black"><X className="w-5 h-5"/></button>
                                       </div>
                                       <div>
                                           <label className="block text-xs uppercase text-gray-500 mb-1">Street</label>
                                           <input required value={addressForm.street} onChange={e => setAddressForm({...addressForm, street: e.target.value})} type="text" className="w-full bg-transparent border-b border-gray-200 text-black p-2 focus:outline-none focus:border-black" placeholder="123 Street Ave, Suite 100" />
                                       </div>
                                       <div className="grid grid-cols-2 gap-4">
                                           <div>
                                               <label className="block text-xs uppercase text-gray-500 mb-1">City</label>
                                               <input required value={addressForm.city} onChange={e => setAddressForm({...addressForm, city: e.target.value})} type="text" className="w-full bg-transparent border-b border-gray-200 text-black p-2 focus:outline-none focus:border-black" placeholder="New York" />
                                           </div>
                                           <div>
                                               <label className="block text-xs uppercase text-gray-500 mb-1">ZIP / Postal</label>
                                               <input required value={addressForm.zip} onChange={e => setAddressForm({...addressForm, zip: e.target.value})} type="text" className="w-full bg-transparent border-b border-gray-200 text-black p-2 focus:outline-none focus:border-black" placeholder="10001" />
                                           </div>
                                       </div>
                                       <div>
                                           <label className="block text-xs uppercase text-gray-500 mb-1">Country</label>
                                           <input required value={addressForm.country} onChange={e => setAddressForm({...addressForm, country: e.target.value})} type="text" className="w-full bg-transparent border-b border-gray-200 text-black p-2 focus:outline-none focus:border-black" placeholder="USA" />
                                       </div>
                                       <button disabled={savingAddress} type="submit" className="w-full py-3 bg-black text-white font-bold uppercase tracking-widest text-xs hover:bg-white transition-colors">
                                           {savingAddress ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Save Address'}
                                       </button>
                                   </form>
                               ) : (
                                   <>
                                     {profile?.addresses && profile.addresses.length > 0 ? (
                                         profile.addresses.map((addr: any) => (
                                             <div key={addr.id} className="flex justify-between items-start border border-gray-200 p-4 bg-white">
                                                 <div>
                                                     <p className="text-black font-bold mb-1 font-sans tracking-wide">{addr.label}</p>
                                                     <p className="text-gray-600">{addr.street}</p>
                                                     <p className="text-gray-600">{addr.city}, {addr.zip}, {addr.country}</p>
                                                 </div>
                                                 <button onClick={() => {
                                                     setAddressForm({ street: addr.street, city: addr.city, zip: addr.zip, country: addr.country });
                                                     setIsEditingAddress(true);
                                                 }} className="text-black hover:text-black uppercase font-bold text-xs">Edit</button>
                                             </div>
                                         ))
                                     ) : (
                                         <p className="text-gray-500 mb-4">No saved addresses.</p>
                                     )}
                                     <button onClick={() => { setAddressForm({ street: '', city: '', zip: '', country: '' }); setIsEditingAddress(true); }} className="w-full py-4 border border-gray-200 border-dashed text-gray-500 hover:text-black hover:border-black transition-colors uppercase font-bold text-xs tracking-widest">
                                         + Add New Address
                                     </button>
                                   </>
                               )}
                           </div>
                       </div>

                       <div className="bg-gray-50 border border-gray-200 p-8">
                           <h4 className="font-bold text-lg uppercase tracking-wider mb-6 text-black border-b border-gray-200 pb-4">Payment Methods</h4>
                           <div className="space-y-4 font-mono text-sm">
                               <p className="text-gray-500 mb-4">No saved payment methods. Add one during checkout.</p>
                           </div>
                       </div>

                       <div className="bg-gray-50 border border-gray-200 p-8">
                           <h4 className="font-bold text-lg uppercase tracking-wider mb-6 text-black border-b border-gray-200 pb-4">Notifications</h4>
                           <div className="space-y-4">
                               <label className="flex items-center justify-between cursor-pointer group" onClick={async () => {
                                  if (!user) return;
                                  try {
                                      await setDoc(doc(db, 'users', user.uid), { orderUpdates: !(profile?.orderUpdates ?? true) }, { merge: true });
                                  } catch (e) { console.error(e); }
                               }}>
                                  <div>
                                     <p className="font-bold text-black uppercase text-sm tracking-wider">Order Updates</p>
                                     <p className="text-gray-500 font-mono text-xs mt-1">Receive alerts when your order ships.</p>
                                  </div>
                                  <div className={`w-12 h-6 rounded-full flex items-center px-1 transition-colors ${(profile?.orderUpdates ?? true) ? 'bg-black' : 'bg-gray-200'}`}>
                                     <div className={`w-4 h-4 rounded-full transition-transform ${(profile?.orderUpdates ?? true) ? 'bg-white translate-x-6' : 'bg-gray-400'}`}></div>
                                  </div>
                               </label>
                               <label className="flex items-center justify-between cursor-pointer group pt-4 border-t border-gray-200/50" onClick={async () => {
                                  if (!user) return;
                                  try {
                                      await setDoc(doc(db, 'users', user.uid), { marketingEmails: !(profile?.marketingEmails ?? false) }, { merge: true });
                                  } catch (e) { console.error(e); }
                               }}>
                                  <div>
                                     <p className="font-bold text-black uppercase text-sm tracking-wider">Marketing Emails</p>
                                     <p className="text-gray-500 font-mono text-xs mt-1">Get early access to new drops.</p>
                                  </div>
                                  <div className={`w-12 h-6 rounded-full flex items-center px-1 transition-colors ${(profile?.marketingEmails ?? false) ? 'bg-black' : 'bg-gray-200'}`}>
                                     <div className={`w-4 h-4 rounded-full transition-transform ${(profile?.marketingEmails ?? false) ? 'bg-white translate-x-6' : 'bg-gray-400'}`}></div>
                                  </div>
                               </label>
                           </div>
                       </div>

                       <div className="bg-gray-50 border border-gray-200 p-8">
                           <h4 className="font-bold text-lg uppercase tracking-wider mb-6 text-black border-b border-gray-200 pb-4">Account Actions</h4>
                           <p className="text-gray-500 font-mono text-sm mb-6">Sign out of your account on this device.</p>
                           <button onClick={() => logout()} className="px-6 py-3 bg-white text-black font-bold uppercase tracking-widest text-xs hover:bg-black hover:text-white transition-colors border border-black">
                               Sign Out
                           </button>
                       </div>
                    </div>
                </div>
             )}
          </main>
       </div>
    </div>
  );
}
