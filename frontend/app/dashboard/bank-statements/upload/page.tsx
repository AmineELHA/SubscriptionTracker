'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { bankStatementService } from '@/lib/bank-statement-service';
import { BankStatement, ProcessingStatus } from '@/types/bank-statement';

export default function UploadBankStatementPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [uploadedStatement, setUploadedStatement] = useState<BankStatement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File): string | null => {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];

    if (!allowedTypes.includes(file.type)) {
      return 'Only PNG, JPG, and PDF files are allowed';
    }

    if (file.size > maxSize) {
      return 'File size must be less than 10MB';
    }

    return null;
  };

  const handleFileSelect = (selectedFile: File) => {
    const validationError = validateFile(selectedFile);
    if (validationError) {
      setError(validationError);
      return;
    }

    setFile(selectedFile);
    setError(null);

    // Create preview for images
    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleFileSelect(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const statement = await bankStatementService.upload(file);
      setUploadedStatement(statement);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleProcess = async () => {
    if (!uploadedStatement) return;

    setProcessing(true);
    setError(null);

    try {
      const result = await bankStatementService.process(uploadedStatement.id);
      // Redirect to results page
      router.push(`/dashboard/bank-statements/${result.statementId}/results`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to process statement');
      setProcessing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setUploadedStatement(null);
    setError(null);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Upload Bank Statement</h1>
          <p className="text-gray-400 mt-2">
            Upload a bank statement to automatically detect and add subscriptions
          </p>
        </div>
        <Link
          href="/dashboard/bank-statements"
          className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          View History
        </Link>
      </div>

      {error && (
        <div className="mb-6 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {!uploadedStatement ? (
        <div className="bg-gray-800 rounded-lg p-8">
          <div
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
              isDragging
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-gray-600 hover:border-gray-500'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {!file ? (
              <div>
                <div className="text-6xl mb-4">📄</div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Drop your bank statement here
                </h3>
                <p className="text-gray-400 mb-4">
                  or click to browse (PNG, JPG, PDF - Max 10MB)
                </p>
                <label className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-colors">
                  Choose File
                  <input
                    type="file"
                    className="hidden"
                    accept="image/png,image/jpeg,image/jpg,application/pdf"
                    onChange={handleFileInputChange}
                  />
                </label>
              </div>
            ) : (
              <div>
                {preview && (
                  <img
                    src={preview}
                    alt="Preview"
                    className="max-w-md max-h-64 mx-auto mb-4 rounded-lg border border-gray-600"
                  />
                )}
                <div className="text-white mb-4">
                  <div className="font-semibold">{file.name}</div>
                  <div className="text-sm text-gray-400">{formatFileSize(file.size)}</div>
                </div>
                <div className="flex gap-4 justify-center">
                  <button
                    onClick={handleUpload}
                    disabled={uploading}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors"
                  >
                    {uploading ? 'Uploading...' : 'Upload'}
                  </button>
                  <button
                    onClick={handleReset}
                    disabled={uploading}
                    className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:bg-gray-800 disabled:cursor-not-allowed transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="bg-gray-700/50 rounded-lg p-6">
              <div className="text-3xl mb-2">📸</div>
              <h4 className="font-semibold text-white mb-1">Upload</h4>
              <p className="text-sm text-gray-400">
                Upload a screenshot or PDF of your bank statement
              </p>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-6">
              <div className="text-3xl mb-2">🤖</div>
              <h4 className="font-semibold text-white mb-1">AI Processing</h4>
              <p className="text-sm text-gray-400">
                Our AI extracts subscription information automatically
              </p>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-6">
              <div className="text-3xl mb-2">✅</div>
              <h4 className="font-semibold text-white mb-1">Auto-Add</h4>
              <p className="text-sm text-gray-400">
                Subscriptions are added to your tracker automatically
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gray-800 rounded-lg p-8">
          <div className="text-center mb-6">
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-bold text-white mb-2">Upload Successful!</h2>
            <p className="text-gray-400">
              Your bank statement has been uploaded. Process it now to extract subscriptions.
            </p>
          </div>

          <div className="bg-gray-700/50 rounded-lg p-6 mb-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-400">File Name:</span>
                <div className="text-white font-medium">{uploadedStatement.fileName}</div>
              </div>
              <div>
                <span className="text-gray-400">File Size:</span>
                <div className="text-white font-medium">
                  {formatFileSize(uploadedStatement.fileSize)}
                </div>
              </div>
              <div>
                <span className="text-gray-400">Uploaded:</span>
                <div className="text-white font-medium">
                  {new Date(uploadedStatement.uploadedAt).toLocaleString()}
                </div>
              </div>
              <div>
                <span className="text-gray-400">Status:</span>
                <div>
                  <span className="inline-block px-3 py-1 bg-yellow-500/20 text-yellow-500 rounded-full text-xs font-semibold">
                    {uploadedStatement.processingStatus}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <button
              onClick={handleProcess}
              disabled={processing}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors font-semibold"
            >
              {processing ? 'Processing...' : 'Process with AI'}
            </button>
            <button
              onClick={handleReset}
              disabled={processing}
              className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:bg-gray-800 disabled:cursor-not-allowed transition-colors"
            >
              Upload Another
            </button>
          </div>

          {processing && (
            <div className="mt-6 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
              <p className="text-gray-400 mt-2">
                Processing your bank statement with AI... This may take 10-30 seconds.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
