import { z } from 'zod';
import { xrplClient, NetworkType } from '../xrpl-client.js';
import { TxRequest } from 'xrpl';

const networkSchema = z.enum(['mainnet', 'testnet', 'devnet']).optional().default('mainnet');

export const transactionTools = {
  get_transaction: {
    description: 'Get detailed information about a specific transaction by its hash',
    inputSchema: {
      type: 'object' as const,
      properties: {
        transaction_hash: {
          type: 'string',
          description: 'The transaction hash (64 character hex string)',
        },
        binary: {
          type: 'boolean',
          description: 'If true, return transaction as binary blob (default: false)',
        },
        network: {
          type: 'string',
          enum: ['mainnet', 'testnet', 'devnet'],
          description: 'The XRPL network to query (default: mainnet)',
        },
      },
      required: ['transaction_hash'],
    },
    handler: async (args: { transaction_hash: string; binary?: boolean; network?: string }) => {
      const network = networkSchema.parse(args.network) as NetworkType;
      const client = await xrplClient.getClient(network);

      const request: TxRequest = {
        command: 'tx',
        transaction: args.transaction_hash,
        binary: args.binary || false,
      };

      const response = await client.request(request);
      return response.result;
    },
  },
};
