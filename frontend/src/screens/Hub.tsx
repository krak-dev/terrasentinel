import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Map, { NavigationControl } from 'react-map-gl/maplibre';
import { DeckGL } from '@deck.gl/react';
import { ScatterplotLayer } from '@deck.gl/layers';
import { Activity, Shield, AlertTriangle, Zap, Terminal, Globe, List, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Types ---
interface AnomalyPayload {
  risk_score: number;
  confidence_metric: number;
  verified_cause: string;
  intervention_steps: string[];
  chain_of_thought: string;
  anomaly_id: string;
  coordinates: [number, number];
  severity: 'low' | 'medium' | 'high' | 'critical';
}

// --- Constants ---
const INITIAL_VIEW_STATE = {
  longitude: 1.5,
  latitude: 12.5,
  zoom: 4,
  pitch: 30,
  bearing: 0
};

const MAP_STYLE = 'https://tiles.openfreemap.org/styles/dark';

const SEVERITY_COLORS: Record<string, [number, number, number]> = {
  low: [0, 255, 224],      // Cyan
  medium: [255, 255, 0],   // Yellow
  high: [255, 0, 170],     // Magenta
  critical: [255, 0, 0]    // Red
};

import { useAlertStore } from '../store/alertStore';

export default function Hub() {
  const [viewState, setViewState] = useState(INITIAL_VIEW_STATE);
  const { alerts, activeAlert, demoMode, addAlert, setActiveAlert, setDemoMode } = useAlertStore();
  const [chatLog, setChatLog] = useState<string[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  const streamChat = useCallback((text: string) => {
    setIsStreaming(true);
    const lines = text.split('. ');
    setChatLog([]);
    lines.forEach((line, index) => {
      setTimeout(() => {
        setChatLog(prev => [...prev, line.trim() + (index < lines.length - 1 ? '.' : '')]);
        if (index === lines.length - 1) setIsStreaming(false);
      }, index * 400);
    });
  }, []);

  // --- WebSocket Connection ---
  useEffect(() => {
    const ws = new WebSocket(`ws://${window.location.hostname}:8000/ws/anomalies`);
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.event === 'anomaly_detected') {
        const payload = data.final_payload as any;
        addAlert(payload);
        
        // Auto-select and fly if it's high severity
        if (payload.severity === 'critical' || payload.severity === 'high') {
          setActiveAlert(payload);
          setViewState(prev => ({
            ...prev,
            longitude: payload.coordinates[1],
            latitude: payload.coordinates[0],
            zoom: 6,
            transitionDuration: 1500
          }));
        }
        
        streamChat(data.chain_of_thought_stream);
      }
    };

    return () => ws.close();
  }, [streamChat, addAlert, setActiveAlert]);

  // No local demoMode toggle needed, it's synced via store, but we can call API 
  // Let the store handle value, but we need to watch it to call API or call API in a useEffect?
  // Let's watch demoMode and call API:
  useEffect(() => {
    fetch(`http://${window.location.hostname}:8000/demo-mode?enabled=${demoMode}`, { method: 'POST' }).catch(() => {});
  }, [demoMode]);

  const layers = useMemo(() => [
    new ScatterplotLayer<AnomalyPayload>({
      id: 'anomalies-layer',
      data: alerts,
      getPosition: (d: any) => [d.coordinates[1], d.coordinates[0]],
      getFillColor: (d: any) => SEVERITY_COLORS[d.severity] || [0, 255, 224],
      getRadius: (d: any) => (d.severity === 'critical' ? 40000 : 25000),
      opacity: 0.9,
      pickable: true,
      onClick: ({ object }) => setActiveAlert(object as any),
      updateTriggers: { getFillColor: [alerts] }
    })
  ], [alerts, setActiveAlert]);

  return (
    <div className="relative w-full h-full bg-[#0D0D12] overflow-hidden select-none scanlines">
      {/* MAP LAYER */}
      <DeckGL
        initialViewState={viewState}
        onViewStateChange={({ viewState }: { viewState: typeof INITIAL_VIEW_STATE }) => setViewState(viewState)}
        controller={true}
        layers={layers}
      >
        <Map mapStyle={MAP_STYLE}>
          <NavigationControl position="bottom-left" />
        </Map>
      </DeckGL>

      {/* LEFT PANEL: ACTIVE WATCHER */}
      <motion.div 
        initial={{ x: -400 }}
        animate={{ x: 0 }}
        className="absolute left-6 top-32 bottom-32 w-80 z-30 glass glass-cyan rounded-3xl overflow-hidden flex flex-col"
      >
        <div className="p-5 border-b border-white/10 bg-white/5 flex items-center justify-between">
          <h2 className="text-xs font-black tracking-widest uppercase flex items-center gap-2 text-neon-cyan">
            <List size={14} /> Alert Queue
          </h2>
          <span className="text-[10px] font-mono text-gray-400">{alerts.length} ACTIVE</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {alerts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-30 text-center p-8">
              <Globe className="w-12 h-12 mb-4 animate-spin-slow" />
              <p className="text-xs font-mono">SCANNING TERRAIN FOR ANOMALIES...</p>
            </div>
          ) : (
            alerts.map((a) => (
              <motion.div
                key={a.anomaly_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setActiveAlert(a as any)}
                className={`p-4 rounded-2xl cursor-pointer transition-all border ${
                  activeAlert?.anomaly_id === a.anomaly_id
                  ? 'bg-neon-cyan/20 border-neon-cyan' 
                  : 'bg-white/5 border-white/5 hover:border-white/20'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                   <div className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                      a.severity === 'critical' ? 'bg-red-500 text-white' :
                      a.severity === 'high' ? 'bg-neon-magenta text-white' :
                      'bg-neon-cyan text-black'
                   }`}>
                     {a.severity}
                   </div>
                   <span className="text-[9px] font-mono text-gray-500">RISK: {a.risk_score}%</span>
                </div>
                <div className="text-xs font-bold text-white truncate">{a.verified_cause}</div>
                <div className="text-[9px] font-mono text-gray-500 mt-1 flex items-center gap-1">
                  <div className="w-1 h-1 rounded-full bg-neon-cyan" />
                  {a.coordinates[0].toFixed(2)}, {a.coordinates[1].toFixed(2)}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>

      {/* RIGHT PANEL: CAUSAL REASONER */}
      <motion.div 
        initial={{ x: 400 }}
        animate={{ x: 0 }}
        className="absolute right-6 top-32 bottom-32 w-96 z-30 glass glass-magenta rounded-3xl overflow-hidden flex flex-col"
      >
        <div className="p-5 border-b border-white/10 bg-white/5 flex items-center justify-between">
          <h2 className="text-xs font-black tracking-widest uppercase flex items-center gap-2 text-neon-magenta">
            <Terminal size={14} /> Reasoner Stream
          </h2>
          {isStreaming && <div className="text-[9px] text-neon-green animate-pulse">PROCESSING...</div>}
        </div>
        <div className="flex-1 overflow-y-auto p-5 font-mono text-xs space-y-4">
          <AnimatePresence>
            {chatLog.length === 0 ? (
              <div className="text-gray-500 opacity-40">Awaiting detection signal...</div>
            ) : (
              chatLog.map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex gap-3"
                >
                  <span className="text-neon-magenta shrink-0 select-none">›</span>
                  <span className="text-gray-200 leading-relaxed">{line}</span>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* BOTTOM CENTER: DETAILED INTERVENTION CARD */}
      <AnimatePresence>
        {activeAlert && (
          <motion.div
            initial={{ y: 200, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 200, opacity: 0 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[600px] z-40"
          >
            <div className={`glass p-8 rounded-[40px] border-t-8 shadow-2xl ${
              activeAlert.severity === 'critical' ? 'border-red-500' :
              activeAlert.severity === 'high' ? 'border-neon-magenta' :
              'border-neon-cyan'
            }`}>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Causal Verification Active</div>
                  <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">
                    {activeAlert.verified_cause}
                  </h2>
                </div>
                <button 
                  onClick={() => setActiveAlert(null)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/40 hover:text-white"
                >
                   <ChevronRight className="rotate-90" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-6 mb-8">
                <div className="bg-black/40 p-4 rounded-3xl border border-white/5">
                  <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Threat Score</div>
                  <div className={`text-3xl font-black ${
                    activeAlert.risk_score > 75 ? 'text-red-500' : 'text-neon-magenta'
                  }`}>{activeAlert.risk_score}%</div>
                </div>
                <div className="bg-black/40 p-4 rounded-3xl border border-white/5">
                  <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Confidence</div>
                  <div className="text-3xl font-black text-neon-green">
                    {Math.round(activeAlert.confidence_metric * 100)}%
                  </div>
                </div>
                <div className="bg-black/40 p-4 rounded-3xl border border-white/5">
                  <div className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Response Phase</div>
                  <div className="text-xl font-bold text-white uppercase mt-1">
                    {activeAlert.severity === 'critical' ? 'Urgent' : 'Pre-emptive'}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-[10px] font-bold text-neon-cyan tracking-[0.2em] uppercase mb-4 flex items-center gap-3">
                  <Shield size={14} /> Strategic Intervention Protocols
                </h3>
                <div className="grid grid-cols-1 gap-3">
                   {activeAlert.intervention_steps.map((step: any, i: any) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="px-5 py-3 bg-white/5 rounded-2xl border border-white/5 text-sm text-gray-300 flex items-center gap-4 transition-all hover:bg-white/10"
                    >
                      <span className="text-neon-cyan font-black text-xs">{String(i+1).padStart(2, '0')}</span>
                      {step}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
