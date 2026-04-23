import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  Eye,
  Brain,
  Globe,
  TrendingUp,
  Check,
  X,
  Play,
  ArrowRight,
  DollarSign,
  Clock,
  AlertTriangle,
  Zap,
  Activity,
  Radio,
  Leaf
} from 'lucide-react';

// Feature Card Component
interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  delay: number;
  bgClass: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, description, delay, bgClass }) => (
  <motion.div
    className={`${bgClass} rounded-3xl p-8 flex flex-col justify-between min-h-[300px] border border-white/5 shadow-xl`}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay }}
  >
    <div>
      <div className="text-white mb-6">
        {icon}
      </div>
      <h3 className="text-white font-bold text-xl mb-3 leading-tight">{title}</h3>
      <p className="text-white/70 font-sans text-sm leading-relaxed mb-6">{description}</p>
    </div>
    <div className="flex items-center text-white/60 hover:text-white transition-colors cursor-pointer text-sm font-semibold mt-auto">
      Learn more <ArrowRight className="w-4 h-4 ml-1" />
    </div>
  </motion.div>
);

// Use Case Card Component
interface UseCaseCardProps {
  icon: React.ReactNode;
  title: string;
  scenario: string;
  outcome: string;
  delay: number;
}

const UseCaseCard: React.FC<UseCaseCardProps> = ({ icon, title, scenario, outcome, delay }) => (
  <motion.div
    className="bg-[#0D0D12] border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row gap-6 items-start md:items-center relative overflow-hidden"
    initial={{ opacity: 0, x: -20 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay }}
  >
    <div className="flex-shrink-0 w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
      {icon}
    </div>
    <div className="flex-1">
      <h3 className="text-[#00FFE0] font-mono text-lg mb-2">{title}</h3>
      <p className="text-white/70 font-sans text-sm mb-4">{scenario}</p>
      <div className="flex items-center gap-2 bg-[#39FF14]/10 text-[#39FF14] px-4 py-2 rounded-lg text-sm font-mono border border-[#39FF14]/20">
        <Check className="w-4 h-4" />
        <span>{outcome}</span>
      </div>
    </div>
  </motion.div>
);

// Pricing Tier Component
interface PricingTierProps {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  ctaText: string;
  onSelect: () => void;
  delay: number;
}

