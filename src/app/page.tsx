'use client';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Header } from '@/components/header';
import { Lock, Cpu, LifeBuoy } from 'lucide-react';
import { useLanguage } from '@/context/language-context';
import placeholderImages from '@/lib/placeholder-images.json';

export default function Home() {
  const { t } = useLanguage();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
        <Header />
        <main className="flex-1">
          <section className="relative container mx-auto flex flex-col items-center justify-center text-center px-4 py-20 md:py-32 overflow-hidden">
            {/* Animated Blobs */}
            <div className="absolute top-0 -left-1/4 w-96 h-96 bg-primary/10 rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-blob"></div>
            <div className="absolute top-0 -right-1/4 w-96 h-96 bg-accent/10 rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-blob"></div>
            <div className="absolute -bottom-1/2 left-1/4 w-96 h-96 bg-green-500/10 rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-blob"></div>
            
            <div className="relative z-10">
              <Image
                src={placeholderImages.sharkmiseLogo.src}
                width={placeholderImages.sharkmiseLogo.width}
                height={placeholderImages.sharkmiseLogo.height}
                alt="sharkmise logo"
                className="w-40 h-40 md:w-48 md:h-48 mb-8 rounded-full mx-auto"
                priority
                data-ai-hint={placeholderImages.sharkmiseLogo.hint}
              />
              
              <h1 className="text-4xl md:text-5xl font-bold font-display tracking-tight">
                {t('home.title')}
              </h1>
              <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                {t('home.subtitle')}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-base lowercase" asChild>
                  <Link href="/dashboard">
                    {t('startRecharge')}
                  </Link>
                </Button>
              </div>
               <div className="mt-16 w-full max-w-4xl">
                  <p className="font-display text-sm text-muted-foreground uppercase tracking-widest">{t('home.supportedPlatforms')}</p>
                   <div className="mt-6 grid grid-cols-3 gap-8 items-center">
                      <Image src={placeholderImages.xbetLogo.src} width={120} height={40} alt="1xBet" className="h-16 w-auto mx-auto" data-ai-hint={placeholderImages.xbetLogo.hint} />
                      <Image src={placeholderImages.linebetLogo.src} width={120} height={40} alt="Linebet" className="h-16 w-auto mx-auto" data-ai-hint={placeholderImages.linebetLogo.hint} />
                      <Image src={placeholderImages.melbetLogo.src} width={120} height={40} alt="Melbet" className="h-16 w-auto mx-auto" data-ai-hint={placeholderImages.melbetLogo.hint} />
                  </div>
              </div>
            </div>
          </section>

          <section className="bg-card border-y py-20">
            <div className="container mx-auto px-4">
               <div className="text-center mb-12">
                  <h2 className="text-3xl md:text-4xl font-bold font-display">{t('home.featuresTitle')}</h2>
                  <p className="mt-2 text-muted-foreground max-w-xl mx-auto">{t('home.featuresSubtitle')}</p>
                </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
                      <Lock className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold font-display">{t('home.feature1Title')}</h3>
                  <p className="mt-2 text-muted-foreground">
                    {t('home.feature1Desc')}
                  </p>
                </div>
                <div className="flex flex-col items-center text-center">
                   <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent mb-4">
                      <Cpu className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold font-display">{t('home.feature2Title')}</h3>
                  <p className="mt-2 text-muted-foreground">
                    {t('home.feature2Desc')}
                  </p>
                </div>
                <div className="flex flex-col items-center text-center">
                   <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10 text-green-400 mb-4">
                      <LifeBuoy className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold font-display">{t('home.feature3Title')}</h3>
                  <p className="mt-2 text-muted-foreground">
                    {t('home.feature3Desc')}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </main>
        <footer className="border-t">
            <div className="container mx-auto px-4 py-6 flex flex-col sm:flex-row justify-between items-center text-sm text-muted-foreground">
                <p>&copy; {new Date().getFullYear()} sharkmise. {t('footer.rights')}</p>
                <div className="flex gap-4 mt-4 sm:mt-0 font-display">
                    <Link href="#" className="hover:text-foreground">{t('footer.privacy')}</Link>
                    <Link href="#" className="hover:text-foreground">{t('footer.terms')}</Link>
                </div>
            </div>
        </footer>
      </div>
    </SidebarProvider>
  );
}
