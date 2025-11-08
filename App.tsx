import React, { useState, useCallback } from 'react';
import { Transaction } from './types';
import { extractTransactions } from './services/geminiService';
import { fileToImages } from './utils/fileUtils';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import TransactionTable from './components/TransactionTable';
import TransactionSummary from './components/TransactionSummary';
import Loader from './components/Loader';
import { AlertTriangle } from './components/icons';

interface ProgressState {
  total: number;
  completed: number;
  currentFile: string | null;
}

const App: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [progress, setProgress] = useState<ProgressState>({ total: 0, completed: 0, currentFile: null });

  const resetState = () => {
    setFiles([]);
    setTransactions([]);
    setError(null);
    setWarnings([]);
    setIsLoading(false);
    setProgress({ total: 0, completed: 0, currentFile: null });
  };

  const handleFileChange = (selectedFiles: File[]) => {
    if (selectedFiles && selectedFiles.length > 0) {
      resetState();
      setFiles(selectedFiles);
    }
  };

  const handleAnalyze = useCallback(async () => {
    if (files.length === 0) {
      setError('Please select one or more files first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setTransactions([]);
    setWarnings([]);
    setProgress({ total: files.length, completed: 0, currentFile: files[0]?.name || 'Starting...' });

    try {
      const allTransactions: Transaction[] = [];
      const newWarnings: string[] = [];

      for (const [index, file] of files.entries()) {
        setProgress({ total: files.length, completed: index, currentFile: file.name });
        
        const conversionResult = await fileToImages(file);
        const images = conversionResult.images;
        
        if (conversionResult.failedPages.length > 0) {
          newWarnings.push(`Could not process ${conversionResult.failedPages.length} page(s) from "${file.name}". Results may be incomplete.`);
        }

        if (images.length === 0) {
          console.warn(`Could not extract any pages from ${file.name}. Skipping.`);
          // Don't add a user-facing warning if we already warned about failed pages.
          if(conversionResult.failedPages.length === 0) {
              newWarnings.push(`Skipped "${file.name}" as no pages could be processed from it.`);
          }
          continue;
        }

        const extractedData = await extractTransactions(images);
        allTransactions.push(...extractedData);
      }

      setWarnings(newWarnings);
      setProgress(p => ({ ...p, completed: files.length, currentFile: 'Finalizing...' }));

      if (allTransactions.length === 0 && files.length > 0) {
        throw new Error('Could not extract any transactions from the selected files.');
      }
      setTransactions(allTransactions);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during analysis.');
    } finally {
      setIsLoading(false);
    }
  }, [files]);

  const hasResult = transactions.length > 0;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <Header />
        
        <main className="mt-8 bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-2xl p-6 sm:p-8 border border-gray-700">
          {!hasResult && !isLoading && (
            <div className="flex flex-col items-center text-center">
              <FileUpload onFileChange={handleFileChange} files={files} />
              {files.length > 0 && (
                <button
                  onClick={handleAnalyze}
                  disabled={isLoading}
                  className="mt-6 px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 transition-all duration-200 ease-in-out disabled:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  Analyze Statement
                </button>
              )}
            </div>
          )}

          {isLoading && <Loader total={progress.total} completed={progress.completed} currentFile={progress.currentFile} />}

          {error && !isLoading && (
            <div className="text-center">
              <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative flex items-center justify-center space-x-3">
                <AlertTriangle className="h-6 w-6" />
                <span className="font-medium">{error}</span>
              </div>
              <button
                onClick={resetState}
                className="mt-6 px-6 py-2 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-500 transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {hasResult && !isLoading && (
             <div>
                {warnings.length > 0 && (
                  <div className="mb-6 space-y-3">
                    {warnings.map((warning, index) => (
                      <div key={index} className="bg-yellow-900/50 border border-yellow-700 text-yellow-300 px-4 py-3 rounded-lg relative flex items-center space-x-3">
                        <AlertTriangle className="h-6 w-6 flex-shrink-0" />
                        <span className="font-medium">{warning}</span>
                      </div>
                    ))}
                  </div>
                )}
                <TransactionSummary transactions={transactions} />
                <TransactionTable transactions={transactions} />
                <div className="text-center mt-8">
                    <button
                        onClick={resetState}
                        className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 transition-colors"
                    >
                        Analyze Another Statement
                    </button>
                </div>
            </div>
          )}
        </main>

        <footer className="text-center mt-12 text-gray-500 text-sm">
          <p>Powered by Google Gemini. For informational purposes only.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;