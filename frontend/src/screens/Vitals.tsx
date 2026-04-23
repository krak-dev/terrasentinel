import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAlertStore } from '../store/alertStore';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Vitals() {
  const [telemetry, setTelemetry] = useState<any[]>([]);
  const { activeAlert } = useAlertStore();

  useEffect(() => {
    fetch(`http://${window.location.hostname}:8000/api/telemetry-events?limit=20`)
      .then(r => r.json())
      .then(data => {
        if (data && data.length > 0) {
          setTelemetry(data);
        } else {
          // Fallback mock data if DB is empty
          const fallback = Array.from({length: 10}).map((_, i) => ({
            timestamp: new Date(Date.now() - (10 - i) * 60000).toISOString(),
            lat: 7.432 + Math.random()*0.01,
            lng: 1.872 + Math.random()*0.01,
            audio_anomaly_score: 0.2 + Math.random() * 0.7,
            ndvi_delta: -0.1 - Math.random() * 0.4,
            species_flag: i % 3 === 0 ? "Loxodonta africana" : "Panthera leo",
            brightness: 300 + Math.random() * 50,
            frp: 10 + Math.random() * 40,
            confidence: "high"
          }));
          setTelemetry(fallback);
        }
      })
      .catch(() => {});
  }, []);

  const uniqueSpecies = Array.from(new Set(telemetry.map(t => t.species_flag).filter(Boolean)));

  const ChartCard = ({ title, description, dataKey, color, delay }: any) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-[#0D0D12] border border-[#00FFE0]/30 rounded-2xl p-6 backdrop-blur"
    >
      <div className="mb-4 flex flex-col gap-1">
        <h3 className="text-white/70 font-mono text-sm uppercase font-bold">{title}</h3>
        <p className="text-white/50 text-xs font-sans leading-relaxed">{description}</p>
      </div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={telemetry}>
            <XAxis dataKey="timestamp" hide />
            <YAxis stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }} />
            <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );

  return (
    <div className="w-full h-full bg-[#0D0D12] overflow-y-auto p-8 grid md:grid-cols-2 gap-8">
      <div className="space-y-8">
        <ChartCard 
          title="Vegetation Health Drop" 
          description="Monitors sudden loss of plant life. Sharp plummets indicate massive clearing (like illegal logging) or rapid wildfire spread."
          dataKey="ndvi_delta" color="#39FF14" delay={0.1} />
        <ChartCard 
          title="Unnatural Audio Detection" 
          description="Spikes indicate loud, unnatural sound anomalies picked up by field microphones—such as chainsaws, gunshots, or heavy vehicles."
          dataKey="audio_anomaly_score" color="#00FFE0" delay={0.2} />
        <ChartCard 
          title="Heat Extent & Intensity" 
          description="Measures thermal energy emitted from the ground. High peaks mean an intense, potentially out-of-control wildfire or industrial burn."
          dataKey="frp" color="#FF2D2D" delay={0.3} />
      </div>
      
      <div className="space-y-8 flex flex-col">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="border border-[#FF00AA]/30 bg-black/40 rounded-2xl p-8 backdrop-blur"
        >
          <div className="mb-5">
            <h3 className="text-[#FF00AA] font-mono text-sm uppercase font-bold tracking-widest">Agent 2 Hypothesis</h3>
            <p className="text-white/50 text-xs font-sans mt-2 leading-relaxed">The AI's immediate analysis of the situation based on combining the three live data feeds above.</p>
          </div>
          {activeAlert ? (
            <div>
              <h4 className="text-white text-xl font-black uppercase italic mb-2">{activeAlert.verified_cause}</h4>
              <p className="text-gray-400 font-mono text-sm leading-relaxed whitespace-pre-wrap">{activeAlert.chain_of_thought}</p>
            </div>
          ) : (
            <div className="text-white/30 italic">Awaiting ecological synthesis...</div>
          )}
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="border border-[#00FFE0]/20 rounded-2xl p-6"
        >
          <div className="mb-5">
            <h3 className="text-[#00FFE0] font-mono text-sm uppercase font-bold tracking-widest">Endangered Species Registry</h3>
            <p className="text-white/50 text-xs font-sans mt-2 leading-relaxed">List of local threatened wildlife currently in the path of the anomaly that may need rescue.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {uniqueSpecies.length > 0 ? uniqueSpecies.map((species, i) => (
              <span key={i} className="px-3 py-1 bg-[#00FFE0]/20 border border-[#00FFE0] text-[#00FFE0] text-xs font-bold uppercase rounded-full">
                {species}
              </span>
            )) : <span className="text-white/30 text-xs text-mono">NO DATA</span>}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
