import React from 'react';

interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const GlassPanel: React.FC<GlassPanelProps> = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`glass-panel rounded-xl text-slate-100 p-4 transition-all duration-300 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
