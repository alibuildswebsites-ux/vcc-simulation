import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, ShieldAlert, RefreshCw, Timer, Users, Server } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import PatternSelector from '../components/PatternSelector';
import { ToggleButton } from '../components/ToggleButton';
import { ColdStartTimeline } from '../components/ColdStartTimeline';
import { DecisionLog } from '../components/DecisionLog';
import { EDOSAlert } from '../components/EDOSAlert';
import { PredictionConfidence } from '../components/PredictionConfidence';
import { ThrashAlert } from '../components/ThrashAlert';
import { MetricsPanel } from '../components/MetricsPanel';
import { LoadChart } from '../components/LoadChart';
import { useSimulation } from '../hooks/useSimulation';

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const cardWrap = (children: React.ReactNode) => (
  <div className="p-[1px] rounded-2xl bg-gradient-to-b from-white/8 to-transparent h-full">
    <div className="rounded-[calc(2rem-1px)] bg-[#0f0f0f] p-5 sm:p-6 h-full">
      {children}
    </div>
  </div>
);

export const Simulate = () => {
  const { state, start, stop, updateConfig } = useSimulation();
  const [isRunning, setIsRunning] = useState(false);
  const metricsHistory = useRef<{ cpu: number; latency: number; queue: number; tick: number }[]>([]);
  const userHistory = useRef<{ users: number; active: number; tick: number }[]>([]);

  useEffect(() => {
    if (state) {
      setIsRunning(state.running);
      if (state.system_metrics && state.timestamp) {
        const entry = {
          cpu: state.system_metrics.cpu_percent,
          latency: state.system_metrics.latency_ms,
          queue: Math.min(state.system_metrics.queue_depth / 1000, 100),
          tick: Math.floor(state.timestamp),
        };
        metricsHistory.current = [...metricsHistory.current.slice(-49), entry];
      }
    }
  }, [state]);

  useEffect(() => {
    if (state && state.timestamp !== undefined) {
      userHistory.current = [
        ...userHistory.current.slice(-49),
        { users: state.current_users ?? 0, active: state.active_count ?? 0, tick: Math.floor(state.timestamp) },
      ];
    }
  }, [state]);

  return (
    <div className="flex flex-col min-h-[calc(100dvh-3.5rem)] py-16 sm:py-24 px-2">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-5"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-[#222222] bg-[#111111] px-3 py-1 text-xs text-[#737373] mb-4">
          <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" /> workload lab
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">Simulate demand shifts.</h1>
        <p className="text-sm text-[#737373] mt-3 max-w-xl">Change traffic patterns and scaler parameters while the backend streams live state.</p>
      </motion.div>

      <motion.div
        variants={stagger}
        initial="hidden"
        animate="visible"
        className="space-y-6 mt-6"
      >
        {/* Simulation Status Banner */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-[1px] rounded-2xl bg-gradient-to-b from-white/8 to-transparent"
        >
          <div className="rounded-[calc(2rem-1px)] bg-[#0f0f0f] px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${isRunning ? 'bg-white animate-pulse' : 'bg-[#525252]'}`} />
              <span className="text-sm font-bold text-white tracking-tight">
                {isRunning ? 'LIVE SIMULATION' : 'SIMULATION PAUSED'}
              </span>
            </div>
            <div className="text-xs text-[#525252] tabular-nums">
              {new Date().toLocaleTimeString()}
            </div>
          </div>
        </motion.div>

        <ToggleButton state={state} onStart={start} onStop={stop} />

        {/* Main Content Grid - Server Rack + Load Chart + Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-4"
          >
            {cardWrap(
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                    <Activity className="h-4 w-4 text-white" strokeWidth={2} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white tracking-tight">Load Pattern</h2>
                    <p className="text-xs text-[#525252]">Current: {state?.pattern ?? 'loading'}</p>
                  </div>
                </div>
                <PatternSelector state={state} onUpdateConfig={updateConfig} />
                <div className="space-y-4 mt-6">
                  <Param label="Users/server" value={state?.config.users_per_server ?? 100} onMinus={() => updateConfig({ users_per_server: Math.max(20, (state?.config.users_per_server ?? 100) - 20) })} onPlus={() => updateConfig({ users_per_server: (state?.config.users_per_server ?? 100) + 20 })} />
                  <Param label="Cold start" value={`${state?.config.cold_start_base_delay ?? 5}t`} onMinus={() => updateConfig({ cold_start_base_delay: Math.max(1, (state?.config.cold_start_base_delay ?? 5) - 1) })} onPlus={() => updateConfig({ cold_start_base_delay: (state?.config.cold_start_base_delay ?? 5) + 1 })} />
                  <Param label="Warm pool" value={state?.config.warm_pool_size ?? 2} onMinus={() => updateConfig({ warm_pool_size: Math.max(0, (state?.config.warm_pool_size ?? 2) - 1) })} onPlus={() => updateConfig({ warm_pool_size: (state?.config.warm_pool_size ?? 2) + 1 })} />
                </div>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            {cardWrap(<LoadChart state={state} />)}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-2"
          >
            {cardWrap(<MetricsPanel state={state} />)}
          </motion.div>
        </div>

        {/* Alerts Section */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-2"
        >
          <ThrashAlert state={state} />
          <EDOSAlert state={state} />
        </motion.div>

        {/* Insights Grid - Cold Start Timeline + Decision Log + Prediction Confidence */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-4"
          >
            {cardWrap(<ColdStartTimeline state={state} />)}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            {cardWrap(<DecisionLog state={state} />)}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-2"
          >
            {cardWrap(<PredictionConfidence state={state} />)}
          </motion.div>
        </div>

        {/* System Metrics Over Time Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-12"
          >
            {cardWrap(
              <>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-white">System Metrics Over Time</h3>
                  <div className="flex items-center gap-3 text-[10px] text-[#525252]">
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-white/60" /> CPU</span>
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-white/30" /> Latency</span>
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-white/10" /> Queue</span>
                  </div>
                </div>
                <div className="h-40">
                  {metricsHistory.current.length > 1 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={metricsHistory.current}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" />
                        <XAxis dataKey="tick" tick={{ fontSize: 10, fill: '#525252' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 10, fill: '#525252' }} axisLine={false} tickLine={false} width={30} />
                        <Tooltip
                          contentStyle={{ background: '#111111', border: '1px solid #222222', borderRadius: 8, fontSize: 12 }}
                          labelStyle={{ color: '#a1a1a1' }}
                          itemStyle={{ color: '#fff' }}
                        />
                        <Line type="monotone" dataKey="cpu" stroke="rgba(255,255,255,0.6)" strokeWidth={1.5} dot={false} />
                        <Line type="monotone" dataKey="latency" stroke="rgba(255,255,255,0.3)" strokeWidth={1.5} dot={false} />
                        <Line type="monotone" dataKey="queue" stroke="rgba(255,255,255,0.1)" strokeWidth={1.5} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-[#525252]">
                      Waiting for data...
                    </div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </div>

        {/* Users & Servers Over Time + System Status */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            {cardWrap(
              <>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-white">Users & Servers Over Time</h3>
                  <div className="flex items-center gap-3 text-[10px] text-[#525252]">
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-white/60" /> Users</span>
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-white/20" /> Servers</span>
                  </div>
                </div>
                <div className="h-40">
                  {userHistory.current.length > 1 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={userHistory.current}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" />
                        <XAxis dataKey="tick" tick={{ fontSize: 10, fill: '#525252' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 10, fill: '#525252' }} axisLine={false} tickLine={false} width={30} />
                        <Tooltip
                          contentStyle={{ background: '#111111', border: '1px solid #222222', borderRadius: 8, fontSize: 12 }}
                          labelStyle={{ color: '#a1a1a1' }}
                          itemStyle={{ color: '#fff' }}
                        />
                        <Area type="monotone" dataKey="users" stroke="rgba(255,255,255,0.6)" fill="rgba(255,255,255,0.06)" strokeWidth={1.5} dot={false} />
                        <Area type="monotone" dataKey="active" stroke="rgba(255,255,255,0.2)" fill="rgba(255,255,255,0.03)" strokeWidth={1.5} dot={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-[#525252]">Waiting for data...</div>
                  )}
                </div>
              </>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5"
          >
            {cardWrap(
              <>
                <h3 className="text-sm font-semibold text-white mb-3">System Status</h3>
                <div className="space-y-3">
                  <StatusRow icon={Activity} label="Status" value={state?.running ? 'RUNNING' : 'STOPPED'} valueClass={state?.running ? 'text-white' : 'text-[#525252]'} />
                  <StatusRow icon={Timer} label="Uptime" value={`${Math.floor((state?.timestamp ?? 0) / 60)}m ${Math.floor((state?.timestamp ?? 0) % 60)}s`} />
                  <StatusRow icon={Users} label="Users / Servers" value={`${state?.current_users ?? 0} / ${state?.active_count ?? 0}`} />
                  <StatusRow icon={Server} label="Warm Pool" value={`${state?.warm_count ?? 0} servers`} />
                  <StatusRow icon={RefreshCw} label="Predictor" value={state?.config?.predictor_type ?? 'ma'} />
                  <StatusRow icon={ShieldAlert} label="Thrash / EDoS" value={`${state?.thrash?.is_thrashing ? '⚠' : '✓'} / ${state?.edos?.alert ? '⚠' : '✓'}`} />
                </div>
              </>
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

const Param = ({ label, value, onMinus, onPlus }: { label: string; value: string | number; onMinus: () => void; onPlus: () => void }) => (
  <div className="p-[1px] rounded-2xl bg-gradient-to-b from-white/8 to-transparent">
    <div className="rounded-[calc(2rem-1px)] bg-[#0f0f0f] p-4">
      <div className="text-[10px] uppercase tracking-wider text-[#525252] mb-2">{label}</div>
      <div className="flex items-center justify-between gap-2">
        <button onClick={onMinus} className="h-8 w-8 rounded-lg border border-[#262626] text-[#a1a1a1] hover:text-white hover:border-[#3a3a3a] transition-colors cursor-pointer flex items-center justify-center text-sm">−</button>
        <div className="stat-number text-xl font-bold text-white tabular-nums">{value}</div>
        <button onClick={onPlus} className="h-8 w-8 rounded-lg border border-[#262626] text-[#a1a1a1] hover:text-white hover:border-[#3a3a3a] transition-colors cursor-pointer flex items-center justify-center text-sm">+</button>
      </div>
    </div>
  </div>
);

const StatusRow = ({ icon: Icon, label, value, valueClass }: { icon: React.ElementType; label: string; value: string; valueClass?: string }) => (
  <div className="flex items-center justify-between py-1">
    <div className="flex items-center gap-2 text-xs text-[#525252]">
      <Icon className="h-3 w-3" strokeWidth={1.5} />
      {label}
    </div>
    <span className={`text-xs tabular-nums ${valueClass ?? 'text-[#a1a1a1]'}`}>{value}</span>
  </div>
);

export default Simulate;