'use client';

import { useMemo } from 'react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    XAxis,
    YAxis,
} from 'recharts';
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';

const defaultData = [
    { date: 'Jan', yield: 4.2 },
    { date: 'Feb', yield: 4.8 },
    { date: 'Mar', yield: 5.1 },
    { date: 'Apr', yield: 5.5 },
    { date: 'May', yield: 6.2 },
    { date: 'Jun', yield: 6.8 },
    { date: 'Jul', yield: 7.4 },
    { date: 'Aug', yield: 7.1 },
    { date: 'Sep', yield: 7.9 },
    { date: 'Oct', yield: 8.4 },
    { date: 'Nov', yield: 8.1 },
    { date: 'Dec', yield: 8.25 },
];

interface YieldChartProps {
    height?: number | string;
    showDetails?: boolean;
    customData?: any[];
    timeframe?: '1W' | '1M' | '1Y';
    dataKey?: string;
}

export const YieldChart = ({ height = 300, showDetails = true, customData, timeframe = '1M', dataKey }: YieldChartProps) => {
    const activeKey = dataKey || (customData ? 'apy' : 'yield');

    const chartConfig = {
        [activeKey]: {
            label: activeKey === 'tvlUsd' ? 'TVL' : 'APY',
            color: 'var(--primary)',
        },
    } satisfies ChartConfig;

    const chartData = useMemo(() => {
        if (!customData) return defaultData;

        const now = Date.now();
        const days = timeframe === '1W' ? 7 : timeframe === '1M' ? 30 : 365;
        const cutoff = now - (days * 24 * 60 * 60 * 1000);

        return customData.filter(d => d.timestamp >= cutoff);
    }, [customData, timeframe]);

    return (
        <div className="w-full" style={{ height }}>
            <ChartContainer config={chartConfig} className="h-full w-full aspect-auto">
                <AreaChart
                    data={chartData}
                    margin={{
                        top: 10,
                        right: 20,
                        left: 60,
                        bottom: 0,
                    }}
                >
                    <defs>
                        <linearGradient id="fillYield" x1="0" y1="0" x2="0" y2="1">
                            <stop
                                offset="5%"
                                stopColor={`var(--color-${activeKey})`}
                                stopOpacity={0.4}
                            />
                            <stop
                                offset="95%"
                                stopColor={`var(--color-${activeKey})`}
                                stopOpacity={0.05}
                            />
                        </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                    {showDetails && (
                        <>
                            <XAxis
                                dataKey="date"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={10}
                                minTickGap={32}
                                tickFormatter={(value) => value}
                                style={{ fontSize: '10px', fontWeight: 500 }}
                            />
                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                tickMargin={10}
                                domain={['auto', 'auto']}
                                tickFormatter={(value) => {
                                    if (activeKey === 'tvlUsd') {
                                        return new Intl.NumberFormat('en-US', {
                                            notation: 'compact',
                                            style: 'currency',
                                            currency: 'USD',
                                        }).format(value);
                                    }
                                    return `${value.toFixed(1)}%`;
                                }}
                                style={{ fontSize: '10px', fontWeight: 500 }}
                            />
                        </>
                    )}
                    <ChartTooltip
                        cursor={false}
                        content={
                            <ChartTooltipContent
                                labelFormatter={(value) => value}
                                indicator="line"
                                className="bg-background/95 backdrop-blur-sm border-border/50"
                                formatter={(value, name, item) => {
                                    const formattedValue = activeKey === 'tvlUsd'
                                        ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value))
                                        : `${Number(value).toFixed(3)}%`;

                                    return (
                                        <div className="flex items-center gap-2">
                                            <div
                                                className="h-2 w-2 rounded-full"
                                                style={{ backgroundColor: `var(--color-${activeKey})` }}
                                            />
                                            <span className="font-bold text-foreground">{formattedValue}</span>
                                            <span className="text-muted-foreground text-[10px] uppercase">{name}</span>
                                        </div>
                                    );
                                }}
                            />
                        }
                    />
                    <Area
                        dataKey={activeKey}
                        type="monotone"
                        fill="url(#fillYield)"
                        fillOpacity={0.4}
                        stroke={`var(--color-${activeKey})`}
                        strokeWidth={2.5}
                        stackId="a"
                        animationDuration={1200}
                    />
                </AreaChart>
            </ChartContainer>
        </div>
    );
};
