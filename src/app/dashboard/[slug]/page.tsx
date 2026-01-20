import { Metadata } from 'next';
import { supabase } from '@/lib/supabase';
import MarketDetailClient from '@/components/dashboard/MarketDetailClient';

interface Props {
    params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;

    const { data: market } = await supabase
        .from('markets')
        .select('name, protocol, apy')
        .eq('slug', slug)
        .single();

    if (!market) {
        return {
            title: 'Market Not Found | YieldForge',
        };
    }

    return {
        title: `${market.name} (${market.apy.toFixed(2)}%) | ${market.protocol} on YieldForge`,
        description: `View real-time yields, historical performance, and security audits for ${market.name} on ${market.protocol}. Current APY: ${market.apy.toFixed(2)}%.`,
        openGraph: {
            title: `${market.name} Yield Analysis`,
            description: `Aggregated institutional-grade yield data for ${market.protocol} on Solana.`,
            images: [`https://defillama.com/icons/${market.protocol.toLowerCase().replace(/\s+/g, '-')}.png`],
        }
    };
}

export default function MarketDetailPage() {
    return <MarketDetailClient />;
}
