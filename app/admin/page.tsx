'use client';

import { useAuth, useAdmin, useProducts, useTickets, Product, SupportTicket } from '@/lib/hooks';
import { db } from '@/lib/firebase';
import { doc, setDoc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useState } from 'react';
import { Loader2, LayoutDashboard, PackageSearch, ShieldAlert, BadgeDollarSign, Users, Activity, X } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const mockAnalytics = [
  { name: 'Mon', sales: 4000, visits: 2400 },
  { name: 'Tue', sales: 3000, visits: 1398 },
  { name: 'Wed', sales: 2000, visits: 9800 },
  { name: 'Thu', sales: 2780, visits: 3908 },
  { name: 'Fri', sales: 1890, visits: 4800 },
  { name: 'Sat', sales: 2390, visits: 3800 },
  { name: 'Sun', sales: 3490, visits: 4300 },
];

export default function AdminDashboard() {
  const { user, loading: authLoading, login } = useAuth();
  const { isAdmin, isAdminLoading } = useAdmin(user);
  const { products, loading: productsLoading } = useProducts();
  const { tickets, loading: ticketsLoading } = useTickets();
  const [activeTab, setActiveTab] = useState<'analytics' | 'inventory' | 'support'>('analytics');
  const [isAdding, setIsAdding] = useState(false);
  const [reviewTicket, setReviewTicket] = useState<SupportTicket | null>(null);
  
  const [formData, setFormData] = useState({
    id: '', name: '', price: '', category: 'Boots', image: '', description: '', badge: ''
  });

  if (authLoading || isAdminLoading) {
    return (
      <div className="pt-32 pb-24 min-h-screen flex text-center items-center justify-center bg-[#0a0a0a]">
        <Loader2 className="h-10 w-10 animate-spin text-brand-neon" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="pt-32 pb-24 px-6 min-h-screen flex flex-col items-center justify-center font-sans text-center bg-[#0a0a0a]">
         <ShieldAlert className="h-16 w-16 text-brand-neon mb-6" />
        <h1 className="text-5xl font-black uppercase tracking-tighter mb-4">Command Center</h1>
        <p className="text-gray-400 mb-8 max-w-sm mx-auto">Restricted access. Authorized personnel only.</p>
        <button onClick={login} className="px-10 py-5 bg-brand-neon text-brand-black uppercase font-black tracking-widest text-sm hover:bg-white transition-colors">
          Authenticate via Google
        </button>
      </div>
    );
  }

  const handleBootstrap = async () => {
    try {
      await setDoc(doc(db, 'admins', user.uid), {
        email: user.email,
        createdAt: serverTimestamp()
      });
      alert("Bootstrap successful! You are now an admin.");
      window.location.reload();
    } catch (err: any) {
      alert("Bootstrap failed: " + err.message);
    }
  };

  if (!isAdmin) {
    return (
      <div className="pt-32 pb-24 px-6 min-h-screen flex flex-col items-center justify-center font-sans text-center bg-[#0a0a0a]">
        <ShieldAlert className="h-16 w-16 text-red-500 mb-6" />
        <h1 className="text-5xl font-black text-red-500 uppercase tracking-tighter mb-4">Access Denied</h1>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">Your account does not possess the required security clearance to view the command center details.</p>
        {user.email?.toLowerCase() === 'shoaibmohammedpinara042@gmail.com' && (
          <button onClick={handleBootstrap} className="px-8 py-4 bg-red-600 text-white uppercase font-black tracking-widest text-sm hover:bg-red-500 transition-colors">
            Bootstrap Admin Override
          </button>
        )}
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const id = formData.id || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const payload: any = {
        name: formData.name, price: parseFloat(formData.price), category: formData.category,
        image: formData.image, description: formData.description,
        createdAt: serverTimestamp(), updatedAt: serverTimestamp()
      };
      if (formData.badge.trim()) payload.badge = formData.badge.trim();

      await setDoc(doc(db, 'products', id), payload);
      alert('Product Saved!');
      setFormData({ id: '', name: '', price: '', category: 'Boots', image: '', description: '', badge: '' });
      setIsAdding(false);
    } catch (err: any) {
      alert('Failed to save product: ' + err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Permanently delete this product?')) {
       try { await deleteDoc(doc(db, 'products', id)); } 
       catch (err: any) { alert('Failed to delete product: ' + err.message); }
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] font-sans flex flex-col md:flex-row pt-20 border-t border-brand-dark">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#111] border-r border-brand-dark p-6 flex flex-col hidden md:flex sticky top-20 h-[calc(100vh-80px)]">
         <div className="mb-10">
            <h2 className="text-xl font-black uppercase tracking-tighter text-white">System<br/><span className="text-brand-neon">Admin</span></h2>
         </div>
         <nav className="flex-1 space-y-2 text-sm font-bold tracking-wider uppercase">
            <button onClick={() => setActiveTab('analytics')} className={`w-full flex items-center p-4 transition-colors ${activeTab === 'analytics' ? 'bg-brand-neon text-brand-black' : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'}`}>
               <LayoutDashboard className="w-5 h-5 mr-3" /> Overview
            </button>
            <button onClick={() => setActiveTab('inventory')} className={`w-full flex items-center p-4 transition-colors ${activeTab === 'inventory' ? 'bg-brand-neon text-brand-black' : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'}`}>
               <PackageSearch className="w-5 h-5 mr-3" /> Inventory
            </button>
            <button onClick={() => setActiveTab('support')} className={`w-full flex items-center p-4 transition-colors ${activeTab === 'support' ? 'bg-brand-neon text-brand-black' : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'}`}>
               <ShieldAlert className="w-5 h-5 mr-3" /> Support
            </button>
         </nav>
         <div className="mt-auto border-t border-brand-dark pt-6 text-xs text-gray-500 font-mono">
            {user.email}
         </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10 overflow-y-auto">
        {/* Mobile Nav Top */}
        <div className="md:hidden flex space-x-2 mb-8 overflow-x-auto pb-2">
            <button onClick={() => setActiveTab('analytics')} className={`px-4 py-2 font-bold uppercase text-xs tracking-wider whitespace-nowrap ${activeTab === 'analytics' ? 'bg-brand-neon text-brand-black' : 'bg-[#111] text-gray-400'}`}>Overview</button>
            <button onClick={() => setActiveTab('inventory')} className={`px-4 py-2 font-bold uppercase text-xs tracking-wider whitespace-nowrap ${activeTab === 'inventory' ? 'bg-brand-neon text-brand-black' : 'bg-[#111] text-gray-400'}`}>Inventory</button>
            <button onClick={() => setActiveTab('support')} className={`px-4 py-2 font-bold uppercase text-xs tracking-wider whitespace-nowrap ${activeTab === 'support' ? 'bg-brand-neon text-brand-black' : 'bg-[#111] text-gray-400'}`}>Support</button>
        </div>

        {activeTab === 'analytics' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#111] p-6 border border-brand-dark">
                 <div className="flex justify-between items-start mb-4">
                    <p className="text-gray-400 font-bold uppercase text-xs tracking-wider">Gross Revenue</p>
                    <BadgeDollarSign className="w-5 h-5 text-brand-neon" />
                 </div>
                 <h3 className="text-4xl font-black font-mono">$124,500</h3>
                 <p className="text-brand-neon text-xs font-bold mt-2">+14% from last month</p>
              </div>
              <div className="bg-[#111] p-6 border border-brand-dark">
                 <div className="flex justify-between items-start mb-4">
                    <p className="text-gray-400 font-bold uppercase text-xs tracking-wider">Total Visitors</p>
                    <Users className="w-5 h-5 text-white" />
                 </div>
                 <h3 className="text-4xl font-black font-mono">48.2K</h3>
                 <p className="text-brand-neon text-xs font-bold mt-2">+22% from last month</p>
              </div>
              <div className="bg-[#111] p-6 border border-brand-dark">
                 <div className="flex justify-between items-start mb-4">
                    <p className="text-gray-400 font-bold uppercase text-xs tracking-wider">Conversion Rate</p>
                    <Activity className="w-5 h-5 text-white" />
                 </div>
                 <h3 className="text-4xl font-black font-mono">3.8%</h3>
                 <p className="text-red-500 text-xs font-bold mt-2">-0.5% from last month</p>
              </div>
            </div>

            <div className="bg-[#111] p-6 border border-brand-dark">
                <h3 className="text-xl font-black uppercase tracking-tighter mb-6">Traffic & Sales Overview</h3>
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={mockAnalytics} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                      <XAxis dataKey="name" stroke="#888" tick={{fontFamily: 'monospace', fontSize: 12}} />
                      <YAxis stroke="#888" tick={{fontFamily: 'monospace', fontSize: 12}} />
                      <Tooltip contentStyle={{backgroundColor: '#111', borderColor: '#333', color: '#fff'}} cursor={{fill: '#222'}} />
                      <Bar dataKey="sales" fill="#ccff00" name="Sales ($)" />
                      <Bar dataKey="visits" fill="#ffffff" name="Visits" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
           <div className="space-y-6 animate-in fade-in duration-500">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black uppercase tracking-tighter">Product Catalog</h3>
                <button onClick={() => setIsAdding(!isAdding)} className="px-6 py-3 bg-brand-neon text-brand-black font-bold uppercase tracking-widest text-xs hover:bg-white transition-colors">
                  {isAdding ? 'Cancel' : '+ Add Product'}
                </button>
             </div>

             {isAdding && (
                <div className="bg-[#111] p-8 border border-brand-dark relative">
                  <h4 className="text-lg font-black uppercase mb-6">Product Details</h4>
                  <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="space-y-4">
                        <div>
                           <label className="block text-xs font-bold uppercase text-gray-400 mb-2">Product ID (optional)</label>
                           <input value={formData.id} onChange={e => setFormData({...formData, id: e.target.value})} type="text" className="w-full bg-brand-black border border-brand-dark px-4 py-3 text-white focus:outline-none focus:border-brand-neon font-mono text-sm" placeholder="e.g. phantom-gt-elite" />
                        </div>
                        <div>
                           <label className="block text-xs font-bold uppercase text-gray-400 mb-2">Name *</label>
                           <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} type="text" className="w-full bg-brand-black border border-brand-dark px-4 py-3 text-white focus:outline-none focus:border-brand-neon font-mono text-sm" placeholder="Phantom GT Elite" />
                        </div>
                        <div>
                           <label className="block text-xs font-bold uppercase text-gray-400 mb-2">Image URL *</label>
                           <input required value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} type="url" className="w-full bg-brand-black border border-brand-dark px-4 py-3 text-white focus:outline-none focus:border-brand-neon font-mono text-sm" placeholder="https://..." />
                        </div>
                        <div>
                           <label className="block text-xs font-bold uppercase text-gray-400 mb-2">Category *</label>
                           <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full bg-brand-black border border-brand-dark px-4 py-3 text-white focus:outline-none focus:border-brand-neon appearance-none font-mono text-sm">
                              <option>Boots</option>
                              <option>Apparel</option>
                              <option>Accessories</option>
                           </select>
                        </div>
                     </div>
                     <div className="space-y-4">
                        <div>
                           <label className="block text-xs font-bold uppercase text-gray-400 mb-2">Price (USD) *</label>
                           <input required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} type="number" step="0.01" min="0" className="w-full bg-brand-black border border-brand-dark px-4 py-3 text-white focus:outline-none focus:border-brand-neon font-mono text-sm" placeholder="250.00" />
                        </div>
                        <div>
                           <label className="block text-xs font-bold uppercase text-gray-400 mb-2">Badge (Optional)</label>
                           <input value={formData.badge} onChange={e => setFormData({...formData, badge: e.target.value})} type="text" className="w-full bg-brand-black border border-brand-dark px-4 py-3 text-white focus:outline-none focus:border-brand-neon font-mono text-sm" placeholder="e.g. LIMITED EDITION" />
                        </div>
                        <div className="h-full flex flex-col">
                           <label className="block text-xs font-bold uppercase text-gray-400 mb-2">Description *</label>
                           <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="flex-1 w-full bg-brand-black border border-brand-dark px-4 py-3 text-white focus:outline-none focus:border-brand-neon resize-none min-h-[120px] font-mono text-sm" placeholder="Engineered for precision..."></textarea>
                        </div>
                     </div>
                     <div className="md:col-span-2 pt-4 flex gap-4">
                        <button type="submit" className="px-8 py-4 bg-brand-neon text-brand-black font-bold uppercase tracking-widest text-sm hover:bg-white transition-colors">
                           Commit Database Update
                        </button>
                        <button type="button" onClick={() => setIsAdding(false)} className="px-8 py-4 bg-transparent border border-brand-dark text-white font-bold uppercase tracking-widest text-sm hover:bg-brand-dark transition-colors">
                           Cancel
                        </button>
                     </div>
                  </form>
                </div>
             )}

             {productsLoading ? (
                 <div className="flex justify-center py-24">
                     <Loader2 className="h-8 w-8 animate-spin text-brand-neon" />
                 </div>
             ) : (
                <div className="bg-[#111] border border-brand-dark overflow-x-auto">
                   <table className="w-full text-left text-sm whitespace-nowrap">
                       <thead className="bg-[#1a1a1a] border-b border-brand-dark font-bold uppercase tracking-wider text-xs font-mono text-gray-400">
                           <tr>
                               <th className="px-6 py-4">Item Name</th>
                               <th className="px-6 py-4">Category</th>
                               <th className="px-6 py-4">Price</th>
                               <th className="px-6 py-4 text-right">Sys Admin</th>
                           </tr>
                       </thead>
                       <tbody className="divide-y divide-brand-dark font-mono text-sm">
                           {products.map(product => (
                              <tr key={product.id} className="hover:bg-brand-black transition-colors">
                                 <td className="px-6 py-4 text-white font-sans font-bold tracking-wide uppercase">{product.name}</td>
                                 <td className="px-6 py-4 text-gray-400">{product.category}</td>
                                 <td className="px-6 py-4 text-brand-neon">${Number(product.price).toFixed(2)}</td>
                                 <td className="px-6 py-4 text-right">
                                     <button onClick={() => {
                                          setFormData({
                                            id: product.id, name: product.name, price: String(product.price),
                                            category: product.category, image: product.image,
                                            description: product.description, badge: product.badge || ''
                                          });
                                          setIsAdding(true);
                                          setActiveTab('inventory');
                                     }} className="text-white hover:text-brand-neon uppercase tracking-wider text-xs font-bold mr-4 transition-colors">
                                       Edit
                                     </button>
                                     <button onClick={() => handleDelete(product.id)} className="text-red-500 hover:text-red-400 uppercase tracking-wider text-xs font-bold transition-colors">
                                       PURGE
                                     </button>
                                 </td>
                              </tr>
                           ))}
                       </tbody>
                   </table>
                </div>
             )}
           </div>
        )}

        {activeTab === 'support' && (
           <div className="space-y-6 animate-in fade-in duration-500">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black uppercase tracking-tighter text-white">Active Support Tickets</h3>
                <span className="px-4 py-2 bg-red-500/10 text-red-500 text-xs font-bold uppercase tracking-widest border border-red-500/20">{tickets.filter(t => t.status !== 'Resolved').length} Open Issues</span>
             </div>

             <div className="grid gap-4">
                 {ticketsLoading ? (
                    <div className="flex justify-center py-10"><Loader2 className="h-8 w-8 animate-spin text-brand-neon" /></div>
                 ) : tickets.length === 0 ? (
                    <div className="text-center py-10 text-gray-500 font-mono text-sm uppercase tracking-wider border border-brand-dark border-dashed">No tickets found</div>
                 ) : (
                    tickets.map(ticket => (
                    <div key={ticket.id} className="bg-[#111] border border-brand-dark p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-gray-700 transition-colors">
                        <div>
                           <div className="flex items-center gap-3 mb-2">
                              <span className="text-brand-neon font-mono text-xs font-bold">{ticket.id.slice(0, 8)}</span>
                              <span className={`px-2 py-1 text-[10px] uppercase tracking-wider font-bold ${ticket.status === 'Resolved' ? 'bg-green-500/20 text-green-400' : ticket.status === 'In Review' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
                                 {ticket.status}
                              </span>
                           </div>
                           <h4 className="font-bold text-white mb-1">{ticket.type} {ticket.item ? `- ${ticket.item}` : ''}</h4>
                           <p className="text-sm text-gray-500 font-mono">From: {ticket.email} | Filed: {ticket.createdAt ? new Date(ticket.createdAt.toMillis()).toLocaleDateString() : 'N/A'}</p>
                        </div>
                        <div className="flex gap-3">
                           <button onClick={() => setReviewTicket(ticket)} className="px-6 py-2 bg-[#1a1a1a] text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-neon hover:text-brand-black transition-colors">
                              Review
                           </button>
                           {ticket.status !== 'Resolved' && (
                             <button onClick={async () => {
                                try {
                                  await updateDoc(doc(db, 'tickets', ticket.id), { status: 'Resolved', updatedAt: serverTimestamp() });
                                } catch (e: any) { alert("Failed: " + e.message); }
                             }} className="px-6 py-2 bg-brand-neon text-brand-black text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors">
                                Resolve
                             </button>
                           )}
                        </div>
                    </div>
                 )))}
             </div>
           </div>
        )}
      </main>

      {/* Review Modal */}
      {reviewTicket && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
           <div className="bg-[#111] border border-brand-dark p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto relative animate-in zoom-in-95 duration-200">
             <button onClick={() => setReviewTicket(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
             </button>
             <h3 className="text-2xl font-black uppercase tracking-tighter mb-2 text-white">Ticket Review</h3>
             <div className="flex items-center gap-3 mb-6">
                <span className="text-brand-neon font-mono text-xs font-bold">{reviewTicket.id}</span>
                <span className={`px-2 py-1 text-[10px] uppercase tracking-wider font-bold ${reviewTicket.status === 'Resolved' ? 'bg-green-500/20 text-green-400' : reviewTicket.status === 'In Review' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
                   {reviewTicket.status}
                </span>
             </div>
             
             <div className="space-y-4 mb-8">
               <div>
                 <p className="text-xs font-bold uppercase text-gray-500 mb-1">Customer Email</p>
                 <p className="font-mono text-sm">{reviewTicket.email}</p>
               </div>
               {reviewTicket.item && (
                 <div>
                   <p className="text-xs font-bold uppercase text-gray-500 mb-1">Associated Item</p>
                   <p className="font-sans font-bold">{reviewTicket.item}</p>
                 </div>
               )}
               <div>
                 <p className="text-xs font-bold uppercase text-gray-500 mb-1">Issue Type</p>
                 <p className="font-sans font-bold">{reviewTicket.type}</p>
               </div>
               <div>
                 <p className="text-xs font-bold uppercase text-gray-500 mb-1">Description</p>
                 <p className="font-sans text-gray-300 bg-[#1a1a1a] p-4 border border-brand-dark whitespace-pre-wrap">{reviewTicket.description}</p>
               </div>
               {reviewTicket.image && (
                 <div>
                   <p className="text-xs font-bold uppercase text-gray-500 mb-2">Attached Image Evidence</p>
                   {/* eslint-disable-next-line @next/next/no-img-element */}
                   <img src={reviewTicket.image} alt="Ticket evidence" className="max-w-full h-auto border border-brand-dark" />
                 </div>
               )}
             </div>

             <div className="flex gap-4 border-t border-brand-dark pt-6">
                 {reviewTicket.status === 'Pending' && (
                    <button onClick={async () => {
                        try {
                          await updateDoc(doc(db, 'tickets', reviewTicket.id), { status: 'In Review', updatedAt: serverTimestamp() });
                          setReviewTicket(null);
                        } catch (e: any) { alert("Failed: " + e.message); }
                    }} className="px-6 py-3 bg-[#1a1a1a] text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-neon hover:text-brand-black transition-colors">
                       Mark "In Review"
                    </button>
                 )}
                 {reviewTicket.status !== 'Resolved' && (
                    <button onClick={async () => {
                        try {
                          await updateDoc(doc(db, 'tickets', reviewTicket.id), { status: 'Resolved', updatedAt: serverTimestamp() });
                          setReviewTicket(null);
                        } catch (e: any) { alert("Failed: " + e.message); }
                    }} className="px-6 py-3 bg-brand-neon text-brand-black text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors">
                       Resolve Issue
                    </button>
                 )}
             </div>
           </div>
        </div>
      )}
    </div>
  );
}
