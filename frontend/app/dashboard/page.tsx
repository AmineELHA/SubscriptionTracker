'use client';

import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { subscriptionService } from '@/lib/subscription-service';
import { Subscription } from '@/types/subscription';
import Link from 'next/link';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [upcoming, setUpcoming] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [allSubs, upcomingSubs] = await Promise.all([
        subscriptionService.getActive(),
        subscriptionService.getUpcoming(7),
      ]);
      setSubscriptions(allSubs);
      setUpcoming(upcomingSubs);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  // Wait for user to load
  if (!user) {
    return null;
  }

  const calculateMonthlyTotal = () => {
    return subscriptions.reduce((total, sub) => {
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Subscription Tracker</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-700">
              {user?.firstName && user?.lastName
                ? `${user.firstName} ${user.lastName}`
                : user?.email}
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Subscriptions</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {loading ? '...' : subscriptions.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
            </div>
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Monthly Cost</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {loading ? '...' : `$${calculateMonthlyTotal().toFixed(2)}`}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">💰</span>
              </div>
            </div>
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Due Next 7 Days</p>
                <p className="text-3xl font-bold text-orange-600 mt-2">
                  {loading ? '...' : upcoming.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">⏰</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link
            href="/dashboard/subscriptions"
            className="bg-white shadow rounded-lg p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Manage Subscriptions
                </h3>
                <p className="text-sm text-gray-600">
                  View, edit, and manage all your subscriptions
                </p>
              </div>
              <span className="text-3xl">📝</span>
            </div>
          </Link>

          <Link
            href="/dashboard/categories"
            className="bg-white shadow rounded-lg p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Manage Categories
                </h3>
                <p className="text-sm text-gray-600">
                  Organize subscriptions by category
                </p>
              </div>
              <span className="text-3xl">🏷️</span>
            </div>
          </Link>

          <Link
            href="/dashboard/bank-statements/upload"
            className="bg-purple-600 shadow rounded-lg p-6 hover:bg-purple-700 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Upload Bank Statement
                </h3>
                <p className="text-sm text-purple-100">
                  Auto-detect subscriptions with AI
                </p>
              </div>
              <span className="text-3xl">🤖</span>
            </div>
          </Link>

          <Link
            href="/dashboard/subscriptions/new"
            className="bg-blue-600 shadow rounded-lg p-6 hover:bg-blue-700 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Add New Subscription
                </h3>
                <p className="text-sm text-blue-100">
                  Track a new recurring subscription
                </p>
              </div>
              <span className="text-3xl">➕</span>
            </div>
          </Link>
        </div>

        {/* Upcoming Payments */}
        {!loading && upcoming.length > 0 && (
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Upcoming Payments (Next 7 Days)
              </h3>
              <Link
                href="/dashboard/subscriptions"
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                View All →
              </Link>
            </div>
            <div className="space-y-3">
              {upcoming.slice(0, 5).map((sub) => (
                <div
                  key={sub.id}
                  className="flex justify-between items-center p-3 bg-gray-50 rounded-md"
                >
                  <div>
                    <p className="font-medium text-gray-900">{sub.name}</p>
                    <p className="text-sm text-gray-600">
                      Due: {new Date(sub.nextBillingDate).toLocaleDateString()}
                    </p>
                  </div>
                  <p className="font-semibold text-gray-900">
                    ${sub.amount.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Welcome Message for New Users */}
        {!loading && subscriptions.length === 0 && (
          <div className="bg-white shadow rounded-lg p-8 text-center">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              Welcome to Subscription Tracker! 🎉
            </h2>
            <p className="text-gray-600 mb-6">
              Get started by adding your first subscription to track your recurring payments.
            </p>
            <Link
              href="/dashboard/subscriptions/new"
              className="inline-block px-6 py-3 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition"
            >
              + Add Your First Subscription
            </Link>
          </div>
        )}
      </main>
    </div>
    </ProtectedRoute>
  );
}
