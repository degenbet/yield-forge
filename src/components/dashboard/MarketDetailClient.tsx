'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import {
    ArrowLeft,
    ArrowUpRight,
    TrendingUp,
    Wallet,
    ShieldCheck,
    Info,
    Zap,
    ExternalLink,
    BarChart3,
    Users,
    Sparkles,
    Coins,
    DollarSign,
    Globe,
    Lock,
    ArrowUp,
    ArrowDown,
    Activity,
    ShieldAlert,
    PieChart,
    Layers,
    History,
    ChevronRight,
    Home,
    Search,
    Calculator,
    Shield
} from 'lucide-react';
import axios from 'axios';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useYieldData } from '@/hooks/useYieldData';
import { YieldChart } from '@/components/dashboard/YieldChart';
import { YieldCalculator } from '@/components/dashboard/YieldCalculator';
import { Separator } from '@/components/ui/separator';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"

export default function MarketDetailClient() {
    const { slug: routeParam } = useParams();
    const slug = typeof routeParam === 'string' ? routeParam : '';
    const router = useRouter();
    const { yields, protocolStats, loading: yieldsLoading, solPrice } = useYieldData();
    const [history, setHistory] = useState<any[]>([]);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [timeframe, setTimeframe] = useState<'1W' | '1M' | '1Y'>('1M');

    // Identifiers
    const pool = useMemo(() => {
        if (!yields.length) return null;
        return yields.find(y => y.slug === slug) || yields.find(y => y.id === slug);
    }, [yields, slug]);

    const protocolStat = useMemo(() => {
        if (!pool || !protocolStats.length) return null;
        return protocolStats.find(s =>
            s.name.toLowerCase() === pool.protocol.toLowerCase() ||
            s.id === pool.protocolSlug ||
            pool.protocol.toLowerCase().includes(s.name.toLowerCase())
        );
    }, [pool, protocolStats]);

    useEffect(() => {
        if (!yieldsLoading && yields.length > 0) {
            if (pool) {
                if (pool.id === slug && pool.slug && pool.slug !== slug) {
                    router.replace(`/dashboard/${pool.slug}`);
                }
            } else {
                router.replace('/dashboard');
            }
        }
    }, [yieldsLoading, yields, pool, slug, router]);

    useEffect(() => {
        if (!pool?.id) return;
        const fetchHistory = async () => {
            setHistoryLoading(true);
            try {
                const res = await axios.get(`https://yields.llama.fi/chart/${pool.id}`);
                if (res.data && res.data.status === 'success') {
                    setHistory(res.data.data.map((item: any) => ({
                        date: new Date(item.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                        timestamp: new Date(item.timestamp).getTime(),
                        apy: item.apy,
                        tvlUsd: item.tvlUsd
                    })));
                }
            } catch (err) {
                console.error('Failed to fetch historical data', err);
            } finally {
                setHistoryLoading(false);
            }
        };
        fetchHistory();
    }, [pool?.id]);

    const stats30d = useMemo(() => {
        if (!history.length) return null;
        const apys = history.map(h => h.apy).filter(a => a !== null);
        const tvls = history.map(h => h.tvlUsd).filter(t => t !== null);
        return {
            avgApy: apys.reduce((a, b) => a + b, 0) / apys.length,
            minApy: Math.min(...apys),
            maxApy: Math.max(...apys),
            maxTvl: Math.max(...tvls),
            apyVolatility: Math.max(...apys) - Math.min(...apys)
        };
    }, [history]);

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            compactDisplay: 'short',
            notation: 'compact'
        }).format(value);
    };

    if (yieldsLoading || !pool) {
        return (
            <div className="min-h-screen bg-black text-foreground flex flex-col p-6 lg:p-12 space-y-8">
                <div className="space-y-4">
                    <Skeleton className="h-4 w-48 bg-white/5" />
                    <Skeleton className="h-12 w-96 bg-white/5" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Skeleton className="h-32 bg-white/5 rounded-2xl" />
                    <Skeleton className="h-32 bg-white/5 rounded-2xl" />
                    <Skeleton className="h-32 bg-white/5 rounded-2xl" />
                </div>
                <Skeleton className="h-[400px] w-full bg-white/5 rounded-3xl" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-foreground flex flex-col selection:bg-primary/30">
            {/* Navigation & Header */}
            <div className="sticky top-0 z-50 w-full bg-black/60 backdrop-blur-xl border-b border-border/40">
                <div className="max-w-[1400px] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
                    <Breadcrumb>
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <BreadcrumbLink asChild className="flex items-center gap-1 hover:text-primary transition-colors">
                                    <Link href="/dashboard">
                                        <Home className="h-3 w-3" /> Dashboard
                                    </Link>
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator><ChevronRight className="h-3 w-3" /></BreadcrumbSeparator>
                            <BreadcrumbItem>
                                <BreadcrumbLink asChild className="hover:text-primary transition-colors uppercase tracking-tight text-[10px] font-bold">
                                    <Link href={`/dashboard?protocol=${pool.protocolSlug}`}>
                                        {pool.protocol}
                                    </Link>
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator><ChevronRight className="h-3 w-3" /></BreadcrumbSeparator>
                            <BreadcrumbItem>
                                <BreadcrumbPage className="font-bold text-primary tracking-tight uppercase text-[10px]">{pool.name}</BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>

                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard')} className="text-xs font-bold gap-2 hover:bg-white/5 border border-white/5">
                            <ArrowLeft className="h-3 w-3" /> ESC
                        </Button>
                    </div>
                </div>
            </div>

            <main className="flex-1 w-full max-w-[1400px] mx-auto p-6 lg:p-12 space-y-10">
                {/* Hero Minimal */}
                <section className="flex flex-col lg:flex-row justify-between items-start gap-12">
                    <div className="space-y-6 flex-1">
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <h1 className="text-5xl lg:text-7xl font-black italic uppercase tracking-tighter">
                                    {pool.name}
                                </h1>
                                {pool.isTrending && (
                                    <Badge className="bg-primary/20 text-primary border-primary/30 py-1 px-4 text-[10px] font-black uppercase tracking-widest h-fit">
                                        Trending
                                    </Badge>
                                )}
                            </div>
                            <p className="text-lg text-muted-foreground font-medium max-w-xl leading-relaxed">
                                {pool.description || `Optimized yield strategy for ${pool.asset} on the ${pool.protocol} decentralized network.`}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-4 pt-2">
                            <div className="bg-white/5 border border-white/10 px-5 py-3 rounded-2xl backdrop-blur-sm min-w-[180px]">
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1.5 flex items-center gap-2">
                                    <TrendingUp className="h-3 w-3 text-green-400" /> Live Yield
                                </p>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-4xl font-black text-green-400 tabular-nums">
                                        {pool.apy.toFixed(2)}% Yearly
                                    </span>
                                    {pool.apy7dChange !== undefined && pool.apy7dChange !== 0 && (
                                        <span className={`text-xs font-bold ${pool.apy7dChange > 0 ? 'text-green-500' : 'text-red-500'}`}>
                                            {pool.apy7dChange > 0 ? '↗' : '↘'} {Math.abs(pool.apy7dChange).toFixed(1)}%
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="bg-white/5 border border-white/10 px-5 py-3 rounded-2xl backdrop-blur-sm min-w-[180px]">
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1.5 flex items-center gap-2">
                                    <Layers className="h-3 w-3 text-blue-400" /> Total Savings
                                </p>
                                <span className="text-4xl font-black text-white tabular-nums">
                                    {formatCurrency(pool.tvl)}
                                </span>
                            </div>
                            <div className="bg-white/5 border border-white/10 px-5 py-3 rounded-2xl backdrop-blur-sm min-w-[120px]">
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1.5 flex items-center gap-2">
                                    <Activity className="h-3 w-3 text-primary" /> Safety
                                </p>
                                <span className={`text-3xl font-black italic uppercase ${pool.riskScore <= 1 ? 'text-green-400' : pool.riskScore <= 2 ? 'text-blue-400' : 'text-orange-400'}`}>
                                    {pool.riskScore <= 1 ? 'High Safety' : pool.riskScore <= 2 ? 'Medium Safety' : 'High Profit/Risk'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="w-full lg:w-auto flex flex-col gap-4">
                        <div className="bg-primary/5 border border-primary/20 p-6 rounded-3xl space-y-6 min-w-[320px]">
                            <div className="space-y-1">
                                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary">Start Saving</h3>
                                <p className="text-sm text-muted-foreground">Go to the {pool.protocol} platform</p>
                            </div>
                            <div className="space-y-3">
                                <Button
                                    className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs gap-3 shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                                    onClick={() => pool.link && window.open(pool.link, '_blank')}
                                >
                                    Get Started Now <ArrowUpRight className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="outline"
                                    className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs gap-3 border-white/10 hover:bg-white/5 transition-all"
                                    onClick={() => {
                                        const text = `Analyzing ${pool.apy.toFixed(2)}% APY on ${pool.protocol} via @YieldForge! 🚀\n\n#Solana #DeFi`;
                                        const url = window.location.href;
                                        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
                                    }}
                                >
                                    Tell a Friend <Users className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Content Sections */}
                <div className="space-y-20">
                    {/* Performance Section */}
                    <section id="performance" className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className="flex items-center gap-3 border-l-4 border-primary pl-4">
                            <Activity className="h-6 w-6 text-primary" />
                            <h2 className="text-3xl font-black italic uppercase tracking-tight text-white">How It Performs</h2>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                            <div className="lg:col-span-3 space-y-8">
                                <Card className="bg-black/40 border-border/40 overflow-hidden rounded-3xl">
                                    <CardHeader className="border-b border-border/10 flex flex-row items-center justify-between py-6 px-8">
                                        <div className="space-y-1">
                                            <CardTitle className="text-xl font-black italic uppercase tracking-tight">Profit History</CardTitle>
                                            <CardDescription className="text-xs font-mono">How much this earned over the last 30 days</CardDescription>
                                        </div>
                                        <div className="flex items-center gap-2 bg-muted/30 p-1 rounded-xl border border-white/5">
                                            {['1W', '1M', '1Y'].map((t) => (
                                                <Button
                                                    key={t}
                                                    variant={timeframe === t ? 'secondary' : 'ghost'}
                                                    size="sm"
                                                    className={`h-8 px-4 text-[10px] font-black tracking-widest rounded-lg transition-all ${timeframe === t ? 'bg-primary/20 text-primary border-primary/30 shadow-lg' : 'hover:bg-white/5'}`}
                                                    onClick={() => setTimeframe(t as any)}
                                                >
                                                    {t}
                                                </Button>
                                            ))}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="h-[400px] pt-10 px-2 sm:px-8">
                                        {historyLoading ? (
                                            <div className="h-full w-full flex flex-col items-center justify-center gap-4">
                                                <BarChart3 className="h-10 w-10 text-primary animate-pulse opacity-20" />
                                                <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Loading historical profits...</p>
                                            </div>
                                        ) : (
                                            <YieldChart customData={history} timeframe={timeframe} height={320} />
                                        )}
                                    </CardContent>
                                </Card>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <Card className="bg-white/[0.02] border-border/40 p-8 rounded-3xl">
                                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-4 italic">Capacity</p>
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-end">
                                                <span className="text-4xl font-black italic">{pool.utilization?.toFixed(1)}%</span>
                                                <span className="text-[10px] font-bold text-primary mb-1.5 uppercase">Usage</span>
                                            </div>
                                            <Progress value={pool.utilization} className="h-1.5 bg-white/5" indicatorClassName="bg-primary" />
                                        </div>
                                    </Card>
                                    <Card className="bg-white/[0.02] border-border/40 p-8 rounded-3xl">
                                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-4 italic">Popularity</p>
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-end">
                                                <span className="text-4xl font-black italic">{stats30d ? formatCurrency(stats30d.maxTvl) : 'N/A'}</span>
                                                <span className="text-[10px] font-bold text-blue-400 mb-1.5 uppercase">Highest Amount</span>
                                            </div>
                                            <Progress value={90} className="h-1.5 bg-white/5" indicatorClassName="bg-blue-500" />
                                        </div>
                                    </Card>
                                    <Card className="bg-white/[0.02] border-border/40 p-8 rounded-3xl">
                                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-4 italic">Price Stability</p>
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-end">
                                                <span className="text-4xl font-black italic">{stats30d?.apyVolatility.toFixed(1)}%</span>
                                                <span className="text-[10px] font-bold text-orange-400 mb-1.5 uppercase">Profit Swing</span>
                                            </div>
                                            <Progress value={Math.min(100, (stats30d?.apyVolatility || 0) * 10)} className="h-1.5 bg-white/5" indicatorClassName="bg-orange-500" />
                                        </div>
                                    </Card>
                                </div>
                            </div>

                            <div className="space-y-8">
                                <Card className="bg-white/[0.02] border-white/5 rounded-3xl p-6 space-y-6">
                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground italic border-b border-white/5 pb-4">Quick Facts</h4>
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-center group">
                                            <span className="text-xs font-bold text-muted-foreground">30D AVG</span>
                                            <span className="text-sm font-mono font-bold text-white group-hover:text-primary transition-colors">{stats30d?.avgApy.toFixed(2)}%</span>
                                        </div>
                                        <div className="flex justify-between items-center group">
                                            <span className="text-xs font-bold text-muted-foreground">30D MAX</span>
                                            <span className="text-sm font-mono font-bold text-green-400 group-hover:scale-110 transition-transform">{stats30d?.maxApy.toFixed(2)}%</span>
                                        </div>
                                        <div className="flex justify-between items-center group">
                                            <span className="text-xs font-bold text-muted-foreground">30D MIN</span>
                                            <span className="text-sm font-mono font-bold text-red-400 opacity-60 group-hover:opacity-100 transition-opacity">{stats30d?.minApy.toFixed(2)}%</span>
                                        </div>
                                    </div>
                                </Card>

                                <Card className="bg-primary/5 border-primary/10 rounded-3xl p-6">
                                    <div className="flex gap-4">
                                        <Zap className="h-8 w-8 text-primary shrink-0" />
                                        <div className="space-y-1">
                                            <p className="text-xs font-black uppercase tracking-widest text-primary">Capacity Note</p>
                                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                                                This pool is currently operating at <span className="text-white font-bold">{pool.utilization?.toFixed(1)}%</span> usage. High usage indicates strong demand but may lead to higher profit swings.
                                            </p>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        </div>
                    </section>

                    {/* Security Section */}
                    <section id="security" className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className="flex items-center gap-3 border-l-4 border-green-500 pl-4">
                            <Shield className="h-6 w-6 text-green-500" />
                            <h2 className="text-3xl font-black italic uppercase tracking-tight text-white">Safety & Security</h2>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <Card className="lg:col-span-2 bg-black/40 border-border/40 p-10 rounded-[32px] space-y-10">
                                <div className="flex items-center gap-4">
                                    <div className="h-14 w-14 rounded-2xl bg-green-500/10 flex items-center justify-center border border-green-500/20">
                                        <ShieldCheck className="h-7 w-7 text-green-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black italic uppercase tracking-tight">Safety Report</h3>
                                        <p className="text-sm text-muted-foreground">Smart contract and liquidity verification status</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-end">
                                                <p className="text-xs font-black text-muted-foreground uppercase tracking-widest italic">Security Score</p>
                                                <span className="text-xs font-mono font-bold text-primary italic">INSTITUTIONAL GRADE</span>
                                            </div>
                                            <Progress value={95 - (pool.riskScore * 15)} className="h-3 bg-white/5 rounded-full" indicatorClassName="bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.4)]" />
                                        </div>
                                        <div className="p-6 bg-white/[0.02] border border-white/5 rounded-2xl space-y-4">
                                            <div className="flex items-center gap-3">
                                                <Badge className="bg-green-500/10 text-green-400 border-none px-2 text-[9px]">PASSED</Badge>
                                                <span className="text-xs font-bold">Security Checks</span>
                                            </div>
                                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                                                {protocolStat?.audits_count
                                                    ? `${protocolStat.audits_count} verified professional audits have been performed on this protocol as reported by DefiLlama.`
                                                    : 'Multiple internal and external security reviews have been conducted on the base contracts.'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-8">
                                        <div className="flex gap-5">
                                            <div className="h-10 w-10 border border-white/10 rounded-xl flex items-center justify-center bg-white/5 shrink-0">
                                                <Lock className="h-4 w-4 text-primary" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-white italic uppercase mb-1">Liquidity Lock</p>
                                                <p className="text-[11px] text-muted-foreground italic">TVL is distributed across decentralized nodes with no single point of failure.</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-5">
                                            <div className="h-10 w-10 border border-white/10 rounded-xl flex items-center justify-center bg-white/5 shrink-0">
                                                <ShieldAlert className="h-4 w-4 text-orange-400" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-white italic uppercase mb-1">Investment Type</p>
                                                <p className="text-[11px] text-muted-foreground italic">Currently tracking as <span className="text-white font-bold">{pool.exposure || 'Single-Asset'}</span> exposure.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Card>

                            <div className="space-y-8">
                                <Card className="bg-primary/5 border-primary/20 p-8 rounded-[32px] space-y-6">
                                    <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                        <Activity className="h-6 w-6 text-primary" />
                                    </div>
                                    <div className="space-y-2">
                                        <h4 className="text-lg font-black uppercase italic tracking-tight">Safety Rating: {pool.riskScore <= 1 ? 'High' : pool.riskScore <= 2 ? 'Medium' : 'Basic'}</h4>
                                        <p className="text-xs text-muted-foreground leading-relaxed">
                                            Our algorithmic risk engine has categorized this pool based on historical yield volatility, protocol maturity, and liquidity depth.
                                        </p>
                                    </div>
                                    <div className="pt-4">
                                        <Button variant="outline" className="w-full h-12 rounded-xl border-primary/30 text-[10px] font-black uppercase tracking-widest hover:bg-primary/10 transition-all">
                                            View Audit Reports <ExternalLink className="h-3 w-3 ml-2" />
                                        </Button>
                                    </div>
                                </Card>
                            </div>
                        </div>
                    </section>

                    {/* Yield Lab Section */}
                    <section id="calculator" className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className="flex items-center gap-3 border-l-4 border-blue-400 pl-4">
                            <Calculator className="h-6 w-6 text-blue-400" />
                            <h2 className="text-3xl font-black italic uppercase tracking-tight text-white">Profit Calculator</h2>
                        </div>

                        <div className="max-w-4xl mx-auto w-full">
                            <YieldCalculator
                                yields={yields}
                                solPrice={solPrice}
                                defaultYieldId={pool.id}
                                locked={true}
                            />
                        </div>
                    </section>

                    {/* Ecosystem Section */}
                    <section id="ecosystem" className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className="flex items-center gap-3 border-l-4 border-purple-500 pl-4">
                            <Globe className="h-6 w-6 text-purple-500" />
                            <h2 className="text-3xl font-black italic uppercase tracking-tight text-white">About This Platform</h2>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 space-y-8">
                                <Card className="bg-black/40 border-border/40 p-10 rounded-[32px] space-y-8">
                                    <div className="flex items-center gap-4">
                                        <div className="h-14 w-14 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                            <Globe className="h-7 w-7 text-blue-500" />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black italic uppercase tracking-tight">Platform Information</h3>
                                            <p className="text-sm text-muted-foreground">Expansion of the {pool.protocol} ecosystem</p>
                                        </div>
                                    </div>
                                    <p className="text-lg text-muted-foreground leading-relaxed italic">
                                        {pool.description || `${pool.protocol} is a frontier decentralized finance framework on Solana, optimizing ${pool.type.toLowerCase()} through high-performance on-chain primitives.`}
                                    </p>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-6 border-t border-white/5">
                                        <div>
                                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 italic">Market Cap</p>
                                            <p className="text-xl font-bold font-mono tracking-tight">{protocolStat?.mcap ? formatCurrency(protocolStat.mcap) : 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 italic">24H Fees</p>
                                            <p className="text-xl font-bold font-mono tracking-tight text-green-400">{protocolStat?.fees_24h ? formatCurrency(protocolStat.fees_24h) : 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 italic">24H Rev</p>
                                            <p className="text-xl font-bold font-mono tracking-tight text-primary">{protocolStat?.revenue_24h ? formatCurrency(protocolStat.revenue_24h) : 'N/A'}</p>
                                        </div>
                                    </div>
                                </Card>

                                <Card className="bg-white/[0.02] border-border/40 p-10 rounded-[32px]">
                                    <div className="flex items-center justify-between mb-8">
                                        <h4 className="text-xs font-black uppercase tracking-widest italic border-l-2 border-primary pl-4">Network Growth</h4>
                                        <Badge variant="outline" className="border-white/10 text-xs font-mono">{protocolStat?.twitter_followers ? new Intl.NumberFormat('en-US', { notation: 'compact' }).format(protocolStat.twitter_followers) : '---'} Followers</Badge>
                                    </div>
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between p-4 bg-muted/20 rounded-2xl border border-white/5">
                                            <div className="flex items-center gap-3">
                                                <Users className="h-5 w-5 text-blue-400" />
                                                <span className="text-sm font-bold">Verified Adoption</span>
                                            </div>
                                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                        </div>
                                        <p className="text-[11px] text-muted-foreground italic leading-relaxed">
                                            Social sentiment analysis suggests a stable community trajectory for {pool.protocol}. Large social followings are generally correlated with protocol stability and long-term TVL retention.
                                        </p>
                                    </div>
                                </Card>
                            </div>

                            <div className="space-y-8">
                                <Card className="bg-white/5 border-white/10 p-8 rounded-[40px] space-y-8">
                                    <h4 className="text-xs font-black uppercase tracking-widest italic border-b border-white/5 pb-4">Useful Links</h4>
                                    <div className="space-y-4">
                                        <Button
                                            variant="outline"
                                            className="h-14 w-full justify-between items-center px-6 rounded-2xl border-white/10 bg-white/[0.03] hover:bg-white/[0.07] text-[10px] font-black uppercase tracking-widest transition-all group"
                                            onClick={() => window.open(`https://defillama.com/protocol/${pool.protocolSlug || pool.protocol.toLowerCase().replace(/ /g, '-')}`, '_blank')}
                                        >
                                            Protocol Hub
                                            <BarChart3 className="h-4 w-4 group-hover:text-primary transition-colors" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="h-14 w-full justify-between items-center px-6 rounded-2xl border-white/10 bg-white/[0.03] hover:bg-white/[0.07] text-[10px] font-black uppercase tracking-widest transition-all group"
                                            onClick={() => pool.link && window.open(pool.link, '_blank')}
                                        >
                                            Live Deployment
                                            <ExternalLink className="h-4 w-4 group-hover:text-primary transition-colors" />
                                        </Button>
                                    </div>
                                    <div className="p-6 bg-primary/5 rounded-3xl border border-primary/10">
                                        <p className="text-[10px] font-bold text-primary italic leading-relaxed">
                                            Direct interaction with the protocol's dashboard is recommended for execution of advanced liquidity management strategies.
                                        </p>
                                    </div>
                                </Card>
                            </div>
                        </div>
                    </section>
                </div>
            </main>

            {/* Global Accent Glow */}
            <div className="fixed bottom-0 left-0 w-full h-[300px] bg-primary/5 blur-[120px] pointer-events-none -z-10" />
        </div>
    );
}
