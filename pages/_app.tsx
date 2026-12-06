'use client';

import type { AppProps } from 'next/app';
import Head from 'next/head';
import { Inter, Space_Grotesk, Source_Code_Pro } from 'next/font/google';
import { useEffect } from 'react';
import './globals.css';
import { AuroraProvider, useAurora } from '@/context/aurora-context';
import { Toaster } from '@/components/ui/toaster';
import { ToastProvider } from '@/hooks/use-toast';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const sourceCodePro = Source_Code_Pro({ subsets: ['latin'], variable: '--font-source-code-pro' });

function FullscreenEffect() {
  const { userSettings } = useAurora();

  useEffect(() => {
    const requestFullscreen = () => {
      if (document.fullscreenElement || !document.documentElement.requestFullscreen) {
        return;
      }

      document.documentElement.requestFullscreen().catch(() => {
        // Browsers can reject fullscreen when it is not triggered by a user gesture.
      });
    };

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    if (userSettings.autoFullscreen) {
      timeoutId = setTimeout(requestFullscreen, userSettings.fullscreenTimeout * 1000);
    }

    const earlyFullscreen = () => {
      if (userSettings.autoFullscreen) {
        if (timeoutId) clearTimeout(timeoutId);
        requestFullscreen();
      }
      window.removeEventListener('click', earlyFullscreen);
      window.removeEventListener('touchend', earlyFullscreen);
    };

    window.addEventListener('click', earlyFullscreen);
    window.addEventListener('touchend', earlyFullscreen);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      window.removeEventListener('click', earlyFullscreen);
      window.removeEventListener('touchend', earlyFullscreen);
    };
  }, [userSettings.autoFullscreen, userSettings.fullscreenTimeout]);

  return null;
}

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>AuroraOS</title>
        <meta
          name="description"
          content="An experimental operating-system simulation built with Next.js and React."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <main className={`${inter.variable} ${spaceGrotesk.variable} ${sourceCodePro.variable} font-body`}>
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

export default MyApp;
