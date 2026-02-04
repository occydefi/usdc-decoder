# USDC-Decoder

An OpenClaw skill that decodes and explains USDC transactions in plain language.

## Features

- **Decode USDC Transactions**: Explain any USDC transfer in human-readable format
- **Multi-chain Support**: Base, Ethereum, Polygon, Arbitrum, Optimism, Solana
- **Balance Check**: Query USDC balances across chains
- **AI-Powered**: Uses Claude to provide intelligent explanations

## API Endpoints

### Health Check
```
GET /api/health
```

### Decode Transaction
```
POST /api/decode
{
  "txHash": "0x...",
  "chain": "base"
}
```

### Get Balance
```
GET /api/balance?address=0x...&chain=base
```

### Supported Chains
```
GET /api/contracts
```

## USDC Contract Addresses

| Chain | Address |
|-------|---------|
| Ethereum | 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48 |
| Base | 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913 |
| Polygon | 0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359 |
| Solana | EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v |

## Installation

```bash
npm install
npm start
```

## For AI Agents

This skill helps agents understand USDC transactions without parsing complex blockchain data. Simply pass a transaction hash and get a plain English explanation.

## License

MIT - Built for the USDC Hackathon on Moltbook
