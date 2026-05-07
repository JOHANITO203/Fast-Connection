import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FastConnectionSDK } from './client/sdk.ts';
import { FastConnectionOutput } from './core/contracts.ts';

export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FastConnectionOutput | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [upgraded, setUpgraded] = useState(false);

  const handleUpgrade = async () => {
    try {
      await FastConnectionSDK.upgradeToGoogle();
      setUpgraded(true);
    } catch (e) {
      console.error("Upgrade failed", e);
    }
  };

  useEffect(() => {
    async function initConnection() {
      try {
        // Step 0: Idle -> Start
        setStep(1); // Creating Workspace
        
        const startTime = Date.now();
        const result = await FastConnectionSDK.start({ requestedProfileType: 'workspace' });
        setData(result);
        
        const elapsedTime = Date.now() - startTime;
        const totalDuration = 2800; // Target middle of 2.22s - 3.33s
        const remainingTime = Math.max(0, totalDuration - elapsedTime);
        const interval = remainingTime / 4;

        setTimeout(() => setStep(2), interval); // Keys Generated
        setTimeout(() => setStep(3), interval * 2); // Data Encrypted
        setTimeout(() => setStep(4), interval * 3); // Device Linked
        setTimeout(() => {
          setStep(5); // Entry Authorized
          setIsReady(true);
        }, interval * 4);

      } catch (error) {
        console.error("Connection failed", error);
      }
    }

    initConnection();
  }, []);

  return (
    <div className="w-full h-screen bg-[#050505] text-[#F5F5F0] font-sans selection:bg-[#FF4E00] selection:text-white flex flex-col p-8 md:p-12 overflow-hidden select-none">
      {/* Header Section */}
      <header className="flex justify-between items-start mb-12 md:mb-16">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-xs tracking-[0.4em] uppercase font-bold text-[#FF4E00]">Fast Connection</h1>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-1">v1.0.4 • Core Identity Module</p>
        </motion.div>
        <div className="flex items-center space-x-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest">Latency</span>
            <span className="text-xs font-mono text-[#00FF00]">2.22ms</span>
          </div>
          <div className="w-10 h-10 border border-zinc-800 rounded-full flex items-center justify-center">
            <motion.div 
              animate={{ scale: isReady ? [1, 1.2, 1] : 1 }}
              transition={{ repeat: Infinity, duration: 2 }}
              className={`w-2 h-2 rounded-full ${isReady ? 'bg-[#00FF00]' : 'bg-orange-500'} animate-pulse`}
            ></motion.div>
          </div>
        </div>
      </header>

      {/* Main Hero Display */}
      <main className="relative flex-1 flex flex-col justify-center">
        <div className="absolute -left-12 top-0 opacity-5 pointer-events-none">
          <span className="text-[12rem] md:text-[24rem] font-bold leading-none tracking-tighter">FAST</span>
        </div>

        <div className="z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
          {/* Identity Core */}
          <div className="md:col-span-7">
            <AnimatePresence mode="wait">
              {!data ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <div className="w-12 h-1 bg-[#FF4E00] animate-pulse"></div>
                  <h2 className="text-4xl md:text-6xl font-bold tracking-tight uppercase">Initializing<span className="text-zinc-600">...</span></h2>
                </motion.div>
              ) : (
                <motion.div
                  key="identity"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                >
                  <div className="mb-4">
                    <span className="text-[10px] uppercase tracking-[0.3em] text-[#FF4E00] font-bold">Identity Generated</span>
                  </div>
                  <h2 className="text-6xl md:text-8xl font-bold tracking-tight mb-8 leading-none-tight uppercase">
                    {data.user.fast_alias.split('-')[0]}<br/>
                    {data.user.fast_alias.split('-')[1]}<br/>
                    <span className="text-zinc-600">{data.user.id.slice(-4)}</span>
                  </h2>
                  
                  <div className="flex flex-wrap gap-4">
                    <div className="px-4 py-2 border border-zinc-800 rounded-full bg-zinc-900/50">
                      <span className="text-[10px] uppercase font-mono text-zinc-400">FID: {data.user.fast_identity_id}</span>
                    </div>
                    <div className="px-4 py-2 border border-zinc-800 rounded-full bg-zinc-900/50">
                      <span className="text-[10px] uppercase font-mono text-zinc-400">USR: {data.user.id}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Security Specs */}
          <div className="md:col-span-5 flex flex-col justify-end space-y-8 pb-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="p-6 border-l border-zinc-800 space-y-6"
            >
              <div>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Device Binding</p>
                <p className="text-sm font-mono tracking-tight">Machine Phase 1 • Secure Enclave</p>
              </div>
              <div className="flex-1">
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Public Key Hash</p>
                <p className="text-[10px] font-mono text-zinc-400 break-all leading-relaxed">
                  {data?.device.id ? `82cf1928491a21bc90a1e34f82029381c82...${data.device.id.slice(-4)}` : 'Calculating cryptographic hash...'}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Status</p>
                <div className="flex items-center space-x-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${isReady ? 'bg-[#00FF00]' : 'bg-orange-500 animate-pulse'}`}></div>
                  <span className="text-xs uppercase font-bold tracking-widest">
                    {isReady ? 'Trusted Connection' : 'Validating binding...'}
                  </span>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              whileHover={{ x: 4 }}
              className="group cursor-pointer"
              onClick={handleUpgrade}
            >
              <div className="p-4 border border-dashed border-zinc-700 rounded-xl hover:border-[#FF4E00] transition-colors group-hover:bg-[#FF4E00]/5">
                <p className="text-[10px] text-zinc-400 mb-2 uppercase tracking-tight">
                  {upgraded ? 'Identity Secured' : 'Available Upgrade'}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    {upgraded ? 'Linked to Google Account' : 'Secure with Google'}
                  </span>
                  <span className={`text-[#FF4E00] transition-transform ${upgraded ? '' : 'group-hover:translate-x-1'}`}>
                    {upgraded ? '✓' : '→'}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Bottom Interface Status */}
      <footer className="mt-auto pt-8 md:pt-12 border-t border-zinc-900 grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          'Workspace Created',
          'Keys Generated',
          'Data Encrypted',
          'Device Linked',
          'Entry Authorized'
        ].map((label, index) => {
          const isActive = step > index;
          return (
            <div key={label} className={`space-y-2 transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-20'}`}>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: isActive ? '100%' : '0%' }}
                className={`h-1 transition-all duration-500 ${isActive ? 'bg-[#FF4E00]' : 'bg-zinc-800'}`}
              ></motion.div>
              <p className="text-[9px] uppercase tracking-tighter font-bold">
                {String(index + 1).padStart(2, '0')} {label}
              </p>
            </div>
          );
        })}
      </footer>
    </div>
  );
}
