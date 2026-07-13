# Marsa

Marsa is an AI-powered Liquidity Intelligence MVP designed to help Small and Medium-sized Enterprises (SMEs) analyze financial data, understand liquidity risks, and support better financial decision-making.

## Features

- Upload supported financial CSV templates
- Financial data validation and normalization
- Liquidity score calculation
- Cash flow analysis
- Liquidity risk assessment
- AI-style financial insights
- Decision explanation
- Actionable recommendations
- Financial report generation
- Interactive financial assistant (rule-based)

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui + Radix UI
- Recharts
- Lucide React
- localStorage

## Supported CSV Templates

- `marsa_sample_transactions_final.csv`
- `Marsa_Demo_AR_Compact.csv`

## Project Architecture

```
CSV Upload
    ↓
CSV Validation
    ↓
Header Mapping
    ↓
Data Normalization
    ↓
Financial Analysis Engine
    ↓
FinancialAnalysisResult
    ↓
Dashboard
Insights
Decision
Recommendations
Report
Chat
```

## Run Locally

```bash
npm install
npm run dev
```
