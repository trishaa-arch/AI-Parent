import { ReactNode } from 'react';
import Card from './Card';

interface ChartWrapperProps {
  title: string;
  children: ReactNode;
  subtitle?: string;
}

export default function ChartWrapper({ title, children, subtitle }: ChartWrapperProps) {
  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {children}
    </Card>
  );
}
