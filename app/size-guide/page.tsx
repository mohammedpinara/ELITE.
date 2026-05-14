'use client';

export default function SizeGuidePage() {
  return (
    <div className="pt-32 pb-24 min-h-screen bg-white text-black">
      <div className="max-w-4xl mx-auto px-6 lg:px-8">
        <h1 className="text-5xl font-black uppercase tracking-tighter mb-12">Size Guide</h1>
        
        <div className="space-y-12">
          <section className="bg-gray-50 border border-gray-200 p-8">
            <h2 className="text-2xl font-bold uppercase tracking-wider mb-6 text-black">Footwear (Boots)</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-sm text-gray-600">
                <thead className="bg-[#1a1a1a] text-black">
                  <tr>
                    <th className="px-4 py-3 border-b border-gray-200">US Men</th>
                    <th className="px-4 py-3 border-b border-gray-200">UK</th>
                    <th className="px-4 py-3 border-b border-gray-200">EU</th>
                    <th className="px-4 py-3 border-b border-gray-200">CM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-dark">
                  <tr><td className="px-4 py-3">7</td><td className="px-4 py-3">6</td><td className="px-4 py-3">40</td><td className="px-4 py-3">25</td></tr>
                  <tr><td className="px-4 py-3">8</td><td className="px-4 py-3">7</td><td className="px-4 py-3">41</td><td className="px-4 py-3">26</td></tr>
                  <tr><td className="px-4 py-3">9</td><td className="px-4 py-3">8</td><td className="px-4 py-3">42.5</td><td className="px-4 py-3">27</td></tr>
                  <tr><td className="px-4 py-3">10</td><td className="px-4 py-3">9</td><td className="px-4 py-3">44</td><td className="px-4 py-3">28</td></tr>
                  <tr><td className="px-4 py-3">11</td><td className="px-4 py-3">10</td><td className="px-4 py-3">45</td><td className="px-4 py-3">29</td></tr>
                  <tr><td className="px-4 py-3">12</td><td className="px-4 py-3">11</td><td className="px-4 py-3">46</td><td className="px-4 py-3">30</td></tr>
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs text-gray-500 font-mono">* Fit varies strictly by boot model. Pro-tier boots tend to fit tighter for optimal lockdown.</p>
          </section>

          <section className="bg-gray-50 border border-gray-200 p-8">
            <h2 className="text-2xl font-bold uppercase tracking-wider mb-6 text-black">Apparel (Tops & Bottoms)</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-sm text-gray-600">
                <thead className="bg-[#1a1a1a] text-black">
                  <tr>
                    <th className="px-4 py-3 border-b border-gray-200">Size</th>
                    <th className="px-4 py-3 border-b border-gray-200">Chest (in)</th>
                    <th className="px-4 py-3 border-b border-gray-200">Waist (in)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-dark">
                  <tr><td className="px-4 py-3">S</td><td className="px-4 py-3">35 - 37.5</td><td className="px-4 py-3">29 - 32</td></tr>
                  <tr><td className="px-4 py-3">M</td><td className="px-4 py-3">37.5 - 41</td><td className="px-4 py-3">32 - 35</td></tr>
                  <tr><td className="px-4 py-3">L</td><td className="px-4 py-3">41 - 44</td><td className="px-4 py-3">35 - 38</td></tr>
                  <tr><td className="px-4 py-3">XL</td><td className="px-4 py-3">44 - 48.5</td><td className="px-4 py-3">38 - 43</td></tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
