import React from 'react';
import { clsx } from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className, padding = true }) => (
  <div
    className={clsx(
      'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm',
      padding && 'p-6',
      className,
    )}
  >
    {children}
  </div>
);

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: number;
  description?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon, trend, description }) => (
  <Card className="flex items-center justify-between hover:shadow-md transition-shadow">
    <div>
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{value}</h3>
      {trend !== undefined && (
        <p className={clsx('text-xs font-medium mt-1.5', trend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
          {trend >= 0 ? '+' : ''}{trend}% from last month
        </p>
      )}
      {description && <p className="text-xs text-gray-400 mt-1">{description}</p>}
    </div>
    <div className="w-12 h-12 rounded-full bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-600 dark:text-primary-400 shrink-0">
      {icon}
    </div>
  </Card>
);