const PricingTier: React.FC<PricingTierProps> = ({
  name,
  price,
  period,
  description,
  features,
  highlighted,
  ctaText,
  onSelect,
  delay,
}) => (
  <motion.div
    className={`relative rounded-3xl p-8 border ${
      highlighted 
        ? 'bg-[#00FFE0]/5 border-[#00FFE0] shadow-[0_0_30px_rgba(0,255,224,0.15)]' 
        : 'bg-[#0D0D12] border-white/10'
    }`}
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay }}
  >
    {highlighted && (
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#00FFE0] text-black px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest font-mono">
        Strategic Default
      </div>
    )}
    <h3 className="text-2xl font-mono text-white mb-2">{name}</h3>
    <div className="flex items-baseline gap-1 mb-4">
      <span className="text-4xl font-bold text-white">{price}</span>
      {period && <span className="text-white/50">{period}</span>}
    </div>
    <p className="text-white/60 text-sm mb-8">{description}</p>
    <ul className="space-y-4 mb-8">
      {features.map((feature, index) => (
        <li key={index} className="flex items-start gap-3 text-sm text-white/80">
          <Check className="w-5 h-5 text-[#39FF14] shrink-0" />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
    <button 
      className={`w-full py-4 rounded-xl font-mono tracking-widest text-sm transition-all ${
        highlighted 
          ? 'bg-[#00FFE0] text-black hover:bg-white' 
          : 'bg-white/5 text-white hover:bg-white/10 border border-white/10'
      }`}
      onClick={onSelect}
    >
      {ctaText}
    </button>
  </motion.div>
);

export default function Home() {
  const navigate = useNavigate();

  const handleLaunch = () => {
    navigate('/hub');
  };

  const features = [
    {
      icon: <Eye fill="currentColor" stroke="none" className="w-8 h-8" />,
      title: 'Visual Risk Intelligence',
      description: 'Gemini Vision analyzes multi-band satellite imagery to detect illegal logging, deforestation, and unauthorized settlements in real-time.',
      bgClass: 'bg-gradient-to-br from-[#3b0a2c] to-[#12030f]',
    },
    {
      icon: <Zap fill="currentColor" stroke="none" className="w-8 h-8" />,
      title: 'Multi-Agent Reasoner',
      description: '5 specialized AI agents collaborate: Environmental Sentinel, Compliance Manager, Drone Dispatcher, and Crisis Coordinator.',
      bgClass: 'bg-gradient-to-br from-[#0c3131] to-[#041212]',
    },
    {
      icon: <Check className="w-8 h-8" />,
      title: 'Automated Interdiction',
      description: 'Instantly dispatches local Ranger squads or automated drone fleets precisely to the geo-coordinates of the detected anomaly.',
      bgClass: 'bg-gradient-to-br from-[#0f3316] to-[#051408]',
    },
    {
      icon: <Activity className="w-8 h-8" />,
      title: 'Dynamic Threat Calc',
      description: 'Automatically calculates fire spread probability based on wind dynamics, thermal grid strength, and dry-brush density.',
      bgClass: 'bg-gradient-to-br from-[#3d2e0f] to-[#140e03]',
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: 'Planetary Compliance',
      description: 'Automatically scans live regulatory shifts, global sanction lists, and protected border treaties all within Gemini context window.',
      bgClass: 'bg-gradient-to-br from-[#120a3b] to-[#040212]',
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Military-Grade Security',
      description: 'Built with stringent data sovereignty, encrypted at rest, and rigorously audited to protect sensitive biosphere intelligence.',
      bgClass: 'bg-gradient-to-br from-[#3b0a0a] to-[#140202]',
    },
  ];

  const useCases = [
    {
      icon: <AlertTriangle className="w-8 h-8 text-[#c94444]" />,
      title: 'Amazon Deforestation Crisis',
      scenario: 'Canopy sensors detect heavy machinery sounds. Traditional human patrol response: 14+ days.',
      outcome: 'AI identifies logging camp via satellite in 3 min, auto-routes Ranger intercept vector saved 50,000 acres.',
    },
    {
      icon: <Zap className="w-8 h-8 text-[#00FFE0]" />,
      title: 'Wildfire Thermal Event',
      scenario: 'Unusual thermal cluster appears in restricted parkland during high-wind season.',
      outcome: 'Gemini Vision cross-references historical burn paths, alerts local fire crews 6 hours before official detection.',
    },
    {
      icon: <Leaf className="w-8 h-8 text-[#5a9a7a]" />,
      title: 'Endangered Species Protection',
      scenario: 'Movement detected in protected rhino sanctuary coordinates during night hours.',
      outcome: 'Night-vision drone fleet scrambled automatically to illuminate and track poachers, allowing authorities to intervene.',
    },
  ];

  const pricingTiers = [
    {
      name: 'Regional',
      price: '$4,999',
      period: '/month',
      description: 'For national park services and local authorities',
      features: [
        '5,000 sq km satellite monitoring',
        'Gemini-powered risk alerts',
        'Basic acoustic anomaly detection',
        'Ranger dispatch routing',
        'Priority support',
      ],
      ctaText: 'Deploy Regional',
    },
    {
      name: 'Hemisphere',
      price: '$19,999',
      period: '/month',
      description: 'For multi-national NGOs and Federal Agencies',
      features: [
        'Unlimited biosphere monitoring',
        'Visual Risk satellite analysis',
        '5-agent reasoning engine',
        'Real-time drone fleet integration',
        'Dedicated API pipelines',
        '24/7 SLA guarantee',
      ],
      highlighted: true,
      ctaText: 'Start Enterprise Trial',
    },
    {
      name: 'Planetary',
      price: 'Custom',
      description: 'For global environmental alliances',
      features: [
        'Private cloud deployment',
        'Custom defense agent training',
        'Military-grade encryption',
        'Global meteorological intelligence feed',
        'Board-level reporting',
        'Unlimited global coverage',
      ],
      ctaText: 'Contact Command',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0D0D12] overflow-x-hidden selection:bg-[#00FFE0]/30 selection:text-[#00FFE0] pb-20">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-[50vw] h-[50vw] bg-[#00FFE0]/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[40vw] h-[40vw] bg-[#00FFE0]/5 rounded-full blur-[120px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000_10%,transparent_100%)]" />
      </div>

      <div className="relative z-10">
        {/* Navigation / Header */}
        <header className="px-6 py-6 flex justify-between items-center border-b border-white/5">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-[#00FFE0]" />
            <span className="text-[#00FFE0] font-mono text-xl tracking-[0.2em] font-black">
              TERRASENTINEL
            </span>
          </div>
          <button 
            onClick={handleLaunch}
            className="text-sm font-mono text-white/70 hover:text-[#00FFE0] transition-colors"
          >
            LOGIN TO COMMAND HUB
          </button>
        </header>

        {/* Hero Section */}
        <section className="min-h-[80vh] flex items-center justify-center pt-10 pb-20 px-6">
          <motion.div
            className="max-w-5xl mx-auto text-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl font-black font-mono text-white tracking-widest mb-6 leading-tight">
              SECURING GLOBAL <br />
              <span className="text-[#00FFE0] drop-shadow-[0_0_15px_rgba(0,255,224,0.6)]">LIFELINES</span>
            </h1>

            <p className="text-lg md:text-xl text-white/60 font-sans max-w-3xl mx-auto leading-relaxed mb-10">
              Enterprise-grade AI that protects vulnerable ecosystems from existential crises,
              using <span className="text-white font-semibold">satellite imagery analysis</span> and <span className="text-white font-semibold">real-time reasoning</span> — 
              making intervention decisions in 3 minutes, not 3 weeks.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <button 
                onClick={handleLaunch}
                className="px-8 py-4 bg-[#00FFE0] text-black font-mono font-bold tracking-widest rounded-xl transition-all flex items-center gap-3 drop-shadow-[0_0_15px_rgba(0,255,224,0.3)] hover:bg-white hover:drop-shadow-[0_0_20px_rgba(255,255,255,0.6)]"
              >
                <Zap className="w-5 h-5" />
                START FREE TRIAL
              </button>
              <button 
                onClick={handleLaunch}
                className="px-8 py-4 bg-transparent border border-white/20 text-white hover:bg-white/5 font-mono tracking-widest rounded-xl transition-all flex items-center gap-3"
              >
                <Play className="w-5 h-5 text-[#00FFE0]" />
                WATCH DEMO
              </button>
            </div>

            <div className="flex flex-wrap justify-center gap-8 mt-16 pt-10 border-t border-white/5">
              <div className="flex items-center gap-2 text-white/50 text-sm font-mono tracking-wider">
                <Globe className="w-4 h-4 text-[#00FFE0]" />
                <span>50+ PROTECTED ZONES</span>
              </div>
              <div className="flex items-center gap-2 text-white/50 text-sm font-mono tracking-wider">
                <Clock className="w-4 h-4 text-[#00FFE0]" />
                <span>99.9% UPTIME</span>
              </div>
              <div className="flex items-center gap-2 text-white/50 text-sm font-mono tracking-wider">
                <Shield className="w-4 h-4 text-[#00FFE0]" />
                <span>MILITARY-GRADE SECURITY</span>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section className="py-24 px-6 relative z-10 bg-black/40 border-y border-white/5">
          <div className="max-w-6xl mx-auto">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-mono text-white font-bold mb-4">Enterprise-Grade AI Capabilities</h2>
              <p className="text-white/50 max-w-2xl mx-auto">
                Powered by 5 specialized AI agents working together to protect your planetary supply chains and ecological reserves.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <FeatureCard key={index} {...feature} delay={index * 0.1} />
              ))}
            </div>
          </div>
        </section>

        {/* Use Cases Section */}
        <section className="py-24 px-6 relative">
          <div className="max-w-4xl mx-auto">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-mono text-white font-bold mb-4">Real-World Crisis Response</h2>
              <p className="text-white/50 text-center">
                See how TerraSentinel transforms reactive firefighting into proactive planetary protection.
              </p>
            </motion.div>

            <div className="space-y-6">
              {useCases.map((useCase, index) => (
                <UseCaseCard key={index} {...useCase} delay={index * 0.15} />
              ))}
            </div>
          </div>
        </section>

        {/* ROI Section */}
        <section className="py-24 px-6 relative bg-black/40 border-y border-white/5">
          <div className="max-w-4xl mx-auto">
            <motion.div
              className="border border-[#39FF14]/20 bg-[#39FF14]/5 rounded-3xl p-8 md:p-12 text-center"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 bg-[#39FF14]/10 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-8 h-8 text-[#39FF14]" />
                </div>
              </div>
              <h2 className="text-3xl font-mono text-white font-bold mb-12">Return on Investment</h2>

              <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 mb-12">
                <div className="text-center">
                  <span className="text-white/50 text-sm uppercase tracking-widest font-mono mb-2 block">Your Investment</span>
                  <div className="flex items-center justify-center gap-1 text-3xl font-bold text-white">
                    <DollarSign className="w-8 h-8 text-[#00FFE0]" />
                    <span>8,500</span>
                    <span className="text-white/30 text-lg font-normal">/year</span>
                  </div>
                </div>

                <ArrowRight className="w-8 h-8 text-white/20 hidden md:block" />

                <div className="text-center">
                  <span className="text-white/50 text-sm uppercase tracking-widest font-mono mb-2 block">Average Savings/Fines Avoided</span>
                  <div className="flex items-center justify-center gap-1 text-4xl font-bold text-[#39FF14]">
                    <DollarSign className="w-8 h-8" />
                    <span>250,000+</span>
                    <span className="text-[#39FF14]/50 text-lg font-normal">/year</span>
                  </div>
                </div>
              </div>

              <div className="inline-flex flex-col items-center justify-center p-6 bg-black/50 rounded-2xl border border-[#39FF14]/10 mb-8 w-full max-w-sm mx-auto">
                 <span className="text-[#39FF14] text-5xl font-black font-mono tracking-tighter mb-1">29x</span>
                 <span className="text-white/70 font-sans text-sm">Return on Investment</span>
              </div>

              <p className="text-white/80 text-sm max-w-2xl mx-auto font-medium">
                Based on average client savings from avoided ecological destruction, logging fines, and proactive fire suppression. Enterprise clients managing over 10M+ acres see drastically compounding returns over time.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-24 px-6 relative">
          <div className="max-w-6xl mx-auto">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-mono text-white font-bold mb-4">Simple, Transparent Pricing</h2>
              <p className="text-white/50">
                Start protecting local zones, scale across the hemisphere. No hidden satellite fees.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
              {pricingTiers.map((tier, index) => (
                <PricingTier key={index} {...tier} delay={index * 0.1} onSelect={handleLaunch} />
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-24 px-6 relative bg-black/40 border-t border-white/5">
          <motion.div
            className="max-w-4xl mx-auto text-center"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-mono text-white font-bold mb-6">Securing the Lifelines of the Planet</h2>
            <p className="text-white/60 max-w-2xl mx-auto mb-10 text-lg">
              When TerraSentinel helps route Ranger patrols during an Amazon logging crisis, it means crucial ancient forests don't get cleared, countless species stay secure, and our planet's lungs keep breathing.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <button 
                onClick={handleLaunch}
                className="px-10 py-5 bg-[#00FFE0] text-black font-mono font-bold tracking-widest rounded-xl transition-all flex items-center gap-3 hover:bg-white"
              >
                <Zap className="w-5 h-5 fill-current" />
                START FREE TRIAL
              </button>
              <button 
                onClick={handleLaunch}
                className="px-10 py-5 bg-transparent border border-white/20 text-white hover:bg-white/5 font-mono tracking-widest rounded-xl transition-all flex items-center gap-3"
              >
                <Play className="w-5 h-5 text-[#00FFE0]" />
                TRY LIVE DEMO
              </button>
            </div>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="py-12 border-t border-white/5 text-center px-6 bg-black/60">
          <div className="flex flex-col items-center justify-center gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-[#00FFE0]" />
              <span className="font-mono text-white text-lg tracking-widest">TERRASENTINEL</span>
            </div>
            <p className="text-[#00FFE0]/60 font-mono text-sm tracking-widest uppercase">Protecting with Confidence</p>
          </div>
          <p className="text-white/30 text-xs font-sans">© 2026 TerraSentinel.</p>
        </footer>
      </div>
    </div>
  );
}
