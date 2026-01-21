import type { User, Agent } from './types';
import placeholderImages from './placeholder-images.json';

export const users: User[] = [
  {
    id: 'user-1',
    uid: 'user-1',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    avatarUrl: placeholderImages.userAvatar1.src,
    balance: 150.75,
    avgTransaction: 50,
    transactionFrequency: 5,
    profile:
      'Alice Johnson is a 28-year-old graphic designer from Casablanca. She has been a user for 2 years. She typically buys top-ups twice a week. Her contact information is verified.',
  },
  {
    id: 'user-2',
    uid: 'user-2',
    name: 'Bob Williams',
    email: 'bob@example.com',
    avatarUrl: placeholderImages.userAvatar2.src,
    balance: 820.0,
    avgTransaction: 200,
    transactionFrequency: 3,
    profile:
      'Bob Williams is a 45-year-old retired teacher living in Marrakech. He has been using the service for 6 months. He makes larger, less frequent top-ups.',
  },
];

export const agents: Agent[] = [
  {
    id: 'agent-1',
    name: 'Carlos Rodriguez',
    email: 'carlos@agent.com',
    avatarUrl: placeholderImages.agentAvatar1.src,
    balance: 5230.5,
  },
];

export let transactions = [];
