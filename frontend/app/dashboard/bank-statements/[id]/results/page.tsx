'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { bankStatementService } from '@/lib/bank-statement-service';
import {
  BankStatement,
  ProcessingStatus,
  ExtractedSubscriptionData,
  ExtractedSubscription,
} from '@/types/bank-statement';

export default function BankStatementResultsPage() {
  const params = useParams();
  const statementId = params.id as string;

  const [statement, setStatement] = useState<BankStatement | null>(null);
  const [extractedData, setExtractedData] = useState<ExtractedSubscriptionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStatement();
  }, [statementId]);

  const loadStatement = async () => {
    try {
      setLoading(true);
      const data = await bankStatementService.getById(statementId);
      setStatement(data);

      if (data.extractedData) {
        const parsed = JSON.parse(data.extractedData);
        setExtractedData(parsed);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load statement');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: ProcessingStatus): string => {
    switch (status) {
      case ProcessingStatus.COMPLETED:
        return 'text-green-500';
      case ProcessingStatus.FAILED:
        return 'text-red-500';
      case ProcessingStatus.PROCESSING:
        return 'text-blue-500';
      default:
        return 'text-yellow-500';
    }
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getConfidenceColor = (confidence: number): string => {
    if (confidence >= 0.8) return 'bg-green-500';
    if (confidence >= 0.6) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getConfidenceLabel = (confidence: number): string => {
    if (confidence >= 0.8) return 'High';
    if (confidence >= 0.6) return 'Medium';
    return 'Low';
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center text-gray-400">Loading...</div>
      </div>
    );
  }

  if (error || !statement) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded-lg">
          {error || 'Statement not found'}
        </div>
        <Link
          href="/dashboard/bank-statements"
          className="inline-block mt-4 text-blue-500 hover:text-blue-400"
        >
          ← Back to statements
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link
          href="/dashboard/bank-statements"
          className="inline-block text-blue-500 hover:text-blue-400 mb-4"
        >
          ← Back to statements
        </Link>
        <h1 className="text-3xl font-bold text-white">Processing Results</h1>
        <p className="text-gray-400 mt-2">{statement.fileName}</p>
      </div>

      {/* Statement Info Card */}
      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="text-gray-400 text-sm mb-1">Status</div>
            <div className={`font-semibold ${getStatusColor(statement.processingStatus)}`}>
              {statement.processingStatus}
            </div>
          </div>
          <div>
            <div className="text-gray-400 text-sm mb-1">Uploaded</div>
            <div className="text-white font-medium">{formatDate(statement.uploadedAt)}</div>
          </div>
          {statement.processedAt && (
            <div>
              <div className="text-gray-400 text-sm mb-1">Processed</div>
              <div className="text-white font-medium">{formatDate(statement.processedAt)}</div>
            </div>
          )}
          <div>
            <div className="text-gray-400 text-sm mb-1">File Size</div>
            <div className="text-white font-medium">
              {(statement.fileSize / 1024 / 1024).toFixed(2)} MB
            </div>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {statement.errorMessage && (
        <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded-lg mb-6">
          <div className="font-semibold mb-1">Processing Error</div>
          <div>{statement.errorMessage}</div>
        </div>
      )}

      {/* Summary Statistics */}
      {statement.processingStatus === ProcessingStatus.COMPLETED && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="text-4xl mb-2">🔍</div>
            <div className="text-3xl font-bold text-white mb-1">
              {statement.subscriptionsFound}
            </div>
            <div className="text-gray-400 text-sm">Subscriptions Found</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="text-4xl mb-2">✅</div>
            <div className="text-3xl font-bold text-green-500 mb-1">
              {statement.subscriptionsCreated}
            </div>
            <div className="text-gray-400 text-sm">New Subscriptions Created</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="text-4xl mb-2">🔗</div>
            <div className="text-3xl font-bold text-blue-500 mb-1">
              {statement.subscriptionsMatched}
            </div>
            <div className="text-gray-400 text-sm">Existing Subscriptions Matched</div>
          </div>
        </div>
      )}

      {/* Extracted Subscriptions */}
      {extractedData && extractedData.subscriptions && extractedData.subscriptions.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-white mb-6">Extracted Subscriptions</h2>
          <div className="space-y-4">
            {extractedData.subscriptions.map((sub: ExtractedSubscription, index: number) => (
              <div
                key={index}
                className="bg-gray-700/50 rounded-lg p-6 border border-gray-600 hover:border-gray-500 transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-1">{sub.name}</h3>
                    <p className="text-gray-400 text-sm">{sub.merchantDescription}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-white">
                      {sub.currency} {sub.amount.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-400">{sub.billingCycle}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-gray-400 mb-1">Transaction Date</div>
                    <div className="text-white font-medium">
                      {new Date(sub.transactionDate).toLocaleDateString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 mb-1">Confidence</div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-600 rounded-full h-2">
                        <div
                          className={`${getConfidenceColor(sub.confidence)} h-2 rounded-full`}
                          style={{ width: `${sub.confidence * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-white font-medium min-w-[60px]">
                        {(sub.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 mb-1">Confidence Level</div>
                    <div className="text-white font-medium">
                      {getConfidenceLabel(sub.confidence)}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 mb-1">Status</div>
                    <div>
                      <span className="inline-block px-3 py-1 bg-green-500/20 text-green-500 rounded-full text-xs font-semibold">
                        Processed
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Data */}
      {statement.processingStatus === ProcessingStatus.COMPLETED &&
        (!extractedData || !extractedData.subscriptions || extractedData.subscriptions.length === 0) && (
          <div className="bg-gray-800 rounded-lg p-12 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-bold text-white mb-2">No Subscriptions Found</h2>
            <p className="text-gray-400">
              The AI could not detect any subscriptions in this bank statement.
            </p>
          </div>
        )}

      {/* Actions */}
      <div className="mt-6 flex gap-4">
        <Link
          href="/dashboard/subscriptions"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          View All Subscriptions
        </Link>
        <Link
          href="/dashboard/bank-statements/upload"
          className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          Upload Another Statement
        </Link>
      </div>
    </div>
  );
}
