'use client';

import { Card } from '@/components/ui/card';
import { UserAsset, ActivePosition } from '@/hooks/useYieldData';
import { formatCurrency } from '@/lib/utils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { TrendingUp, ShieldCheck, Target } from 'lucide-react';

interface PortfolioAnalyticsProps {
    assets: UserAsset[];
    activePositions: ActivePosition[];
}

const COLORS = ['#6366f1', '#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

export const PortfolioAnalytics = ({ assets, activePositions }: PortfolioAnalyticsProps) => {
    // 1. Asset Distribution Data
    const assetData = assets.map(a => ({
        name: a.symbol,
        value: a.valueUsd
    })).filter(a => a.value > 0);

    // 2. Safety Distribution (simplified risk mix)
    // We assume 1-3 scores mapped to safety
    // Conservative = 1, Moderate = 2, Aggressive = 3
    const safetyData = [
        { name: 'Ultra Safe', value: activePositions.filter(p => p.apy <= 8).reduce((acc, p) => acc + p.valueUsd, 0) },
        { name: 'Moderate', value: activePositions.filter(p => p.apy > 8 && p.apy <= 15).reduce((acc, p) => acc + p.valueUsd, 0) },
        { name: 'High Yield', value: activePositions.filter(p => p.apy > 15).reduce((acc, p) => acc + p.valueUsd, 0) }
    ].filter(s => s.value > 0);

    // fallback for empty active positions
    const idleValue = assets.reduce((acc, a) => acc + a.valueUsd, 0) - activePositions.reduce((acc, p) => acc + p.valueUsd, 0);
    if (idleValue > 0.01) {
        safetyData.push({ name: 'Idle / Liquid', value: idleValue });
    }

    // 3. Profit Projections
    const yearlyProfit = activePositions.reduce((acc, p) => acc + (p.valueUsd * p.apy / 100), 0);
    const monthlyProfit = yearlyProfit / 12;
    const dailyProfit = yearlyProfit / 365;

    return (
        <div className="space-y-8 animate-in fade-in duration-1000">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Asset Allocation Chart */}
                <Card className="bg-muted/10 border-border/40 p-6 rounded-[24px]">
                    <div className="flex items-center gap-2 mb-6">
                        <Target className="h-4 w-4 text-primary" />
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Asset Allocation</h4>
                    </div>
                    <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={assetData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {assetData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '8px', fontSize: '10px' }}
                                    formatter={(value: number) => formatCurrency(value)}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                        {assetData.map((a, i) => (
                            <div key={a.name} className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                                <span className="text-[10px] font-bold text-muted-foreground uppercase">{a.name}</span>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Safety Mix Chart */}
                <Card className="bg-muted/10 border-border/40 p-6 rounded-[24px]">
                    <div className="flex items-center gap-2 mb-6">
                        <ShieldCheck className="h-4 w-4 text-green-500" />
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Safety Profile</h4>
                    </div>
                    <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={safetyData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {safetyData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '8px', fontSize: '10px' }}
                                    formatter={(value: number) => formatCurrency(value)}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                        {safetyData.map((s, i) => (
                            <div key={s.name} className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[(i + 2) % COLORS.length] }} />
                                <span className="text-[10px] font-bold text-muted-foreground uppercase">{s.name}</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Profitability Insights */}
            <Card className="bg-primary/5 border-primary/20 p-8 rounded-[32px] overflow-hidden relative">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <TrendingUp className="h-24 w-24 text-primary" />
                </div>
                <div className="relative z-10 space-y-6">
                    <div>
                        <h3 className="text-xl font-black italic uppercase tracking-tighter">Profitability Insights</h3>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Growth projections based on active strategies</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                            <p className="text-[8px] font-black text-muted-foreground uppercase mb-1">Projected Daily</p>
                            <p className="text-xl font-black italic text-green-400 tabular-nums">+{formatCurrency(dailyProfit)}</p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                            <p className="text-[8px] font-black text-muted-foreground uppercase mb-1">Projected Monthly</p>
                            <p className="text-xl font-black italic text-green-400 tabular-nums">+{formatCurrency(monthlyProfit)}</p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                            <p className="text-[8px] font-black text-muted-foreground uppercase mb-1">Projected Yearly</p>
                            <p className="text-xl font-black italic text-green-400 tabular-nums">+{formatCurrency(yearlyProfit)}</p>
                        </div>
                    </div>

                    <p className="text-[10px] italic text-muted-foreground/60 max-w-lg">
                        * Projections are based on current APY and token prices. Cryptocurrency markets are volatile; real profits may vary based on market conditions.
                    </p>
                </div>
            </Card>
        </div>
    );
};
