'use server';
/**
 * @fileOverview AI-powered fraud detection flow.
 *
 * - flagSuspiciousTransactions - A function that flags suspicious transactions.
 * - FlagSuspiciousTransactionsInput - The input type for the flagSuspiciousTransactions function.
 * - FlagSuspiciousTransactionsOutput - The return type for the flagSuspiciousTransactions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FlagSuspiciousTransactionsInputSchema = z.object({
  transactionHistory: z.string().describe('The transaction history of the user.'),
  userProfile: z.string().describe('The user profile information including personal and contact details.'),
  averageTransactionAmount: z.number().describe('The average transaction amount for the user.'),
  transactionFrequency: z.number().describe('The transaction frequency for the user.'),
});
export type FlagSuspiciousTransactionsInput = z.infer<typeof FlagSuspiciousTransactionsInputSchema>;

const FlagSuspiciousTransactionsOutputSchema = z.object({
  isSuspicious: z.boolean().describe('Whether the transaction is flagged as suspicious.'),
  reason: z.string().describe('The reason why the transaction is flagged as suspicious.'),
  suggestedAction: z.string().describe('The suggested action to take for the flagged transaction.'),
});
export type FlagSuspiciousTransactionsOutput = z.infer<typeof FlagSuspiciousTransactionsOutputSchema>;

export async function flagSuspiciousTransactions(input: FlagSuspiciousTransactionsInput): Promise<FlagSuspiciousTransactionsOutput> {
  return flagSuspiciousTransactionsFlow(input);
}

const flagSuspiciousTransactionsPrompt = ai.definePrompt({
  name: 'flagSuspiciousTransactionsPrompt',
  input: {schema: FlagSuspiciousTransactionsInputSchema},
  output: {schema: FlagSuspiciousTransactionsOutputSchema},
  prompt: `You are an expert fraud detection agent.

You will analyze the transaction history, user profile, average transaction amount, and transaction frequency to determine if a transaction is suspicious.

Based on your analysis, determine whether the transaction should be flagged as suspicious and provide a reason and suggested action.

Transaction History: {{{transactionHistory}}}
User Profile: {{{userProfile}}}
Average Transaction Amount: {{{averageTransactionAmount}}}
Transaction Frequency: {{{transactionFrequency}}}`,
});

const flagSuspiciousTransactionsFlow = ai.defineFlow(
  {
    name: 'flagSuspiciousTransactionsFlow',
    inputSchema: FlagSuspiciousTransactionsInputSchema,
    outputSchema: FlagSuspiciousTransactionsOutputSchema,
  },
  async input => {
    const {output} = await flagSuspiciousTransactionsPrompt(input);
    return output!;
  }
);
