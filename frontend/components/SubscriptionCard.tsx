'use client';

import { Subscription, SubscriptionStatus } from '@/types/subscription';
import Link from 'next/link';

interface SubscriptionCardProps {
  subscription: Subscription;
  onPause?: (id: string) => void;
  onResume?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export default function SubscriptionCard({
  subscription,
  onPause,
  onResume,
  onDelete,
}: SubscriptionCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const getBillingCycleLabel = (cycle: string) => {
    return cycle.charAt(0) + cycle.slice(1).toLowerCase();
  };

  const getStatusColor = (status: SubscriptionStatus) => {
    switch (status) {
      case SubscriptionStatus.ACTIVE:
        return 'bg-green-100 text-green-800';
      case SubscriptionStatus.PAUSED:
        return 'bg-yellow-100 text-yellow-800';
      case SubscriptionStatus.CANCELLED:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-semibold text-gray-900">
              {subscription.name}
            </h3>
            <span
              className={`text-xs px-2 py-1 rounded-full ${getStatusColor(
                subscription.status
              )}`}
            >
              {subscription.status}
            </span>
          </div>
          {subscription.description && (
            <p className="text-sm text-gray-600">{subscription.description}</p>
          )}
          {subscription.categoryName && (
            <span className="inline-block mt-2 text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
              {subscription.categoryName}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Amount:</span>
          <span className="font-semibold text-gray-900">
            {formatAmount(subscription.amount, subscription.currency)} /{' '}
            {getBillingCycleLabel(subscription.billingCycle)}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Next billing:</span>
          <span className="font-semibold text-gray-900">
            {formatDate(subscription.nextBillingDate)}
          </span>
        </div>
      </div>

      <div className="flex gap-2 pt-4 border-t border-gray-200">
        <Link
          href={`/dashboard/subscriptions/${subscription.id}`}
          className="flex-1 text-center px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 transition"
        >
          View Details
        </Link>
        
        {subscription.status === SubscriptionStatus.ACTIVE && onPause && (
          <button
            onClick={() => onPause(subscription.id)}
            className="px-3 py-2 text-sm font-medium text-yellow-600 bg-yellow-50 rounded-md hover:bg-yellow-100 transition"
          >
            Pause
          </button>
        )}
        
        {subscription.status === SubscriptionStatus.PAUSED && onResume && (
          <button
            onClick={() => onResume(subscription.id)}
            className="px-3 py-2 text-sm font-medium text-green-600 bg-green-50 rounded-md hover:bg-green-100 transition"
          >
            Resume
          </button>
        )}
        
        {onDelete && (
          <button
            onClick={() => onDelete(subscription.id)}
            className="px-3 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 transition"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
