import { z } from 'zod';
import { xrplClient, NetworkType } from '../xrpl-client.js';
import { AccountNFTsRequest, NFTInfoRequest } from 'xrpl';

const networkSchema = z.enum(['mainnet', 'testnet', 'devnet']).optional().default('mainnet');

export const nftTools = {
  get_account_nfts: {
    description: 'Get all NFTs (Non-Fungible Tokens) owned by an XRPL account',
    inputSchema: {
      type: 'object' as const,
      properties: {
        account: {
          type: 'string',
          description: 'The XRPL account address (starts with r)',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of NFTs to return (default: 100)',
        },
        network: {
          type: 'string',
          enum: ['mainnet', 'testnet', 'devnet'],
          description: 'The XRPL network to query (default: mainnet)',
        },
      },
      required: ['account'],
    },
    handler: async (args: { account: string; limit?: number; network?: string }) => {
      const network = networkSchema.parse(args.network) as NetworkType;
      const client = await xrplClient.getClient(network);

      const request: AccountNFTsRequest = {
        command: 'account_nfts',
        account: args.account,
        ledger_index: 'validated',
        ...(args.limit && { limit: args.limit }),
      };

      const response = await client.request(request);
      return response.result;
    },
  },

  get_nft_info: {
    description: 'Get detailed information about a specific NFT by its NFT ID',
    inputSchema: {
      type: 'object' as const,
      properties: {
        nft_id: {
          type: 'string',
          description: 'The NFT ID (64 character hex string)',
        },
        network: {
          type: 'string',
          enum: ['mainnet', 'testnet', 'devnet'],
          description: 'The XRPL network to query (default: mainnet)',
        },
      },
      required: ['nft_id'],
    },
    handler: async (args: { nft_id: string; network?: string }) => {
      const network = networkSchema.parse(args.network) as NetworkType;
      const client = await xrplClient.getClient(network);

      const request: NFTInfoRequest = {
        command: 'nft_info',
        nft_id: args.nft_id,
        ledger_index: 'validated',
      };

      const response = await client.request(request);
      return response.result;
    },
  },
};
