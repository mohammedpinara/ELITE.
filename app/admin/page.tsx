'use client';
import { useState, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { doc, getDoc, setDoc, onSnapshot, collection, deleteDoc, updateDoc, addDoc } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { CreditCard, Package, Users, Activity, Settings, MessageSquare, AlertCircle, Plus, X } from 'lucide-react';
import { handleFirestoreError, OperationType, useProducts, useOrders } from '@/lib/hooks';
import { format } from 'date-fns';

const MOCK_SALES_DATA = [
  { name: 'Mon', sales: 4000, traffic: 2400 },
  { name: 'Tue', sales: 3000, traffic: 1398 },
  { name: 'Wed', sales: 2000, traffic: 9800 },
  { name: 'Thu', sales: 2780, traffic: 3908 },
  { name: 'Fri', sales: 1890, traffic: 4800 },
  { name: 'Sat', sales: 2390, traffic: 3800 },
  { name: 'Sun', sales: 3490, traffic: 4300 },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [twitterUrl, setTwitterUrl] = useState('');
  const [tiktokUrl, setTiktokUrl] = useState('');
  const [storeLocation, setStoreLocation] = useState('');
  const [storePhone, setStorePhone] = useState('');
  const [storeEmail, setStoreEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [tickets, setTickets] = useState<any[]>([]);
  const { products } = useProducts();
  const { orders } = useOrders();

  const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
  const activeOrders = orders.filter(o => o.status === 'Processing' || o.status === 'Shipped').length;
  // Add/Edit Product State
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  
  const initialProductState: {
    name: string;
    description: string;
    price: string;
    category: string;
    image: string;
    images: string[];
    hasSizes: boolean;
    sizes: string[];
    isLatestDrop: boolean;
    isFeatured: boolean;
    deliveryEstimate: string;
    stock: number;
  } = { 
    name: '', description: '', price: '', category: 'Boots', image: '', images: [],
    hasSizes: true, 
    sizes: ['7', '8', '8.5', '9', '9.5', '10', '10.5', '11'],
    isLatestDrop: false,
    isFeatured: false,
    deliveryEstimate: '3-5 business days',
    stock: 100
  };
  const [newProduct, setNewProduct] = useState(initialProductState);
  const [activeAdminCategory, setActiveAdminCategory] = useState('All');

  // Ticket Review State
  const [reviewTicket, setReviewTicket] = useState<any | null>(null);

  useEffect(() => {
    onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    async function loadSettings() {
      try {
        const d = await getDoc(doc(db, 'settings', 'general'));
        if (d.exists()) {
          const data = d.data();
          setInstagramUrl(data.instagramUrl || '');
          setTwitterUrl(data.twitterUrl || '');
          setTiktokUrl(data.tiktokUrl || '');
          setStoreLocation(data.storeLocation || '');
          setStorePhone(data.storePhone || '');
          setStoreEmail(data.storeEmail || '');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  // Fetch support tickets
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'tickets'), (snapshot) => {
      setTickets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a: any, b: any) => b.createdAt?.toMillis() - a.createdAt?.toMillis()));
    }, (error) => {
      console.error("Could not fetch tickets - user may not be admin", error);
    });
    return () => unsub();
  }, [user]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("You need to be logged in to save settings.");
      return;
    }
    
    // Validation
    const phoneRegex = /^[0-9+() -]*$/;
    if (storePhone && (!phoneRegex.test(storePhone) || storePhone.replace(/\D/g, '').length > 15)) {
      alert("Invalid phone number. Ensure it contains only numbers and valid symbols, and is not excessively long.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (storeEmail && !emailRegex.test(storeEmail)) {
      alert("Invalid email format.");
      return;
    }

    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'general'), {
        instagramUrl,
        twitterUrl,
        tiktokUrl,
        storeLocation,
        storePhone,
        storeEmail,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      alert('Settings saved successfully and applied to the website!');
    } catch (error) {
      console.error(error);
      alert('Failed to save settings. Make sure your account is an Admin.');
    }
    setSaving(false);
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) return;
    try {
      const id = editingProductId || Date.now().toString(); // simple ID generation
      const productData: any = {
        name: newProduct.name,
        description: newProduct.description,
        price: parseFloat(newProduct.price),
        category: newProduct.category,
        image: newProduct.images.length > 0 ? newProduct.images[0] : (newProduct.image || 'https://picsum.photos/seed/' + id + '/800/800'),
        images: newProduct.images.length > 0 ? newProduct.images : [newProduct.image || 'https://picsum.photos/seed/' + id + '/800/800'],
        hasSizes: newProduct.hasSizes,
        sizes: newProduct.hasSizes ? newProduct.sizes : [],
        isLatestDrop: newProduct.isLatestDrop || false,
        isFeatured: newProduct.isFeatured || false,
        deliveryEstimate: newProduct.deliveryEstimate || '3-5 business days',
        stock: newProduct.stock || 100,
        updatedAt: new Date() // track updates
      };
      
      if (!editingProductId) {
        productData.createdAt = new Date();
      }

      await setDoc(doc(db, 'products', id), productData, { merge: true });
      setIsAddingProduct(false);
      setEditingProductId(null);
      setNewProduct(initialProductState);
      alert(editingProductId ? "Product updated successfully!" : "Product added successfully!");
    } catch (error) {
      console.error("Failed to save product", error);
      alert("Failed to save product: " + (error instanceof Error ? error.message : String(error)));
    }
  };

  const handleEditProduct = (product: any) => {
    setNewProduct({
      name: product.name || '',
      description: product.description || '',
      price: product.price ? String(product.price) : '',
      category: product.category || 'Boots',
      image: product.image || '',
      images: product.images || (product.image ? [product.image] : []),
      hasSizes: product.hasSizes !== false,
      sizes: product.sizes || ['7', '8', '8.5', '9', '9.5', '10', '10.5', '11'],
      isLatestDrop: product.isLatestDrop || false,
      isFeatured: product.isFeatured || false,
      deliveryEstimate: product.deliveryEstimate || '3-5 business days',
      stock: product.stock || 100
    });
    setEditingProductId(product.id);
    setIsAddingProduct(true);
  };

  const handleImageUpload = (file: File) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;
          
          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          setNewProduct(prev => ({ ...prev, images: [...prev.images, dataUrl] }));
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMultipleImageUpload = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
       if (file.type.startsWith('image/')) {
          handleImageUpload(file);
       }
    });
  };

  const addImageUrl = (url: string) => {
    if (url.trim()) {
       setNewProduct(prev => ({ ...prev, images: [...prev.images, url.trim()] }));
    }
  };

  const [isDragging, setIsDragging] = useState(false);
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleMultipleImageUpload(e.dataTransfer.files);
  };

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const renderTabs = () => (
    <div className="flex space-x-4 border-b mb-8 overflow-x-auto">
      {['overview', 'orders', 'products', 'support', 'settings'].map(tab => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab)}
          className={`py-3 px-4 font-medium capitalize whitespace-nowrap transition-colors ${activeTab === tab ? 'border-b-2 border-black text-black' : 'text-gray-500 hover:text-black'}`}
        >
          {tab}
        </button>
      ))}
    </div>
  );

  return (
    <div className="pt-24 pb-20 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-gray-900">Admin Command Center</h1>
            <p className="text-gray-500 mt-1">Manage operations, analytics, and store configurations.</p>
          </div>
          {user && <div className="bg-white px-4 py-2 rounded-full text-sm font-medium border shadow-sm">Signed in as {user.email}</div>}
        </div>

        {renderTabs()}

        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: 'Total Revenue', value: `$${totalRevenue.toFixed(2)}`, change: 'Live from DB', icon: CreditCard },
                { title: 'Active Orders', value: activeOrders.toString(), change: 'Live from DB', icon: Package },
                { title: 'Customer Base', value: '1', change: 'Live updates soon', icon: Users },
                { title: 'Active Sessions', value: '1', change: 'Live updates soon', icon: Activity }
              ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border shadow-sm flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                    <div className="p-2 bg-gray-50 rounded-lg">
                      <stat.icon className="w-5 h-5 text-black" />
                    </div>
                  </div>
                  <h3 className="text-3xl font-bold mb-1">{stat.value}</h3>
                  <p className="text-xs text-green-600 font-medium">{stat.change}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-2xl border shadow-sm">
                <h3 className="text-lg font-semibold mb-6">Sales Overview</h3>
                <div className="h-[300px]">
                  {isMounted && (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={MOCK_SALES_DATA}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} tickFormatter={(value: any) => `$${value}`} />
                        <Tooltip cursor={{fill: '#F3F4F6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                        <Bar dataKey="sales" fill="#000000" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border shadow-sm">
                <h3 className="text-lg font-semibold mb-6">Traffic & Engagement</h3>
                <div className="h-[300px]">
                  {isMounted && (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={MOCK_SALES_DATA}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
                        <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                        <Line type="monotone" dataKey="traffic" stroke="#000000" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
              <h3 className="text-lg font-semibold">Order Management</h3>
              <div className="flex space-x-2">
                <span className="bg-black text-white px-3 py-1 rounded-full text-xs font-semibold">{orders.length} Total</span>
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {orders.length > 0 ? [...orders].sort((a,b) => (b.createdAt?.toMillis ? b.createdAt.toMillis() : 0) - (a.createdAt?.toMillis ? a.createdAt.toMillis() : 0)).map((order: any) => (
                <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-gray-900">Order #{order.id.slice(-6)}</h4>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                        order.status === 'Processing' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        order.status === 'Shipped' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        order.status === 'Delivered' ? 'bg-green-50 text-green-700 border-green-200' :
                        'bg-gray-50 text-gray-700 border-gray-200'
                      }`}>
                        {order.status || 'Processing'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mb-1">
                      {order.items?.map((item: any) => `${item.quantity || 1}x ${item.name}`).join(', ')}
                    </p>
                    <p className="text-sm text-gray-500 font-mono">
                      ${order.total?.toFixed(2)} • {order.createdAt?.toDate ? format(order.createdAt.toDate(), 'PP p') : 'Just now'} • {order.email || 'No email provided'}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 min-w-[150px]">
                    <select
                      value={order.status || 'Processing'}
                      onChange={async (e) => {
                        try {
                          const newStatus = e.target.value;
                          await updateDoc(doc(db, 'orders', order.id), { status: newStatus });
                          
                          // Queue Email Notification
                          if (order.userEmail && order.userEmail !== 'guest') {
                              await addDoc(collection(db, 'mail'), {
                                  to: order.userEmail,
                                  message: {
                                    subject: `Order Update: #${order.id.slice(-6)} is now ${newStatus}`,
                                    html: `
                                      <h3>Your order status has been updated!</h3>
                                      <p>Order ID: <strong>#${order.id.slice(-6)}</strong></p>
                                      <p>New Status: <strong>${newStatus}</strong></p>
                                      <p>Thank you for shopping with us.</p>
                                    `
                                  },
                                  createdAt: new Date()
                              });
                          }
                        } catch (err) {
                          console.error(err);
                          alert('Error updating order status');
                        }
                      }}
                      className="border rounded-lg p-2 text-sm focus:ring-1 focus:ring-black outline-none"
                    >
                      <option value="Processing">Processing</option>
                      <option value="Packed">Packed</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              )) : (
                <div className="p-12 text-center text-gray-500">
                  <p>No orders received yet.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
              <h3 className="text-lg font-semibold">Product Catalog</h3>
              <div className="flex space-x-2">
                <span className="bg-black text-white px-3 py-1 rounded-full text-xs font-semibold">{products.length} Items</span>
                <button onClick={() => setIsAddingProduct(true)} className="bg-black text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 hover:bg-gray-800 transition-colors">
                  <Plus className="w-3 h-3" /> Add Product
                </button>
              </div>
            </div>
            
            <div className="flex border-b overflow-x-auto">
               {['All', 'Boots', 'Apparel', 'Accessories'].map(cat => (
                 <button
                   key={cat}
                   onClick={() => setActiveAdminCategory(cat)}
                   className={`px-6 py-3 text-sm font-medium whitespace-nowrap transition-colors ${activeAdminCategory === cat ? 'bg-black text-white' : 'hover:bg-gray-50 text-gray-600'}`}
                 >
                   {cat}
                 </button>
               ))}
            </div>
            
            {isAddingProduct && (
              <div className="p-6 border-b bg-gray-50">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-semibold">{editingProductId ? 'Edit Product' : 'Add New Product'}</h4>
                  <button onClick={() => { setIsAddingProduct(false); setEditingProductId(null); setNewProduct(initialProductState); }} className="text-gray-500 hover:text-black">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handleAddProduct} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Product Name</label>
                      <input required type="text" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-1 focus:ring-black" placeholder="Predator Elite" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Price ($)</label>
                      <input required type="number" step="0.01" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-1 focus:ring-black" placeholder="250.00" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Category</label>
                    <select value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-1 focus:ring-black">
                      <option value="Boots">Boots</option>
                      <option value="Apparel">Apparel</option>
                      <option value="Accessories">Accessories</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Description</label>
                    <textarea rows={3} value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-1 focus:ring-black resize-none" placeholder="Product description..."></textarea>
                  </div>
                  <div>
                    <label className="flex items-center space-x-2 text-sm font-medium mb-1">
                      <input type="checkbox" checked={newProduct.hasSizes} onChange={e => setNewProduct({...newProduct, hasSizes: e.target.checked})} className="rounded text-black focus:ring-black" />
                      <span>This product has sizes</span>
                    </label>
                    {newProduct.hasSizes && (
                      <div className="mt-2 text-sm text-gray-500">
                        Default sizes will be added: {newProduct.sizes.join(', ')}
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                       <label className="block text-sm font-medium mb-1">Delivery Estimate</label>
                       <input type="text" value={newProduct.deliveryEstimate} onChange={e => setNewProduct({...newProduct, deliveryEstimate: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-1 focus:ring-black" placeholder="3-5 business days" />
                     </div>
                     <div>
                       <label className="block text-sm font-medium mb-1">Stock Amount</label>
                       <input type="number" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: parseInt(e.target.value)})} className="w-full border rounded-lg p-2 focus:ring-1 focus:ring-black" placeholder="100" />
                     </div>
                  </div>
                  <div className="flex gap-6 border p-4 rounded-xl">
                    <label className="flex items-center space-x-2 text-sm font-medium">
                      <input type="checkbox" checked={newProduct.isLatestDrop} onChange={e => setNewProduct({...newProduct, isLatestDrop: e.target.checked})} className="rounded text-black focus:ring-black" />
                      <span>Show in Latest Drops</span>
                    </label>
                    <label className="flex items-center space-x-2 text-sm font-medium">
                      <input type="checkbox" checked={newProduct.isFeatured} onChange={e => setNewProduct({...newProduct, isFeatured: e.target.checked})} className="rounded text-black focus:ring-black" />
                      <span>Featured Highlight</span>
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Image Gallery (drag & drop or paste URL)</label>
                    <div 
                      onDragOver={handleDragOver}
                      onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                      onDrop={handleDrop}
                      className={`flex flex-col gap-4 border-2 border-dashed p-4 rounded-xl transition-colors ${isDragging ? 'border-black bg-gray-50' : 'border-gray-200'}`}
                    >
                      <div className="flex flex-col md:flex-row gap-4">
                        <input type="text" id="image-url-input" className="flex-1 border rounded-lg p-2 focus:ring-1 focus:ring-black" placeholder="Paste image URL and press Enter" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addImageUrl(e.currentTarget.value); e.currentTarget.value = ''; } }} />
                        <button type="button" onClick={() => { const input = document.getElementById('image-url-input') as HTMLInputElement; addImageUrl(input.value); input.value = ''; }} className="bg-gray-200 text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-300 transition-colors whitespace-nowrap">Add URL</button>
                        <label className="bg-black text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-gray-800 transition-colors whitespace-nowrap text-center">
                          Choose Files
                          <input type="file" multiple accept="image/*" onChange={(e) => { handleMultipleImageUpload(e.target.files); e.target.value = ''; }} className="hidden" />
                        </label>
                      </div>
                    </div>
                    {newProduct.images.length > 0 && (
                      <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                        {newProduct.images.map((img, idx) => (
                          <div key={idx} className="relative border rounded-xl overflow-hidden aspect-square group bg-gray-100">
                             <img src={img} alt={`Product ${idx+1}`} className="w-full h-full object-cover" />
                             <button type="button" onClick={() => setNewProduct(prev => ({...prev, images: prev.images.filter((_, i) => i !== idx)}))} className="absolute top-1 right-1 bg-white text-black p-1 rounded-full shadow hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 z-10"><X className="w-3 h-3" /></button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="pt-2">
                    <button type="submit" className="bg-black text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-800 transition-colors w-full md:w-auto">
                      Save Product
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="divide-y divide-gray-100">
              {products.length > 0 ? products.filter((p: any) => activeAdminCategory === 'All' || p.category === activeAdminCategory).map((product: any) => {
                // Use a deterministic number based on string length to avoid hydration mismatch
                const deterministicHash = (product.name || '').length * 10 + (product.price || 0) % 100;
                const sales = Math.floor(deterministicHash * 5) % 500; 
                let badge = null;
                if (sales > 400) badge = <span className="px-2 py-1 bg-red-100 text-red-700 text-[10px] font-black uppercase tracking-widest rounded ml-3">Hot</span>;
                else if (sales > 200) badge = <span className="px-2 py-1 bg-orange-100 text-orange-700 text-[10px] font-black uppercase tracking-widest rounded ml-3">Popular</span>;
                else badge = <span className="px-2 py-1 bg-gray-100 text-gray-500 text-[10px] font-black uppercase tracking-widest rounded ml-3">Unpopular</span>;

                return (
                  <div key={product.id} className="p-6 hover:bg-gray-50 transition-colors flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-16 h-16 bg-gray-100 border rounded flex-shrink-0 bg-cover bg-center" style={(product.images && product.images.length > 0) ? { backgroundImage: `url(${product.images[0]})` } : (product.image ? { backgroundImage: `url(${product.image})` } : {})}></div>
                      <div>
                        <div className="flex items-center mb-1">
                          <h4 className="font-semibold text-gray-900">{product.name}</h4>
                          {badge}
                        </div>
                        <p className="text-sm text-gray-500 font-mono">${product.price} <span className="ml-2 text-gray-400">({product.category})</span></p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                        <button onClick={() => handleEditProduct(product)} className="px-4 py-2 border border-gray-200 text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">Edit</button>
                        <button onClick={async () => {
                           if(confirm('Are you sure you want to remove this product?')) {
                             try { await deleteDoc(doc(db, 'products', product.id)); } catch(e) { console.error(e); alert('Error removing product'); }
                           }
                        }} className="px-4 py-2 bg-red-50 text-red-600 text-sm font-medium rounded-lg hover:bg-red-100 transition-colors">
                            Remove
                        </button>
                    </div>
                  </div>
                );
              }) : (
                <div className="p-12 text-center text-gray-500">
                  <p>No products found in DB.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'support' && (
          <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
              <h3 className="text-lg font-semibold">Support Tickets & Returns</h3>
              <div className="flex space-x-2">
                <span className="bg-black text-white px-3 py-1 rounded-full text-xs font-semibold">{tickets.length} Active</span>
              </div>
            </div>
            
            <div className="divide-y divide-gray-100">
              {reviewTicket ? (
                <div className="p-6">
                  <button onClick={() => setReviewTicket(null)} className="text-sm font-medium text-gray-500 hover:text-black mb-6 flex items-center gap-1">
                    &larr; Back to Tickets
                  </button>
                  <div className="bg-gray-50 p-6 rounded-xl border">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold">{reviewTicket.type}</h3>
                        <p className="text-gray-500">{reviewTicket.name} ({reviewTicket.email})</p>
                      </div>
                      <span className="text-sm text-gray-400">{reviewTicket.createdAt ? format(reviewTicket.createdAt.toDate(), 'PP p') : 'Just now'}</span>
                    </div>
                    {reviewTicket.item && <p className="mb-4 font-mono text-sm bg-white p-2 border rounded inline-block">Reference: {reviewTicket.item}</p>}
                    <div className="mt-4 border-t pt-4">
                      <h4 className="font-semibold mb-2">Message:</h4>
                      <p className="text-gray-700 whitespace-pre-wrap">{reviewTicket.description}</p>
                    </div>
                    <div className="mt-8 flex gap-3">
                      <button onClick={async () => {
                         try {
                           await updateDoc(doc(db, 'tickets', reviewTicket.id), { status: 'Resolved' });
                           setReviewTicket(null);
                         } catch(e) { alert("Failed to dismiss"); }
                      }} className="bg-black text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-800 transition-colors">
                        Mark as Resolved
                      </button>
                      <button onClick={() => setReviewTicket(null)} className="border px-6 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              ) : tickets.length > 0 ? tickets.map((ticket, idx) => (
                <div key={ticket.id} className="p-6 hover:bg-gray-50 transition-colors flex items-center justify-between">
                  <div className="flex items-start mb-2 flex-1">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-gray-100 rounded-full">
                        {ticket.type === 'Returns & Exchanges' ? <Package className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">{ticket.type}</h4>
                        <p className="text-sm text-gray-500">{ticket.email} • {ticket.createdAt ? format(ticket.createdAt.toDate(), 'PP p') : 'Just now'}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                      ticket.status === 'Pending' ? 'bg-amber-50 text-amber-700 border-amber-200' : 
                      ticket.status === 'Resolved' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-700 border-gray-200'
                    }`}>
                      {ticket.status || 'Pending'}
                    </span>
                    <button onClick={() => setReviewTicket(ticket)} className="px-4 py-2 border border-gray-200 text-sm font-medium rounded-lg hover:bg-gray-100 transition-colors">
                      Review
                    </button>
                    <button onClick={async () => {
                       if(confirm('Dismiss this ticket?')) {
                         try { await updateDoc(doc(db, 'tickets', ticket.id), { status: 'Resolved' }); } catch(e) { console.error(e); }
                       }
                    }} className="px-4 py-2 border border-red-200 text-red-600 bg-red-50 text-sm font-medium rounded-lg hover:bg-red-100 transition-colors">
                      Dismiss
                    </button>
                  </div>
                </div>
              )) : (
                <div className="p-12 text-center text-gray-500 flex flex-col items-center">
                  <AlertCircle className="w-12 h-12 mb-4 text-gray-300" />
                  <p className="text-lg font-medium">No open tickets</p>
                  <p className="text-sm">You're all caught up on customer support.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-white p-8 rounded-2xl border shadow-sm max-w-2xl">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-gray-100 rounded-xl">
                <Settings className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Store Configuration</h2>
                <p className="text-sm text-gray-500">Update global store settings and social links.</p>
              </div>
            </div>
            
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 border-b pb-2">Social Connections</h3>
                <div>
                  <label className="block text-sm font-medium mb-2">Instagram URL</label>
                  <input 
                    type="url" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all" 
                    value={instagramUrl} 
                    onChange={e => setInstagramUrl(e.target.value)} 
                    placeholder="https://instagram.com/yourbrand"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Twitter (X) URL</label>
                  <input 
                    type="url" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all" 
                    value={twitterUrl} 
                    onChange={e => setTwitterUrl(e.target.value)} 
                    placeholder="https://twitter.com/yourbrand"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">TikTok URL</label>
                  <input 
                    type="url" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all" 
                    value={tiktokUrl} 
                    onChange={e => setTiktokUrl(e.target.value)} 
                    placeholder="https://tiktok.com/@yourbrand"
                  />
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 border-b pb-2">Store Details</h3>
                <div>
                  <label className="block text-sm font-medium mb-2">Store Location</label>
                  <input 
                    type="text" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all" 
                    value={storeLocation} 
                    onChange={e => setStoreLocation(e.target.value)} 
                    placeholder="101 Elite Ave, Suite 404 London, UK"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Store Phone</label>
                  <input 
                    type="text" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all" 
                    value={storePhone} 
                    onChange={e => setStorePhone(e.target.value)} 
                    placeholder="+44 20 7946 0958"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Store Email</label>
                  <input 
                    type="email" 
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all" 
                    value={storeEmail} 
                    onChange={e => setStoreEmail(e.target.value)} 
                    placeholder="support@elite-football.com"
                  />
                </div>
              </div>

              <div className="pt-4 border-t">
                <button 
                  type="submit" 
                  disabled={saving}
                  className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 disabled:opacity-70 transition-colors font-medium flex items-center justify-center w-full sm:w-auto"
                >
                  {saving ? 'Saving Changes...' : 'Save Configuration'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
