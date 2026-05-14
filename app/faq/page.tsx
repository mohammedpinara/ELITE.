'use client';

export default function FAQPage() {
  return (
    <div className="pt-32 pb-24 min-h-screen bg-white text-black">
      <div className="max-w-3xl mx-auto px-6 lg:px-8">
        <h1 className="text-5xl font-black uppercase tracking-tighter mb-12">Frequently Asked Questions</h1>
        
        <div className="space-y-8">
          <div>
            <h3 className="text-xl font-bold uppercase tracking-wider mb-2">Do you ship worldwide?</h3>
            <p className="text-gray-600 font-mono text-sm leading-relaxed">Yes. We deliver our premium gear across the globe. Shipping times and fees will be calculated at checkout based on your territory.</p>
          </div>
          <div>
            <h3 className="text-xl font-bold uppercase tracking-wider mb-2">How do I track my order?</h3>
            <p className="text-gray-600 font-mono text-sm leading-relaxed">Once your order is dispatched, you will receive a tracking link via email. You can also view live tracking updates on your Profile Dashboard.</p>
          </div>
          <div>
            <h3 className="text-xl font-bold uppercase tracking-wider mb-2">Are the boots authentic?</h3>
            <p className="text-gray-600 font-mono text-sm leading-relaxed">Absolutely. Every item sold through ELITE is authentic, sourced directly from manufacturers or verified partners. We do not deal in replicas.</p>
          </div>
          <div>
            <h3 className="text-xl font-bold uppercase tracking-wider mb-2">Can I return my item?</h3>
            <p className="text-gray-600 font-mono text-sm leading-relaxed">We accept returns within 30 days of delivery, provided the item is unworn and in its original packaging. Please refer to our Shipping & Returns page for full details.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
