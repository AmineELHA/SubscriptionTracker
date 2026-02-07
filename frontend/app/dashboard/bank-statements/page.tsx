'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { bankStatementService } from '@/lib/bank-statement-service';
import { BankStatement, ProcessingStatus } from '@/types/bank-statement';

export default function BankStatementsPage() {
  const router = useRouter();
  const [statements, setStatements] = useState<BankStatement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    loadStatements();
  }, []);

  const loadStatements = async () => {
    try {
      setLoading(true);
      const data = await bankStatementService.getAll();
      setStatements(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load statements');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this statement?')) {
      return;
    }

    try {
      setDeletingId(id);
      await bankStatementService.delete(id);
      setStatements(statements.filter((s) => s.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete statement');
    } finally {
      setDeletingId(null);
    }
  };

  const handleReprocess = async (id: string) => {
    try {
      await bankStatementService.process(id);
      router.push(`/dashboard/bank-statements/${id}/results`);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to process statement');
    }
  };

  const getStatusBadge = (status: ProcessingStatus) => {
    switch (status) {
      case ProcessingStatus.PENDING:
        return (
          <span className="inline-block px-3 py-1 bg-yellow-500/20 text-yellow-500 rounded-full text-xs font-semibold">
            Pending
          </span>
        );
      case ProcessingStatus.PROCESSING:
        return (
          <span className="inline-block px-3 py-1 bg-blue-500/20 text-blue-500 rounded-full text-xs font-semibold">
            Processing
          </span>
        );
      case ProcessingStatus.COMPLETED:
        return (
          <span className="inline-block px-3 py-1 bg-green-500/20 text-green-500 rounded-full text-xs font-semibold">
            Completed
          </span>
        );
      case ProcessingStatus.FAILED:
        return (
          <span className="inline-block px-3 py-1 bg-red-500/20 text-red-500 rounded-full text-xs font-semibold">
            Failed
          </span>
        );
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Bank Statements</h1>
          <p className="text-gray-400 mt-2">View and manage your uploaded bank statements</p>
        </div>
        <Link
          href="/dashboard/bank-statements/upload"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
        >
          Upload New Statement
        </Link>
      </div>

      {error && (
        <div className="mb-6 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {statements.length === 0 ? (
        <div className="bg-gray-800 rounded-lg p-12 text-center">
          <div className="text-6xl mb-4">📄</div>
          <h2 className="text-2xl font-bold text-white mb-2">No bank statements yet</h2>
          <p className="text-gray-400 mb-6">
            Upload your first bank statement to automatically detect subscriptions
          </p>
          <Link
            href="/dashboard/bank-statements/upload"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Upload Bank Statement
          </Link>
        </div>
      ) : (
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700">
                <tr>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-gray-300">
                    File Name
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-gray-300">
                    Uploaded
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-gray-300">
                    Status
                  </th>
                  <th className="text-center px-6 py-4 text-sm font-semibold text-gray-300">
                    Found
                  </th>
                  <th className="text-center px-6 py-4 text-sm font-semibold text-gray-300">
                    Created
                  </th>
                  <th className="text-center px-6 py-4 text-sm font-semibold text-gray-300">
                    Matched
                  </th>
                  <th className="text-right px-6 py-4 text-sm font-semibold text-gray-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {statements.map((statement) => (
                  <tr key={statement.id} className="hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-white font-medium">{statement.fileName}</div>
                      <div className="text-sm text-gray-400">
                        {formatFileSize(statement.fileSize)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {formatDate(statement.uploadedAt)}
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(statement.processingStatus)}</td>
                    <td className="px-6 py-4 text-center text-white font-semibold">
                      {statement.subscriptionsFound || 0}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-green-500 font-semibold">
                        {statement.subscriptionsCreated || 0}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-blue-500 font-semibold">
                        {statement.subscriptionsMatched || 0}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2 justify-end">
                        {statement.processingStatus === ProcessingStatus.COMPLETED && (
                          <Link
                            href={`/dashboard/bank-statements/${statement.id}/results`}
                            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm"
                          >
                            View Results
                          </Link>
                        )}
                        {statement.processingStatus === ProcessingStatus.PENDING && (
                          <button
                            onClick={() => handleReprocess(statement.id)}
                            className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-sm"
                          >
                            Process
                          </button>
                        )}
                        {statement.processingStatus === ProcessingStatus.FAILED && (
                          <button
                            onClick={() => handleReprocess(statement.id)}
                            className="px-3 py-1 bg-yellow-600 text-white rounded hover:bg-yellow-700 transition-colors text-sm"
                          >
                            Retry
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(statement.id)}
                          disabled={deletingId === statement.id}
                          className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 disabled:bg-red-800 disabled:cursor-not-allowed transition-colors text-sm"
                        >
                          {deletingId === statement.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
