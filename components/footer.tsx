'use client';
import Link from 'next/link';
import { useSettings } from '../lib/hooks';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const { settings } = useSettings();
  const pathname = usePathname();

  if (pathname?.startsWith('/admin')) return null;

  return (
    <footer className="bg-gray-50 border-t py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="font-bold text-lg mb-4">STORE</h3>
          <p className="text-gray-500 text-sm whitespace-pre-wrap">{settings?.storeLocation || 'Your modern e-commerce destination.'}</p>
          <div className="mt-4 text-sm text-gray-500">
             {settings?.storeEmail && <p>{settings.storeEmail}</p>}
             {settings?.storePhone && <p>{settings.storePhone}</p>}
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Shop</h4>
          <ul className="space-y-2 text-sm text-gray-500">
            <li><Link href="/shop" className="hover:text-black">All Collections</Link></li>
            <li><Link href="/shop?category=Boots" className="hover:text-black">Latest Boots</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Support</h4>
          <ul className="space-y-2 text-sm text-gray-500">
            <li><Link href="/contact" className="hover:text-black">Contact Us (Support Tickets)</Link></li>
            <li><Link href="/shipping" className="hover:text-black">Shipping & Returns</Link></li>
            <li><Link href="/size-guide" className="hover:text-black">Size Guide</Link></li>
            <li><Link href="/faq" className="hover:text-black">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-4">Connect</h4>
          <ul className="space-y-2 text-sm text-gray-500">
            {settings.instagramUrl && <li><a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-black">Instagram</a></li>}
            {settings.twitterUrl && <li><a href={settings.twitterUrl} target="_blank" rel="noopener noreferrer" className="hover:text-black">Twitter</a></li>}
            {settings.tiktokUrl && <li><a href={settings.tiktokUrl} target="_blank" rel="noopener noreferrer" className="hover:text-black">TikTok</a></li>}
            {!settings.instagramUrl && !settings.twitterUrl && !settings.tiktokUrl && (
              <li className="text-gray-400 italic">No social links configured</li>
            )}
          </ul>
        </div>
      </div>
    </footer>
  );
}
