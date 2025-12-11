import React from 'react';
import { Database, FilterX, CheckCircle } from 'lucide-react';
import { ParseResult } from '../types';

interface StatsProps {
  stats: ParseResult;
}

const Stats: React.FC<StatsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl mx-auto mb-8">
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4">
        <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
          <Database className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm text-slate-500 font-medium">Total Rows Processed</p>
          <p className="text-2xl font-bold text-slate-800">{stats.totalRows}</p>
        </div>
      </div>
      
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4">
        <div className="p-3 bg-green-50 rounded-lg text-green-600">
          <CheckCircle className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm text-slate-500 font-medium">Valid Contacts Found</p>
          <p className="text-2xl font-bold text-slate-800">{stats.valid.length}</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4">
        <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
          <FilterX className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm text-slate-500 font-medium">Empty/Skipped Rows</p>
          <p className="text-2xl font-bold text-slate-800">{stats.skipped}</p>
        </div>
      </div>
    </div>
  );
};

export default Stats;
