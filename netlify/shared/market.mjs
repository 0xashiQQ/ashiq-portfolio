const MARKET_URL = 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd&include_24hr_change=true';

export async function fetchMarket() {
  const response = await fetch(MARKET_URL, {
    headers: { Accept: 'application/json', 'User-Agent': 'PortfolioChat/1.0' },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error('Market provider returned an error.');
  const raw = await response.json();
  return {
    BTC: { usd: raw?.bitcoin?.usd, change: raw?.bitcoin?.usd_24h_change ?? 0 },
    ETH: { usd: raw?.ethereum?.usd, change: raw?.ethereum?.usd_24h_change ?? 0 },
    SOL: { usd: raw?.solana?.usd, change: raw?.solana?.usd_24h_change ?? 0 },
  };
}
