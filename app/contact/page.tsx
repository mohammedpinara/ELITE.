'use client';

import { useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth, useSettings } from '@/lib/hooks';
import { Loader2, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    type: 'Order Inquiry',
    item: '',
    image: '',
    description: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const currentEmail = user?.email || formData.email;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEmail) {
      alert("Please provide an email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: any = {
        email: currentEmail,
        type: formData.type,
        description: formData.description,
        status: 'Pending',
        createdAt: serverTimestamp()
      };
      if (formData.item.trim()) payload.item = formData.item.trim();
      if (formData.image.trim()) payload.image = formData.image.trim();

      await addDoc(collection(db, 'tickets'), payload);
      setIsSuccess(true);
    } catch (err: any) {
      console.error(err);
      alert('Failed to submit ticket: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="pt-32 pb-24 px-6 min-h-screen flex flex-col items-center justify-center font-sans text-center bg-white">
         <CheckCircle2 className="h-16 w-16 text-black mb-6" />
         <h1 className="text-5xl font-black uppercase tracking-tighter mb-4 text-black">Transmission Sent.</h1>
         <p className="text-gray-600 mb-8 max-w-md mx-auto font-mono text-sm leading-relaxed">Your message has been securely transmitted. Our team will review and contact you shortly.</p>
         <button onClick={() => { setIsSuccess(false); setFormData({ name: '', email: '', type: 'Order Inquiry', item: '', image: '', description: '' }); }} className="px-10 py-5 bg-black text-white font-black uppercase tracking-widest text-sm hover:bg-gray-800 transition-colors">
            Send Another
         </button>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 min-h-screen max-w-7xl mx-auto px-6 lg:px-8">
      <div className="max-w-3xl">
        <h1 className="text-5xl md:text-7xl font-black font-sans uppercase tracking-tighter mb-6">Hit Our Line.</h1>
        <p className="text-gray-600 text-xl font-light mb-16">
            Got an issue with an order? Want to link up for a collaboration? Drop us a message below.
        </p>

        <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div>
                     <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Your Name</label>
                     <input 
                        required
                        type="text" 
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-transparent border-b border-gray-200 pb-4 text-black focus:outline-none focus:border-black transition-colors rounded-none placeholder-gray-700 font-mono"
                        placeholder="Zinedine Zidane"
                     />
                 </div>
                 {!user ? (
                   <div>
                       <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Your Email *</label>
                       <input 
                          required
                          type="email" 
                          value={formData.email}
                          onChange={e => setFormData({...formData, email: e.target.value})}
                          className="w-full bg-transparent border-b border-gray-200 pb-4 text-black focus:outline-none focus:border-black transition-colors rounded-none placeholder-gray-700 font-mono"
                          placeholder="zz@madrid.com"
                       />
                   </div>
                 ) : (
                   <div>
                       <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Account Email</label>
                       <div className="w-full bg-transparent border-b border-gray-200 pb-4 text-gray-600 font-mono">{user.email}</div>
                   </div>
                 )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Topic *</label>
                    <select 
                        required
                        value={formData.type}
                        onChange={e => setFormData({...formData, type: e.target.value})}
                        className="w-full bg-transparent border-b border-gray-200 pb-4 text-black focus:outline-none focus:border-black transition-colors rounded-none appearance-none cursor-pointer font-sans font-bold uppercase tracking-wider"
                    >
                        <option className="bg-white text-black">Order Inquiry</option>
                        <option className="bg-white text-black">Defective Product</option>
                        <option className="bg-white text-black">Returns & Exchanges</option>
                        <option className="bg-white text-black">Partnerships</option>
                        <option className="bg-white text-black">Other</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Item Name / Order ID</label>
                    <input 
                        type="text" 
                        value={formData.item}
                        onChange={e => setFormData({...formData, item: e.target.value})}
                        className="w-full bg-transparent border-b border-gray-200 pb-4 text-black focus:outline-none focus:border-black transition-colors rounded-none placeholder-gray-700 font-mono"
                        placeholder="e.g. Strike Pro Jersey"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Image Evidence URL (Optional)</label>
                <input 
                    type="url" 
                    value={formData.image}
                    onChange={e => setFormData({...formData, image: e.target.value})}
                    className="w-full bg-transparent border-b border-gray-200 pb-4 text-black focus:outline-none focus:border-black transition-colors rounded-none placeholder-gray-700 font-mono"
                    placeholder="https://..."
                />
            </div>

            <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Message *</label>
                <textarea 
                    required
                    rows={4}
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full bg-transparent border-b border-gray-200 pb-4 text-black focus:outline-none focus:border-black transition-colors rounded-none placeholder-gray-700 resize-none font-mono text-sm leading-relaxed"
                    placeholder="Tell us what's up..."
                />
            </div>

            <button disabled={isSubmitting} type="submit" className="px-12 py-5 bg-black text-white font-black uppercase tracking-widest text-sm hover:bg-gray-800 transition-colors flex items-center justify-center disabled:opacity-50">
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Send Transmission'}
            </button>
        </form>
      </div>
      
      <div className="mt-24 pt-12 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-8">
         <div>
            <h4 className="text-black font-bold mb-2 uppercase tracking-wider text-sm">Headquarters</h4>
            <p className="text-gray-500 text-sm leading-relaxed whitespace-pre-wrap">
                {settings?.storeLocation || '101 Elite Ave, Suite 404\nLondon, UK E1 6AN'}
            </p>
         </div>
         <div>
            <h4 className="text-black font-bold mb-2 uppercase tracking-wider text-sm">Direct Support</h4>
            <p className="text-gray-500 text-sm leading-relaxed font-mono">
                {settings?.storeEmail || 'support@elite-football.com'}<br/>
                {settings?.storePhone || '+44 20 7946 0958'}
            </p>
         </div>
      </div>
    </div>
  );
}
