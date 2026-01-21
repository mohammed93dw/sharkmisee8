'use client';
import { Button } from './ui/button';
import Link from 'next/link';
import React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Languages, Menu, Bot, LogOut, User as UserIcon, Shield } from 'lucide-react';
import { useSidebar } from './ui/sidebar';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import Image from 'next/image';
import { useLanguage } from '@/context/language-context';
import { ThemeSwitcher } from './theme-switcher';
import { useUser, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import placeholderImages from '@/lib/placeholder-images.json';


function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
          <Languages className="h-5 w-5" />
          <span className="sr-only">{t('switchLanguage')}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setLanguage('en')}>
          english
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage('fr')}>
          french
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage('ar')}>
          arabic
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UserMenu() {
  const { user } = useUser();
  const { t } = useLanguage();
  const auth = useAuth();

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
    }
  };
  
  if (!user) {
    return (
       <>
        <Button variant="ghost" className="hidden md:inline-flex lowercase" asChild>
          <Link href="/login">{t('loginPage.loginButton')}</Link>
        </Button>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground lowercase" asChild>
            <Link href="/dashboard">{t('startRecharge')}</Link>
        </Button>
      </>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} />
            <AvatarFallback>
              <UserIcon className="h-5 w-5" />
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem disabled>
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.displayName}</p>
            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/admin">
            <Shield className="mr-2 h-4 w-4" />
            <span>Admin Panel</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut} className="text-red-500 focus:text-red-500 focus:bg-red-500/10">
          <LogOut className="mr-2 h-4 w-4" />
          <span>{t('logout')}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}


export function Header() {
  const { isMobile } = useSidebar();
  const { t } = useLanguage();

  const navLinks = [
    { href: "/dashboard", label: t('recharge') },
    { href: "/dashboard", label: t('history') },
  ]

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/95 px-4 sm:px-6 backdrop-blur-sm">
      <Link href="/dashboard" className="flex items-center gap-2 mr-4">
        <Image
          src={placeholderImages.sharkmiseLogo.src}
          width={28}
          height={28}
          alt="sharkmise logo"
          className="h-7 w-7 rounded-full"
          data-ai-hint={placeholderImages.sharkmiseLogo.hint}
        />
        <span className="font-bold font-display text-lg text-foreground lowercase">sharkmise</span>
      </Link>
      
      <nav className="hidden md:flex items-center gap-6 text-sm">
        {navLinks.map(link => (
            <Link key={`${link.href}-${link.label}`} href={link.href} className="font-medium text-muted-foreground transition-colors hover:text-foreground lowercase">
                {link.label}
            </Link>
        ))}
      </nav>

      <div className="flex w-full items-center justify-end gap-2">
         {isMobile ? (
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="shrink-0 md:hidden">
              <Menu className="h-5 w-5" />
              <span className="sr-only">{t('toggleNavigation')}</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="flex flex-col bg-card border-r">
              <nav className="grid gap-4 text-lg font-medium mt-8">
                <Link
                  href="/dashboard"
                  className="flex items-center gap-3 text-lg font-semibold mb-4"
                >
                  <Image
                    src={placeholderImages.sharkmiseLogo.src}
                    width={32}
                    height={32}
                    alt="sharkmise logo"
                    className="h-8 w-8 rounded-full"
                    data-ai-hint={placeholderImages.sharkmiseLogo.hint}
                  />
                  <span className="font-bold font-display text-2xl text-foreground lowercase">sharkmise</span>
                </Link>
                {navLinks.map(link => (
                    <Link key={`${link.href}-${link.label}-mobile`} href={link.href} className="text-muted-foreground hover:text-foreground">
                        {link.label}
                    </Link>
                ))}
                 <Link href="/admin" className="text-muted-foreground hover:text-foreground">
                    Admin
                </Link>
              </nav>
          </SheetContent>
        </Sheet>
       ) : null}
        
        <LanguageSwitcher />
        <ThemeSwitcher />
        <UserMenu />
      </div>
    </header>
  );
}
