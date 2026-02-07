export enum ProcessingStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export interface BankStatement {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  processingStatus: ProcessingStatus;
  extractedData?: string;
  subscriptionsFound: number;
  subscriptionsCreated: number;
  subscriptionsMatched: number;
  errorMessage?: string;
  uploadedAt: string;
  processedAt?: string;
}

export interface ExtractedSubscription {
  name: string;
  amount: number;
  currency: string;
  transactionDate: string;
  billingCycle: string;
  merchantDescription: string;
  confidence: number;
}

export interface ExtractedSubscriptionData {
  subscriptions: ExtractedSubscription[];
}

export interface ProcessingResult {
  statementId: string;
  status: string;
  totalFound: number;
  created: number;
  matched: number;
  failed: number;
  results: SubscriptionResult[];
  errorMessage?: string;
}

export interface SubscriptionResult {
  extractedName: string;
  amount: number;
  currency: string;
  billingCycle: string;
  confidence: number;
  action: 'CREATED' | 'MATCHED' | 'FAILED';
  subscriptionId?: string;
  matchedSubscriptionName?: string;
  failureReason?: string;
}
