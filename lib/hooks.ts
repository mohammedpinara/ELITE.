import { useState, useEffect } from 'react';
import { collection, doc, onSnapshot, query, orderBy, Timestamp } from 'firebase/firestore';
import { onAuthStateChanged, User, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { db, auth } from './firebase';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  badge?: string;
  isNew?: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SupportTicket {
  id: string;
  email: string;
  type: string;
  item?: string;
  description: string;
  status: 'Pending' | 'In Review' | 'Resolved';
  image?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export function useAuth() {
   const [user, setUser] = useState<User | null>(null);
   const [loading, setLoading] = useState(true);

   useEffect(() => {
     const unsubscribe = onAuthStateChanged(auth, (u) => {
       setUser(u);
       setLoading(false);
     });
     return () => unsubscribe();
   }, []);

   const login = async () => {
     const provider = new GoogleAuthProvider();
     try {
       await signInWithPopup(auth, provider);
     } catch (err) {
       console.error("Login failed:", err);
     }
   };

   const logout = async () => {
     await signOut(auth);
   };

   return { user, loading, login, logout };
}

export function useAdmin(user: User | null) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAdminLoading, setIsAdminLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsAdmin(false);
      setIsAdminLoading(false);
      return;
    }
    const unsubscribe = onSnapshot(doc(db, 'admins', user.uid), (docObj) => {
      setIsAdmin(docObj.exists());
      setIsAdminLoading(false);
    }, (error) => {
       console.error("Error checking admin status:", error);
       setIsAdmin(false);
       setIsAdminLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  return { isAdmin, isAdminLoading };
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: Product[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Product);
      });
      setProducts(items);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, 'list', 'products');
    });

    return () => unsubscribe();
  }, []);

  return { products, loading };
}

export function useProduct(id: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!id) {
       // eslint-disable-next-line react-hooks/set-state-in-effect
       setLoading(false);
       return;
    }
    const unsubscribe = onSnapshot(doc(db, 'products', id), (docObj) => {
      if (docObj.exists()) {
         setProduct({ id: docObj.id, ...docObj.data() } as Product);
      } else {
         setProduct(null);
      }
      setLoading(false);
    }, (error) => {
       setError(error instanceof Error ? error : new Error(String(error)));
       handleFirestoreError(error, 'get', `products/${id}`);
    });
    
    return () => unsubscribe();
  }, [id]);

  return { product, loading, error };
}

export function useTickets() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'tickets'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: SupportTicket[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as SupportTicket);
      });
      setTickets(items);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, 'list', 'tickets');
    });

    return () => unsubscribe();
  }, []);

  return { tickets, loading };
}

export function handleFirestoreError(error: unknown, operationType: string, path: string | null) {

  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
