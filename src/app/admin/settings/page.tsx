'use client';

import { Header } from '@/components/header';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Bot, ShieldCheck, Settings, PlusCircle, Trash2, Edit } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, doc, getDoc, updateDoc, setDoc, deleteDoc, serverTimestamp, query } from 'firebase/firestore';
import type { PaymentMethod, Promotion } from '@/lib/types';
import { useLanguage } from '@/context/language-context';
import { useToast } from '@/hooks/use-toast';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const PaymentMethodSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, 'Name is required'),
  type: z.enum(['bank_transfer', 'cash_deposit', 'inwi_recharge', 'other']),
  logoKey: z.string().min(1, 'Logo key is required'),
  enabled: z.boolean(),
  details: z.object({
    recipientName: z.string().optional(),
    accountNumber: z.string().optional(),
    reason: z.string().optional(),
    recipientPhone: z.string().optional(),
    instructions_v2: z.string().optional(),
    conversionRates: z.array(z.string()).optional(),
  }),
});

const PromotionSchema = z.object({
    id: z.string().min(1),
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    bonusPercentage: z.coerce.number().min(0).max(100),
    active: z.boolean(),
});


// A component to manage a specific payment method
const PaymentMethodManager = ({ method, onUpdate }: { method: PaymentMethod, onUpdate: () => void }) => {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);

    const { register, handleSubmit, control, formState: { errors } } = useForm<PaymentMethod>({
        resolver: zodResolver(PaymentMethodSchema),
        defaultValues: method,
    });

    const onSubmit = async (data: PaymentMethod) => {
        if (!firestore) return;
        try {
            const methodRef = doc(firestore, 'paymentMethods', method.id);
            await updateDoc(methodRef, data);
            toast({ title: "Success", description: "Payment method updated." });
            setIsOpen(false);
            onUpdate();
        } catch (e: any) {
            toast({ variant: 'destructive', title: "Error", description: e.message });
        }
    };
    
    const onDelete = async () => {
        if (!firestore || !confirm("Are you sure you want to delete this payment method?")) return;
        try {
            await deleteDoc(doc(firestore, "paymentMethods", method.id));
            toast({ title: "Success", description: "Payment method deleted."});
            setIsOpen(false);
            onUpdate();
        } catch (e: any) {
             toast({ variant: 'destructive', title: "Error", description: e.message });
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <Card>
                <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                        {method.name}
                        <DialogTrigger asChild>
                            <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                        </DialogTrigger>
                    </CardTitle>
                    <CardDescription>{method.type} - {method.enabled ? "Enabled" : "Disabled"}</CardDescription>
                </CardHeader>
            </Card>

            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Edit Payment Method</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
                     <div className="space-y-2">
                        <Label>Name</Label>
                        <Input {...register('name')} />
                        {errors.name && <p className="text-red-500 text-xs">{errors.name.message}</p>}
                    </div>
                     <div className="space-y-2">
                        <Label>ID (cannot be changed)</Label>
                        <Input {...register('id')} readOnly disabled />
                    </div>
                     <div className="flex items-center space-x-2">
                        <Controller name="enabled" control={control} render={({ field }) => <Switch id="enabled" checked={field.value} onCheckedChange={field.onChange} />} />
                        <Label htmlFor="enabled">Enabled</Label>
                    </div>
                    
                    <h4 className="font-semibold pt-2">Details</h4>
                    <div className="space-y-2">
                        <Label>Recipient Name</Label>
                        <Input {...register('details.recipientName')} />
                    </div>
                     <div className="space-y-2">
                        <Label>Account Number</Label>
                        <Input {...register('details.accountNumber')} />
                    </div>
                     <div className="space-y-2">
                        <Label>Reason</Label>
                        <Input {...register('details.reason')} />
                    </div>
                     <div className="space-y-2">
                        <Label>Recipient Phone</Label>
                        <Input {...register('details.recipientPhone')} />
                    </div>
                     <div className="space-y-2">
                        <Label>Instructions</Label>
                        <Textarea {...register('details.instructions_v2')} />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="destructive" onClick={onDelete}><Trash2 className="h-4 w-4 mr-2"/> Delete</Button>
                        <Button type="submit">Save changes</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

// Similar component for promotions
const PromotionManager = ({ promotion, onUpdate }: { promotion: Promotion, onUpdate: () => void }) => {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);

    const { register, handleSubmit, control, formState: { errors } } = useForm<Promotion>({
        resolver: zodResolver(PromotionSchema),
        defaultValues: promotion,
    });

    const onSubmit = async (data: Promotion) => {
        if (!firestore) return;
        try {
            const promotionRef = doc(firestore, 'promotions', promotion.id);
            await updateDoc(promotionRef, data);
            toast({ title: "Success", description: "Promotion updated." });
            setIsOpen(false);
            onUpdate();
        } catch (e: any) {
            toast({ variant: 'destructive', title: "Error", description: e.message });
        }
    };
    
    const onDelete = async () => {
        if (!firestore || !confirm("Are you sure you want to delete this promotion?")) return;
        try {
            await deleteDoc(doc(firestore, "promotions", promotion.id));
            toast({ title: "Success", description: "Promotion deleted."});
            setIsOpen(false);
            onUpdate();
        } catch(e: any) {
            toast({ variant: 'destructive', title: "Error", description: e.message });
        }
    }

    return (
         <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <Card>
                <CardHeader>
                    <CardTitle className="flex justify-between items-center">
                        {promotion.title}
                        <DialogTrigger asChild>
                            <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                        </DialogTrigger>
                    </CardTitle>
                    <CardDescription>Bonus: {promotion.bonusPercentage}% - {promotion.active ? "Active" : "Inactive"}</CardDescription>
                </CardHeader>
            </Card>

            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Edit Promotion</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                     <div className="space-y-2">
                        <Label>Title</Label>
                        <Input {...register('title')} />
                        {errors.title && <p className="text-red-500 text-xs">{errors.title.message}</p>}
                    </div>
                     <div className="space-y-2">
                        <Label>ID (cannot be changed)</Label>
                        <Input {...register('id')} readOnly disabled />
                    </div>
                    <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea {...register('description')} />
                    </div>
                     <div className="space-y-2">
                        <Label>Bonus Percentage</Label>
                        <Input type="number" {...register('bonusPercentage')} />
                        {errors.bonusPercentage && <p className="text-red-500 text-xs">{errors.bonusPercentage.message}</p>}
                    </div>
                     <div className="flex items-center space-x-2">
                        <Controller name="active" control={control} render={({ field }) => <Switch id="active" checked={field.value} onCheckedChange={field.onChange} />} />
                        <Label htmlFor="active">Active</Label>
                    </div>
                    <DialogFooter>
                         <Button type="button" variant="destructive" onClick={onDelete}><Trash2 className="h-4 w-4 mr-2"/> Delete</Button>
                        <Button type="submit">Save changes</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

export default function AdminSettingsPage() {
    const { user, loading: userLoading } = useUser();
    const firestore = useFirestore();
    const [isAdmin, setIsAdmin] = useState(false);
    const [isCheckingAdmin, setIsCheckingAdmin] = useState(true);
    const { toast } = useToast();

    // State for the "Add New" dialogs
    const [isAddMethodOpen, setIsAddMethodOpen] = useState(false);
    const [isAddPromotionOpen, setIsAddPromotionOpen] = useState(false);

    // Fetch data
    const { data: paymentMethods, revalidate: revalidateMethods } = useCollection<PaymentMethod>(firestore ? collection(firestore, 'paymentMethods') : null);
    const { data: promotions, revalidate: revalidatePromotions } = useCollection<Promotion>(firestore ? collection(firestore, 'promotions') : null);


    const { register: registerNewMethod, handleSubmit: handleNewMethodSubmit, reset: resetNewMethodForm } = useForm<PaymentMethod>({ resolver: zodResolver(PaymentMethodSchema) });
    const { register: registerNewPromo, handleSubmit: handleNewPromoSubmit, reset: resetNewPromoForm } = useForm<Promotion>({ resolver: zodResolver(PromotionSchema) });

    const onAddNewMethod = async (data: PaymentMethod) => {
        if (!firestore) return;
        try {
            const methodRef = doc(firestore, 'paymentMethods', data.id);
            await setDoc(methodRef, data);
            toast({ title: "Success", description: "New payment method added."});
            setIsAddMethodOpen(false);
            resetNewMethodForm();
            revalidateMethods();
        } catch(e: any) {
            toast({ variant: 'destructive', title: "Error", description: e.message });
        }
    }

    const onAddNewPromotion = async (data: Promotion) => {
        if (!firestore) return;
        try {
            const promoRef = doc(firestore, 'promotions', data.id);
            await setDoc(promoRef, data);
            toast({ title: "Success", description: "New promotion added."});
            setIsAddPromotionOpen(false);
            resetNewPromoForm();
            revalidatePromotions();
        } catch(e: any) {
            toast({ variant: 'destructive', title: "Error", description: e.message });
        }
    }

    useEffect(() => {
        if (user && firestore) {
            const checkAdmin = async () => {
                const adminDocRef = doc(firestore, 'admins', user.uid);
                try {
                    const adminDoc = await getDoc(adminDocRef);
                    setIsAdmin(adminDoc.exists());
                } catch (error) {
                    console.error("Error checking admin status:", error);
                    setIsAdmin(false);
                } finally {
                    setIsCheckingAdmin(false);
                }
            };
            checkAdmin();
        } else if (!userLoading) {
            setIsCheckingAdmin(false);
        }
    }, [user, firestore, userLoading]);

    if (userLoading || isCheckingAdmin) {
        return (
            <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background">
                 <div className="flex items-center gap-2 text-lg text-muted-foreground">
                    <Bot className="w-8 h-8 animate-spin" />
                    <p>Verifying access level...</p>
                </div>
            </div>
        );
    }

    if (!isAdmin) {
        return (
          <SidebarProvider>
            <div className="flex min-h-screen w-full flex-col bg-background">
              <Header />
              <main className="flex-1 flex items-center justify-center">
                <Card className="w-full max-w-md text-center">
                    <CardHeader><CardTitle className="text-2xl text-destructive">Access Denied</CardTitle></CardHeader>
                    <CardContent><p>You do not have permissions to view this page.</p></CardContent>
                </Card>
              </main>
            </div>
          </SidebarProvider>
        );
    }

    return (
        <SidebarProvider>
            <div className="flex min-h-screen w-full flex-col bg-background">
                <Header />
                <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
                     <Card>
                        <CardHeader>
                            <CardTitle className="text-2xl font-display lowercase text-primary flex items-center gap-2">
                                <Settings /> Site Settings
                            </CardTitle>
                            <CardDescription>
                                Manage payment methods and promotions for the entire site.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Tabs defaultValue="payment-methods">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="payment-methods">Payment Methods</TabsTrigger>
                                    <TabsTrigger value="promotions">Promotions</TabsTrigger>
                                </TabsList>
                                <TabsContent value="payment-methods" className="mt-6">
                                    <div className="flex justify-end mb-4">
                                        <Dialog open={isAddMethodOpen} onOpenChange={setIsAddMethodOpen}>
                                            <DialogTrigger asChild>
                                                <Button><PlusCircle className="h-4 w-4 mr-2"/> Add New Method</Button>
                                            </DialogTrigger>
                                            <DialogContent>
                                                 <DialogHeader><DialogTitle>Add New Payment Method</DialogTitle></DialogHeader>
                                                 <form onSubmit={handleNewMethodSubmit(onAddNewMethod)} className="space-y-4">
                                                    <div className="space-y-2">
                                                        <Label>ID (e.g. 'cih', 'cashplus')</Label>
                                                        <Input {...registerNewMethod('id')} />
                                                    </div>
                                                     <div className="space-y-2">
                                                        <Label>Name (e.g. 'CIH Bank')</Label>
                                                        <Input {...registerNewMethod('name')} />
                                                    </div>
                                                    <Button type="submit">Add Method</Button>
                                                 </form>
                                            </DialogContent>
                                        </Dialog>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {paymentMethods?.map(method => (
                                            <PaymentMethodManager key={method.id} method={method} onUpdate={revalidateMethods} />
                                        ))}
                                    </div>
                                </TabsContent>
                                <TabsContent value="promotions" className="mt-6">
                                    <div className="flex justify-end mb-4">
                                         <Dialog open={isAddPromotionOpen} onOpenChange={setIsAddPromotionOpen}>
                                            <DialogTrigger asChild>
                                                <Button><PlusCircle className="h-4 w-4 mr-2"/> Add New Promotion</Button>
                                            </DialogTrigger>
                                            <DialogContent>
                                                 <DialogHeader><DialogTitle>Add New Promotion</DialogTitle></DialogHeader>
                                                 <form onSubmit={handleNewPromoSubmit(onAddNewPromotion)} className="space-y-4">
                                                     <div className="space-y-2">
                                                        <Label>ID (e.g. 'welcome_bonus')</Label>
                                                        <Input {...registerNewPromo('id')} />
                                                    </div>
                                                     <div className="space-y-2">
                                                        <Label>Title (e.g. 'Welcome Bonus')</Label>
                                                        <Input {...registerNewPromo('title')} />
                                                    </div>
                                                     <Button type="submit">Add Promotion</Button>
                                                 </form>
                                            </DialogContent>
                                        </Dialog>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {promotions?.map(promo => (
                                            <PromotionManager key={promo.id} promotion={promo} onUpdate={revalidatePromotions} />
                                        ))}
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                    </Card>
                </main>
            </div>
        </SidebarProvider>
    );
}
