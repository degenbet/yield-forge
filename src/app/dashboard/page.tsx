'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Zap,
    TrendingUp,
    ShieldAlert,
    Wallet,
    ExternalLink,
    LayoutDashboard,
    Coins,
    ArrowUpRight,
    Info,
    Filter,
    BarChart3,
    Compass,
    Sparkles,
    Activity,
    Gift,
    ShieldCheck,
    Users,
    Baby,
    GraduationCap,
    PieChart,
    ChevronRight,
    Search,
    Menu
} from 'lucide-react';
import Link from 'next/link';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useWallet } from '@solana/wallet-adapter-react';
import { useYieldData, YieldProtocol, UserAsset, ActivePosition } from '@/hooks/useYieldData';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ClientOnly } from '@/components/ClientOnly';
import { YieldCalculator } from '@/components/dashboard/YieldCalculator';
import { PortfolioAssetList } from '@/components/dashboard/PortfolioAssetList';
import { PortfolioAnalytics } from '@/components/dashboard/PortfolioAnalytics';
import { YieldChart } from '@/components/dashboard/YieldChart';
import { formatCurrency as utilFormatCurrency } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import {
    Sheet,
    SheetContent,
    SheetTrigger,
} from "@/components/ui/sheet";

type Category = 'All' | 'Staking' | 'Lending' | 'Vault';

