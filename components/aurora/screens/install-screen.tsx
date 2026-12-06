'use client';
import { useAurora } from '@/context/aurora-context';
import { useEffect, useState } from 'react';
import { Loader, ShieldCheck } from 'lucide-react';

const steps = [
  "Partitioning quantum drive...",
  "Calibrating neural network...",
  "Injecting core kernel (aurora_kernel.core)...",
  "Initializing psychic interface drivers...",
  "Syncing with chronos beacon...",
  "Compiling reality shaders...",
  "Finalizing system integrity matrix...",
];

const TICK_MS = 120;
const STEP_SIZE = 2;
const FINISH_DELAY_MS = 2000;

export default function InstallScreen() {
  const { setOsState } = useAurora();
  const [progress, setProgress] = useState(0);

  // Progress ticker. Runs exactly once; the previous version re-created the
  // interval on every step change and performed side effects (setState,
  // setTimeout) inside a state updater, which React may call twice.
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => Math.min(prev + STEP_SIZE, 100));
    }, TICK_MS);
    return () => clearInterval(timer);
  }, []);

  // Hand over to setup once the install reached 100 %.
  useEffect(() => {
    if (progress < 100) return;
    const done = setTimeout(() => setOsState('setup_welcome'), FINISH_DELAY_MS);
    return () => clearTimeout(done);
  }, [progress, setOsState]);

  // Derived state instead of duplicated state: always consistent with progress.
  const isDone = progress >= 100;
  const currentStep = isDone
    ? steps.length - 1
    : Math.min(Math.floor(progress / (100 / steps.length)), steps.length - 1);
  const isCompleted = (index: number) => isDone || index < currentStep;

  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-8 bg-black relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,hsl(var(--primary)/0.05)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--primary)/0.05)_1px,transparent_1px)] bg-[size:2rem_2rem] animate-pulse"></div>
      <div className="absolute inset-0 z-10 bg-gradient-to-br from-background via-background/80 to-background"></div>

      <div className="relative z-20 w-full max-w-3xl text-center">
        <h1 className="font-headline text-5xl md:text-6xl text-primary mb-2" style={{ textShadow: '0 0 15px hsl(var(--primary))' }}>
          Installing AuroraOS
        </h1>
        <p className="text-muted-foreground text-base md:text-lg mb-8 md:mb-12 animate-[fade-in_1s_ease-out]">
          Your reality is being upgraded. Please remain calm.
        </p>

        <div className="space-y-3 text-left mb-8 md:mb-12 backdrop-blur-sm bg-black/20 border border-primary/20 p-4 md:p-6 rounded-lg shadow-xl shadow-primary/10">
          {steps.map((step, index) => (
            <div
              key={step}
              className={`flex items-center gap-4 transition-all duration-500 ease-out ${index <= currentStep ? 'opacity-100' : 'opacity-40'}`}
              style={{ transform: index <= currentStep ? 'translateX(0)' : 'translateX(-20px)' }}
            >
              <div className="w-6 h-6 flex items-center justify-center flex-shrink-0">
                {isCompleted(index) && <ShieldCheck className="text-green-400 animate-[fade-in_0.5s_ease-out]" />}
                {index === currentStep && !isCompleted(index) && <Loader className="text-primary animate-spin" />}
                {index > currentStep && <div className="w-3 h-3 rounded-full bg-primary/30"></div>}
              </div>
              <span className={`transition-colors duration-500 text-sm md:text-base ${isCompleted(index) ? 'text-green-400' : index === currentStep ? 'text-primary' : 'text-muted-foreground'}`}>{step}</span>
            </div>
          ))}
        </div>

        <div className="w-full bg-primary/10 border-2 border-primary/20 rounded-full h-8 p-1 relative overflow-hidden">
          <div
            className="bg-primary h-full rounded-full transition-all duration-300 ease-linear shadow-[0_0_15px_hsl(var(--primary)),inset_0_0_5px_hsl(var(--primary-foreground)/0.5)]"
            style={{ width: `${progress}%` }}
          ></div>
          <div className="absolute inset-0 flex items-center justify-center text-primary-foreground font-bold text-sm mix-blend-lighten">
            {progress}% COMPLETE
          </div>
        </div>
      </div>
    </div>
  );
}
