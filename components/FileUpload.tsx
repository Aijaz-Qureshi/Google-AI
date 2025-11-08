import React, { useCallback, useState } from 'react';
import { UploadCloud, FileText, CheckCircle } from './icons';

interface FileUploadProps {
  onFileChange: (files: File[]) => void;
  files: File[];
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileChange, files }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileChange(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileChange(Array.from(e.target.files));
    }
  };

  const borderColor = isDragging ? 'border-indigo-500' : 'border-gray-600';
  const bgColor = isDragging ? 'bg-gray-700/50' : 'bg-gray-800';

  return (
    <div className="w-full max-w-lg">
      <label
        htmlFor="file-upload"
        className={`relative block w-full rounded-lg border-2 ${borderColor} border-dashed p-12 text-center hover:border-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 ease-in-out cursor-pointer ${bgColor}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          id="file-upload"
          name="file-upload"
          type="file"
          className="sr-only"
          accept="image/png, image/jpeg, application/pdf"
          onChange={handleFileSelect}
          multiple
        />
        {files.length > 0 ? (
          <div className="flex flex-col items-center text-green-400">
            <CheckCircle className="h-12 w-12" />
            <span className="mt-2 block text-sm font-medium text-gray-300">
              {files.length} {files.length === 1 ? 'File' : 'Files'} Selected
            </span>
             <span className="mt-1 text-xs text-gray-500">
              Click 'Analyze Statement' to process.
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <UploadCloud className="mx-auto h-12 w-12 text-gray-500" />
            <span className="mt-2 block text-sm font-medium text-gray-300">
              Drag & Drop files or <span className="text-indigo-400 font-semibold">Browse</span>
            </span>
            <p className="mt-1 text-xs text-gray-500">PDF, PNG, or JPG files</p>
          </div>
        )}
      </label>
    </div>
  );
};

export default FileUpload;