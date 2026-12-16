#!/bin/bash
set -Eeuo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

# Deploy the checked-out version. Database migrations are managed separately.
npm ci --include=dev
npm exec -- prisma generate
npm run build
NODE_ENV=production node dist/server.cjs --check-config

pm2 startOrRestart ecosystem.config.cjs --only tuananhtinhoc-academy --update-env
curl --fail --silent --show-error --retry 8 --retry-connrefused -o /dev/null http://127.0.0.1:3000/api/health
pm2 save
