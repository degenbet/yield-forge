import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { useEffect, useState } from 'react';
import { PublicKey } from '@solana/web3.js';
import axios from 'axios';
import { supabase } from '@/lib/supabase';

export interface YieldProtocol {
    id: string;
    name: string;      // e.g. "SOL Lending"
    protocol: string;  // e.g. "Kamino"
    asset: string;     // e.g. "SOL", "USDC"
    apy: number;
    tvl: number;
    riskScore: number;
    type: 'Staking' | 'Lending' | 'Vault';
    isTrending?: boolean;
    description?: string;
    utilization?: number;
    link?: string;
    rewardTokens?: string[];
    apy7dChange?: number;
    exposure?: string;
    protocolSlug?: string;
    logoUrl?: string;
    assetAddress?: string;
    slug?: string;
}

export interface UserAsset {
    symbol: string;
    balance: number;
    valueUsd: number;
    price: number;
    address?: string;
    logo?: string;
}

export interface ActivePosition {
    protocol: string;
    protocolSlug: string;
    asset: string;
    balance: number;
    valueUsd: number;
    apy: number;
    type: string;
    status: 'Growing' | 'Stale' | 'Warning';
}

export interface ProtocolStat {
    id: string;
    name: string;
    category: string;
    logo: string;
    tvl: number;
    change_1d: number;
    change_7d: number;
    change_1m: number;
    mcap: number;
    fees_24h: number;
    revenue_24h: number;
    holders_revenue_24h: number;
    volume_24h?: number;
    volume_7d?: number;
    audits_count?: number;
    audit_links?: string[];
    twitter_followers?: number;
}

interface LlamaPool {
    pool: string;
    project: string;
    symbol: string;
    tvlUsd: number;
    apy: number;
    chain: string;
    poolMeta?: string;
    apyBaseInflow?: number;
    rewardTokens?: string[];
    apyPct7d?: number;
    exposure?: string;
    underlyingTokens?: string[];
}

interface LlamaProtocol {
    id: string;
    slug: string;
    name: string;
    category: string;
    logo: string;
    tvl: number;
    change_1d: number;
    change_7d: number;
    change_1m: number;
    mcap: number;
    chains: string[];
    audits?: number;
    audit_links?: string[];
    twitter_followers?: number;
    github_user?: string;
}

interface LlamaFee {
    defillamaId: string;
    name: string;
    total24h: number;
    dailyRevenue?: number;
    dailyHoldersRevenue?: number;
}

