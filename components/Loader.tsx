import React from 'react';

interface LoaderProps {
  total?: number;
  completed?: number;
  currentFile?: string | null;
}

const Loader: React.FC<LoaderProps> = ({ total = 0, completed = 0, currentFile }) => {
  const showProgress = total > 1;
  const progressPercentage = total > 0 ? (completed / total) * 100 : 0;

  return (
    <div className="flex flex-col items-center justify-center p-8 w-full max-w-md mx-auto">
      <div className="w-12 h-12 rounded-full animate-spin border-4 border-solid border-indigo-500 border-t-transparent"></div>
      
      {showProgress ? (
        <div className="w-full text-center mt-4">
          <p className="text-lg font-medium text-gray-300">
            Processing file {Math.min(completed + 1, total)} of {total}
          </p>
          <p className="mt-1 text-sm text-gray-400 truncate w-full" title={currentFile || ''}>
            {currentFile || '...'}
          </p>
          <div className="w-full bg-gray-700 rounded-full h-2.5 mt-4" role="progressbar" aria-valuenow={progressPercentage} aria-valuemin={0} aria-valuemax={100}>
            <div 
              className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300 ease-out" 
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>
      ) : (
        <>
          <p className="mt-4 text-lg font-medium text-gray-300">Analyzing statement...</p>
          <p className="text-sm text-gray-500">This may take a moment for multi-page documents.</p>
        </>
      )}
    </div>
  );
};

export default Loader;
