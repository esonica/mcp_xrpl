import { z } from 'zod';
import { xrplClient, NetworkType } from '../xrpl-client.js';
import { AccountOffersRequest, BookOffersRequest } from 'xrpl';

const networkSchema = z.enum(['mainnet', 'testnet', 'devnet']).optional().default('mainnet');

type BookOfferCurrency = { currency: 'XRP' } | { currency: string; issuer: string };

function parseCurrency(currency: string, issuer?: string): BookOfferCurrency {
  if (currency.toUpperCase() === 'XRP') {
    return { currency: 'XRP' };
  }
  if (!issuer) {
    throw new Error(`Issuer is required for non-XRP currency: ${currency}`);
  }
  return { currency, issuer };
}

export const dexTools = {
  get_account_offers: {
    description: 'Get all open DEX (Decentralized Exchange) offers for an XRPL account',
    inputSchema: {
      type: 'object' as const,
      properties: {
        account: {
          type: 'string',
          description: 'The XRPL account address (starts with r)',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of offers to return (default: 200)',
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

      const request: AccountOffersRequest = {
        command: 'account_offers',
        account: args.account,
        ledger_index: 'validated',
        ...(args.limit && { limit: args.limit }),
      };

      const response = await client.request(request);
      return response.result;
    },
  },

  get_order_book: {
    description: 'Get the order book for a currency pair on the XRPL DEX. Shows current buy and sell offers.',
    inputSchema: {
      type: 'object' as const,
      properties: {
        base_currency: {
          type: 'string',
          description: 'The base currency code (e.g., "XRP", "USD", "EUR")',
        },
        base_issuer: {
          type: 'string',
          description: 'The issuer account for the base currency (not needed for XRP)',
        },
        quote_currency: {
          type: 'string',
          description: 'The quote currency code (e.g., "XRP", "USD", "EUR")',
        },
        quote_issuer: {
          type: 'string',
          description: 'The issuer account for the quote currency (not needed for XRP)',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of offers to return per side (default: 20)',
        },
        network: {
          type: 'string',
          enum: ['mainnet', 'testnet', 'devnet'],
          description: 'The XRPL network to query (default: mainnet)',
        },
      },
      required: ['base_currency', 'quote_currency'],
    },
    handler: async (args: {
      base_currency: string;
      base_issuer?: string;
      quote_currency: string;
      quote_issuer?: string;
      limit?: number;
      network?: string;
    }) => {
      const network = networkSchema.parse(args.network) as NetworkType;
      const client = await xrplClient.getClient(network);

      const takerGets = parseCurrency(args.base_currency, args.base_issuer);
      const takerPays = parseCurrency(args.quote_currency, args.quote_issuer);

      const request: BookOffersRequest = {
        command: 'book_offers',
        taker_gets: takerGets,
        taker_pays: takerPays,
        ledger_index: 'validated',
        limit: args.limit || 20,
      };

      const response = await client.request(request);

      // Also get the reverse order book for a complete picture
      const reverseRequest: BookOffersRequest = {
        command: 'book_offers',
        taker_gets: takerPays,
        taker_pays: takerGets,
        ledger_index: 'validated',
        limit: args.limit || 20,
      };

      const reverseResponse = await client.request(reverseRequest);

      return {
        asks: response.result.offers,
        bids: reverseResponse.result.offers,
        base: takerGets,
        quote: takerPays,
      };
    },
  },
};
