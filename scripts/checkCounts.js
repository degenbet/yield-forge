const axios = require('axios');

async function check() {
    try {
        const res = await axios.get('https://yields.llama.fi/pools');
        const solanaPools = res.data.data.filter(p => p.chain === 'Solana');

        const targetProtocols = [
            'kamino', 'jito', 'marginfi', 'solend', 'drift', 'jupiter', 'sanctum', 'marinade',
            'orca', 'raydium', 'meteora', 'blazestake', 'solayer', 'lulo', 'save', 'project-0',
            'marginfi-lending', 'drift-staking', 'jpool', 'helium', 'bonk', 'francium', 'sunny', 'tulip'
        ];

        const meetFilter = solanaPools.filter(p => {
            const isPriority = ['kamino', 'jito'].some(tp => p.project.toLowerCase().includes(tp));
            const isTarget = targetProtocols.some(tp => p.project.toLowerCase().includes(tp));
            const isHighTVL = p.tvlUsd > 1000000;
            return isPriority || isTarget || isHighTVL;
        });

        console.log(`Total meeting filter: ${meetFilter.length}`);

        const sorted = meetFilter.sort((a, b) => b.tvlUsd - a.tvlUsd);
        const top500 = sorted.slice(0, 500);

        console.log(`Kamino in top 500: ${top500.filter(p => p.project.toLowerCase().includes('kamino')).length}`);

        // Find where the last Kamino pool is in the sorted list
        const lastKaminoIndex = sorted.findIndex(p => p.project.toLowerCase().includes('kamino'), sorted.length - 1);
        console.log(`Last Kamino pool index in sorted list: ${meetFilter.map(p => p.project.toLowerCase().includes('kamino')).lastIndexOf(true)}`);

    } catch (err) {
        console.error(err);
    }
}

check();
