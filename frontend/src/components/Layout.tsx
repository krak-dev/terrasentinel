import React from 'react';
import TopCommandBar from './TopCommandBar';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen w-screen bg-[#0D0D12] overflow-hidden flex flex-col font-sans">
      <div className="shrink-0 z-50 w-full relative">
        <TopCommandBar />
      </div>
      <div className="flex-1 relative w-full h-full overflow-hidden">
        {children}
      </div>
    </div>
  );
}
