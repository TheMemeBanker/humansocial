#!/bin/sh
# Bundle the staking app. Needs node; installs pinned deps into tools/.stake-deps (gitignored).
set -e
cd "$(dirname "$0")/.."
D=tools/stake-deps
[ -d $D/node_modules/@streamflow/staking ] || (mkdir -p $D && cd $D && npm init -y >/dev/null && npm i --silent --no-audit --no-fund @streamflow/staking@13.5.0 @streamflow/common@13.5.0 @solana/web3.js@1.98.4 @solana/spl-token@0.4.9 @wallet-standard/app@1 bn.js@5.2.3 buffer@6 esbuild@0.25)
NODE_PATH=$D/node_modules $D/node_modules/.bin/esbuild src/stake-app.js --bundle --minify --format=iife --platform=browser --target=es2020 \
  --define:process.env.NODE_ENV='"production"' --define:global=globalThis --alias:crypto=./src/empty.js --inject:src/buffer-shim.js --legal-comments=none --outfile=assets/stake-app.js
