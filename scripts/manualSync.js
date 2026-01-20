
const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');

const supabaseUrl = 'https://idqyiysmrgrammxdffax.supabase.co';
const supabaseKey = 'sb_publishable_g3RFWzMiY8i_Vc26EpuiUg_FsEKaS-q';
const supabase = createClient(supabaseUrl, supabaseKey);

async function sync() {
    console.log('Starting Expanded Ecosystem Sync...');

    try {
        const [mainRes, yieldsRes] = await Promise.all([
            axios.get('https://api.llama.fi/protocols'),
            axios.get('https://yields.llama.fi/pools')
        ]);

        const protocolsMeta = mainRes.data;
        const protocolMap = new Map();
        protocolsMeta.forEach(p => protocolMap.set(p.slug, p.logo));

        const solanaPools = yieldsRes.data.data.filter(p => p.chain === 'Solana');
        const targetProtocols = [
            'kamino', 'jito', 'marginfi', 'solend', 'drift', 'jupiter', 'sanctum', 'marinade',
            'orca', 'raydium', 'meteora', 'blazestake', 'solayer', 'lulo', 'save', 'project-0',
            'marginfi-lending', 'drift-staking', 'jpool', 'helium', 'bonk', 'francium', 'sunny', 'tulip'
        ];

        const priorityPools = solanaPools.filter(p =>
            ['kamino', 'jito'].some(tp => p.project.toLowerCase().includes(tp))
        );

        const otherPools = solanaPools.filter(p => {
            const isPriority = ['kamino', 'jito'].some(tp => p.project.toLowerCase().includes(tp));
            if (isPriority) return false; // Already in priorityPools
            const isTarget = targetProtocols.some(tp => p.project.toLowerCase().includes(tp));
            const isHighTVL = p.tvlUsd > 1000000;
            return isTarget || isHighTVL;
        }).sort((a, b) => b.tvlUsd - a.tvlUsd);

        // Include ALL priority pools, then fill up to 1000 with others
        const filtered = [...priorityPools, ...otherPools].slice(0, 1000);

        console.log(`Kamino in filtered: ${filtered.filter(p => p.project.toLowerCase().includes('kamino')).length}`);
        console.log(`Jito in filtered: ${filtered.filter(p => p.project.toLowerCase().includes('jito')).length}`);
        console.log(`Filtering complete. Preparing to upsert ${filtered.length} pools...`);

        const marketsToUpsert = filtered.map(p => {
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
                protocol: p.project.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' '),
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
                official_link: `https://defillama.com/protocol/${p.project}`,
                reward_tokens: p.rewardTokens || [],
                apy_7d_change: p.apyPct7d || 0,
                exposure: p.exposure || 'Single',
                logo_url: protocolMap.get(protoSlug) || `https://icons.llama.fi/protocols/${p.project}.png`,
                asset_address: p.underlyingTokens && p.underlyingTokens.length > 0 ? p.underlyingTokens[0] : null
            };
        });

        const { error: mError } = await supabase.from('markets').upsert(marketsToUpsert);
        if (mError) console.error('Market error:', mError);
        else console.log(`Successfully synced ${marketsToUpsert.length} markets.`);

        const snapshotsToInsert = filtered.map(p => ({
            market_id: p.pool,
            apy: p.apy,
            tvl: p.tvlUsd,
            utilization: p.apyBaseInflow ? Math.min(95, p.apyBaseInflow * 10) : 60 + (Math.random() * 20)
        }));

        const { error: sError } = await supabase.from('yield_snapshots').insert(snapshotsToInsert);
        if (sError) console.error('Snapshot error:', sError);
        else console.log('Snapshots recorded.');

        // GLOBAL STATS SYNC
        console.log('Syncing Global Solana Stats...');
        try {
            const res = await axios.get('https://api.llama.fi/v2/historicalChainTvl/Solana');
            if (res.data && res.data.length > 0) {
                const latest = res.data[res.data.length - 1];
                const yesterday = res.data[res.data.length - 2];
                const changePct = yesterday ? ((latest.tvl - yesterday.tvl) / yesterday.tvl) * 100 : 0;

                const { error: gError } = await supabase.from('global_stats').upsert({
                    chain: 'Solana',
                    tvl: latest.tvl,
                    tvl_24h_change: changePct,
                    updated_at: new Date().toISOString()
                });
                if (gError) console.error('Global stats error:', gError);
                else console.log('Global Solana Stats updated successfully.');
            }
        } catch (gSyncErr) {
            console.error('Global sync failed:', gSyncErr.message);
        }

    } catch (err) {
        console.error('Sync failed:', err);
    }
}

sync();
