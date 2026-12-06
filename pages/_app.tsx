import type { AppProps } from 'next/app';
import Head from 'next/head';
import { Inter, Space_Grotesk, Source_Code_Pro } from 'next/font/google';
import '@/styles/globals.css';
import { AuroraProvider, useAurora } from '@/context/aurora-context';
import { Toaster } from '@/components/ui/toaster';
import { ToastProvider } from '@/hooks/use-toast';
import { useEffect } from 'react';

// Self-hosted at build time, so they also work in the static GitHub Pages export.
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk', display: 'swap' });
const sourceCodePro = Source_Code_Pro({ subsets: ['latin'], variable: '--font-source-code-pro', display: 'swap' });

function FullscreenEffect() {
  const { userSettings } = useAurora();

  useEffect(() => {
    const requestFullscreen = () => {
      if (document.fullscreenElement || !document.documentElement.requestFullscreen) return;
      document.documentElement.requestFullscreen().catch((err: Error) => {
        // Browsers reject fullscreen requests that are not triggered by a user gesture.
        console.warn(`Fullscreen request rejected: ${err.message} (${err.name})`);
      });
    };

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    if (userSettings.autoFullscreen) {
      timeoutId = setTimeout(requestFullscreen, userSettings.fullscreenTimeout * 1000);
    }

    const earlyFullscreen = () => {
      if (userSettings.autoFullscreen) {
        clearTimeout(timeoutId);
        requestFullscreen();
      }
      window.removeEventListener('click', earlyFullscreen);
      window.removeEventListener('touchend', earlyFullscreen);
    };

    window.addEventListener('click', earlyFullscreen);
    window.addEventListener('touchend', earlyFullscreen);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('click', earlyFullscreen);
      window.removeEventListener('touchend', earlyFullscreen);
    };
  }, [userSettings.autoFullscreen, userSettings.fullscreenTimeout]);

  return null;
}

export default function AuroraApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>AuroraOS - Web OS Simulation</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta
          name="description"
          content="AuroraOS is a browser-based operating system simulation built with Next.js, React and Tailwind CSS."
        />
        <meta name="theme-color" content="#1A0038" />
      </Head>
      <main
        className={`${inter.variable} ${spaceGrotesk.variable} ${sourceCodePro.variable} font-body h-full`}
      >
        <ToastProvider>
          <AuroraProvider>
            <FullscreenEffect />
            <Component {...pageProps} />
            <Toaster />
          </AuroraProvider>
        </ToastProvider>
      </main>
    </>
  );
}
