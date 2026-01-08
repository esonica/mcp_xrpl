import { z } from 'zod';
import { xrplClient, NetworkType } from '../xrpl-client.js';
import {
  AccountInfoRequest,
  AccountLinesRequest,
  AccountCurrenciesRequest,
  AccountTxRequest,
} from 'xrpl';

const networkSchema = z.enum(['mainnet', 'testnet', 'devnet']).optional().default('mainnet');

export const accountTools = {
  get_account_info: {
    description: 'Get detailed information about an XRPL account including balance, sequence number, and flags',
    inputSchema: {
      type: 'object' as const,
      properties: {
        account: {
          type: 'string',
          description: 'The XRPL account address (starts with r)',
        },
        network: {
          type: 'string',
          enum: ['mainnet', 'testnet', 'devnet'],
          description: 'The XRPL network to query (default: mainnet)',
        },
      },
      required: ['account'],
    },
    handler: async (args: { account: string; network?: string }) => {
      const network = networkSchema.parse(args.network) as NetworkType;
      const client = await xrplClient.getClient(network);

      const request: AccountInfoRequest = {
        command: 'account_info',
        account: args.account,
        ledger_index: 'validated',
      };

      const response = await client.request(request);
      return response.result;
    },
  },

  get_account_lines: {
    description: 'Get trust lines (token balances) for an XRPL account. Shows all tokens the account holds or can receive.',
    inputSchema: {
      type: 'object' as const,
      properties: {
        account: {
          type: 'string',
          description: 'The XRPL account address (starts with r)',
        },
        peer: {
          type: 'string',
          description: 'Optional: Filter to trust lines with this specific issuer account',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of trust lines to return (default: 200)',
        },
        network: {
          type: 'string',
          enum: ['mainnet', 'testnet', 'devnet'],
          description: 'The XRPL network to query (default: mainnet)',
        },
      },
      required: ['account'],
    },
    handler: async (args: { account: string; peer?: string; limit?: number; network?: string }) => {
      const network = networkSchema.parse(args.network) as NetworkType;
      const client = await xrplClient.getClient(network);

      const request: AccountLinesRequest = {
        command: 'account_lines',
        account: args.account,
        ledger_index: 'validated',
        ...(args.peer && { peer: args.peer }),
        ...(args.limit && { limit: args.limit }),
      };

      const response = await client.request(request);
      return response.result;
    },
  },

  get_account_currencies: {
    description: 'Get a list of currencies an account can send or receive',
    inputSchema: {
      type: 'object' as const,
      properties: {
        account: {
          type: 'string',
          description: 'The XRPL account address (starts with r)',
        },
        network: {
          type: 'string',
          enum: ['mainnet', 'testnet', 'devnet'],
          description: 'The XRPL network to query (default: mainnet)',
        },
      },
      required: ['account'],
    },
    handler: async (args: { account: string; network?: string }) => {
      const network = networkSchema.parse(args.network) as NetworkType;
      const client = await xrplClient.getClient(network);

      const request: AccountCurrenciesRequest = {
        command: 'account_currencies',
        account: args.account,
        ledger_index: 'validated',
      };

      const response = await client.request(request);
      return response.result;
    },
  },

  get_account_transactions: {
    description: 'Get transaction history for an XRPL account',
    inputSchema: {
      type: 'object' as const,
      properties: {
        account: {
          type: 'string',
          description: 'The XRPL account address (starts with r)',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of transactions to return (default: 20)',
        },
        forward: {
          type: 'boolean',
          description: 'If true, return oldest transactions first (default: false, newest first)',
        },
        network: {
          type: 'string',
          enum: ['mainnet', 'testnet', 'devnet'],
          description: 'The XRPL network to query (default: mainnet)',
        },
      },
      required: ['account'],
    },
    handler: async (args: { account: string; limit?: number; forward?: boolean; network?: string }) => {
      const network = networkSchema.parse(args.network) as NetworkType;
      const client = await xrplClient.getClient(network);

      const request: AccountTxRequest = {
        command: 'account_tx',
        account: args.account,
        ledger_index_min: -1,
        ledger_index_max: -1,
        limit: args.limit || 20,
        forward: args.forward || false,
      };

      const response = await client.request(request);
      return response.result;
    },
  },
};
