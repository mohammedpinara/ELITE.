import type {Metadata} from 'next';
import { Oswald, Inter } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/components/cart-context';
import { Navbar } from '@/components/navbar';
import { CartDrawer } from '@/components/cart-drawer';
import { Footer } from '@/components/footer';

const oswald = Oswald({ subsets: ['latin'], variable: '--font-sans', weight: ['400', '500', '600', '700'] });
const inter = Inter({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  title: 'ELITE | Premium Football Gear',
  description: 'Built for the elite game. Premium football gear combining performance with modern Western street culture.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${oswald.variable} ${inter.variable}`}>
      <body className="font-body bg-brand-black text-brand-white antialiased min-h-screen flex flex-col" suppressHydrationWarning>
        <CartProvider>
          <Navbar />
          <CartDrawer />
          <main className="flex-1">
             {children}
          </main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}

