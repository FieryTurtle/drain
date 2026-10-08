import '@rainbow-me/rainbowkit/styles.css';
import { RainbowKitProvider, connectorsForWallets, getDefaultWallets } from '@rainbow-me/rainbowkit';
import type { AppProps } from 'next/app';
import { useMemo } from 'react';
import { WagmiConfig, configureChains, createConfig } from 'wagmi';
import { publicProvider } from 'wagmi/providers/public';
import { Navbar } from '../src/components/navbar';
import type { Token } from '../src/fetch-tokens';
import { TokenContext } from '../src/hooks';
import '../styles/globals.css';
import { mainnet } from 'viem/chains';
import {
  argentWallet,
  trustWallet,
  ledgerWallet,
} from '@rainbow-me/rainbowkit/wallets';
import { getDefaultWallets, RainbowKitProvider } from '@rainbow-me/rainbowkit';
import '@rainbow-me/rainbowkit/styles.css';

import { arbitrum, bsc, gnosis, optimism, polygon } from 'viem/chains';
import { useIsMounted } from '../hooks';

const walletConnectProjectId =
  process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? '';

const { chains, publicClient } = configureChains(
  [mainnet, polygon, optimism, arbitrum, bsc, gnosis],
  [publicProvider()],
);

const { connectors } = walletConnectProjectId
  ? getDefaultWallets({
      appName: 'Drain',
      projectId: walletConnectProjectId,
      chains,
    })
  : { connectors: [] };

const wagmiConfig = createConfig({
  autoConnect: true,
  connectors,
  publicClient,
});

export default function App({ Component, pageProps }: AppProps) {
  const mounted = useIsMounted();

  const tokenContextValue = useMemo(
    () => ({
      tokens: pageProps.tokens as Token[],
    }),
    [pageProps.tokens],
  );

  if (!mounted) return null;

  return (
    <WagmiConfig config={wagmiConfig}>
      <RainbowKitProvider chains={chains}>
        <TokenContext.Provider value={tokenContextValue}>
          <Navbar />
          <Component {...pageProps} />
        </TokenContext.Provider>
      </RainbowKitProvider>
    </WagmiConfig>
  );
}
