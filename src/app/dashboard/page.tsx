'use client';

import { Header } from '@/components/header';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Banknote, Repeat, Wallet, Smartphone, Landmark, Bot, UploadCloud, HelpCircle, AlertTriangle } from 'lucide-react';
import Image from 'next/image';
import { useLanguage } from '@/context/language-context';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useState, useEffect, useMemo, useRef } from 'react';
import type { Transaction, PaymentMethod } from '@/lib/types';
import Link from 'next/link';
import { useUser, useFirestore, useStorage, useCollection } from '@/firebase';
import { collection, query, where, orderBy, doc, setDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';
import placeholderImages from '@/lib/placeholder-images.json';
import { cn } from '@/lib/utils';


const statusStyles: { [key: string]: string } = {
  pending: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  completed: 'bg-green-500/20 text-green-400 border-green-500/30',
  rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
  processing: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  flagged: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
};


const NewRechargeForm = ({ user }: { user: any }) => {
    const { t } = useLanguage();
    const firestore = useFirestore();
    const storage = useStorage();
    const { toast } = useToast();
    
    const [selectedPlatform, setSelectedPlatform] = useState('1xbet');
    const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<string | null>(null);
    const [receiptFile, setReceiptFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const paymentMethodsQuery = useMemo(() => 
        firestore ? query(collection(firestore, 'paymentMethods'), where("enabled", "==", true)) : null
    , [firestore]);

    const { data: paymentMethods, loading: paymentMethodsLoading } = useCollection<PaymentMethod>(paymentMethodsQuery);

    const selectedPaymentMethod = useMemo(() => {
        return paymentMethods?.find(p => p.id === selectedPaymentMethodId) ?? null;
    }, [paymentMethods, selectedPaymentMethodId]);

    // Set default payment method once loaded
    useEffect(() => {
        if (paymentMethods && paymentMethods.length > 0 && !selectedPaymentMethodId) {
            setSelectedPaymentMethodId(paymentMethods[0].id);
        }
    }, [paymentMethods, selectedPaymentMethodId]);

    useEffect(() => {
        const body = document.body;
        const themes = ['theme-1xbet', 'theme-linebet', 'theme-melbet'];
        
        body.classList.remove(...themes);
        
        if (selectedPlatform === '1xbet') {
            body.classList.add(`theme-1xbet`);
        } else if (selectedPlatform === 'linebet' || selectedPlatform === 'melbet') {
            body.classList.add(`theme-${selectedPlatform}`);
        }

        return () => {
            body.classList.remove(...themes);
        };
    }, [selectedPlatform]);

    const handleFileChange = (files: FileList | null) => {
        if (files && files.length > 0) {
            if (files[0].size > 10 * 1024 * 1024) { // 10MB limit
                 toast({
                    variant: 'destructive',
                    title: 'File too large',
                    description: 'Please upload a file smaller than 10MB.',
                });
                return;
            }
            setReceiptFile(files[0]);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        handleFileChange(e.dataTransfer.files);
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!user) {
            toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be logged in.' });
            return;
        }
        if (!receiptFile) {
            toast({ variant: 'destructive', title: 'Validation Error', description: 'Please upload a receipt.' });
            return;
        }

        const formData = new FormData(event.currentTarget);
        const rechargeSchema = z.object({
            platform: z.string(),
            paymentMethod: z.string().min(1, 'Please select a payment method.'),
            playerId: z.string().min(1, 'Player ID is required'),
            amount: z.coerce.number().positive('Amount must be positive'),
            userId: z.string(),
            userName: z.string(),
            userEmail: z.string().email(),
        });

        const parsed = rechargeSchema.safeParse({
            platform: formData.get('platform'),
            paymentMethod: selectedPaymentMethodId,
            playerId: formData.get('playerId'),
            amount: formData.get('amount'),
            userId: user.uid,
            userName: user.displayName || 'Anonymous',
            userEmail: user.email,
        });

        if (!parsed.success) {
            const errorMessages = Object.values(parsed.error.flatten().fieldErrors).flat().join(', ');
            toast({ variant: 'destructive', title: 'Validation Error', description: errorMessages || 'Please check your input.' });
            return;
        }
        
        const { platform, amount, playerId, userId, userName, userEmail } = parsed.data;
        const newTransactionRef = doc(collection(firestore, 'transactions'));
        
        try {
            let receiptImageUrl = '';
            if (receiptFile && storage) {
                const sRef = storageRef(storage, `receipts/${user.uid}/${newTransactionRef.id}-${receiptFile.name}`);
                const uploadResult = await uploadBytes(sRef, receiptFile);
                receiptImageUrl = await getDownloadURL(uploadResult.ref);
            }

            const newTransaction: Omit<Transaction, 'createdAt' | 'updatedAt'> = {
                id: newTransactionRef.id,
                userId,
                userName,
                userEmail,
                platform,
                playerId,
                amount,
                status: 'pending',
                receiptImageUrl,
            };

            await setDoc(newTransactionRef, {
                ...newTransaction,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });
            toast({ title: 'Success!', description: 'Your recharge request has been submitted.' });
            event.currentTarget.reset();
            setReceiptFile(null);
        } catch (error: any) {
            console.error('Error creating transaction:', error);
            toast({ variant: 'destructive', title: 'Error', description: `Failed to create transaction. ${error.message}` });
        }
    };
    
    const getLogoSrc = (logoKey: string) => {
        const key = logoKey as keyof typeof placeholderImages;
        return placeholderImages[key]?.src || '';
    }

    return (
        <>
            <form onSubmit={handleSubmit} className="space-y-6">
                 <div className="space-y-2">
                    <Label className="text-sm font-normal text-muted-foreground">{t('dashboard.step1.title')}</Label>
                    <RadioGroup name="platform" defaultValue="1xbet" className="grid grid-cols-3 gap-4" onValueChange={setSelectedPlatform}>
                       {['1xbet', 'linebet', 'melbet'].map(platform => {
                           const logoKey = (platform + 'Logo') as keyof typeof placeholderImages;
                           const logo = placeholderImages[logoKey];
                           return (
                             <div key={platform}>
                                <RadioGroupItem value={platform} id={platform} className="peer sr-only" />
                                <Label htmlFor={platform} className="flex cursor-pointer flex-col items-center justify-center space-y-2 rounded-lg border-2 bg-secondary p-4 transition-colors hover:bg-card/80 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-card">
                                    <Image src={logo.src} width={logo.width} height={logo.height} alt={platform} className="h-10 w-auto object-contain" data-ai-hint={logo.hint} />
                                    <span className="font-display text-sm capitalize">{platform}</span>
                                </Label>
                            </div>
                           )
                       })}
                    </RadioGroup>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="paymentMethod" className="text-sm font-normal text-muted-foreground">{t('dashboard.step3.title')}</Label>
                    <Select name="paymentMethod" value={selectedPaymentMethodId ?? ''} onValueChange={setSelectedPaymentMethodId}>
                        <SelectTrigger id="paymentMethod" className="bg-background border-border focus:ring-primary font-sans h-12">
                            <SelectValue placeholder={paymentMethodsLoading ? "Loading methods..." : t('dashboard.step3.title')} />
                        </SelectTrigger>
                        <SelectContent>
                             {paymentMethods?.map(method => (
                                 <SelectItem key={method.id} value={method.id}>
                                    <div className="flex items-center gap-2">
                                        {placeholderImages[method.logoKey as keyof typeof placeholderImages] &&
                                            <Image src={getLogoSrc(method.logoKey)} width={24} height={24} alt={method.name} data-ai-hint={placeholderImages[method.logoKey as keyof typeof placeholderImages]?.hint} />
                                        }
                                        {method.name}
                                    </div>
                                </SelectItem>
                             ))}
                        </SelectContent>
                    </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="playerId" className="text-sm font-normal text-muted-foreground">{t('dashboard.step2.label')}</Label>
                        <Input name="playerId" id="playerId" placeholder="123456789" className="bg-background border-border focus:ring-primary font-sans h-12" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="amount" className="text-sm font-normal text-muted-foreground">{t('dashboard.history.amount')}</Label>
                        <div className="relative">
                            <Input name="amount" id="amount" type="number" placeholder="50" className="bg-background border-border focus:ring-primary font-sans h-12 pr-12" required />
                            <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-sm text-muted-foreground font-sans">DH</span>
                        </div>
                    </div>
                </div>

                <div>
                    <Label className="text-sm font-normal text-muted-foreground">{t('dashboard.step4.title')}</Label>
                    <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={cn(
                            'mt-2 flex cursor-pointer justify-center rounded-lg border-2 border-dashed border-border px-6 py-10 transition-colors',
                            isDragging ? 'border-primary bg-primary/10' : 'hover:border-primary/50'
                        )}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            className="sr-only"
                            onChange={(e) => handleFileChange(e.target.files)}
                            accept="image/png, image/jpeg, image/gif, application/pdf"
                        />
                        <div className="text-center">
                            <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
                            <div className="mt-4 flex text-sm leading-6 text-muted-foreground">
                                <p className="pl-1">Drag and drop a file or <span className="font-semibold text-primary">click to upload</span></p>
                            </div>
                            <p className="text-xs leading-5 text-muted-foreground">PNG, JPG, PDF up to 10MB</p>
                             {receiptFile && <p className="text-sm font-medium text-accent mt-2">{receiptFile.name}</p>}
                        </div>
                    </div>
                </div>


                <Button type="submit" size="lg" className="w-full h-14 text-base font-bold bg-primary hover:bg-primary/90 text-primary-foreground lowercase">
                    {user ? t('dashboard.recharge.execute') : t('loginPage.loginButton')}
                </Button>
            </form>

            {selectedPaymentMethod && (
                <>
                {selectedPaymentMethod.type === 'bank_transfer' && (
                     <Card className="mt-8 bg-card border-accent/20">
                        <CardHeader>
                            <CardTitle className="text-xl font-display lowercase text-accent flex items-center gap-2">
                                <Landmark className="w-5 h-5"/>
                                {t('dashboard.bankInfo.title')}
                            </CardTitle>
                            <CardDescription className="whitespace-pre-wrap">
                                {t('dashboard.bankInfo.instructionsTitle')}
                                {'\n'}
                                {t('dashboard.bankInfo.instructions')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <div className="flex justify-between items-center border-b pb-2">
                                <span className="text-muted-foreground">{t('dashboard.bankInfo.bankName')}</span>
                                <span className="font-mono text-foreground">{selectedPaymentMethod.name}</span>
                            </div>
                             {selectedPaymentMethod.details.accountNumber && <div className="flex justify-between items-center border-b pb-2">
                                <span className="text-muted-foreground">{t('dashboard.bankInfo.accountNumber')}</span>
                                <span className="font-mono text-foreground">{selectedPaymentMethod.details.accountNumber}</span>
                            </div>}
                            {selectedPaymentMethod.details.recipientName && <div className="flex justify-between items-center border-b pb-2">
                                <span className="text-muted-foreground">{t('dashboard.bankInfo.recipientName')}</span>
                                <span className="font-mono text-foreground">{selectedPaymentMethod.details.recipientName}</span>
                            </div>}
                            {selectedPaymentMethod.details.reason && <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">{t('dashboard.bankInfo.reason')}</span>
                                <span className="font-mono text-foreground">{selectedPaymentMethod.details.reason}</span>
                            </div>}
                        </CardContent>
                    </Card>
                )}
                {selectedPaymentMethod.type === 'cash_deposit' && (
                     <Card className="mt-8 bg-card border-accent/20">
                        <CardHeader>
                            <CardTitle className="text-xl font-display lowercase text-accent flex items-center gap-2">
                                <Banknote className="w-5 h-5"/>
                                {t('dashboard.step3.cash')}
                            </CardTitle>
                            <CardDescription>{t('dashboard.step3.cashInstructions')}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                             {selectedPaymentMethod.details.recipientName && <div className="flex justify-between items-center border-b pb-2">
                                <span className="text-muted-foreground">{t('dashboard.step3.recipientName')}</span>
                                <span className="font-mono text-foreground">{selectedPaymentMethod.details.recipientName}</span>
                            </div>}
                            {selectedPaymentMethod.details.recipientPhone && <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">{t('dashboard.step3.recipientPhone')}</span>
                                <span className="font-mono text-foreground">{selectedPaymentMethod.details.recipientPhone}</span>
                            </div>}
                        </CardContent>
                    </Card>
                )}
                {selectedPaymentMethod.type === 'inwi_recharge' && (
                    <Card className="mt-8 bg-card border-accent/20">
                        <CardHeader>
                            <CardTitle className="text-xl font-display lowercase text-accent flex items-center gap-2">
                                <Smartphone className="w-5 h-5"/>
                               {t('dashboard.step3.inwi')}
                            </CardTitle>
                             <CardDescription className="whitespace-pre-wrap">{selectedPaymentMethod.details.instructions_v2 || t('dashboard.step3.inwiInstructions_v2')}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm text-center">
                            {selectedPaymentMethod.details.conversionRates?.map((rate, i) => <p key={i} className="font-mono text-foreground">{rate}</p>)}
                        </CardContent>
                    </Card>
                )}
                 {selectedPaymentMethod.type === 'other' && (
                     <Card className="mt-8 bg-card border-accent/20">
                        <CardHeader>
                            <CardTitle className="text-xl font-display lowercase text-accent flex items-center gap-2">
                                <HelpCircle className="w-5 h-5"/>
                            {t('dashboard.step3.other')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-center">
                            <p className="text-sm text-muted-foreground mb-4">{selectedPaymentMethod.details.instructions_v2 || t('dashboard.step3.otherInstructions_v2')}</p>
                            <Button asChild size="lg" className="w-full bg-green-600 hover:bg-green-700 text-white lowercase">
                                <Link href="https://wa.me/212000000000" target="_blank" rel="noopener noreferrer">
                                    {t('dashboard.step4.button')}
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                )}
                </>
            )}
        </>
    )
}

export default function DashboardPage() {
  const { t } = useLanguage();
  const { user, loading: userLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/login');
    }
  }, [user, userLoading, router]);


  const transactionsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, 'transactions'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
  }, [user, firestore]);

  const { data: transactions, loading: transactionsLoading } = useCollection<Transaction>(transactionsQuery);

  const totalDeposited = useMemo(() => {
    return (transactions ?? [])
      .filter((tx) => tx.status === 'completed')
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [transactions]);

  const pendingOrders = useMemo(() => {
    return (transactions ?? []).filter(
      (tx) => tx.status === 'pending' || tx.status === 'processing'
    ).length;
  }, [transactions]);

  const approvedOrders = useMemo(() => {
    return (transactions ?? []).filter(
      (tx) => tx.status === 'completed'
    ).length;
  }, [transactions]);
  
  const formatDate = (dateStringOrTimestamp: any) => {
    if (!dateStringOrTimestamp) return 'N/A';
    
    let date;
    if (typeof dateStringOrTimestamp === 'string') {
        date = new Date(dateStringOrTimestamp);
    } else if (dateStringOrTimestamp.seconds) {
        // Firestore timestamp
        date = new Date(dateStringOrTimestamp.seconds * 1000);
    } else {
        return 'Invalid Date';
    }

    if (isNaN(date.getTime())) return 'Invalid Date';

    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  if (userLoading || !user) {
     return (
       <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background">
          <div className="flex items-center gap-2 text-lg text-muted-foreground">
             <Bot className="w-8 h-8 animate-spin" />
             <p>Loading your dashboard...</p>
          </div>
       </div>
     );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full flex-col bg-background">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
          <div className="grid md:grid-cols-3 gap-8 items-start">
            <div className="md:col-span-2 space-y-8">

              {/* Recharge Flow Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl font-display lowercase text-primary flex items-center gap-2">
                     {t('dashboard.recharge.title')}
                  </CardTitle>
                  <CardDescription>
                    {t('dashboard.recharge.description')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <NewRechargeForm user={user} />
                </CardContent>
              </Card>

              {/* History Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl font-display lowercase text-accent flex items-center gap-2">
                    <Repeat /> {t('dashboard.history.title')}
                  </CardTitle>
                  <CardDescription>
                    {t('dashboard.history.description')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="font-display">{t('dashboard.history.ref')}</TableHead>
                                <TableHead className="font-display">{t('dashboard.history.platform')}</TableHead>
                                <TableHead className="font-display">{t('dashboard.history.amount')}</TableHead>
                                <TableHead className="font-display">{t('dashboard.history.status')}</TableHead>
                                <TableHead className="font-display text-right">{t('dashboard.history.date')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactionsLoading && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">Loading transactions...</TableCell>
                                </TableRow>
                            )}
                            {!transactionsLoading && transactions?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">No transactions yet.</TableCell>
                                </TableRow>
                            )}
                            {transactions?.map(tx => (
                                <TableRow key={tx.id}>
                                    <TableCell className="font-mono text-xs text-muted-foreground">{tx.id}</TableCell>
                                    <TableCell className="font-semibold">{tx.platform}</TableCell>
                                    <TableCell>
                                        <span className="font-semibold">{tx.amount} DH</span>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={`capitalize font-sans text-xs ${statusStyles[tx.status]}`}>{t(`status.${tx.status}`)}</Badge>
                                    </TableCell>
                                    <TableCell className="font-sans text-xs text-muted-foreground text-right">{formatDate(tx.createdAt)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
              </Card>

            </div>

            {/* Right Sidebar */}
            <div className="space-y-8 sticky top-24">
               <Card>
                    <CardHeader>
                        <CardTitle className="text-xl font-display lowercase text-accent flex items-center gap-2">
                            <Wallet /> {t('dashboard.statistics.title')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex justify-between items-baseline">
                            <span className="text-muted-foreground">{t('dashboard.summary.totalDeposited')}</span>
                            <span className="font-display text-2xl text-foreground">{totalDeposited} DH</span>
                        </div>
                        <div className="flex justify-between items-baseline">
                            <span className="text-muted-foreground">{t('dashboard.summary.pendingOrders')}</span>
                            <span className="font-display text-2xl text-primary">{pendingOrders}</span>
                        </div>
                        <div className="flex justify-between items-baseline">
                            <span className="text-muted-foreground">{t('dashboard.summary.approvedOrders')}</span>
                            <span className="font-display text-2xl text-accent">{approvedOrders}</span>
                        </div>
                        <div className="flex justify-between items-baseline pt-2 border-t border-dashed">
                            <span className="text-muted-foreground">{t('dashboard.summary.vipReward')}</span>
                            <span className="font-display text-xl text-purple-400">+10% bonus</span>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-card border-accent/20">
                    <CardHeader>
                        <CardTitle className="text-xl font-display lowercase text-accent flex items-center gap-2">
                           <Bot /> {t('dashboard.ai.title')}
                        </CardTitle>
                         <CardDescription>
                            {t('dashboard.ai.description')}
                         </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-40 flex items-center justify-center rounded-md bg-background border border-dashed">
                            <p className="text-sm text-muted-foreground">{t('dashboard.ai.comingSoon')}</p>
                        </div>
                        <Button variant="outline" className="w-full mt-4 hover:bg-muted hover:text-accent lowercase">
                            {t('dashboard.ai.button')}
                        </Button>
                    </CardContent>
                </Card>
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
