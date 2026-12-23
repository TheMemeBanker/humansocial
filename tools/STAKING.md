# Staking: $humanso in, $jellyjelly out

The /stake/ page reads a Streamflow stake pool and its reward pool straight from Solana. The site never
holds tokens or asks for a wallet; staking, claiming and unstaking happen on app.streamflow.finance.

## Open the pool (operator, manual)
1. Open https://app.streamflow.finance/staking/new and connect the rewards wallet
   4qMhJ42sCexUkXgqEkPt9nsyK93d92QeNGKZNyNYPGUb.
2. Stake token: $humanso `7bRLMFnPFr6knHUbq9PhUMrXGtbf2nap97h1GUeQpump` (check every character).
3. Set the lock range (min and max days) and the max reward weight for the longest lock.
4. Add a reward pool. Reward token: $jellyjelly `FeR8VBqNRSUD5NtXAj2n3j1dAHkZHfyDktKuLXD4pump`.
   Set the reward per staked $humanso and the reward period, and keep funding limited to the creator.
5. Fund the reward pool with $jellyjelly from the rewards wallet. Top it up the same way later.
6. Copy the new stake pool address.

## Wire it into the site
    python3 tools/wire_stake.py <stake pool address>

The script checks the pool on-chain (Streamflow stake program, stakes $humanso, has a $jellyjelly
reward pool), writes tools/stake.json and rebuilds. Commit and push; the page switches from
"opens soon" to live stats, the calculator and the Stake on Streamflow button.

## Budgeting rewards
Rewards are a fixed rate per staked token, not a share of a fixed pot, so the pool can run dry if a lot
is staked. Pool cost per period = total staked x weight x rate. The page shows what's left and warns
stakers when an estimate is more than the pool holds.
