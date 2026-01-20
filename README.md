# ⚡️ YieldForge | Solana Passive Yield Aggregator

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Solana](https://img.shields.io/badge/Network-Solana-blueviolet)](https://solana.com)
[![Next.js](https://img.shields.io/badge/Framework-Next.js%2015-black)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Database-Supabase-green)](https://supabase.com)

> Discover and optimize passive yields on Solana. Aggregate institutional-grade APYs from Kamino, Jito, and top protocols in one professional dashboard.

![YieldForge Preview](/og-image.png)

## 🎯 Value Proposition

YieldForge is a high-performance discovery engine for Solana yield opportunities. It simplifies the fragmented DeFi landscape by bringing real-time data, risk assessments, and historical performance into a single "Command Center."

- **One-Stop Discovery:** No more checking 10 tabs. Compare Kamino, Jupiter, Jito, and more in seconds.
- **Institutional Clarity:** Detailed trust profiles, audit counts, and risk scores.
- **Data-Driven Math:** Integrated yield calculators and historical APY trajectory charts.
- **Zero-Latency Sync:** Intelligent caching layers ensure you see the markets faster than anywhere else.

---

## 🏗 Architecture

YieldForge uses a hybrid architecture to balance blockchain decentralization with high-web performance.

```mermaid
graph TD
    A[Solana Mainnet] -->|Real-time Data| B(DefiLlama API)
    B -->|Periodic Sync| C[Supabase Cache]
    C -->|Optimized Query| D[Next.js App Router]
    D -->|Client-side Hydration| E[Professional UI]
    F[User Wallet] -->|Balance Check| E
```

### Technical Stack
- **Frontend:** Next.js 14+ (App Router), Tailwind CSS, Framer Motion.
- **UI Components:** Shadcn/UI (Radix Primitives).
- **Backend:** Supabase (PostgreSQL) for market snapshots and protocol metadata.
- **Data Sources:** DefiLlama SDK, Helius (RPC), and protocol-specific subgraphs.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A Solana Wallet (Phantom, Backpack, Solflare)
- Supabase Project (Optional for local dev, fallback to direct API)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-repo/yield-forge.git
   cd yield-forge
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env.local` file:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
   ```

4. **Launch Development Server**
   ```bash
   npm run dev
   ```

---

## 🛠 Features Breakdown

### 1. Alpha Discover Dashboard
- **Beginner-First UI:** Simplified labels and tooltips explain complex DeFi concepts in plain English.
- **Market Search:** Instant fuzzy search across protocols and assets.
- **Trending Alpha:** High-performing "Nodes" highlighted based on live TVL and stability.
- **Beginner/Pro Toggle:** Seamlessly switch between a simplified summary and deep-data technical views.

### 2. Market Intelligence Detail
- **Real-Time Performance:** Live APY tracking, TVL history, and utilization metrics.
- **Security Trust:** Comprehensive risk profiles based on audit history, protocol age, and insurance.
- **Yield Lab:** Interactive profit projector to forecast returns across multiple timeframes.

### 3. Portfolio Tracker (Profit Pulse)
- **Live Asset Tracking:** Real-time balance fetching for SOL and major SPL tokens.
- **Strategy Intelligence:** Automatic detection of active deposits/positions in the Solana ecosystem.
- **Visual Analytics:** Performance charts and allocation breakdown via `recharts`.

---

## 📜 Roadmap
- [x] Phase 1: Core Aggregation Engine & Intelligence Scraper
- [x] Phase 2: Market Intelligence Detail & Yield Lab
- [x] Phase 3: "Simple Savings" Guided Discovery
- [x] Phase 4: Portfolio Tracker & Profitability Insights (Real-time)

**Status: ⚡️ Proper MVP Complete**

## 🤝 Contributing

Contributions are welcome! Please see the `CONTRIBUTING.md` for guidelines.

## ⚖️ License

Distributed under the MIT License. See `LICENSE` for more information.
