import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAlertStore } from '../store/alertStore';
import Map, { Marker } from 'react-map-gl/maplibre';
import { DeckGL } from '@deck.gl/react';
import { ScatterplotLayer } from '@deck.gl/layers';

export default function Tactical() {
  const [assets, setAssets] = useState<{rangers: any[], drones: any[]}>({ rangers: [], drones: [] });
  const { activeAlert } = useAlertStore();
  const [viewState, setViewState] = useState({ longitude: 1.5, latitude: 12.5, zoom: 5, pitch: 0, bearing: 0 });

  useEffect(() => {
    fetch(`http://${window.location.hostname}:8000/api/tactical-assets`)
      .then(r => r.json())
      .then(data => setAssets(data))
      .catch(() => {});
      
    const interval = setInterval(() => {
      setAssets(prev => ({
        rangers: prev.rangers.map(r => ({ ...r, lat: r.lat + (Math.random() - 0.5)*0.02, lng: r.lng + (Math.random() - 0.5)*0.02 })),
        drones: prev.drones.map(d => ({ ...d, lat: d.lat + (Math.random() - 0.5)*0.03, lng: d.lng + (Math.random() - 0.5)*0.03 })),
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const layers = useMemo(() => {
    const list = [];
    if (activeAlert) {
      list.push(new ScatterplotLayer({
        id: 'alert-zone',
        data: [activeAlert],
        getPosition: d => [d.coordinates[1], d.coordinates[0]],
        getFillColor: [255, 0, 0, 100],
        getRadius: 50000
      }));
    }
    return list;
  }, [assets, activeAlert]);

  return (
    <div className="w-full h-full flex bg-[#0D0D12]">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="w-[70%] relative">
        <DeckGL initialViewState={viewState} onViewStateChange={({ viewState }: any) => setViewState(viewState)} controller={true} layers={layers}>
          <Map mapStyle="https://tiles.openfreemap.org/styles/dark">
            {assets.rangers.map(r => (
              <Marker key={r.id} longitude={r.lng} latitude={r.lat}>
                <div 
                  className={`w-0 h-0 border-l-[8px] border-r-[8px] border-b-[14px] border-l-transparent border-r-transparent border-b-[#00FFE0] cursor-pointer hover:scale-125 transition-transform ${r.status !== 'active' ? 'opacity-40 grayscale' : ''}`} 
                  style={{ filter: r.status === 'active' ? 'drop-shadow(0 0 6px rgba(0, 255, 224, 0.8))' : 'none' }}
                  title={`${r.name} (${r.status})`} 
                />
              </Marker>
            ))}
            {assets.drones.map(d => (
              <Marker key={d.id} longitude={d.lng} latitude={d.lat}>
                <div 
                  className={`w-3 h-3 bg-yellow-400 rotate-45 border border-yellow-200 cursor-pointer hover:scale-125 transition-transform ${d.status !== 'airborne' ? 'opacity-40 grayscale' : ''}`} 
                  style={{ filter: d.status === 'airborne' ? 'drop-shadow(0 0 6px rgba(255, 255, 0, 0.8))' : 'none' }}
                  title={`${d.name} (${d.status})`} 
                />
              </Marker>
            ))}
          </Map>
        </DeckGL>
      </motion.div>
      
      <motion.div 
        initial={{ x: 40 }} animate={{ x: 0 }} transition={{ duration: 0.4 }}
        className="w-[30%] border-l border-[#00FFE0]/30 flex flex-col p-6 overflow-y-auto"
      >
        <h2 className="text-[#00FFE0] font-mono font-bold tracking-widest uppercase mb-8">MISSION PROTOCOL</h2>
        
        {activeAlert ? (
          <div className="flex-1 space-y-6">
            <div>
              <div className="text-[10px] text-gray-500 font-mono mb-1">OBJECTIVE</div>
              <div className="text-white text-xl font-black uppercase text-[#FF00AA]">{activeAlert.verified_cause}</div>
            </div>
            
            <div className="flex gap-4">
              <div className="px-3 py-1 bg-red-500/20 border border-red-500 text-red-500 text-xs font-bold uppercase">{activeAlert.severity}</div>
              <div className="px-3 py-1 bg-[#00FFE0]/20 border border-[#00FFE0] text-[#00FFE0] text-xs font-bold font-mono">RISK {activeAlert.risk_score}</div>
            </div>
            
            <div className="space-y-3 mt-4">
              {activeAlert.intervention_steps.map((step: string, i: number) => (
                <div key={i} className="bg-white/5 border-l-2 border-yellow-500 p-4 font-mono text-xs text-gray-300">
                  <span className="text-yellow-500 font-bold mr-2">{String(i+1).padStart(2, '0')}</span>
                  {step}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-white/30 font-mono text-sm tracking-widest text-center">
            AWAITING DEPLOYMENT ORDERS
          </div>
        )}
        
        <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 gap-4">
           <div>
             <div className="text-[10px] text-gray-500 uppercase flex justify-between">
                <span>Rangers Active</span>
                <span className="text-white/40">{assets.rangers.filter(r => r.status !== 'active').length} Standby</span>
             </div>
             <div className="text-[#00FFE0] font-mono text-xl">{assets.rangers.filter(r => r.status === 'active').length}</div>
           </div>
           <div>
             <div className="text-[10px] text-gray-500 uppercase flex justify-between">
                <span>Drones Airborne</span>
                <span className="text-white/40">{assets.drones.filter(d => d.status !== 'airborne').length} Charging</span>
             </div>
             <div className="text-yellow-500 font-mono text-xl">{assets.drones.filter(d => d.status === 'airborne').length}</div>
           </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10">
           <h3 className="text-white/50 font-mono text-xs uppercase tracking-widest mb-4">Tactical Operations</h3>
           <div className="grid grid-cols-1 gap-3">
             <button className="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-mono text-xs py-3 rounded-xl transition-all flex justify-between px-5 items-center group">
                DISPATCH VERIFICATION DRONE
                <span className="text-[#00FFE0] opacity-0 group-hover:opacity-100 transition-opacity">→</span>
             </button>
             <button className="bg-[#FF00AA]/10 hover:bg-[#FF00AA]/20 border border-[#FF00AA]/30 text-[#FF00AA] font-mono text-xs py-3 rounded-xl transition-all flex justify-between px-5 items-center group">
                ALERT LOCAL AUTHORITIES
                <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
             </button>
             <button className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-500 font-mono text-xs py-3 rounded-xl transition-all flex justify-between px-5 items-center group">
                DEPLOY GROUND PATROL
                <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
             </button>
           </div>
        </div>
      </motion.div>
    </div>
  );
}
