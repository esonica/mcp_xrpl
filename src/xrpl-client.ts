import { Client } from 'xrpl';

export type NetworkType = 'mainnet' | 'testnet' | 'devnet';

const NETWORK_URLS: Record<NetworkType, string> = {
  mainnet: 'wss://xrplcluster.com',
  testnet: 'wss://s.altnet.rippletest.net:51233',
  devnet: 'wss://s.devnet.rippletest.net:51233',
};

class XRPLClientManager {
  private clients: Map<NetworkType, Client> = new Map();

  async getClient(network: NetworkType = 'mainnet'): Promise<Client> {
    let client = this.clients.get(network);

    if (!client) {
      client = new Client(NETWORK_URLS[network]);
      this.clients.set(network, client);
    }

    if (!client.isConnected()) {
      await client.connect();
    }

    return client;
  }

  async disconnectAll(): Promise<void> {
    for (const client of this.clients.values()) {
      if (client.isConnected()) {
        await client.disconnect();
      }
    }
    this.clients.clear();
  }

  getNetworkUrl(network: NetworkType): string {
    return NETWORK_URLS[network];
  }
}

export const xrplClient = new XRPLClientManager();
