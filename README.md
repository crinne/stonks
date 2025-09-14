# Crypto Stonks Viewer


A small project to show you how you can create your own crypto watcher. Most effort has gone into designing a scalable, yet a simple scheduler.

![[A short demo of project]](./product-demo.gif)

# High-level Overview

![High-level overview](./high-level-overview.png)

# How to run a project

```shell
    docker compose up
```
and open browser at: http://localhost:8080

## How to Run in Development Mode

### backend
```shell
    cd crypto-api
    docker compose up # Starts Postgres and Redis
    bun run dev:api
    bun run dev:scheduler
```

### frontend
```shell
    cd frontend
    bun run dev
```

## API ID Mappings
### CoinMarketCap 

- BTC = 1
- ETH = 1027
- TON = 11419
- SOL = 5426
- USDT = 825

### CoinGecko Mapping
- BTC = bitcoin
- ETH = ethereum
- TON = the-open-network
- SOL = solana