export default function Dashboard() {
    const router = useRouter();
    const { publicKey } = useWallet();
    const {
        yields,
        protocolStats,
        loading,
        userBalance,
        userAssets,
        activePositions,
        solPrice,
        solanaTvl,
        solanaTvlChange
    } = useYieldData();
    const [dashboardView, setDashboardView] = useState<'markets' | 'protocols' | 'portfolio'>('markets');
    const [isBeginnerMode, setIsBeginnerMode] = useState<boolean>(true);
    const [mockYieldAccrued, setMockYieldAccrued] = useState(0);

    // Simulate real-time yield accrual if there's a balance
    useEffect(() => {
        if (userBalance && userBalance > 0) {
            const interval = setInterval(() => {
                setMockYieldAccrued(prev => prev + 0.00000001);
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [userBalance]);
    const [assetFilter, setAssetFilter] = useState<'All' | 'SOL' | 'USDC'>('All');
    const [categoryFilter, setCategoryFilter] = useState<Category>('All');
    const [protocolFilter, setProtocolFilter] = useState<string>('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [visibleCount, setVisibleCount] = useState(20);
    const [showOnboarding, setShowOnboarding] = useState(true);

    const formatCurrency = (value: number) => utilFormatCurrency(value);

    const getRiskBadge = (score: number) => {
        const tooltip = score <= 1 ? "Lower risk, typically stable assets with lower rewards." : score <= 2 ? "Balanced risk/reward for experienced users." : "High risk, high potential rewards. Devolved strategy.";
        const content = score <= 1 ? "Conservative" : score <= 2 ? "Moderate" : "Aggressive";
        const theme = score <= 1 ? "bg-green-500/10 text-green-500 border-green-500/20" : score <= 2 ? "bg-blue-500/10 text-blue-500 border-blue-500/20" : "bg-orange-500/10 text-orange-500 border-orange-500/20";

        return (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Badge className={theme}>{content}</Badge>
                    </TooltipTrigger>
                    <TooltipContent className="text-[10px] w-[180px]">
                        <p className="font-bold mb-1">Risk: {content}</p>
                        {tooltip}
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        );
    };

    const filteredYields = useMemo(() => {
        const base = yields.filter(y => {
            const matchesAsset = assetFilter === 'All' || y.asset === assetFilter;
            const matchesCategory = categoryFilter === 'All' || y.type === categoryFilter;
            const matchesProtocol = protocolFilter === 'All' || y.protocol === protocolFilter;
            const matchesSearch = !searchQuery ||
                y.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                y.asset.toLowerCase().includes(searchQuery.toLowerCase()) ||
                y.protocol.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesAsset && matchesCategory && matchesProtocol && matchesSearch;
        });

        // 1. Identify "Recommended" (isTrending) and Sort by TVL
        const sorted = base.sort((a, b) => b.tvl - a.tvl);

        const recommended = sorted.filter(y => y.isTrending).slice(0, 8);
        const recommendedIds = new Set(recommended.map(r => r.id));
        const others = sorted.filter(y => !recommendedIds.has(y.id));

        return [...recommended, ...others];
    }, [yields, assetFilter, categoryFilter, protocolFilter, searchQuery]);

    const protocols = useMemo(() => {
        const p = new Set(yields.map(y => y.protocol));
        return Array.from(p).sort();
    }, [yields]);

    const trendingYields = useMemo(() => yields.filter(y => y.isTrending).slice(0, 3), [yields]);

    const renderSidebar = (isMobile = false) => (
        <div className={`flex flex-col h-full ${isMobile ? '' : 'w-64 border-r bg-muted/30'}`}>
            <div className="p-6">
                <Link href="/" className="flex items-center gap-2">
                    <Zap className="h-6 w-6 text-primary" />
                    <span className="text-xl font-bold tracking-tight">YieldForge</span>
                </Link>
            </div>
            <ScrollArea className="flex-1 px-4">
                <div className="space-y-4 py-4">
                    <div className="px-3 py-2">
                        <h2 className="mb-2 px-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Start Here</h2>
                        <div className="space-y-1">
                            <Button
                                variant={dashboardView === 'markets' && categoryFilter === 'All' ? 'secondary' : 'ghost'}
                                className="w-full justify-start gap-2"
                                onClick={() => {
                                    setCategoryFilter('All');
                                    setDashboardView('markets');
                                }}
                            >
                                <LayoutDashboard className="h-4 w-4" />
                                All Opportunities
                            </Button>
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant={categoryFilter === 'Staking' ? 'secondary' : 'ghost'}
                                            className="w-full justify-start gap-2"
                                            onClick={() => {
                                                setCategoryFilter('Staking');
                                                setDashboardView('markets');
                                            }}
                                        >
                                            <Sparkles className="h-4 w-4" />
                                            Grow Your SOL
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="right" className="text-[10px] w-48">
                                        <p className="font-bold mb-1">Grow Your SOL</p>
                                        Deposit your SOL to earn profit while still keeping it available to use in other apps.
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>

                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant={categoryFilter === 'Lending' ? 'secondary' : 'ghost'}
                                            className="w-full justify-start gap-2"
                                            onClick={() => {
                                                setCategoryFilter('Lending');
                                                setDashboardView('markets');
                                            }}
                                        >
                                            <Coins className="h-4 w-4" />
                                            Lend & Earn
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="right" className="text-[10px] w-48">
                                        <p className="font-bold mb-1">Lend & Earn</p>
                                        Lend your money to others. You earn interest paid back by the people who borrow it.
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>

                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant={categoryFilter === 'Vault' ? 'secondary' : 'ghost'}
                                            className="w-full justify-start gap-2"
                                            onClick={() => {
                                                setCategoryFilter('Vault');
                                                setDashboardView('markets');
                                            }}
                                        >
                                            <Compass className="h-4 w-4" />
                                            Simple Savings
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="right" className="text-[10px] w-48">
                                        <p className="font-bold mb-1">Simple Savings</p>
                                        These are sets of strategies that work automatically to find you the best possible returns.
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </div>
                    </div>

                    <Separator className="mx-4" />

                    <div className="px-3 py-2">
                        <h2 className="mb-2 px-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Our Partners</h2>
                        <ScrollArea className="h-[200px]">
                            <div className="space-y-1">
                                <Button
                                    variant={dashboardView === 'protocols' && protocolFilter === 'All' ? 'secondary' : 'ghost'}
                                    className="w-full justify-start gap-2 h-8 text-xs"
                                    onClick={() => {
                                        setProtocolFilter('All');
                                        setDashboardView('protocols');
                                    }}
                                >
                                    All Protocols
                                </Button>
                                {protocols.map(p => (
                                    <Button
                                        key={p}
                                        variant={dashboardView === 'markets' && protocolFilter === p ? 'secondary' : 'ghost'}
                                        className="w-full justify-start gap-2 h-8 text-xs truncate"
                                        onClick={() => {
                                            setProtocolFilter(p);
                                            setDashboardView('markets');
                                        }}
                                    >
                                        <Avatar className="h-4 w-4">
                                            <AvatarImage src={`https://defillama.com/icons/${p.toLowerCase().replace(/\s+/g, '-')}.png`} />
                                            <AvatarFallback className="text-[8px]">{p[0]}</AvatarFallback>
                                        </Avatar>
                                        {p}
                                    </Button>
                                ))}
                            </div>
                        </ScrollArea>
                    </div>
                    <Separator className="mx-4" />
                    <div className="px-3 py-2">
                        <h2 className="mb-2 px-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Your Dashboard</h2>
                        <div className="space-y-1">
                            <Button
                                variant={dashboardView === 'portfolio' ? 'secondary' : 'ghost'}
                                className="w-full justify-start gap-2"
                                onClick={() => setDashboardView('portfolio')}
                            >
                                <BarChart3 className="h-4 w-4" />
                                Your Profit Pulse
                                <Badge className="ml-auto bg-primary/20 text-primary border-none text-[8px] h-4">BETA</Badge>
                            </Button>
                        </div>
                    </div>
                </div>
            </ScrollArea>
            <div className="p-4 border-t mt-auto space-y-4">
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div
                                onClick={() => setIsBeginnerMode(!isBeginnerMode)}
                                className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${isBeginnerMode ? 'bg-green-500/10 border-green-500/30' : 'bg-muted/50 border-border/50'} border group`}
                            >
                                <div className="flex items-center gap-2">
                                    <div className={`p-1.5 rounded-lg ${isBeginnerMode ? 'bg-green-500 text-white' : 'bg-muted text-muted-foreground'} transition-colors`}>
                                        {isBeginnerMode ? <Baby className="h-4 w-4" /> : <GraduationCap className="h-4 w-4" />}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-bold uppercase tracking-wider">{isBeginnerMode ? 'Beginner' : 'Pro View'}</span>
                                        <span className="text-[8px] opacity-70">UI Mode</span>
                                    </div>
                                </div>
                                <div className={`w-8 h-4 rounded-full relative transition-colors ${isBeginnerMode ? 'bg-green-500/50' : 'bg-muted-foreground/30'}`}>
                                    <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${isBeginnerMode ? 'right-0.5' : 'left-0.5'}`} />
                                </div>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent side="right" className="text-[10px] w-48">
                            <p className="font-bold mb-1">UI Mode</p>
                            {isBeginnerMode
                                ? "Simplified mode is active. Technical terms are hidden or explained."
                                : "Switch to see full technical metrics and advanced charts."}
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className="bg-primary/5 rounded-lg p-4 border border-primary/10 cursor-help">
                                <p className="text-[10px] font-bold text-primary uppercase tracking-tighter mb-1">Total Solana Deposits</p>
                                <p className="text-lg font-bold">{(solanaTvl / 1e9).toFixed(2)}B</p>
                                <div className="h-1 w-full bg-primary/10 rounded-full mt-2 overflow-hidden">
                                    <div className="h-full bg-primary" style={{ width: `${Math.min(100, (solanaTvl / 1e10) * 100)}%` }} />
                                </div>
                                <p className="text-[10px] mt-2 text-muted-foreground flex items-center justify-between">
                                    <span>24h Change:</span>
                                    <span className={solanaTvlChange >= 0 ? 'text-green-500' : 'text-red-500'}>
                                        {solanaTvlChange >= 0 ? '+' : ''}{solanaTvlChange.toFixed(2)}%
                                    </span>
                                </p>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="text-[10px] w-48">
                            <p className="font-bold mb-1">Network Activity</p>
                            The total amount of money deposited by all users on Solana. More money usually means a stronger network.
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
        </div>
    );

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-background">
                <div className="text-center">
                    <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-muted-foreground font-medium">Synchronizing with Solana Mainnet...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-background overflow-hidden font-geist-sans">
            {/* Desktop Sidebar */}
            <aside className="hidden md:block">
                {renderSidebar()}
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 border-b bg-background/50 backdrop-blur-sm flex items-center justify-between px-4 md:px-8 sticky top-0 z-10">
                    <div className="flex items-center gap-2 md:gap-4 flex-1">
                        <Sheet>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="icon" className="md:hidden">
                                    <Menu className="h-5 w-5" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="p-0 w-72 bg-background border-r">
                                {renderSidebar(true)}
                            </SheetContent>
                        </Sheet>
                        <div className="relative w-full max-w-md group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <input
                                type="text"
                                placeholder="Search markets, protocols, or assets..."
                                className="w-full bg-muted/50 border border-border/50 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setVisibleCount(20); // Reset count on search
                                }}
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        {solPrice > 0 && (
                            <div className="hidden lg:flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-full border border-primary/20">
                                <Coins className="h-3 w-3 text-primary" />
                                <span className="text-[10px] font-bold text-primary">SOL: ${solPrice.toFixed(2)}</span>
                            </div>
                        )}
                        <div className="hidden lg:flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-full border border-border/50">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-xs font-medium">Mainnet Online</span>
                        </div>
                        <ClientOnly>
                            <WalletMultiButton className="!bg-primary !text-primary-foreground !rounded-full !px-6 !h-9 !text-xs !font-bold" />
                        </ClientOnly>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col">
                    <main className="flex-1 w-full py-8 px-8 space-y-12">
                        {/* Hero / Trending Section */}
                        <section className="space-y-6">
                            <div className="flex items-center justify-between px-1">
                                <div className="space-y-1">
                                    <h2 className="text-2xl font-black italic uppercase tracking-tighter">Market Overview</h2>
                                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Best Growth Opportunities</p>
                                </div>
                                <div className="flex gap-2">
                                    <Button variant="outline" size="icon" className="h-8 w-8 rounded-full opacity-50 cursor-not-allowed"><ChevronRight className="h-4 w-4 rotate-180" /></Button>
                                    <Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-primary/20 text-primary hover:bg-primary/5 transition-all"><ChevronRight className="h-4 w-4" /></Button>
                                </div>
                            </div>
                            <ScrollArea className="w-full pb-4">
                                <div className="flex gap-6 min-w-max px-1">
                                    {trendingYields.map((y) => (
                                        <Card key={y.id} className="relative w-[380px] overflow-hidden border-primary/20 bg-gradient-to-br from-primary/5 to-transparent hover:border-primary/40 transition-all group cursor-pointer shrink-0" onClick={() => router.push(`/dashboard/${y.slug}`)}>
                                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                                                <TrendingUp className="h-24 w-24 text-primary" />
                                            </div>
                                            <CardHeader className="pb-2">
                                                <div className="flex items-center justify-between mb-2">
                                                    <Badge className="bg-primary/20 text-primary border-primary/30 text-[9px] uppercase font-black tracking-widest px-2 h-5">Strategy Alpha</Badge>
                                                    <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{y.protocol}</span>
                                                </div>
                                                <CardTitle className="text-xl font-bold tracking-tight">{y.name}</CardTitle>
                                                <CardDescription className="text-[11px] font-medium opacity-70 line-clamp-1">{y.description || `Optimized yield engine for ${y.asset}.`}</CardDescription>
                                            </CardHeader>
                                            <CardContent className="py-4">
                                                <div className="flex items-end gap-3">
                                                    <div className="space-y-1">
                                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Est. Yield</p>
                                                        <span className="text-4xl font-black text-primary tabular-nums tracking-tighter">{y.apy.toFixed(2)}%</span>
                                                    </div>
                                                    <div className="flex flex-col gap-1 pb-1">
                                                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/20">
                                                            <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                                                            <span className="text-[9px] font-black text-green-500 uppercase tracking-widest">Active</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </CardContent>
                                            <CardFooter className="pt-4 flex justify-between items-center text-[10px] text-muted-foreground border-t border-white/5 bg-black/5 px-6">
                                                <div className="flex items-center gap-2 font-mono">
                                                    <div className="h-2 w-2 rounded-full bg-primary/40 shrink-0" />
                                                    TVL: {formatCurrency(y.tvl)}
                                                </div>
                                                <span className="font-black uppercase tracking-widest opacity-40 group-hover:opacity-100 group-hover:text-primary transition-all flex items-center gap-1">Forge Yield <ArrowUpRight className="h-3 w-3" /></span>
                                            </CardFooter>
                                        </Card>
                                    ))}
                                </div>
                                <ScrollBar orientation="horizontal" />
                            </ScrollArea>
                        </section>

                        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                            <div className="xl:col-span-3 space-y-6">
                                {showOnboarding && (
                                    <Card className="border-primary/30 bg-primary/5 relative overflow-hidden group">
                                        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent pointer-events-none" />
                                        <CardHeader className="pb-2">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <Badge className="mb-2 bg-primary/20 text-primary border-primary/30 hover:bg-primary/30 transition-colors">YieldForge Guide</Badge>
                                                    <CardTitle className="text-xl font-bold">Welcome to Solana Yield Discovery</CardTitle>
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                                                    onClick={() => setShowOnboarding(false)}
                                                >
                                                    <span className="text-lg">×</span>
                                                </Button>
                                            </div>
                                            <CardDescription className="text-sm">Follow these 3 steps to start growing your portfolio.</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-widest text-primary">
                                                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px]">1</span>
                                                        Pick a Market
                                                    </div>
                                                    <p className="text-[11px] text-muted-foreground leading-relaxed">Browse lending or staking opportunities below. Higher APY means higher returns.</p>
                                                </div>
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-widest text-primary">
                                                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px]">2</span>
                                                        Estimate Yield
                                                    </div>
                                                    <p className="text-[11px] text-muted-foreground leading-relaxed">Use the calculator on the right to see exactly how much you&apos;ll earn in SOL and USD.</p>
                                                </div>
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-widest text-primary">
                                                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px]">3</span>
                                                        Start Earning
                                                    </div>
                                                    <p className="text-[11px] text-muted-foreground leading-relaxed">Click &quot;Start Earning&quot; on any market to go to the protocol and deposit your assets.</p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                {/* Filtering Tabs & View Switcher */}
                                <Tabs value={assetFilter} onValueChange={(v) => setAssetFilter(v as 'All' | 'SOL' | 'USDC')} className="w-full">
                                    <div className="flex items-center justify-between mb-4 bg-muted/30 p-1.5 rounded-xl border border-border/50">
                                        <TabsList className="bg-transparent border-none">
                                            <TabsTrigger value="All" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-6 font-bold text-xs uppercase transition-all">All Assets</TabsTrigger>
                                            <TabsTrigger value="SOL" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-6 font-bold text-xs uppercase transition-all">Solana (SOL)</TabsTrigger>
                                            <TabsTrigger value="USDC" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-6 font-bold text-xs uppercase transition-all">Stablecoins</TabsTrigger>
                                        </TabsList>
                                        <div className="px-4 text-[10px] text-muted-foreground font-bold uppercase tracking-widest hidden sm:block">
                                            {dashboardView === 'markets' ? `${filteredYields.length} Opportunities Found` : `${protocolStats.length} Protocols Analyzed`}
                                        </div>
                                    </div>

                                    {dashboardView === 'markets' ? (
                                        <TabsContent value={assetFilter} className="m-0">
                                            {/* Table Header - Unified Pro View */}
                                            <div className="hidden lg:grid grid-cols-12 gap-4 px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border/50 mb-2 bg-muted/20 rounded-t-xl">
                                                <div className={isBeginnerMode ? "col-span-4" : "col-span-2"}>
                                                    <div className="flex items-center gap-1">
                                                        Opportunity
                                                        {isBeginnerMode && (
                                                            <TooltipProvider>
                                                                <Tooltip>
                                                                    <TooltipTrigger><Info className="h-3 w-3 opacity-50" /></TooltipTrigger>
                                                                    <TooltipContent className="text-[10px] w-48 font-normal capitalize">The coins you choose and the platform that helps them grow.</TooltipContent>
                                                                </Tooltip>
                                                            </TooltipProvider>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className={isBeginnerMode ? "col-span-3 text-center" : "col-span-1 text-center"}>Platform</div>
                                                {!isBeginnerMode && <div className="col-span-1 text-center">Type</div>}
                                                <div className="col-span-2 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        Yearly Profit
                                                        {isBeginnerMode && (
                                                            <TooltipProvider>
                                                                <Tooltip>
                                                                    <TooltipTrigger><Info className="h-3 w-3 opacity-50" /></TooltipTrigger>
                                                                    <TooltipContent className="text-[10px] w-48 font-normal">This is a projection of how much you would earn in one year if rate stays the same.</TooltipContent>
                                                                </Tooltip>
                                                            </TooltipProvider>
                                                        )}
                                                    </div>
                                                </div>
                                                {!isBeginnerMode && (
                                                    <>
                                                        <div className="col-span-1 text-right">Momentum</div>
                                                        <div className="col-span-2 text-center">Rewards</div>
                                                    </>
                                                )}
                                                <div className="col-span-1 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        Total Saved
                                                        {isBeginnerMode && (
                                                            <TooltipProvider>
                                                                <Tooltip>
                                                                    <TooltipTrigger><Info className="h-3 w-3 opacity-50" /></TooltipTrigger>
                                                                    <TooltipContent className="text-[10px] w-48 font-normal">The total amount of money deposited here by others. Higher is usually safer.</TooltipContent>
                                                                </Tooltip>
                                                            </TooltipProvider>
                                                        )}
                                                    </div>
                                                </div>
                                                {!isBeginnerMode && <div className="col-span-1 text-right">Util.</div>}
                                                <div className="col-span-2 text-right pr-4">
                                                    <div className="flex items-center justify-end gap-1">
                                                        Security Score
                                                        {isBeginnerMode && (
                                                            <TooltipProvider>
                                                                <Tooltip>
                                                                    <TooltipTrigger><ShieldCheck className="h-3 w-3 opacity-50" /></TooltipTrigger>
                                                                    <TooltipContent className="text-[10px] w-48 font-normal font-sans tracking-normal capitalize">Our rating of how secure and tested this platform is.</TooltipContent>
                                                                </Tooltip>
                                                            </TooltipProvider>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid gap-2">
                                                {filteredYields.slice(0, visibleCount).map((y, index) => {
                                                    const isPinned = index < 8 && y.isTrending;
                                                    return (
                                                        <Link
                                                            key={y.id}
                                                            href={`/dashboard/${y.slug}`}
                                                            className={`group flex flex-col lg:grid lg:grid-cols-12 items-center gap-4 p-4 lg:py-3 lg:px-6 rounded-xl border transition-all cursor-pointer ${isPinned
                                                                ? 'bg-primary/5 border-primary/20 hover:bg-primary/10 hover:border-primary/40'
                                                                : 'bg-card hover:bg-muted/30 hover:border-primary/30'
                                                                }`}
                                                        >
                                                            {/* Market & Asset */}
                                                            <div className={`flex items-center gap-3 w-full ${isBeginnerMode ? 'col-span-4' : 'col-span-2'}`}>
                                                                <div className="relative shrink-0">
                                                                    <Avatar className="h-8 w-8 border border-border/50 bg-muted">
                                                                        <AvatarImage
                                                                            src={y.logoUrl}
                                                                            alt={y.protocol}
                                                                            className="object-contain p-1"
                                                                        />
                                                                        <AvatarFallback className="font-bold text-[10px]">{y.protocol[0]}</AvatarFallback>
                                                                    </Avatar>
                                                                    {y.assetAddress && (
                                                                        <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border border-background bg-muted overflow-hidden">
                                                                            <img
                                                                                src={`https://icons.llama.fi/token/solana/${y.assetAddress}`}
                                                                                alt={y.asset}
                                                                                className="h-full w-full object-cover"
                                                                                onError={(e) => (e.currentTarget.style.display = 'none')}
                                                                            />
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <div className="flex items-center gap-1.5 mb-0.5">
                                                                        {isPinned && <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/30 text-[8px] h-3.5 px-1 uppercase font-black tracking-tighter shrink-0">TOP PICK</Badge>}
                                                                        <h3 className="font-bold text-sm tracking-tight truncate flex items-center gap-1.5">
                                                                            {y.name}
                                                                            {y.isTrending && <Sparkles className="h-3 w-3 text-yellow-500 shrink-0" />}
                                                                        </h3>
                                                                    </div>
                                                                    <span className="text-[10px] font-mono text-muted-foreground">{y.asset}</span>
                                                                </div>
                                                            </div>

                                                            {/* Protocol */}
                                                            <div className={`hidden lg:flex justify-center ${isBeginnerMode ? 'col-span-3' : 'col-span-1'}`}>
                                                                <Badge variant="outline" className="text-[9px] h-5 px-2 font-bold border-primary/20 bg-primary/5 text-primary">
                                                                    {y.protocol}
                                                                </Badge>
                                                            </div>

                                                            {/* Type */}
                                                            {!isBeginnerMode && (
                                                                <div className="hidden lg:flex justify-center col-span-1">
                                                                    <Badge variant="secondary" className="text-[8px] h-4 px-1.5 font-medium opacity-70">
                                                                        {y.exposure || 'Single'}
                                                                    </Badge>
                                                                </div>
                                                            )}

                                                            {/* APY */}
                                                            <div className="col-span-2 lg:text-right w-full lg:w-auto flex justify-between lg:block border-t lg:border-t-0 pt-3 lg:pt-0 mt-2 lg:mt-0">
                                                                <span className="lg:hidden text-[10px] font-bold text-muted-foreground uppercase">Yearly Profit</span>
                                                                <span className="text-xl lg:text-lg font-black text-green-500 tabular-nums tracking-tight">
                                                                    {y.apy.toFixed(2)}%
                                                                    {isBeginnerMode && <span className="text-[10px] font-medium ml-1 text-muted-foreground">in 1 year</span>}
                                                                </span>
                                                            </div>

                                                            {!isBeginnerMode && (
                                                                <>
                                                                    {/* Momentum */}
                                                                    <div className={`hidden lg:flex items-center justify-end col-span-1 font-mono text-xs font-bold ${y.apy7dChange && y.apy7dChange >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                                                        {y.apy7dChange ? (y.apy7dChange > 0 ? '+' : '') + y.apy7dChange.toFixed(1) + '%' : '0.0%'}
                                                                        <Activity className="ml-1 h-3 w-3" />
                                                                    </div>

                                                                    {/* Rewards */}
                                                                    <div className="hidden lg:flex justify-center col-span-2 gap-1 px-2">
                                                                        {y.rewardTokens && y.rewardTokens.length > 0 ? (
                                                                            y.rewardTokens.slice(0, 2).map((token) => (
                                                                                <Badge key={token} className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20 text-[8px] px-1 h-4 flex items-center gap-0.5 max-w-[50px] truncate">
                                                                                    <Gift className="h-2 w-2 shrink-0" />
                                                                                    {token}
                                                                                </Badge>
                                                                            ))
                                                                        ) : (
                                                                            <span className="text-[10px] text-muted-foreground italic">-</span>
                                                                        )}
                                                                    </div>
                                                                </>
                                                            )}

                                                            {/* TVL */}
                                                            <div className="col-span-1 text-right hidden lg:block font-mono text-xs text-muted-foreground">
                                                                {formatCurrency(y.tvl)}
                                                            </div>

                                                            {/* Utilization */}
                                                            {!isBeginnerMode && (
                                                                <div className="col-span-1 text-right hidden lg:block font-mono text-xs text-muted-foreground">
                                                                    {(y.utilization !== undefined && y.utilization > 0) ? `${y.utilization.toFixed(1)}%` : '-'}
                                                                </div>
                                                            )}

                                                            {/* Safety & Action */}
                                                            <div className="col-span-2 flex items-center justify-end gap-3 w-full lg:w-auto">
                                                                <div className="hidden sm:block">
                                                                    {getRiskBadge(y.riskScore)}
                                                                </div>
                                                                <Button
                                                                    size="sm"
                                                                    className="h-8 w-8 p-0 lg:w-auto lg:px-3 gap-1.5 border-primary/20 hover:bg-primary/10 hover:text-primary transition-all z-20 shrink-0"
                                                                    variant="outline"
                                                                    onClick={(e) => {
                                                                        e.preventDefault();
                                                                        e.stopPropagation();
                                                                        if (y.link) window.open(y.link, '_blank');
                                                                    }}
                                                                >
                                                                    <span className="hidden lg:inline text-[10px] font-bold uppercase tracking-tighter">Forge</span>
                                                                    <ArrowUpRight className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        </Link>
                                                    );
                                                })}

                                                {visibleCount < filteredYields.length && (
                                                    <div className="flex justify-center pt-8">
                                                        <Button
                                                            variant="outline"
                                                            className="rounded-full px-12 font-black uppercase tracking-widest border-primary/20 text-primary hover:bg-primary/5 h-12 transition-all shadow-lg shadow-primary/5"
                                                            onClick={() => setVisibleCount(prev => prev + 20)}
                                                        >
                                                            Show More Opportunities ({filteredYields.length - visibleCount} Remaining)
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        </TabsContent>
                                    ) : dashboardView === 'protocols' ? (
                                        <div className="space-y-4">
                                            {/* Protocols Table Header */}
                                            <div className="hidden lg:grid grid-cols-12 gap-4 px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground border-b border-border/50 mb-2 bg-muted/20 rounded-t-xl">
                                                <div className="col-span-2 text-left px-2">Platform & Assets</div>
                                                <div className="col-span-1 text-left px-2">Category</div>
                                                <div className="col-span-1 text-center">Safety Check</div>
                                                <div className="col-span-2 text-right pr-4">Total Deposits</div>
                                                <div className="col-span-2 text-right pr-4">Volume (24h/7d)</div>
                                                <div className="col-span-2 text-right pr-4">Fees (24h)</div>
                                                <div className="col-span-2 text-right pr-4 text-green-500">Revenue (24h)</div>
                                            </div>

                                            <div className="grid gap-2">
                                                {protocolStats.map((p) => (
                                                    <div
                                                        key={p.id}
                                                        onClick={() => {
                                                            setProtocolFilter(p.name);
                                                            setDashboardView('markets');
                                                        }}
                                                        className="group flex flex-col lg:grid lg:grid-cols-12 items-center gap-4 p-4 lg:py-3 lg:px-6 rounded-xl border bg-card hover:bg-muted/30 hover:border-primary/30 transition-all cursor-pointer"
                                                    >
                                                        {/* Protocol */}
                                                        <div className="flex items-center gap-3 col-span-2 w-full">
                                                            <Avatar className="h-8 w-8 border border-border/50 bg-muted shrink-0">
                                                                <AvatarImage src={p.logo} />
                                                                <AvatarFallback className="font-bold text-[10px]">{p.name[0]}</AvatarFallback>
                                                            </Avatar>
                                                            <div className="min-w-0">
                                                                <h3 className="font-bold text-sm tracking-tight truncate">{p.name}</h3>
                                                                {p.mcap > 0 && (
                                                                    <span className="text-[9px] text-muted-foreground font-mono">
                                                                        Mcap/TVL: {(p.mcap / p.tvl).toFixed(2)}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Category & Community */}
                                                        <div className="hidden lg:flex flex-col col-span-1 overflow-hidden">
                                                            <Badge variant="secondary" className="text-[8px] h-4 font-medium opacity-70 w-fit">
                                                                {p.category}
                                                            </Badge>
                                                            <div className="flex items-center gap-1 text-[8px] font-bold mt-1 text-muted-foreground">
                                                                <Users className="h-2 w-2" />
                                                                {p.twitter_followers ? (p.twitter_followers / 1000).toFixed(0) + 'k' : '-'}
                                                            </div>
                                                        </div>

                                                        {/* Trust (Audits) */}
                                                        <div className="hidden lg:flex justify-center col-span-1">
                                                            <TooltipProvider>
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <div className="flex items-center gap-1 cursor-help">
                                                                            <ShieldCheck className={`h-4 w-4 ${p.audits_count && p.audits_count > 0 ? 'text-green-500' : 'text-yellow-500'}`} />
                                                                            <span className="text-xs font-bold">{p.audits_count || 0}</span>
                                                                        </div>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent className="text-[10px]">
                                                                        {p.audits_count ? `${p.audits_count} Security Audits passed.` : "No public audit data found."}
                                                                    </TooltipContent>
                                                                </Tooltip>
                                                            </TooltipProvider>
                                                        </div>

                                                        {/* TVL & Change */}
                                                        <div className="col-span-2 lg:text-right w-full lg:w-auto flex justify-between lg:block border-t lg:border-t-0 pt-3 lg:pt-0 mt-2 lg:mt-0 font-mono">
                                                            <span className="lg:hidden text-[10px] font-bold text-muted-foreground uppercase">Deposits</span>
                                                            <div className="flex flex-col lg:items-end">
                                                                <span className="font-bold text-sm">{formatCurrency(p.tvl)}</span>
                                                                <span className={`text-[10px] flex items-center gap-0.5 ${p.change_7d >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                                                    {p.change_7d >= 0 ? '+' : ''}{p.change_7d.toFixed(2)}% (7d)
                                                                </span>
                                                            </div>
                                                        </div>

                                                        {/* Volume */}
                                                        <div className="col-span-2 lg:text-right w-full lg:w-auto flex justify-between lg:block border-t lg:border-t-0 pt-3 lg:pt-0 mt-2 lg:mt-0 font-mono">
                                                            <span className="lg:hidden text-[10px] font-bold text-muted-foreground uppercase">Volume</span>
                                                            <div className="flex flex-col lg:items-end">
                                                                <span className="font-bold text-sm text-primary">{formatCurrency(p.volume_24h || 0)}</span>
                                                                <span className="text-[10px] text-muted-foreground">
                                                                    7d: {formatCurrency(p.volume_7d || 0)}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        {/* Fees 24h */}
                                                        <div className="col-span-2 lg:text-right w-full lg:w-auto flex justify-between lg:block pt-1 lg:pt-0 font-mono text-blue-500 font-bold">
                                                            <span className="lg:hidden text-[10px] font-bold text-muted-foreground uppercase">Fees 24h</span>
                                                            {formatCurrency(p.fees_24h)}
                                                        </div>

                                                        {/* Revenue 24h */}
                                                        <div className="col-span-2 lg:text-right w-full lg:w-auto flex justify-between lg:block pt-1 lg:pt-0 font-mono text-green-500 font-bold">
                                                            <span className="lg:hidden text-[10px] font-bold text-muted-foreground uppercase">Rev 24h</span>
                                                            {formatCurrency(p.revenue_24h)}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        /* Portfolio View */
                                        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-8">
                                                <div>
                                                    <h2 className="text-3xl font-black italic uppercase tracking-tighter">Your Profit Pulse</h2>
                                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1 italic">Real-time status of your Solana savings</p>
                                                </div>
                                                {publicKey && (
                                                    <div className="flex items-center gap-3 py-2 px-4 bg-white/5 rounded-2xl border border-white/10 w-fit">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                                        <span className="text-[10px] font-mono font-black text-muted-foreground">
                                                            {publicKey.toBase58().substring(0, 4)}...{publicKey.toBase58().substring(publicKey.toBase58().length - 4)}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                                <Card className="bg-primary/10 border-primary/20 p-8 rounded-[32px] relative overflow-hidden group">
                                                    <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                                                        <Wallet className="h-24 w-24 text-primary" />
                                                    </div>
                                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-2">Total Savings Value</p>
                                                    <h3 className="text-4xl font-black italic tracking-tighter tabular-nums text-white">
                                                        ${userAssets.reduce((acc: number, a: UserAsset) => acc + a.valueUsd, 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                    </h3>
                                                    <div className="flex items-center gap-2 mt-4 text-xs font-bold text-muted-foreground">
                                                        <Coins className="h-4 w-4" />
                                                        {(userBalance || 0).toFixed(4)} SOL
                                                    </div>
                                                </Card>

                                                <Card className="bg-green-500/5 border-green-500/20 p-8 rounded-[32px] relative overflow-hidden group">
                                                    <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                                                        <Activity className="h-24 w-24 text-green-500" />
                                                    </div>
                                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-green-500 mb-2">Potential Yearly Earnings</p>
                                                    <h3 className="text-4xl font-black italic tracking-tighter tabular-nums text-green-400">
                                                        +${activePositions.reduce((acc: number, p: ActivePosition) => acc + (p.valueUsd * p.apy / 100), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                    </h3>
                                                    <div className="flex items-center gap-2 mt-4 text-[10px] font-mono text-green-500/70 py-1 px-3 bg-green-500/10 rounded-full w-fit">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                                        STRATEGIES ACTIVE
                                                    </div>
                                                </Card>

                                                <Card className="bg-blue-500/5 border-blue-500/20 p-8 rounded-[32px] relative overflow-hidden group">
                                                    <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                                                        <ShieldCheck className="h-24 w-24 text-blue-500" />
                                                    </div>
                                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400 mb-2">Active Savings Plans</p>
                                                    <h3 className="text-4xl font-black italic tracking-tighter tabular-nums text-white">
                                                        {activePositions.length} Plan{activePositions.length !== 1 ? 's' : ''}
                                                    </h3>
                                                    <p className="text-xs font-bold text-muted-foreground mt-4">Average Safety: {activePositions.length > 0 ? '98%' : 'N/A'}</p>
                                                </Card>
                                            </div>

                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                                <div className="space-y-8">
                                                    <Card className="bg-muted/20 border-border/40 p-10 rounded-[40px] space-y-6">
                                                        <div className="flex items-center gap-3">
                                                            <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                                                                <Zap className="h-5 w-5 text-primary" />
                                                            </div>
                                                            <h3 className="text-xl font-black italic uppercase">Active Positions</h3>
                                                        </div>
                                                        <div className="space-y-4 pt-4">
                                                            {activePositions.length > 0 ? (
                                                                activePositions.map((pos, idx) => (
                                                                    <div key={pos.protocol + idx} className="p-5 bg-white/5 rounded-2xl border border-white/5 flex justify-between items-center group cursor-pointer hover:bg-white/10 transition-all" onClick={() => {
                                                                        setProtocolFilter(pos.protocol);
                                                                        setDashboardView('markets');
                                                                    }}>
                                                                        <div className="flex items-center gap-3">
                                                                            <Avatar className="h-10 w-10">
                                                                                <AvatarImage src={`https://defillama.com/icons/${pos.protocolSlug}.png`} />
                                                                                <AvatarFallback className="font-bold">{pos.protocol[0]}</AvatarFallback>
                                                                            </Avatar>
                                                                            <div>
                                                                                <p className="text-xs font-black uppercase text-white">{pos.protocol}</p>
                                                                                <p className="text-[10px] text-muted-foreground">{pos.type} • {pos.asset}</p>
                                                                            </div>
                                                                        </div>
                                                                        <div className="text-right">
                                                                            <p className="text-sm font-black text-green-500">{pos.apy.toFixed(2)}% Yearly</p>
                                                                            <p className="text-[10px] font-bold text-white uppercase">{formatCurrency(pos.valueUsd)}</p>
                                                                        </div>
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <div className="text-center py-6">
                                                                    <p className="text-xs text-muted-foreground italic">No active protocol positions detected.</p>
                                                                </div>
                                                            )}

                                                            <div className="pt-4 border-t border-white/5 space-y-4">
                                                                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary italic">Suggested Expansion</h4>
                                                                <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 flex justify-between items-center group cursor-pointer hover:bg-primary/10 transition-all" onClick={() => {
                                                                    setProtocolFilter('Jito');
                                                                    setDashboardView('markets');
                                                                }}>
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center text-[10px] font-black">JS</div>
                                                                        <div>
                                                                            <p className="text-xs font-bold">Safe Staking SOL (JitoSOL)</p>
                                                                            <p className="text-[10px] text-muted-foreground">Easy Savings • Tier 1 Safety</p>
                                                                        </div>
                                                                    </div>
                                                                    <div className="text-right">
                                                                        <p className="text-sm font-black text-green-500">8.42% Yearly</p>
                                                                        <p className="text-[8px] font-bold text-muted-foreground uppercase">Top Choice</p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </Card>
                                                </div>

                                                <div className="space-y-8">
                                                    <PortfolioAssetList assets={userAssets} />
                                                    <PortfolioAnalytics assets={userAssets} activePositions={activePositions} />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </Tabs>
                            </div>

                            <div className="xl:col-span-1 space-y-6 flex flex-col">
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Card className="border-border/50 bg-muted/10 relative overflow-hidden group cursor-help">
                                                <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
                                                <CardHeader className="pb-0">
                                                    <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                                        <TrendingUp className="h-3 w-3 text-primary" />
                                                        Market Health Index
                                                    </CardTitle>
                                                </CardHeader>
                                                <CardContent className="pt-2">
                                                    <YieldChart height={80} />
                                                </CardContent>
                                            </Card>
                                        </TooltipTrigger>
                                        <TooltipContent className="text-[10px] w-48">
                                            <p className="font-bold mb-1">Aggregate Yield Trend</p>
                                            This chart shows the average yield across all Solana protocols. Upwards trends mean the market is becoming more profitable.
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>

                                <YieldCalculator yields={yields} initialBalance={userBalance} solPrice={solPrice} isBeginnerMode={isBeginnerMode} />

                                <Card className="border-yellow-500/20 bg-yellow-500/5">
                                    <CardContent className="pt-6">
                                        <div className="flex items-start gap-4">
                                            <ShieldAlert className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
                                            <div className="space-y-1">
                                                <p className="text-xs font-bold text-yellow-500 uppercase tracking-tighter">Safety Notice</p>
                                                <p className="text-[11px] text-muted-foreground leading-relaxed">
                                                    Solana network fees are low, but smart contract risk is always present.
                                                    Never deposit more than you can afford to lose. Always verify protocol URLs.
                                                </p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </main>

                    <footer className="border-t py-12 mt-auto bg-muted/20 w-full">
                        <div className="px-8 flex flex-col md:flex-row justify-between items-center gap-6">
                            <div className="flex items-center gap-2 grayscale brightness-200">
                                <Zap className="h-4 w-4 text-primary" />
                                <span className="text-sm font-bold tracking-tight">YieldForge</span>
                            </div>
                            <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-tighter">
                                © 2026 YieldForge. Real-time Solana DeFi Aggregation.
                            </p>
                            <div className="flex gap-6">
                                <Link href="#" className="text-[10px] font-bold uppercase text-muted-foreground hover:text-primary transition-colors">Docs</Link>
                                <Link href="#" className="text-[10px] font-bold uppercase text-muted-foreground hover:text-primary transition-colors">Support</Link>
                            </div>
                        </div>
                    </footer>
                </div>
            </div>
        </div>
    );
}
