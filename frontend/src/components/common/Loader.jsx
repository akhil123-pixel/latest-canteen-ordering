import React from 'react';

export const SkeletonBox = ({ className = '', height = '20px', width = '100%', borderRadius = '8px' }) => {
  return (
    <div 
      className={`animate-pulse bg-gray-200 ${className}`} 
      style={{ height, width, borderRadius }}
    ></div>
  );
};

export const CardSkeleton = () => {
  return (
    <div className="card h-full flex flex-col gap-4">
      <SkeletonBox height="180px" borderRadius="12px" />
      <SkeletonBox height="24px" width="70%" />
      <SkeletonBox height="16px" width="100%" />
      <SkeletonBox height="16px" width="50%" />
      <div className="mt-auto">
        <SkeletonBox height="48px" borderRadius="8px" />
      </div>
    </div>
  );
};
