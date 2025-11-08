import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center">
      <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
        Bank Statement OCR
      </h1>
      <p className="mt-3 text-lg text-gray-400 max-w-2xl mx-auto">
        Upload bank statements (PDF or image), and let AI extract your transactions into a clean, copyable CSV format.
      </p>
    </header>
  );
};

export default Header;