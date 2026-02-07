'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import ProtectedRoute from '@/components/ProtectedRoute';
import { subscriptionService } from '@/lib/subscription-service';
import { categoryService } from '@/lib/category-service';
import { BillingCycle, Subscription } from '@/types/subscription';
import { Category } from '@/types/category';
import Link from 'next/link';

const subscriptionSchema = z.object({
  name: z.string().min(1, 'Subscription name is required'),
  description: z.string().optional(),
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  currency: z.string().default('USD'),
  billingCycle: z.nativeEnum(BillingCycle),
  startDate: z.string().min(1, 'Start date is required'),
  categoryId: z.string().optional(),
  websiteUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
  logoUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
  reminderDays: z.number().min(0).max(30).default(3),
});

type SubscriptionFormData = z.infer<typeof subscriptionSchema>;

export default function EditSubscriptionPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<SubscriptionFormData>({
    resolver: zodResolver(subscriptionSchema),
  });

  useEffect(() => {
    loadCategories();
    if (params.id) {
      loadSubscription(params.id as string);
    }
  }, [params.id]);

  const loadCategories = async () => {
    try {
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (err) {
      console.error('Error loading categories:', err);
    }
  };

  const loadSubscription = async (id: string) => {
    try {
      setLoadingData(true);
      const data = await subscriptionService.getById(id);
      setSubscription(data);
      
      // Pre-populate form with existing data
      reset({
        name: data.name,
        description: data.description || '',
        amount: data.amount,
        currency: data.currency,
        billingCycle: data.billingCycle as BillingCycle,
        startDate: data.startDate,
        categoryId: data.categoryId || '',
        websiteUrl: data.websiteUrl || '',
        logoUrl: data.logoUrl || '',
        reminderDays: data.reminderDays,
      });
    } catch (err) {
      console.error('Error loading subscription:', err);
      setError('Failed to load subscription');
    } finally {
      setLoadingData(false);
    }
  };

  const onSubmit = async (data: SubscriptionFormData) => {
    if (!subscription) return;
    
    try {
      setLoading(true);
      setError('');

      await subscriptionService.update(subscription.id, {
        ...data,
        amount: Number(data.amount),
        reminderDays: Number(data.reminderDays),
        categoryId: data.categoryId || undefined,
      });

      router.push(`/dashboard/subscriptions/${subscription.id}`);
    } catch (err: any) {
      console.error('Error updating subscription:', err);
      setError(
        err.response?.data?.message || 'Failed to update subscription'
      );
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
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

  if (!subscription) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 mb-4">Subscription not found</p>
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

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Link
              href={`/dashboard/subscriptions/${subscription.id}`}
              className="text-sm text-blue-600 hover:text-blue-700 mb-2 inline-block"
            >
              ← Back to Subscription
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">
              Edit {subscription.name}
            </h1>
          </div>
        </header>

        {/* Form */}
        <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white shadow rounded-lg p-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              {/* Subscription Name */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Subscription Name *
                </label>
                <input
                  {...register('name')}
                  type="text"
                  id="name"
                  placeholder="Netflix, Spotify, etc."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Description
                </label>
                <textarea
                  {...register('description')}
                  id="description"
                  rows={3}
                  placeholder="Optional description..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                />
              </div>

              {/* Amount and Currency */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="amount"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Amount *
                  </label>
                  <input
                    {...register('amount', { valueAsNumber: true })}
                    type="number"
                    step="0.01"
                    id="amount"
                    placeholder="9.99"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                  />
                  {errors.amount && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.amount.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="currency"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Currency
                  </label>
                  <select
                    {...register('currency')}
                    id="currency"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
              </div>

              {/* Billing Cycle */}
              <div>
                <label
                  htmlFor="billingCycle"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Billing Cycle *
                </label>
                <select
                  {...register('billingCycle')}
                  id="billingCycle"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                >
                  <option value={BillingCycle.MONTHLY}>Monthly</option>
                  <option value={BillingCycle.YEARLY}>Yearly</option>
                  <option value={BillingCycle.WEEKLY}>Weekly</option>
                  <option value={BillingCycle.QUARTERLY}>Quarterly</option>
                  <option value={BillingCycle.DAILY}>Daily</option>
                </select>
                {errors.billingCycle && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.billingCycle.message}
                  </p>
                )}
              </div>

              {/* Start Date */}
              <div>
                <label
                  htmlFor="startDate"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Start Date *
                </label>
                <input
                  {...register('startDate')}
                  type="date"
                  id="startDate"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                />
                {errors.startDate && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.startDate.message}
                  </p>
                )}
              </div>

              {/* Category */}
              <div>
                <label
                  htmlFor="categoryId"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Category
                </label>
                <select
                  {...register('categoryId')}
                  id="categoryId"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                >
                  <option value="">No category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.icon ? `${category.icon} ` : ''}{category.name}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  Optional: Organize your subscriptions by category.{' '}
                  <Link href="/dashboard/categories" className="text-blue-600 hover:text-blue-700">
                    Manage categories
                  </Link>
                </p>
              </div>

              {/* Website URL */}
              <div>
                <label
                  htmlFor="websiteUrl"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Website URL
                </label>
                <input
                  {...register('websiteUrl')}
                  type="url"
                  id="websiteUrl"
                  placeholder="https://example.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                />
                {errors.websiteUrl && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.websiteUrl.message}
                  </p>
                )}
              </div>

              {/* Reminder Days */}
              <div>
                <label
                  htmlFor="reminderDays"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Reminder Days Before Billing
                </label>
                <input
                  {...register('reminderDays', { valueAsNumber: true })}
                  type="number"
                  id="reminderDays"
                  min="0"
                  max="30"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white"
                />
                {errors.reminderDays && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.reminderDays.message}
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Get notified this many days before the next billing date
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <Link
                  href={`/dashboard/subscriptions/${subscription.id}`}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
