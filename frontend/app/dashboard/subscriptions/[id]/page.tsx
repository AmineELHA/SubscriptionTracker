'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import { subscriptionService } from '@/lib/subscription-service';
import { Subscription, SubscriptionStatus } from '@/types/subscription';
import Link from 'next/link';

export default function SubscriptionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.id) {
      loadSubscription(params.id as string);
    }
  }, [params.id]);

  const loadSubscription = async (id: string) => {
    try {
      setLoading(true);
      const data = await subscriptionService.getById(id);
      setSubscription(data);
    } catch (err) {
      setError('Failed to load subscription');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePause = async () => {
    if (!subscription) return;
    try {
      await subscriptionService.pause(subscription.id);
      loadSubscription(subscription.id);
    } catch (err) {
      alert('Failed to pause subscription');
    }
  };

  const handleResume = async () => {
    if (!subscription) return;
    try {
      await subscriptionService.resume(subscription.id);
      loadSubscription(subscription.id);
    } catch (err) {
      alert('Failed to resume subscription');
    }
  };

  const handleDelete = async () => {
    if (!subscription) return;
    if (!confirm('Are you sure you want to delete this subscription?')) {
      return;
    }
    try {
      await subscriptionService.delete(subscription.id);
      router.push('/dashboard/subscriptions');
    } catch (err) {
      alert('Failed to delete subscription');
    }
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-2 text-gray-600">Loading subscription...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error || !subscription) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error || 'Subscription not found'}</p>
            <Link
              href="/dashboard/subscriptions"
              className="text-blue-600 hover:text-blue-700"
            >
              ← Back to Subscriptions
            </Link>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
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
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div>
                <Link
                  href="/dashboard/subscriptions"
                  className="text-sm text-blue-600 hover:text-blue-700 mb-2 inline-block"
                >
                  ← Back to Subscriptions
                </Link>
                <h1 className="text-2xl font-bold text-gray-900">
                  {subscription.name}
                </h1>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                  subscription.status
                )}`}
              >
                {subscription.status}
              </span>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white shadow rounded-lg overflow-hidden">
            {/* Details */}
            <div className="p-6 space-y-4">
              {subscription.description && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Description</h3>
                  <p className="mt-1 text-gray-900">{subscription.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Amount</h3>
                  <p className="mt-1 text-2xl font-bold text-gray-900">
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: subscription.currency,
                    }).format(subscription.amount)}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500">Billing Cycle</h3>
                  <p className="mt-1 text-lg font-medium text-gray-900">
                    {subscription.billingCycle.charAt(0) +
                      subscription.billingCycle.slice(1).toLowerCase()}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500">Start Date</h3>
                  <p className="mt-1 text-gray-900">
                    {formatDate(subscription.startDate)}
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-500">Next Billing Date</h3>
                  <p className="mt-1 text-gray-900 font-medium">
                    {formatDate(subscription.nextBillingDate)}
                  </p>
                </div>

                {subscription.categoryName && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Category</h3>
                    <p className="mt-1 text-gray-900">{subscription.categoryName}</p>
                  </div>
                )}

                <div>
                  <h3 className="text-sm font-medium text-gray-500">Reminder</h3>
                  <p className="mt-1 text-gray-900">
                    {subscription.reminderDays} days before billing
                  </p>
                </div>
              </div>

              {subscription.websiteUrl && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Website</h3>
                  <a
                    href={subscription.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 text-blue-600 hover:text-blue-700"
                  >
                    {subscription.websiteUrl} →
                  </a>
                </div>
              )}

              <div className="pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Created: {formatDate(subscription.createdAt)} • Last updated:{' '}
                  {formatDate(subscription.updatedAt)}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="bg-gray-50 px-6 py-4 flex gap-3">
              <Link
                href={`/dashboard/subscriptions/${subscription.id}/edit`}
                className="flex-1 px-4 py-2 text-sm font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 transition text-center"
              >
                Edit
              </Link>

              {subscription.status === SubscriptionStatus.ACTIVE && (
                <button
                  onClick={handlePause}
                  className="flex-1 px-4 py-2 text-sm font-medium text-yellow-700 bg-yellow-100 rounded-md hover:bg-yellow-200 transition"
                >
                  Pause
                </button>
              )}

              {subscription.status === SubscriptionStatus.PAUSED && (
                <button
                  onClick={handleResume}
                  className="flex-1 px-4 py-2 text-sm font-medium text-green-700 bg-green-100 rounded-md hover:bg-green-200 transition"
                >
                  Resume
                </button>
              )}

              <button
                onClick={handleDelete}
                className="px-4 py-2 text-sm font-medium text-red-700 bg-red-100 rounded-md hover:bg-red-200 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
