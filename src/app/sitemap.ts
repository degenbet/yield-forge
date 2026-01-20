import { MetadataRoute } from 'next';
import { supabase } from '@/lib/supabase';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://yieldforge.app'; // Replace with actual domain

    // Fetch all market slugs
    const { data: markets } = await supabase
        .from('markets')
        .select('slug, updated_at');

    const marketEntries: MetadataRoute.Sitemap = (markets || []).map((m) => ({
        url: `${baseUrl}/dashboard/${m.slug}`,
        lastModified: new Date(m.updated_at),
        changeFrequency: 'daily',
        priority: 0.8,
    }));

    return [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 1,
        },
        {
            url: `${baseUrl}/dashboard`,
            lastModified: new Date(),
            changeFrequency: 'always',
            priority: 0.9,
        },
        ...marketEntries,
    ];
}