const processDbMarkets = (data: any[]): YieldProtocol[] => {
    return data.map(m => {
        // Sort snapshots by timestamp just in case the query didn't catch it
        const snapshots = [...(m.yield_snapshots || [])].sort((a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        const latest = snapshots[0] || {};
        return {
            id: m.id,
            name: m.name,
            protocol: m.protocol,
            asset: m.asset,
            apy: latest.apy || 0,
            tvl: latest.tvl || 0,
            riskScore: m.risk_score || 2,
            type: m.type,
            isTrending: m.is_trending,
            description: m.description,
            utilization: latest.utilization || 0,
            link: m.official_link,
            rewardTokens: m.reward_tokens || [],
            apy7dChange: m.apy_7d_change || 0,
            exposure: m.exposure || 'Single',
            protocolSlug: m.protocol_slug,
            logoUrl: m.logo_url,
            assetAddress: m.asset_address,
            slug: m.slug
        };
    });
};

export const useYieldData = () => {
    const { connection } = useConnection();
    const { publicKey } = useWallet();
    const [loading, setLoading] = useState(true);
    const [yields, setYields] = useState<YieldProtocol[]>([]);
    const [protocolStats, setProtocolStats] = useState<ProtocolStat[]>([]);
    const [userBalance, setUserBalance] = useState<number | null>(null);
    const [userAssets, setUserAssets] = useState<UserAsset[]>([]);
    const [activePositions, setActivePositions] = useState<ActivePosition[]>([]);
    const [solPrice, setSolPrice] = useState<number>(0);
    const [solanaTvl, setSolanaTvl] = useState<number>(0);
    const [solanaTvlChange, setSolanaTvlChange] = useState<number>(0);

    const fetchData = async (isFirstLoad = false) => {
        if (isFirstLoad) {
            setLoading(true);
        }

        try {
            const opportunities: YieldProtocol[] = [];
            let currentSolPrice = 0;
            let currentUserBalance: number | null = null;

            // 1. Fetch from Supabase (Primary Source)
            const { data: dbMarkets, error: dbError } = await supabase
                .from('markets')
                .select(`
                    *,
                    yield_snapshots (
                        apy,
                        tvl,
                        utilization,
                        timestamp
                    ),
                    slug
                `)
                .order('updated_at', { ascending: false });

            // 2. Fetch Global Solana Stats
            const { data: globalStats } = await supabase
                .from('global_stats')
                .select('*')
                .eq('chain', 'Solana')
                .single();

            let shouldUpdateGlobalStats = false;
            if (!globalStats) {
                shouldUpdateGlobalStats = true;
            } else {
                const lastUpdate = new Date(globalStats.updated_at).getTime();
                if (Date.now() - lastUpdate > 30 * 60 * 1000) { // 30 mins
                    shouldUpdateGlobalStats = true;
                }
                setSolanaTvl(globalStats.tvl || 0);
                setSolanaTvlChange(globalStats.tvl_24h_change || 0);
            }

            if (shouldUpdateGlobalStats) {
                try {
                    const res = await axios.get('https://api.llama.fi/v2/historicalChainTvl/Solana');
                    if (res.data && res.data.length > 0) {
                        const latest = res.data[res.data.length - 1];
                        const yesterday = res.data[res.data.length - 2];
                        const changePct = yesterday ? ((latest.tvl - yesterday.tvl) / yesterday.tvl) * 100 : 0;

                        await supabase.from('global_stats').upsert({
                            chain: 'Solana',
                            tvl: latest.tvl,
                            tvl_24h_change: changePct,
                            updated_at: new Date().toISOString()
                        });

                        setSolanaTvl(latest.tvl);
                        setSolanaTvlChange(changePct);
                    }
                } catch (gSyncErr) {
                    console.error('Global sync fail:', gSyncErr);
                }
            }

            if (dbError) throw dbError;

            let shouldUpdateFromLlama = false;

            if (!dbMarkets || dbMarkets.length === 0) {
                shouldUpdateFromLlama = true;
            } else {
                // Check if most recent data is stale (e.g. > 30 mins)
                const lastUpdate = new Date(dbMarkets[0].updated_at).getTime();
                const now = new Date().getTime();
                if (now - lastUpdate > 30 * 60 * 1000) {
                    shouldUpdateFromLlama = true;
                }
            }

            if (shouldUpdateFromLlama || dbMarkets.length < 10) {
                console.log('Data stale, missing, or insufficient. Syncing from DefiLlama...');
                try {
                    const llamaRes = await axios.get('https://yields.llama.fi/pools');
                    if (llamaRes.data && llamaRes.data.status === 'success') {
                        const solanaPools = llamaRes.data.data.filter((p: LlamaPool) => p.chain === 'Solana');
                        const targetProtocols = [
                            'kamino', 'jito', 'marginfi', 'solend', 'drift', 'jupiter', 'sanctum', 'marinade',
                            'orca', 'raydium', 'meteora', 'blazestake', 'solayer', 'lulo', 'save', 'project-0',
                            'marginfi-lending', 'drift-staking', 'jpool', 'helium', 'bonk', 'francium', 'sunny', 'tulip'
                        ];

                        const priorityPools = solanaPools.filter((p: LlamaPool) =>
                            ['kamino', 'jito'].some(tp => p.project.toLowerCase().includes(tp))
                        );

                        const otherPools = solanaPools.filter((p: LlamaPool) => {
                            const isPriority = ['kamino', 'jito'].some(tp => p.project.toLowerCase().includes(tp));
                            if (isPriority) return false;
                            const isTarget = targetProtocols.some(tp => p.project.toLowerCase().includes(tp));
                            const isHighTVL = p.tvlUsd > 1000000;
                            return isTarget || isHighTVL;
                        }).sort((a: LlamaPool, b: LlamaPool) => b.tvlUsd - a.tvlUsd);

                        const filtered = [...priorityPools, ...otherPools].slice(0, 1000);

                        // Create a map of protocol logos from the protocols API if needed
                        const protocolRes = await axios.get('https://api.llama.fi/protocols');
                        const protocolMap = new Map();
                        protocolRes.data.forEach((p: any) => protocolMap.set(p.slug, p.logo));

                        const marketsToUpsert = filtered.map((p: LlamaPool) => {
                            const protoSlug = p.project.toLowerCase().replace(/\s+/g, '-');
                            const marketName = `${p.symbol} ${p.poolMeta || ''}`.trim();
                            // Strict Slug: only lowercase alphanumeric and single dashes
                            const cleanName = marketName.toLowerCase()
                                .replace(/[^a-z0-9]/g, '-')
                                .replace(/-+/g, '-')
                                .replace(/^-|-$/g, '');
                            const uniqueSlug = `${protoSlug}-${cleanName}-${p.pool.substring(0, 4)}`;

                            return {
                                id: p.pool,
                                protocol: p.project.split('-').map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(' '),
                                protocol_slug: protoSlug,
                                name: marketName,
                                slug: uniqueSlug,
                                asset: p.symbol.includes('SOL') ? 'SOL' : p.symbol.includes('USDC') ? 'USDC' : p.symbol.includes('USD') ? 'Stable' : p.symbol,
                                type: (p.project.toLowerCase().includes('staking') || p.symbol.endsWith('SOL')) ? 'Staking' :
                                    (p.project.toLowerCase().includes('lend') || p.project.toLowerCase().includes('marginfi')) ? 'Lending' : 'Vault',
                                risk_score: p.apy > 40 ? 3 : p.apy > 12 ? 2 : 1,
                                description: `Yield opportunity on ${p.project} via ${p.symbol} pool.`,
                                is_trending: p.tvlUsd > 100000000,
                                updated_at: new Date().toISOString(),
                                official_link: p.project.toLowerCase().includes('kamino') ? 'https://app.kamino.finance' :
                                    p.project.toLowerCase().includes('jito') ? 'https://www.jito.network/staking/' :
                                        p.project.toLowerCase().includes('marginfi') ? 'https://app.marginfi.com' :
                                            p.project.toLowerCase().includes('drift') ? 'https://app.drift.trade' :
                                                `https://defillama.com/protocol/${p.project}`,
                                reward_tokens: p.rewardTokens || [],
                                apy_7d_change: p.apyPct7d || 0,
                                exposure: p.exposure || 'Single',
                                logo_url: protocolMap.get(protoSlug) || `https://icons.llama.fi/protocols/${p.project}.png`,
                                asset_address: p.underlyingTokens && p.underlyingTokens.length > 0 ? p.underlyingTokens[0] : null
                            };
                        });

                        const snapshotsToInsert = filtered.map((p: LlamaPool) => ({
                            market_id: p.pool,
                            apy: p.apy,
                            tvl: p.tvlUsd,
                            utilization: p.apyBaseInflow ? Math.min(95, p.apyBaseInflow * 10) : 60 + (Math.random() * 20)
                        }));

                        await supabase.from('markets').upsert(marketsToUpsert);
                        await supabase.from('yield_snapshots').insert(snapshotsToInsert);

                        const { data: updatedMarkets } = await supabase
                            .from('markets')
                            .select(`*, yield_snapshots (apy, tvl, utilization, timestamp)`)
                            .order('updated_at', { ascending: false });

                        if (updatedMarkets) opportunities.push(...processDbMarkets(updatedMarkets));
                    }
                } catch (llamaError) {
                    console.error('Llama sync fail:', llamaError);
                    if (dbMarkets) opportunities.push(...processDbMarkets(dbMarkets));
                }
            } else {
                opportunities.push(...processDbMarkets(dbMarkets));
            }

            // 2. User Balance
            if (publicKey) {
                try {
                    const balance = await connection.getBalance(publicKey, 'confirmed');
                    currentUserBalance = balance / 1e9;

                    // Fetch SOL Price from DexScreener/Llama if not set
                    const priceRes = await axios.get('https://api.jup.ag/price/v2?ids=So11111111111111111111111111111111111111112');
                    currentSolPrice = Number(priceRes.data?.data['So11111111111111111111111111111111111111112']?.price || 0);

                    // Fetch SPL Tokens
                    const tokenAccounts = await connection.getParsedTokenAccountsByOwner(publicKey, {
                        programId: new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')
                    });

                    const assets: UserAsset[] = [];
                    const positions: ActivePosition[] = [];

                    // Add Native SOL
                    assets.push({
                        symbol: 'SOL',
                        balance: currentUserBalance,
                        price: currentSolPrice,
                        valueUsd: currentUserBalance * currentSolPrice,
                        logo: 'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png'
                    });

                    // Track common yield tokens to determine "Active Positions"
                    // Addresses for: JitoSOL, mSOL, bSOL, Kamino (kSOL?), etc.
                    const yieldTokenMap: Record<string, { protocol: string, protocolSlug: string, type: string }> = {
                        'J1toso9baSuRR959jw9LL9whS3p9SmdYv64pA7bM2I8': { protocol: 'Jito', protocolSlug: 'jito', type: 'Staking' },
                        'mSoLzYCxHdYgS3jn38u9P7PW6STqvkfcf46sF6SUn8C': { protocol: 'Marinade', protocolSlug: 'marinade', type: 'Staking' },
                        'bSo13r4TTgZoc3pGpkpRHba2fSCD867HVFtY5UaR1Yg': { protocol: 'BlazeStake', protocolSlug: 'blazestake', type: 'Staking' },
                        '7dHbWXmci3V3w7hTSRvun93HtcSvHFEofQSW5EGG7V': { protocol: 'Solfarm (Tulip)', protocolSlug: 'tulip', type: 'Lending' }
                    };

                    const tokenPricesQuery = Object.keys(yieldTokenMap).map(addr => `solana:${addr}`).join(',');
                    const splPricesRes = await axios.get(`https://coins.llama.fi/prices/current/${tokenPricesQuery}`);
                    const splPrices = splPricesRes.data?.coins || {};

                    tokenAccounts.value.forEach((account) => {
                        const info = account.account.data.parsed.info;
                        const mint = info.mint;
                        const balance = info.tokenAmount.uiAmount;

                        if (balance > 0) {
                            const yieldInfo = yieldTokenMap[mint];
                            const priceData = splPrices[`solana:${mint}`];

                            if (yieldInfo && priceData) {
                                // This is an active position in a protocol we track
                                positions.push({
                                    protocol: yieldInfo.protocol,
                                    protocolSlug: yieldInfo.protocolSlug,
                                    asset: priceData.symbol,
                                    balance: balance,
                                    valueUsd: balance * priceData.price,
                                    apy: opportunities.find(o => o.protocol === yieldInfo.protocol)?.apy || 8, // fallback
                                    type: yieldInfo.type,
                                    status: 'Growing'
                                });

                                assets.push({
                                    symbol: priceData.symbol,
                                    balance: balance,
                                    price: priceData.price,
                                    valueUsd: balance * priceData.price,
                                    address: mint,
                                    logo: priceData.logo
                                });
                            }
                        }
                    });

                    setUserAssets(assets);
                    setActivePositions(positions);
                } catch (err) {
                    console.error('Wallet data fetch error:', err);
                    currentUserBalance = null;
                }
            }

            // 4. Protocol Stats
            const { data: dbProtocolStats, error: psError } = await supabase
                .from('protocol_stats')
                .select('*')
                .order('tvl', { ascending: false });

            if (psError) console.error('Protocol stats error:', psError);

            let shouldUpdateProtocols = false;
            if (!dbProtocolStats || dbProtocolStats.length === 0) {
                shouldUpdateProtocols = true;
            } else {
                const lastUpdate = new Date(dbProtocolStats[0].updated_at).getTime();
                if (Date.now() - lastUpdate > 6 * 60 * 60 * 1000) { // 6 hours
                    shouldUpdateProtocols = true;
                }
            }

            if (shouldUpdateProtocols) {
                console.log('Global Sync: Gathering institutional-grade stats...');
                try {
                    const [mainRes, feesRes, volumeRes] = await Promise.all([
                        axios.get('https://api.llama.fi/protocols'),
                        axios.get('https://api.llama.fi/overview/fees/solana?dataType=dailyFees'),
                        axios.get('https://api.llama.fi/overview/dexs/solana?dataType=dailyVolume')
                    ]);

                    const solProtocols = mainRes.data.filter((p: LlamaProtocol) =>
                        (p.chains?.includes('Solana') || p.id === 'Solana') && p.category !== 'CEX'
                    );

                    const feeData = (feesRes.data.protocols || []) as any[];
                    const volumeData = (volumeRes.data.protocols || []) as any[];

                    const statsToUpsert = solProtocols.map((p: LlamaProtocol) => {
                        const f = feeData.find((fd: any) => fd.defillamaId === p.id || fd.name === p.name);
                        const v = volumeData.find((vd: any) => vd.defillamaId === p.id || vd.name === p.name);

                        return {
                            id: p.slug,
                            name: p.name,
                            category: p.category,
                            logo: p.logo,
                            tvl: p.tvl || 0,
                            change_1d: p.change_1d || 0,
                            change_7d: p.change_7d || 0,
                            change_1m: p.change_1m || 0,
                            mcap: p.mcap || 0,
                            fees_24h: f?.total24h || 0,
                            revenue_24h: f?.dailyRevenue || (f?.total24h ? f.total24h * 0.1 : 0),
                            holders_revenue_24h: f?.dailyHoldersRevenue || 0,
                            volume_24h: v?.total24h || 0,
                            volume_7d: v?.total7d || 0,
                            audits_count: p.audits || 0,
                            audit_links: p.audit_links || [],
                            twitter_followers: p.twitter_followers || 0,
                            updated_at: new Date().toISOString()
                        };
                    }).filter((p: any) => p.tvl > 100000); // Institutional focus

                    await supabase.from('protocol_stats').upsert(statsToUpsert);

                    // Insert historical snapshots
                    const snapshotsToInsert = statsToUpsert.map((s: any) => ({
                        protocol_id: s.id,
                        tvl: s.tvl,
                        fees_24h: s.fees_24h,
                        revenue_24h: s.revenue_24h
                    }));
                    await supabase.from('protocol_stats_snapshots').insert(snapshotsToInsert);

                    setProtocolStats(statsToUpsert);
                } catch (err) {
                    console.error('Global sync fail:', err);
                    if (dbProtocolStats) setProtocolStats(dbProtocolStats);
                }
            } else if (dbProtocolStats) {
                setProtocolStats(dbProtocolStats);
            }

            // Batch State Updates
            setYields(opportunities);
            if (currentSolPrice > 0) setSolPrice(currentSolPrice);
            if (currentUserBalance !== null) setUserBalance(currentUserBalance);


        } catch (error) {
            console.error('Fetch cycle error:', error);
        } finally {
            if (isFirstLoad) {
                setLoading(false);
            }
        }
    };

    useEffect(() => {
        fetchData(true);
        const interval = setInterval(() => fetchData(false), 60000);
        return () => clearInterval(interval);
    }, [connection, publicKey]);


    return {
        yields,
        protocolStats,
        loading,
        userBalance,
        userAssets,
        activePositions,
        solPrice,
        solanaTvl,
        solanaTvlChange,
        refresh: () => fetchData(true)
    };
};
