import { accountTools } from './account.js';
import { transactionTools } from './transaction.js';
import { ledgerTools } from './ledger.js';
import { nftTools } from './nft.js';
import { dexTools } from './dex.js';

export const allTools = {
  ...accountTools,
  ...transactionTools,
  ...ledgerTools,
  ...nftTools,
  ...dexTools,
};

export type ToolName = keyof typeof allTools;
