import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-gray-200 py-3 px-4 flex items-center justify-between shadow-sm">
      <div className="flex items-center">
        <h1 className="text-xl font-medium text-gray-900">Unit Configurator</h1>
      </div>
      <div className="flex items-center space-x-4">
        <button className="px-3 py-1.5 bg-blue-500 text-white rounded-md shadow-sm hover:bg-blue-600 transition">
          New Project
        </button>
        <button className="px-3 py-1.5 bg-white border border-gray-300 text-gray-700 rounded-md shadow-sm hover:bg-gray-50 transition">
          Help
        </button>
      </div>
    </header>
  );
};

export default Header;
