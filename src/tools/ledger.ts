import { z } from 'zod';
import { xrplClient, NetworkType } from '../xrpl-client.js';
import { LedgerRequest, ServerInfoRequest } from 'xrpl';

const networkSchema = z.enum(['mainnet', 'testnet', 'devnet']).optional().default('mainnet');

export const ledgerTools = {
  get_ledger: {
    description: 'Get information about a specific ledger or the latest validated ledger',
    inputSchema: {
      type: 'object' as const,
      properties: {
        ledger_index: {
          type: 'string',
          description: 'Ledger index number, or "validated", "closed", "current" (default: validated)',
        },
        transactions: {
          type: 'boolean',
          description: 'If true, include transaction hashes in the response (default: false)',
        },
        expand: {
          type: 'boolean',
          description: 'If true, include full transaction details instead of just hashes (default: false)',
        },
        network: {
          type: 'string',
          enum: ['mainnet', 'testnet', 'devnet'],
          description: 'The XRPL network to query (default: mainnet)',
        },
      },
      required: [],
    },
    handler: async (args: { ledger_index?: string; transactions?: boolean; expand?: boolean; network?: string }) => {
      const network = networkSchema.parse(args.network) as NetworkType;
      const client = await xrplClient.getClient(network);

      const ledgerIndex = args.ledger_index || 'validated';
      const isNumeric = /^\d+$/.test(ledgerIndex);

      const request: LedgerRequest = {
        command: 'ledger',
        ...(isNumeric
          ? { ledger_index: parseInt(ledgerIndex, 10) }
          : { ledger_index: ledgerIndex as 'validated' | 'closed' | 'current' }
        ),
        transactions: args.transactions || false,
        expand: args.expand || false,
      };

      const response = await client.request(request);
      return response.result;
    },
  },

  get_server_info: {
    description: 'Get information about the XRPL server/node including its current state, version, and sync status',
    inputSchema: {
      type: 'object' as const,
      properties: {
        network: {
          type: 'string',
          enum: ['mainnet', 'testnet', 'devnet'],
          description: 'The XRPL network to query (default: mainnet)',
        },
      },
      required: [],
    },
    handler: async (args: { network?: string }) => {
      const network = networkSchema.parse(args.network) as NetworkType;
      const client = await xrplClient.getClient(network);

      const request: ServerInfoRequest = {
        command: 'server_info',
      };

      const response = await client.request(request);
      return response.result;
    },
  },

  ping: {
    description: 'Ping the XRPL server to check connectivity and measure response time',
    inputSchema: {
      type: 'object' as const,
      properties: {
        network: {
          type: 'string',
          enum: ['mainnet', 'testnet', 'devnet'],
          description: 'The XRPL network to ping (default: mainnet)',
        },
      },
      required: [],
    },
    handler: async (args: { network?: string }) => {
      const network = networkSchema.parse(args.network) as NetworkType;
      const startTime = Date.now();

      const client = await xrplClient.getClient(network);
      const response = await client.request({ command: 'ping' });

      const endTime = Date.now();

      return {
        ...response.result,
        response_time_ms: endTime - startTime,
        network,
        connected: client.isConnected(),
      };
    },
  },
};
