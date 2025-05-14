'use client';

import {useAuthState} from 'react-firebase-hooks/auth';
import {auth, googleProvider} from '@/lib/firebase';
import {signInWithPopup, signOut} from 'firebase/auth';
import {Button} from '@/components/ui/button';
import {useRouter} from 'next/navigation';
import Image from 'next/image';
import {useEffect, useState} from 'react';
import {doc, getDoc} from 'firebase/firestore';
import {db} from '@/lib/firebase';
import {DarkModeToggle} from './DarkModeToggle';
import Link from 'next/link';
import {User} from 'lucide-react';
export function Navbar() {
  const [user, loading] = useAuthState(auth);
  const router = useRouter();
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsername = async () => {
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setUsername(userDoc.data().username || null);
        } else {
          setUsername(null);
        }
      } else {
        setUsername(null);
      }
    };
    fetchUsername();
  }, [user]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      router.push('/dashboard');
    } catch (error) {
      console.error('Error signing in with Google:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <nav className="border-b">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/">
            <h1 className="text-2xl font-allura tracking-wide text-primary">LinkSplash</h1>
          </Link>
          {user && (
            <>
              <Link href="/dashboard">
                Dashboard
              </Link>
              <Link href={`/u/${username}`} className="no-underline">
                Public Profile
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center space-x-4">
          <DarkModeToggle />
          {!loading && (
            user ? (
              <div className="flex items-center space-x-4">
                <Link href="/profile">
                  {user.photoURL ? (
                    <Image
                      src={user.photoURL}
                      alt={user.displayName || 'User'}
                      width={32}
                      height={32}
                      className="rounded-full"
                    />
                  ) : (
                    <div className="rounded-full w-8 h-8 bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                      <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    </div>
                  )}
                </Link>
                <Button variant="destructive" onClick={handleSignOut}>
                  Sign Out
                </Button>
              </div>
            ) : (
              <Button onClick={handleSignIn}>
                Sign in with Google
              </Button>
            )
          )}
        </div>
      </div>
    </nav >
  );
} 