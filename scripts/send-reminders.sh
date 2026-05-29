#!/usr/bin/env bash
# 로컬에서 7일 회고 알림 cron 수동 실행
set -e
cd "$(dirname "$0")/.."

if [ -f .env.local ]; then
  set -a
  # shellcheck disable=SC1091
  source .env.local
  set +a
fi

if [ -z "$CRON_SECRET" ]; then
  echo "❌ .env.local에 CRON_SECRET=임의문자열 을 추가하세요."
  exit 1
fi

URL="${NEXT_PUBLIC_APP_URL:-http://localhost:3000}"
curl -s -H "Authorization: Bearer $CRON_SECRET" "$URL/api/cron/checkin-reminders" | python3 -m json.tool 2>/dev/null || curl -s -H "Authorization: Bearer $CRON_SECRET" "$URL/api/cron/checkin-reminders"
