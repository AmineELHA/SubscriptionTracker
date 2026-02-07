export enum BillingCycle {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  YEARLY = 'YEARLY',
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  CANCELLED = 'CANCELLED',
}

export interface Subscription {
  id: string;
  name: string;
  description?: string;
  amount: number;
  currency: string;
  billingCycle: BillingCycle;
  startDate: string;
  nextBillingDate: string;
  status: SubscriptionStatus;
  websiteUrl?: string;
  logoUrl?: string;
  reminderDays: number;
  categoryId?: string;
  categoryName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSubscriptionRequest {
  name: string;
  description?: string;
  amount: number;
  currency?: string;
  billingCycle: BillingCycle;
  startDate: string;
  categoryId?: string;
  websiteUrl?: string;
  logoUrl?: string;
  reminderDays?: number;
}

export interface UpdateSubscriptionRequest {
  name?: string;
  description?: string;
  amount?: number;
  currency?: string;
  billingCycle?: BillingCycle;
  nextBillingDate?: string;
  categoryId?: string;
  websiteUrl?: string;
  logoUrl?: string;
  reminderDays?: number;
}
