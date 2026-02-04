require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk').default;

const app = express();
const PORT = process.env.PORT || 3010;

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// USDC Contract addresses
const USDC_CONTRACTS = {
  ethereum: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  base: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
  polygon: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359',
  arbitrum: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
  optimism: '0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85',
  solana: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
};

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', skill: 'USDC-Decoder', version: '1.0.0' });
});

// Get USDC contract info
app.get('/api/contracts', (req, res) => {
  res.json({ 
    contracts: USDC_CONTRACTS,
    supported_chains: Object.keys(USDC_CONTRACTS)
  });
});

// Decode USDC transaction
app.post('/api/decode', async (req, res) => {
  try {
    const { txHash, chain = 'base' } = req.body;

    if (!txHash) {
      return res.status(400).json({ error: 'Transaction hash required' });
    }

    // Fetch transaction data based on chain
    const txData = await fetchTransaction(txHash, chain);
    
    if (!txData) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Use Claude to explain the transaction
    const explanation = await explainTransaction(txData, chain);

    res.json({
      txHash,
      chain,
      explanation,
      raw: txData,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Decode error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get USDC balance
app.get('/api/balance', async (req, res) => {
  try {
    const { address, chain = 'base' } = req.query;

    if (!address) {
      return res.status(400).json({ error: 'Address required' });
    }

    const balance = await getUSDCBalance(address, chain);

    res.json({
      address,
      chain,
      balance,
      contract: USDC_CONTRACTS[chain],
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

async function fetchTransaction(txHash, chain) {
  const rpcUrls = {
    base: 'https://mainnet.base.org',
    ethereum: 'https://eth.llamarpc.com',
    polygon: 'https://polygon-rpc.com',
    arbitrum: 'https://arb1.arbitrum.io/rpc',
    optimism: 'https://mainnet.optimism.io',
    solana: 'https://api.mainnet-beta.solana.com'
  };

  const rpcUrl = rpcUrls[chain];
  if (!rpcUrl) throw new Error('Unsupported chain');

  if (chain === 'solana') {
    const response = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getTransaction',
        params: [txHash, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0 }]
      })
    });
    const data = await response.json();
    return data.result;
  } else {
    const response = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_getTransactionReceipt',
        params: [txHash]
      })
    });
    const data = await response.json();
    return data.result;
  }
}

async function getUSDCBalance(address, chain) {
  // Simplified balance check
  return { raw: '0', formatted: '0.00', note: 'Use chain explorer for accurate balance' };
}

async function explainTransaction(txData, chain) {
  const prompt = `You are a USDC transaction expert. Analyze this ${chain} transaction and explain in plain English what happened.

Focus on:
- Who sent USDC to whom
- How much USDC was transferred
- Any fees paid
- The purpose if identifiable (swap, transfer, bridge, etc.)

Transaction data:
${JSON.stringify(txData, null, 2)}

Provide a clear, concise explanation in 2-3 sentences.`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 500,
    messages: [{ role: 'user', content: prompt }]
  });

  return message.content[0].text;
}

app.listen(PORT, () => {
  console.log(`USDC-Decoder running on http://localhost:${PORT}`);
});
