import { ChevronDown } from 'lucide-react';
import { useChild } from '../context/ChildContext';

interface HeaderProps {
  title: string;
}

export default function Header({ title }: HeaderProps) {
  const { selectedChildId } = useChild();

  return (
    <div className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center">
      <h2 className="text-2xl font-bold text-gray-800">{title}</h2>

      {selectedChildId && (
        <div className="flex items-center space-x-3 bg-blue-50 px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors">
          <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 font-bold text-lg">
            👦
          </div>
          <div>
            <p className="font-semibold text-gray-800">Child Monitored</p>
            <p className="text-xs text-gray-500">Active monitoring</p>
          </div>
          <ChevronDown size={18} className="text-gray-600" />
        </div>
      )}
    </div>
  );
}