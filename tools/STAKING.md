# Staking: $humanso in, $jellyjelly out

/stake/ is a full staking app (src/stake-app.js, bundled to assets/stake-app.js by tools/bundle.sh).
Visitors connect a Solana wallet (Wallet Standard: Phantom, Solflare, Backpack...), stake, claim and
unstake on Streamflow's on-chain staking programs, and see their positions on the dashboard.
The site never holds tokens.

The pool addresses are derived from the rewards wallet (4qMhJ42sCexUkXgqEkPt9nsyK93d92QeNGKZNyNYPGUb,
nonce 0), so the page finds the pool by itself. Nothing needs wiring or redeploying when it's created.

## Open the pool (rewards wallet, on the site)
1. Open https://humansocial.fun/stake/ and connect the rewards wallet. "Pool controls" appears.
2. Set the shortest and longest lock, the weight for the longest lock, the reward period and the
   $jellyjelly paid per 1,000,000 $humanso per day. Click Create the pool and approve two transactions.
   Lock range and weight are permanent.
3. Enter an amount and click Fund the reward pool. Top up the same way any time.

## Budgeting
Rewards are a fixed rate per staked token, not a share of a fixed pot, so the pool can run dry.
Daily cost = total staked x weight x rate per day. Pool controls shows the runway at current stake.

## Rebuild the bundle
    ./tools/bundle.sh && python3 tools/build.py

## Tested
Full flow (create pool, fund, stake, earn, claim, unstake) run through the page on a local validator
with Streamflow's mainnet programs cloned, 23 Dec 2026.
