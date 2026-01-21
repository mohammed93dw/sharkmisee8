'use client';

import { Header } from '@/components/header';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bot, ShieldCheck, ExternalLink, Settings } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, doc, getDoc, query, updateDoc, orderBy, serverTimestamp } from 'firebase/firestore';
import type { Transaction } from '@/lib/types';
import { useLanguage } from '@/context/language-context';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';

const statusStyles: { [key: string]: string } = {
  pending: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  completed: 'bg-green-500/20 text-green-400 border-green-500/30',
  rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
  processing: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  flagged: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
};

const allStatuses: Transaction['status'][] = ['pending', 'processing', 'completed', 'rejected', 'flagged'];


export default function AdminPage() {
    const { t } = useLanguage();
    const { user, loading: userLoading } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();

    const [isAdmin, setIsAdmin] = useState(false);
    const [isCheckingAdmin, setIsCheckingAdmin] = useState(true);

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

    const transactionsQuery = useMemo(() => {
        if (!isAdmin || !firestore) return null;
        return query(collection(firestore, 'transactions'), orderBy('createdAt', 'desc'));
    }, [isAdmin, firestore]);

    const { data: transactions, loading: transactionsLoading } = useCollection<Transaction>(transactionsQuery);

    const handleStatusChange = async (transactionId: string, newStatus: Transaction['status']) => {
        if (!firestore) return;
        const transactionRef = doc(firestore, 'transactions', transactionId);
        try {
            await updateDoc(transactionRef, { 
              status: newStatus,
              updatedAt: serverTimestamp()
            });
            toast({
                title: "Status Updated",
                description: `Transaction status changed to ${newStatus}.`,
            });
        } catch (error: any) {
            console.error("Error updating transaction status:", error);
            toast({
                variant: 'destructive',
                title: 'Update Failed',
                description: error.message,
            });
        }
    };
    
    const formatDate = (dateStringOrTimestamp: any) => {
        if (!dateStringOrTimestamp) return 'N/A';
        let date;
        if (typeof dateStringOrTimestamp === 'string') {
            date = new Date(dateStringOrTimestamp);
        } else if (dateStringOrTimestamp && typeof dateStringOrTimestamp.seconds === 'number') {
            date = new Date(dateStringOrTimestamp.seconds * 1000);
        } else {
            return 'Invalid Date';
        }
        if (isNaN(date.getTime())) return 'Invalid Date';
        return date.toLocaleString();
    };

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
                    <CardHeader>
                        <CardTitle className="text-2xl text-destructive">Access Denied</CardTitle>
                         <CardDescription>
                            You do not have the required permissions to view this page.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild>
                            <Link href="/dashboard">Go to your Dashboard</Link>
                        </Button>
                    </CardContent>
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
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-2xl font-display lowercase text-primary flex items-center gap-2">
                                    <ShieldCheck /> Admin Dashboard
                                </CardTitle>
                                <CardDescription>
                                    View and manage all user recharge transactions.
                                </CardDescription>
                            </div>
                             <Button asChild variant="outline">
                                <Link href="/admin/settings">
                                    <Settings className="mr-2 h-4 w-4" />
                                    Manage Settings
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>User</TableHead>
                                        <TableHead>Player ID</TableHead>
                                        <TableHead>Platform</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Receipt</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Date</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {transactionsLoading && (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center h-24">Loading transactions...</TableCell>
                                        </TableRow>
                                    )}
                                    {!transactionsLoading && transactions?.map(tx => (
                                        <TableRow key={tx.id}>
                                            <TableCell>
                                                <div className="font-medium">{tx.userName}</div>
                                                <div className="text-xs text-muted-foreground">{tx.userEmail}</div>
                                            </TableCell>
                                            <TableCell className="font-mono text-xs">{tx.playerId}</TableCell>
                                            <TableCell className="font-semibold">{tx.platform}</TableCell>
                                            <TableCell>{tx.amount} DH</TableCell>
                                            <TableCell>
                                                {tx.receiptImageUrl ? (
                                                    <a href={tx.receiptImageUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                                                        View <ExternalLink className="h-4 w-4" />
                                                    </a>
                                                ) : (
                                                    <span className="text-muted-foreground">None</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Select value={tx.status} onValueChange={(newStatus) => handleStatusChange(tx.id, newStatus as Transaction['status'])}>
                                                    <SelectTrigger className="w-[120px] h-8 text-xs">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {allStatuses.map(status => (
                                                             <SelectItem key={status} value={status}>
                                                                <Badge variant="outline" className={`capitalize font-sans text-xs border-0 ${statusStyles[status]}`}>{t(`status.${status}`)}</Badge>
                                                             </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </TableCell>
                                            <TableCell className="font-sans text-xs text-muted-foreground text-right">{formatDate(tx.createdAt)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </main>
            </div>
        </SidebarProvider>
    );
}
