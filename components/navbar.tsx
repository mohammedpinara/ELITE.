'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingCart, Menu, X, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth } from '../lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { usePathname } from 'next/navigation';
import { useCart } from './cart-context';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const pathname = usePathname();
  const { setIsCartOpen, cartCount } = useCart();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  if (pathname?.startsWith('/admin')) return null;

  return (
    <nav className={`fixed w-full z-50 transition-all ${scrolled ? 'bg-white shadow-md py-4' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold tracking-tighter">STORE</Link>
        
        <div className="hidden md:flex space-x-6">
          <Link href="/shop" className="text-gray-800 hover:text-black">Shop</Link>
          <Link href="/about" className="text-gray-800 hover:text-black">About</Link>
          <Link href="/contact" className="text-gray-800 hover:text-black">Contact Us</Link>
          <Link href="/faq" className="text-gray-800 hover:text-black">FAQ</Link>
        </div>

        <div className="flex items-center space-x-4">
          <Link href="/profile"><User className="w-6 h-6 hover:text-gray-500" /></Link>
          <button className="relative" onClick={() => setIsCartOpen(true)}>
            <ShoppingCart className="w-6 h-6 hover:text-gray-500" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-mono">
                {cartCount}
              </span>
            )}
          </button>
          <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden absolute top-full left-0 w-full bg-white shadow-lg py-4 px-4 flex flex-col space-y-4"
          >
            <Link href="/" onClick={() => setIsOpen(false)}>Home</Link>
            <Link href="/shop" onClick={() => setIsOpen(false)}>Shop</Link>
            <Link href="/about" onClick={() => setIsOpen(false)}>About</Link>
            <Link href="/contact" onClick={() => setIsOpen(false)}>Contact Us</Link>
            <Link href="/faq" onClick={() => setIsOpen(false)}>FAQ</Link>
            <Link href="/profile" onClick={() => setIsOpen(false)}>Profile</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
