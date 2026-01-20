'use client';

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { YieldProtocol } from '@/hooks/useYieldData';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import { Calculator, DollarSign, Coins, TrendingUp } from 'lucide-react';

interface YieldCalculatorProps {
    yields: YieldProtocol[];
    initialBalance?: number | null;
    solPrice?: number;
    isBeginnerMode?: boolean;
    defaultYieldId?: string;
    locked?: boolean;
}

export const YieldCalculator = ({
    yields,
    initialBalance,
    solPrice = 0,
    isBeginnerMode = false,
    defaultYieldId,
    locked = false
}: YieldCalculatorProps) => {
    const [amount, setAmount] = useState<number>(isBeginnerMode ? 100 : 10);
    const [selectedProtocolId, setSelectedProtocolId] = useState<string>(defaultYieldId || '');

    // Set initial protocol if default provided
    useEffect(() => {
        if (defaultYieldId && yields.some(p => p.id === defaultYieldId)) {
            setSelectedProtocolId(defaultYieldId);
        }
    }, [defaultYieldId, yields]);

    // Use balance if available as initial value, but don't force it later
    useEffect(() => {
        if (initialBalance !== undefined && initialBalance !== null && initialBalance > 0) {
            setAmount(Number(initialBalance.toFixed(2)));
        }
    }, [initialBalance]);

    // Set and validate selected protocol (only if not locked or no selection yet)
    useEffect(() => {
        if (yields.length > 0 && !locked) {
            const isValid = yields.some(p => p.id === selectedProtocolId);
            if (!selectedProtocolId || !isValid) {
                setSelectedProtocolId(yields[0].id);
            }
        }
    }, [yields, selectedProtocolId, locked]);

    const selectedProtocol = useMemo(
        () => yields.find((p) => p.id === selectedProtocolId),
        [yields, selectedProtocolId]
    );

    const projections = useMemo(() => {
        if (!selectedProtocol || !amount || isNaN(amount)) return { daily: 0, monthly: 0, yearly: 0 };

        // DefiLlama APYs are raw numbers (e.g. 7.8), we need decimals (0.078)
        const apy = (selectedProtocol.apy || 0) / 100;
        const yearly = amount * apy;
        const monthly = yearly / 12;
        const daily = yearly / 365;

        return {
            daily: isNaN(daily) ? 0 : daily,
            monthly: isNaN(monthly) ? 0 : monthly,
            yearly: isNaN(yearly) ? 0 : yearly
        };
    }, [amount, selectedProtocol]);

    if (yields.length === 0) return null;

    return (
        <Card className="border-primary/20 bg-primary/5 backdrop-blur-sm overflow-hidden relative flex flex-col">
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                <Calculator className="h-24 w-24 text-primary" />
            </div>
            <CardHeader>
                <div className="flex items-center gap-2 text-primary">
                    <div className="p-1.5 rounded-lg bg-primary/10">
                        <Calculator className="h-4 w-4" />
                    </div>
                    <CardTitle className="text-lg">Profit Estimator</CardTitle>
                </div>
                <CardDescription className="text-xs">See how much your savings could grow over time.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-3">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="amount" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Amount to Save (SOL)</Label>
                        {initialBalance && initialBalance > 0 && (
                            <button
                                onClick={() => setAmount(Number(initialBalance.toFixed(4)))}
                                className="text-[9px] text-primary hover:underline font-bold uppercase tracking-tighter"
                            >
                                Use My Balance: {initialBalance.toFixed(2)}
                            </button>
                        )}
                    </div>
                    <div className="relative group">
                        <Input
                            id="amount"
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(Number(e.target.value))}
                            className="pl-10 font-bold bg-background/50 border-primary/10 group-focus-within:border-primary/40 transition-all font-mono"
                        />
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                            <Coins className="h-4 w-4" />
                        </div>
                        {solPrice > 0 && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-bold font-mono">
                                ≈ ${(amount * solPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                        )}
                    </div>
                </div>

                {!locked && (
                    <div className="space-y-3">
                        <Label htmlFor="protocol" className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Choose Strategy</Label>
                        <Select value={selectedProtocolId} onValueChange={setSelectedProtocolId}>
                            <SelectTrigger id="protocol" className="bg-background/50 border-primary/10">
                                <SelectValue placeholder="Select a market" />
                            </SelectTrigger>
                            <SelectContent>
                                {yields.map((p) => (
                                    <SelectItem key={p.id} value={p.id} className="text-xs">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold">{p.protocol}:</span> {p.name} ({p.apy.toFixed(2)}%)
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}

                <div className="pt-6 border-t border-primary/10 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-background/30 p-3 rounded-lg border border-primary/5 flex flex-col justify-center">
                            <span className="block text-[8px] font-bold uppercase text-muted-foreground tracking-tighter mb-1">Daily</span>
                            <span className="font-bold text-sm text-green-500">+{projections.daily.toFixed(4)} <span className="text-[9px] text-muted-foreground">{selectedProtocol?.asset || 'SOL'}</span></span>
                            {solPrice > 0 && (selectedProtocol?.asset === 'SOL' || selectedProtocol?.asset === 'USDC') && (
                                <span className="block text-[9px] text-muted-foreground font-mono mt-1">
                                    ≈ ${(projections.daily * (selectedProtocol?.asset === 'USDC' ? 1 : solPrice)).toFixed(2)}
                                </span>
                            )}
                        </div>
                        <div className={`p-3 rounded-lg border flex flex-col justify-center transition-all ${isBeginnerMode ? 'bg-primary/10 border-primary/30 shadow-[0_0_15px_rgba(var(--primary),0.1)] scale-105 z-10' : 'bg-background/30 border-primary/5'}`}>
                            <span className="block text-[8px] font-bold uppercase text-muted-foreground tracking-tighter mb-1">Monthly</span>
                            <span className={`font-bold ${isBeginnerMode ? 'text-lg' : 'text-sm'} text-green-500`}>+{projections.monthly.toFixed(3)} <span className="text-[9px] text-muted-foreground">{selectedProtocol?.asset || 'SOL'}</span></span>
                            {solPrice > 0 && (selectedProtocol?.asset === 'SOL' || selectedProtocol?.asset === 'USDC') && (
                                <span className={`block ${isBeginnerMode ? 'text-xs' : 'text-[9px]'} text-muted-foreground font-mono mt-1`}>
                                    ≈ ${(projections.monthly * (selectedProtocol?.asset === 'USDC' ? 1 : solPrice)).toFixed(2)}
                                </span>
                            )}
                            {isBeginnerMode && <Badge className="mt-2 text-[8px] h-4 bg-primary/20 text-primary border-none self-start">Target ROI</Badge>}
                        </div>
                    </div>

                    <div className="bg-primary/10 p-4 rounded-xl flex justify-between items-center relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none" />
                        <div>
                            <span className="block text-[10px] font-bold text-primary uppercase tracking-tighter mb-1">Yearly Growth</span>
                            <div className="flex items-baseline gap-1">
                                <span className="text-2xl font-black text-primary">+{projections.yearly.toFixed(2)}</span>
                                <span className="text-[10px] font-bold text-primary/70">{selectedProtocol?.asset || 'SOL'}</span>
                            </div>
                            {solPrice > 0 && (selectedProtocol?.asset === 'SOL' || selectedProtocol?.asset === 'USDC') && (
                                <span className="block text-[11px] text-primary/80 font-bold font-mono">
                                    ≈ ${(projections.yearly * (selectedProtocol?.asset === 'USDC' ? 1 : solPrice)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                            )}
                        </div>
                        <div className="p-2 rounded-full bg-primary/20 group-hover:bg-primary/30 transition-colors">
                            <TrendingUp className="h-5 w-5 text-primary" />
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
