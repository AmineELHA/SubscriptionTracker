'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import SubscriptionCard from '@/components/SubscriptionCard';
import { subscriptionService } from '@/lib/subscription-service';
import { Subscription } from '@/types/subscription';
import Link from 'next/link';

export default function SubscriptionsPage() {
  const router = useRouter();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'active'>('all');

  useEffect(() => {
    loadSubscriptions();
  }, [filter]);

  const loadSubscriptions = async () => {
    try {
      setLoading(true);
      setError('');
      const data =
        filter === 'active'
          ? await subscriptionService.getActive()
          : await subscriptionService.getAll();
      setSubscriptions(data);
    } catch (err: any) {
      setError('Failed to load subscriptions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePause = async (id: string) => {
    try {
      await subscriptionService.pause(id);
      loadSubscriptions();
    } catch (err) {
      alert('Failed to pause subscription');
    }
  };

  const handleResume = async (id: string) => {
    try {
      await subscriptionService.resume(id);
      loadSubscriptions();
    } catch (err) {
      alert('Failed to resume subscription');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this subscription?')) {
      return;
    }
    try {
      await subscriptionService.delete(id);
      loadSubscriptions();
    } catch (err) {
      alert('Failed to delete subscription');
    }
  };

  const calculateMonthlyTotal = () => {
    return subscriptions
      .filter((sub) => sub.status === 'ACTIVE')
      .reduce((total, sub) => {
        let monthlyAmount = sub.amount;
        switch (sub.billingCycle) {
          case 'DAILY':
            monthlyAmount = sub.amount * 30;
            break;
          case 'WEEKLY':
            monthlyAmount = sub.amount * 4;
            break;
          case 'QUARTERLY':
            monthlyAmount = sub.amount / 3;
            break;
          case 'YEARLY':
            monthlyAmount = sub.amount / 12;
            break;
        }
        return total + monthlyAmount;
      }, 0);
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  My Subscriptions
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  Manage all your recurring subscriptions
                </p>
              </div>
              <div className="flex gap-3">
                <Link
                  href="/dashboard"
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition"
                >
                  Back to Dashboard
                </Link>
                <Link
                  href="/dashboard/subscriptions/new"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition"
                >
                  + Add Subscription
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* Stats */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">Total Subscriptions</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {subscriptions.length}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">Active Subscriptions</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {subscriptions.filter((s) => s.status === 'ACTIVE').length}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-sm text-gray-600">Monthly Cost</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                ${calculateMonthlyTotal().toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition ${
                filter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition ${
                filter === 'active'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              Active Only
            </button>
          </div>
        </div>

        {/* Main content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              <p className="mt-2 text-gray-600">Loading subscriptions...</p>
            </div>
          ) : subscriptions.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <p className="text-gray-600 mb-4">
                No subscriptions found. Add your first one!
              </p>
              <Link
                href="/dashboard/subscriptions/new"
                className="inline-block px-6 py-3 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition"
              >
                + Add Subscription
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {subscriptions.map((subscription) => (
                <SubscriptionCard
                  key={subscription.id}
                  subscription={subscription}
                  onPause={handlePause}
                  onResume={handleResume}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}
