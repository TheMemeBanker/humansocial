#!/usr/bin/env python3
"""Wire a Streamflow stake pool into the site after it has been created on app.streamflow.finance.

Usage: python3 tools/wire_stake.py <stake pool address>

Checks the pool on-chain (Streamflow stake program, stakes $humanso), finds its $jellyjelly reward
pool, writes tools/stake.json and rebuilds the pages. Read-only: never signs or sends anything.
"""
import base64, json, os, ssl, struct, sys, urllib.request
try:
    import certifi; CTX = ssl.create_default_context(cafile=certifi.where())
except ImportError:
    CTX = ssl.create_default_context()

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RPC = "https://api.mainnet-beta.solana.com"
STAKE_PROGRAM = "STAKEvGqQTtzJZH6BWDcbpzXXn2BBerPAgQ3EGLN2GH"
REWARD_PROGRAM = "RWRDdfRbi3339VgKxTAXg4cjyniF7cbhNbMxZWiSKmj"
HS_CA = "7bRLMFnPFr6knHUbq9PhUMrXGtbf2nap97h1GUeQpump"
JJ_CA = "FeR8VBqNRSUD5NtXAj2n3j1dAHkZHfyDktKuLXD4pump"
STAKE_POOL_DISC = bytes([121, 34, 206, 21, 79, 127, 255, 28])
REWARD_POOL_DISC = bytes([134, 121, 197, 211, 133, 154, 82, 32])
B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"

def b58(b):
    n = int.from_bytes(b, "big"); s = ""
    while n: n, r = divmod(n, 58); s = B58[r] + s
    return "1" * (len(b) - len(b.lstrip(b"\0"))) + s

def rpc(method, params):
    req = urllib.request.Request(RPC, json.dumps({"jsonrpc": "2.0", "id": 1, "method": method, "params": params}).encode(), {"Content-Type": "application/json"})
    out = json.load(urllib.request.urlopen(req, context=CTX, timeout=30))
    if "error" in out: sys.exit(f"RPC error: {out['error']}")
    return out["result"]

def u64(d, o): return struct.unpack_from("<Q", d, o)[0]

def main():
    if len(sys.argv) != 2: sys.exit(__doc__)
    pool = sys.argv[1].strip()
    acct = rpc("getAccountInfo", [pool, {"encoding": "base64"}])["value"]
    if not acct: sys.exit("No account at that address.")
    d = base64.b64decode(acct["data"][0])
    if acct["owner"] != STAKE_PROGRAM or d[:8] != STAKE_POOL_DISC: sys.exit("That is not a Streamflow stake pool.")
    mint = b58(d[10:42])
    if mint != HS_CA: sys.exit(f"That pool stakes {mint}, not $humanso.")
    print(f"Stake pool OK: stakes $humanso, lock {u64(d,122)/86400:g}-{u64(d,130)/86400:g} days, max weight {u64(d,114)/1e9:g}x, total staked {u64(d,203)/1e6:,.2f}")

    found = rpc("getProgramAccounts", [REWARD_PROGRAM, {"encoding": "base64", "filters": [
        {"memcmp": {"offset": 0, "bytes": b58(REWARD_POOL_DISC)}},
        {"memcmp": {"offset": 10, "bytes": pool}},
        {"memcmp": {"offset": 42, "bytes": JJ_CA}}]}])
    cfg = json.load(open(os.path.join(ROOT, "tools", "stake.json")))
    rewards = []
    for r in found:
        rd = base64.b64decode(r["account"]["data"][0])
        rewards.append((b58(rd[74:106]) == cfg["funder"], u64(rd, 219) - u64(rd, 227), r["pubkey"], rd))
    if not rewards: sys.exit("No $jellyjelly reward pool is attached to this stake pool yet. Create one on Streamflow, then run this again.")
    rewards.sort(reverse=True)  # prefer the pool created by the rewards wallet, then the best funded
    _, left, rpool, rd = rewards[0]
    print(f"Reward pool OK: {rpool}, {u64(rd,138)/1e9:g} $jellyjelly per $humanso every {u64(rd,146)/86400:g} days, {left/1e6:,.2f} $jellyjelly left to pay out")

    cfg.update(stake_pool=pool, reward_pool=rpool)
    json.dump(cfg, open(os.path.join(ROOT, "tools", "stake.json"), "w"), indent=2); open(os.path.join(ROOT, "tools", "stake.json"), "a").write("\n")
    os.system(f'python3 "{os.path.join(ROOT, "tools", "build.py")}"')
    print("Wired. Review, then commit and push.")

main()
