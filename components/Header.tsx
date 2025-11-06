
import React from 'react';
import { SchoolLogo } from './icons/SchoolLogo';

const Header: React.FC = () => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-md">
      <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <SchoolLogo className="h-10 w-10" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            DALIMSS Fee Bot Admin
          </h1>
        </div>
      </div>
    </header>
  );
};

export default Header;