'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { useLanguage } from '@/context/language-context';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, updateProfile, User as FirebaseUser } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { useUser, useAuth, useFirestore } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import placeholderImages from '@/lib/placeholder-images.json';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg role="img" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.62 1.98-4.56 1.98-3.47 0-6.3-2.89-6.3-6.44s2.83-6.44 6.3-6.44c1.93 0 3.21.79 4.18 1.71l2.56-2.56c-1.64-1.52-3.8-2.58-6.74-2.58-5.52 0-10 4.48-10 10s4.48 10 10 10c5.8 0 9.7-3.83 9.7-9.81 0-.67-.06-1.28-.18-1.82H12.48z" />
    </svg>
);


export default function LoginPage() {
  const { t } = useLanguage();
  const { user, loading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSignUp, setIsSignUp] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);
  
  const createUserProfileDocument = async (user: FirebaseUser, additionalData?: any) => {
    if (!user || !firestore) return;
    const userRef = doc(firestore, `users/${user.uid}`);
    const snapshot = await getDoc(userRef);

    if (!snapshot.exists()) {
      const { email, photoURL } = user;
      const displayName = additionalData?.displayName || user.displayName;
      const createdAt = serverTimestamp();
      
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        email,
        photoURL,
        createdAt,
        ...additionalData,
      });
    }
    return userRef;
  };

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!auth || !firestore) {
      setError('Firebase is not configured correctly. Please contact support.');
      return;
    }
    try {
      if (isSignUp) {
        if (!name) {
            setError("Name is required for sign up.");
            return;
        }
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(user, { displayName: name });
        await createUserProfileDocument(user, { displayName: name });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      router.push('/dashboard');
    } catch (err: any) {
      console.error("Authentication action failed:", err);
      // Display the specific Firebase error message
      setError(err.message);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    if (!auth || !firestore) {
      setError('Firebase is not configured correctly. Please contact support.');
      return;
    }
    const provider = new GoogleAuthProvider();
    try {
      const { user } = await signInWithPopup(auth, provider);
      await createUserProfileDocument(user);
      router.push('/dashboard');
    } catch (err: any) {
      console.error("Google sign-in failed:", err);
      // Display the specific Firebase error message
      setError(err.message);
    }
  };

  if (loading || user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <Card className="mx-auto max-w-sm w-full bg-card border-border">
        <CardHeader className="text-center">
           <Image
            src={placeholderImages.sharkmiseLogo.src}
            width={48}
            height={48}
            alt="sharkmise logo"
            className="h-12 w-12 mx-auto mb-4 rounded-full"
            data-ai-hint={placeholderImages.sharkmiseLogo.hint}
          />
          <CardTitle className="text-2xl font-display lowercase">{isSignUp ? t('loginPage.signUp') : t('loginPage.title')}</CardTitle>
          <CardDescription>
            {isSignUp ? t('loginPage.signUpDescription') : t('loginPage.description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <form onSubmit={handleAuthAction}>
            <div className="grid gap-4">
               {isSignUp && (
                <div className="grid gap-2">
                  <Label htmlFor="name" className="font-display">Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    required
                    className="bg-background border-border focus:ring-primary"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}
              <div className="grid gap-2">
                <Label htmlFor="email" className="font-display">{t('loginPage.emailLabel')}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="user@sharkmise.com"
                  required
                  className="bg-background border-border focus:ring-primary"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">{t('loginPage.passwordLabel')}</Label>
                  {!isSignUp && (
                    <Link
                      href="#"
                      className="ml-auto inline-block text-xs text-muted-foreground hover:text-accent underline"
                    >
                      {t('loginPage.forgotPassword')}
                    </Link>
                  )}
                </div>
                <Input 
                  id="password" 
                  type="password" 
                  required  
                  className="bg-background border-border focus:ring-primary"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground lowercase">
                {isSignUp ? t('loginPage.signUp') : t('loginPage.loginButton')}
              </Button>
            </div>
          </form>
          <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>
          <Button variant="outline" className="w-full hover:bg-muted hover:text-accent" onClick={handleGoogleSignIn}>
            <GoogleIcon className="mr-2 h-4 w-4" />
            {t('loginPage.googleLoginButton')}
          </Button>
          <div className="mt-4 text-center text-sm text-muted-foreground">
            {isSignUp ? t('loginPage.hasAccount') : t('loginPage.noAccount')}{' '}
            <button onClick={() => setIsSignUp(!isSignUp)} className="underline hover:text-accent">
              {isSignUp ? t('loginPage.loginButton') : t('loginPage.signUp')}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
