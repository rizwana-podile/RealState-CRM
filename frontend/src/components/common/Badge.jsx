import React from 'react';
import { getStatusBadgeClass } from '../../utils/formatters';

export const Badge = ({ children, status, className = '' }) => {
  const badgeClass = getStatusBadgeClass(status || children);

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeClass} ${className}`}
    >
      {children || status}
    </span>
  );
};