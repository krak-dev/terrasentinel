import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useAlertStore } from '../store/alertStore';

export default function TopCommandBar() {
  const location = useLocation();
  const { alerts } = useAlertStore();

  const getScreenName = () => {
    switch (location.pathname) {
      case '/': return 'HUB COMMAND';
      case '/hub': return 'HUB COMMAND';
      case '/forensics': return 'FORENSICS';
      case '/vitals': return 'VITALS';
      case '/tactical': return 'TACTICAL';
      default: return 'UNKNOWN';
    }
  };

  const navLinks = [
    { path: '/hub', label: 'HUB' },
    { path: '/vitals', label: 'VITALS' },
    { path: '/tactical', label: 'TACTICAL' },
    { path: '/forensics', label: 'FORENSICS' }
  ];

  return (
    <div className="w-full" style={{ backgroundColor: '#0D0D12', borderBottom: '1px solid rgba(0, 255, 224, 0.3)', zIndex: 100 }}>
      {/* Top Bar row */}
      <div className="flex justify-between items-center px-6 py-4">
        {/* Left */}
        <div className="flex items-center gap-4 pointer-events-auto">
          <Link to="/" className="text-white/50 hover:text-[#00FFE0] transition-colors p-1" title="Return to Core Identity">
            <ChevronLeft size={24} />
          </Link>
          <div className="text-[#00FFE0] font-mono text-xl tracking-[0.2em] font-black">
            TERRASENTINEL
          </div>
        </div>
        
        {/* Center */}
        <div className="text-white font-mono text-sm tracking-widest uppercase">
          {getScreenName()}
        </div>
        
        {/* Right */}
        <div className="flex items-center gap-6 pointer-events-auto">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-white/50 uppercase tracking-widest">Active Alerts</span>
            <div className={`px-2 py-0.5 rounded text-xs font-bold ${alerts.length > 0 ? 'bg-red-500 text-white' : 'bg-gray-800 text-gray-500'}`}>
              {alerts.length}
            </div>
          </div>
        </div>
      </div>

      {/* Nav row */}
      <div className="flex w-full px-0 pb-0 pt-0 pointer-events-auto border-t border-white/5">
        {navLinks.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex-1 text-center text-xs font-mono tracking-[0.3em] uppercase py-3 transition-all ${
                isActive 
                  ? 'text-[#00FFE0] border-b-2 border-[#00FFE0] font-bold bg-[#00FFE0]/5 drop-shadow-[0_0_8px_rgba(0,255,224,0.5)]' 
                  : 'text-white/40 hover:text-white/80 hover:bg-white/5 border-b-2 border-transparent'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
