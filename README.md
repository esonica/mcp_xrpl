# XRPL MCP Server

A Model Context Protocol (MCP) server that provides read-only access to the XRP Ledger. Query accounts, transactions, NFTs, DEX order books, and more.

## Features

- **Account Operations**: Get account info, balances, trust lines, transaction history
- **Transaction Lookup**: Retrieve detailed transaction information by hash
- **Ledger Data**: Query ledger state and server information
- **NFT Support**: List account NFTs and get NFT details
- **DEX Integration**: View account offers and order books
- **Multi-Network**: Supports Mainnet, Testnet, and Devnet

## Installation

```bash
npm install
npm run build
```

## Usage

### With Claude Desktop

Add to your Claude Desktop configuration (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "xrpl": {
      "command": "node",
      "args": ["/path/to/xrpl-mcp-server/build/index.js"]
    }
  }
}
```

### With Claude Code

Add to your Claude Code MCP settings:

```json
{
  "mcpServers": {
    "xrpl": {
      "command": "node",
      "args": ["/path/to/xrpl-mcp-server/build/index.js"]
    }
  }
}
```

## Available Tools

### Account Tools

| Tool | Description |
|------|-------------|
| `get_account_info` | Get account details including balance, sequence, and flags |
| `get_account_lines` | Get trust lines (token balances) for an account |
| `get_account_currencies` | Get currencies an account can send/receive |
| `get_account_transactions` | Get transaction history for an account |

### Transaction Tools

| Tool | Description |
|------|-------------|
| `get_transaction` | Get transaction details by hash |

### Ledger Tools

| Tool | Description |
|------|-------------|
| `get_ledger` | Get ledger information |
| `get_server_info` | Get XRPL node status and sync info |
| `ping` | Check connectivity to XRPL network |

### NFT Tools

| Tool | Description |
|------|-------------|
| `get_account_nfts` | Get NFTs owned by an account |
| `get_nft_info` | Get details about a specific NFT |

### DEX Tools

| Tool | Description |
|------|-------------|
| `get_account_offers` | Get open DEX offers for an account |
| `get_order_book` | Get order book for a currency pair |

## Network Selection

All tools accept an optional `network` parameter:

- `mainnet` (default) - Production XRP Ledger
- `testnet` - Test network with test XRP
- `devnet` - Development network

Example:
```
get_account_info(account: "rN7n3473SaZBCG4dFL83w7a1RXtXtbk2D9", network: "testnet")
```

## Example Queries

### Check Account Balance
```
get_account_info(account: "rN7n3473SaZBCG4dFL83w7a1RXtXtbk2D9")
```

### Get Recent Transactions
```
get_account_transactions(account: "rN7n3473SaZBCG4dFL83w7a1RXtXtbk2D9", limit: 10)
```

### View XRP/USD Order Book
```
get_order_book(
  base_currency: "XRP",
  quote_currency: "USD",
  quote_issuer: "rhub8VRN55s94qWKDv6jmDy1pUykJzF3wq"
)
```

### List Account NFTs
```
get_account_nfts(account: "rN7n3473SaZBCG4dFL83w7a1RXtXtbk2D9")
```

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Watch mode
npm run dev
```

## License

MIT
