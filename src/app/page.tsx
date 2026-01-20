'use client';

import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ArrowRight,
  BarChart3,
  Shield,
  Zap,
  TrendingUp,
  Activity,
  Layers,
  Globe,
  Cpu,
  Lock,
  Heart,
  HelpCircle
} from 'lucide-react';
import Link from 'next/link';
import { ClientOnly } from '@/components/ClientOnly';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-black text-white selection:bg-primary/30 font-sans overflow-x-hidden">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] opacity-30 animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px] opacity-20 animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150" />
      </div>

      {/* Navigation */}
      <header className="fixed top-0 w-full border-b border-white/5 bg-black/60 backdrop-blur-xl z-50">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center border border-white/10 shadow-[0_0_20px_rgba(var(--primary),0.3)]">
              <Zap className="h-6 w-6 text-white fill-white" />
            </div>
            <span className="text-xl font-black tracking-tighter uppercase italic">YieldForge</span>
          </div>
          <div className="flex items-center gap-6">
            <nav className="hidden md:flex items-center gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mr-4">
              <Link href="/dashboard" className="hover:text-primary transition-colors">Find Profits</Link>
              <Link href="/dashboard" className="hover:text-primary transition-colors">Top Platforms</Link>
              <Link href="/dashboard" className="hover:text-primary transition-colors">Simple Savings</Link>
            </nav>
            <ClientOnly>
              <WalletMultiButton className="!bg-white !text-black !hover:bg-primary !hover:text-white !transition-all !rounded-xl !px-6 !h-10 !text-[10px] !font-black !uppercase !tracking-widest !border-none !shadow-xl" />
            </ClientOnly>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 pt-40 pb-24 relative">
        <section className="container mx-auto px-6 text-center max-w-5xl">
          <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-[10px] font-black uppercase tracking-widest mb-10 animate-in fade-in slide-in-from-bottom-4 duration-1000 shadow-[0_0_30px_rgba(var(--primary),0.1)] text-primary">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Crypto Earnings Made Simple for Everyone
          </div>

          <h1 className="text-6xl md:text-9xl font-black tracking-tighter mb-8 leading-[0.9] italic animate-in zoom-in-95 duration-1000">
            START EARNING <br />
            <span className="bg-gradient-to-r from-primary via-blue-400 to-purple-500 bg-clip-text text-transparent drop-shadow-sm">MORE PROFIT</span>
          </h1>

          <p className="max-w-xl mx-auto text-sm md:text-lg text-muted-foreground mb-12 font-medium leading-relaxed opacity-80">
            The easiest way to grow your money on Solana. We find the safest places for you to deposit and watch your savings grow every second.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Button size="lg" className="h-16 px-10 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] shadow-[0_20px_40px_-12px_rgba(var(--primary),0.4)] hover:scale-105 transition-all group" asChild>
              <Link href="/dashboard">
                Go to Dashboard <ArrowRight className="ml-3 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-16 px-10 rounded-2xl border-white/10 bg-white/5 backdrop-blur-md text-[11px] font-black uppercase tracking-[0.2em] hover:bg-white/10 transition-all" asChild>
              <Link href="/dashboard">
                How it works
              </Link>
            </Button>
          </div>
        </section>

        {/* Bento Feature Grid */}
        <section className="container mx-auto px-6 mt-40">
          <div className="grid grid-cols-1 md:grid-cols-6 md:grid-rows-2 gap-4 h-full md:h-[600px]">
            {/* Feature 1: Real-time */}
            <Card className="md:col-span-3 md:row-span-1 bg-white/[0.02] border-white/5 hover:border-primary/30 transition-all p-8 flex flex-col justify-between group overflow-hidden relative">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-20 transition-all rotate-12 group-hover:rotate-0">
                <TrendingUp className="h-32 w-32 text-primary" />
              </div>
              <div>
                <Badge variant="outline" className="mb-4 border-primary/20 text-primary uppercase text-[9px] font-black tracking-widest">Always Live</Badge>
                <h3 className="text-3xl font-black italic tracking-tighter uppercase mb-2">Watch it Grow</h3>
                <p className="text-xs text-muted-foreground font-medium max-w-xs leading-relaxed">
                  We track the best savings rates across the whole network. You can see your money growing in real-time, 24/7.
                </p>
              </div>
              <div className="pt-8 flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Checking 100+ Opportunities</span>
                </div>
              </div>
            </Card>

            {/* Feature 2: Simple Savings */}
            <Card className="md:col-span-3 md:row-span-1 bg-gradient-to-br from-primary/10 to-transparent border-primary/20 hover:border-primary/40 transition-all p-8 flex flex-col justify-between group relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-30 transition-all group-hover:scale-110">
                <Heart className="h-32 w-32 text-primary" />
              </div>
              <div>
                <Badge className="mb-4 bg-primary/20 text-primary border-none uppercase text-[9px] font-black tracking-widest">Easiest Way</Badge>
                <h3 className="text-3xl font-black italic tracking-tighter uppercase mb-2">Simple Savings</h3>
                <p className="text-xs text-white/70 font-medium max-w-xs leading-relaxed">
                  No complex steps. Just pick a platform you trust and start earning. We handle the hard technical stuff for you.
                </p>
              </div>
              <div className="pt-8 font-mono text-[10px] text-primary/80 uppercase font-black tracking-widest">
                Safe & Secure Platforms Only
              </div>
            </Card>

            {/* Feature 3: Security */}
            <Card className="md:col-span-2 md:row-span-1 bg-white/[0.02] border-white/5 hover:border-green-500/30 transition-all p-8 flex flex-col justify-between group">
              <div>
                <Shield className="h-8 w-8 text-green-500 mb-6 group-hover:scale-110 transition-transform" />
                <h3 className="text-xl font-black italic tracking-tight uppercase mb-2">Safety First</h3>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  We check if platforms are audited and safe. We only show you places where your money is well-protected.
                </p>
              </div>
              <Link href="/dashboard" className="text-[10px] font-black uppercase tracking-widest text-green-500 flex items-center gap-2 mt-6">
                See Safety Ratings <ArrowRight className="h-3 w-3" />
              </Link>
            </Card>

            {/* Feature 4: Global */}
            <Card className="md:col-span-2 md:row-span-1 bg-white/[0.02] border-white/5 hover:border-blue-500/30 transition-all p-8 flex flex-col justify-between group">
              <div>
                <HelpCircle className="h-8 w-8 text-blue-400 mb-6 group-hover:scale-110 transition-transform" />
                <h3 className="text-xl font-black italic tracking-tight uppercase mb-2">What is DeFi?</h3>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Don&apos;t worry about technical terms. We explain everything as you go so you always know what&apos;s happening.
                </p>
              </div>
              <div className="mt-6 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse" />
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Guided Experience Active</span>
              </div>
            </Card>

            {/* Feature 5: Smart Analysis */}
            <Card className="md:col-span-2 md:row-span-1 bg-white/[0.02] border-white/5 hover:border-purple-500/30 transition-all p-8 flex flex-col justify-between group">
              <div>
                <Cpu className="h-8 w-8 text-purple-400 mb-6 group-hover:scale-110 transition-transform" />
                <h3 className="text-xl font-black italic tracking-tight uppercase mb-2">Smart Tips</h3>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Our system looks at your savings and gives you tips on how to earn more effortlessly.
                </p>
              </div>
              <Badge variant="secondary" className="mt-6 w-fit bg-purple-500/10 text-purple-400 border-none text-[8px] font-black uppercase">Beginner Mode ON</Badge>
            </Card>
          </div>
        </section>

        {/* Education Highlight */}
        <section className="container mx-auto px-6 mt-40 py-24 border-t border-white/5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <h2 className="text-5xl font-black italic tracking-tighter uppercase leading-tight">
                NO MORE <br />
                <span className="text-primary tracking-widest">GUESSWORK</span>
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed font-medium">
                We simplify the complex world of crypto earnings. No matter if you&apos;re new or pro, we give you the tools to understand exactly where your profit comes from.
              </p>
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <p className="text-3xl font-black italic italic tracking-tighter">100%</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Transparent Data</p>
                </div>
                <div className="space-y-2">
                  <p className="text-3xl font-black italic italic tracking-tighter">0%</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Hidden Fees</p>
                </div>
              </div>
            </div>
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary to-blue-600 rounded-[40px] blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
              <Card className="relative bg-black border-white/10 rounded-[40px] overflow-hidden p-2">
                <div className="bg-muted/10 rounded-[38px] p-8 space-y-6">
                  <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center text-[10px] font-black">ST</div>
                      <span className="text-xs font-bold">Standard Staking</span>
                    </div>
                    <span className="text-xs font-bold text-green-400">8.42% Yearly</span>
                  </div>
                  <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5 opacity-60">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-black">BS</div>
                      <span className="text-xs font-bold">Basic Savings</span>
                    </div>
                    <span className="text-xs font-bold text-green-400">12.1% Yearly</span>
                  </div>
                  <div className="pt-4 flex flex-col gap-4">
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-primary w-[70%]" />
                    </div>
                    <p className="text-[10px] text-center font-bold uppercase tracking-[0.2em] text-muted-foreground">Finding the best rates...</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="container mx-auto px-6 mt-40 text-center">
          <div className="bg-gradient-to-br from-white/[0.05] to-transparent border border-white/10 p-20 rounded-[60px] relative overflow-hidden">
            <div className="absolute top-0 right-0 p-12 opacity-5">
              <Lock className="h-40 w-40 text-primary" />
            </div>
            <h2 className="text-5xl md:text-7xl font-black italic tracking-tighter uppercase mb-6 drop-shadow-2xl">READY TO EARN?</h2>
            <p className="text-muted-foreground text-sm uppercase font-black tracking-[0.3em] mb-12 opacity-60 italic">Your simple path to growth starts here.</p>
            <Button size="lg" className="h-20 px-16 rounded-2xl text-[12px] font-black uppercase tracking-[0.3em] shadow-2xl hover:scale-105 transition-all" asChild>
              <Link href="/dashboard">Open My Dashboard</Link>
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-24 mt-40">
        <div className="container mx-auto px-6 text-center">
          <div className="flex justify-center items-center gap-2 mb-8">
            <Zap className="h-5 w-5 text-primary" />
            <span className="text-sm font-black tracking-tighter uppercase italic">YieldForge</span>
          </div>
          <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] max-w-lg mx-auto leading-loose opacity-40">
            YieldForge is a simple way to find crypto savings platforms. We don&apos;t hold your money. Always remember that crypto rates can change.
          </p>
          <p className="mt-8 text-[9px] font-bold text-muted-foreground/30 uppercase tracking-widest">© 2026 YieldForge. Built for Everyone.</p>
        </div>
      </footer>
    </div>
  );
}
