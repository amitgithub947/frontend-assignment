# FindScan - Bollinger Bands Indicator

A production-ready Bollinger Bands indicator built with KLineCharts, replicating TradingView's functionality and UI design.

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 📊 Features

### Core Functionality
- **Interactive Bollinger Bands**: Add, configure, and remove the indicator dynamically
- **Real-time Updates**: All settings changes update the chart immediately
- **Professional Tooltips**: Hover to see OHLCV + Bollinger Bands values
- **TradingView-style Settings**: Two-tab interface (Inputs/Style) matching TradingView UX

### Configurable Inputs
- **Length**: Period for moving average calculation (default: 20)
- **MA Type**: SMA (Simple Moving Average)
- **Source**: Close price
- **StdDev Multiplier**: Standard deviation multiplier (default: 2.0)
- **Offset**: Shift bands forward/backward by N bars (default: 0)

### Style Controls
- **Each Band**: Visibility toggle, color picker, line width slider, line style (solid/dashed)
- **Background Fill**: Visibility toggle and opacity control
- **Real-time Preview**: See changes instantly as you adjust settings

## 🧮 Calculation Details

### Formulas Used
```
Basis (Middle Band) = SMA(close, length)
Standard Deviation = √(Σ(close - basis)² / length)  [Population StdDev]
Upper Band = Basis + (stdDevMultiplier × Standard Deviation)
Lower Band = Basis - (stdDevMultiplier × Standard Deviation)
```

### Standard Deviation Method
This implementation uses **population standard deviation** for consistency with most trading platforms. The calculation divides by N (the period length) rather than N-1.

### Offset Implementation
- **Positive offset**: Shifts bands forward (future timestamps)
- **Negative offset**: Shifts bands backward (past timestamps)
- **Zero offset**: No shift (default)

## 🛠 Technical Stack

- **Framework**: Next.js 13.5.1 with App Router
- **Language**: TypeScript 5.2.2
- **Styling**: TailwindCSS 3.3.3
- **UI Components**: shadcn/ui with Radix primitives
- **Charting**: KLineCharts 9.x
- **Icons**: Lucide React

## 📁 Project Structure

```
/app
  layout.tsx              # Root layout and metadata
  page.tsx               # Main application page
  globals.css            # Global styles and CSS variables
/components
  Chart.tsx              # KLineCharts wrapper component
  BollingerSettings.tsx  # Settings modal with tabs
/lib
  /indicators
    bollinger.ts         # Bollinger Bands calculation logic
  /data
    demo-data.ts         # Demo OHLCV data generation
  types.ts              # TypeScript interfaces
  utils.ts              # Utility functions
```

## 🎯 Performance

- **Optimized Calculations**: Efficient algorithms for SMA and standard deviation
- **Smooth Interactions**: No lag when changing settings on 500+ candles
- **Memory Efficient**: Minimal re-renders using React.useMemo
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## 📱 Demo Data

The application includes 500 daily candles with:
- Realistic price movements with trends and volatility cycles
- Variable volume data
- Proper OHLC relationships
- Starting price around $100 with natural fluctuations

## 🔧 Customization

All settings are fully configurable through the UI:

### Input Parameters
- Adjust period length (1-200)
- Modify standard deviation multiplier (0.1-5.0)
- Apply positive or negative offset (-50 to +50)

### Visual Styling
- Toggle visibility for each band independently
- Customize colors with color picker
- Adjust line width (1-5px)
- Choose line style (solid/dashed)
- Control background fill opacity (0-100%)

## 🏗 Build & Deploy

```bash
# Development
npm run dev

# Production build
npm run build
npm run start

# Static export (for hosting)
npm run build
```

## 📸 Screenshots

The application features:
1.(image.png): Clean candlestick chart with Bollinger Bands overlay
2.(image-1.png): TradingView-inspired interface with Inputs and Style tabs
3. **Real-time Updates**: Instant chart updates when modifying any setting
4. (image-2.png): Comprehensive data display on hover

## ⚡ Known Optimizations

- Uses population standard deviation for trading platform consistency
- Implements efficient offset calculation without data duplication
- Optimized rendering with KLineCharts custom indicator API
- Minimal re-renders through proper React optimization patterns

## 🎨 Design Philosophy

The UI follows modern trading platform conventions:
- Dark-friendly color scheme
- Intuitive settings organization
- Immediate visual feedback
- Professional typography and spacing
- Responsive layout for various screen sizes

