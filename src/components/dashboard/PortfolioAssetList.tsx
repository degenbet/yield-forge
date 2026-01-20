'use client';

import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserAsset } from '@/hooks/useYieldData';
import { formatCurrency } from '@/lib/utils';
import { Coins } from 'lucide-react';

interface PortfolioAssetListProps {
    assets: UserAsset[];
}

export const PortfolioAssetList = ({ assets }: PortfolioAssetListProps) => {
    if (assets.length === 0) {
        return (
            <div className="text-center py-12 bg-muted/10 rounded-[32px] border border-dashed border-border/50">
                <Coins className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">No assets detected</p>
                <p className="text-[10px] text-muted-foreground/60 mt-1">Connect a wallet with SOL or yield tokens to see your portfolio.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-4 italic">Detected Assets</h4>
            <div className="grid grid-cols-1 gap-3">
                {assets.sort((a, b) => b.valueUsd - a.valueUsd).map((asset) => (
                    <div
                        key={asset.symbol + asset.address}
                        className="group flex items-center justify-between p-4 rounded-2xl border bg-white/[0.02] hover:bg-white/[0.05] hover:border-primary/30 transition-all"
                    >
                        <div className="flex items-center gap-4">
                            <Avatar className="h-10 w-10 border border-white/10 bg-black">
                                <AvatarImage src={asset.logo} />
                                <AvatarFallback className="font-bold text-xs">{asset.symbol[0]}</AvatarFallback>
                            </Avatar>
                            <div>
                                <h5 className="font-black text-sm tracking-tight">{asset.symbol}</h5>
                                <p className="text-[10px] font-mono text-muted-foreground">
                                    {formatCurrency(asset.price)}
                                </p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="font-black text-sm text-white tabular-nums">
                                {asset.balance.toLocaleString(undefined, { maximumFractionDigits: 6 })}
                            </p>
                            <p className="text-[10px] font-black text-primary uppercase">
                                {formatCurrency(asset.valueUsd)}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
