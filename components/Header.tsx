
import React from 'react';
import { Activity, RefreshCcw } from 'lucide-react';

interface HeaderProps {
  onReset: () => void;
}

const Header: React.FC<HeaderProps> = ({ onReset }) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={onReset}>
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
            MediGem
          </h1>
        </div>
        
        <nav className="flex items-center space-x-6">
          <button 
            onClick={onReset}
            className="flex items-center space-x-1.5 text-slate-600 hover:text-blue-600 font-medium transition-colors"
          >
            <RefreshCcw className="w-4 h-4" />
            <span>New Analysis</span>
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
