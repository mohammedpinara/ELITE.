'use client';

export default function ShippingPage() {
  return (
    <div className="pt-32 pb-24 min-h-screen bg-white text-black">
      <div className="max-w-3xl mx-auto px-6 lg:px-8">
        <h1 className="text-5xl font-black uppercase tracking-tighter mb-12">Shipping & Returns</h1>
        
        <div className="space-y-12">
          <section>
            <h2 className="text-2xl font-bold uppercase tracking-wider mb-4 border-b border-gray-200 pb-2 text-black">Shipping Policy</h2>
            <p className="text-gray-600 font-mono text-sm leading-relaxed mb-4">We ship worldwide. All orders are processed within 1-2 business days. Delivery times depend on your location:</p>
            <ul className="list-disc pl-5 space-y-2 text-gray-600 font-mono text-sm">
                <li><strong className="text-black">UK & Europe:</strong> 2-4 business days (Standard)</li>
                <li><strong className="text-black">North America:</strong> 3-7 business days (Express options available)</li>
                <li><strong className="text-black">Rest of World:</strong> 5-10 business days</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-wider mb-4 border-b border-gray-200 pb-2 text-black">Return Policy</h2>
            <p className="text-gray-600 font-mono text-sm leading-relaxed mb-4">You have 30 days from the date of delivery to return or exchange your item. Items must be unworn, unwashed, and in their original packaging.</p>
            <ul className="list-disc pl-5 space-y-2 text-gray-600 font-mono text-sm">
                <li>Contact our support team via the Contact page to initiate a return.</li>
                <li>Refunds are processed to the original payment method within 5-7 business days of us receiving the item.</li>
                <li>Customers are responsible for return shipping costs unless the item is defective.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
