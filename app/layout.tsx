import './globals.css';
import { Inter } from 'next/font/google';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import { CartProvider } from '../components/cart-context';
import { CartDrawer } from '../components/cart-drawer';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'E-Commerce Store',
  description: 'Your favorite online store',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <CartProvider>
          <Navbar />
          <CartDrawer />
          <main className="min-h-screen pt-16">
            {children}
          </main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
