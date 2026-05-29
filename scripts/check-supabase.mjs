/**
 * Supabase 연결 점검 (로컬)
 * 사용: npm run check:supabase
 * .env.local 필요
 */

import { readFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const envPath = resolve(root, ".env.local");

function loadEnv() {
  if (!existsSync(envPath)) {
    console.error("❌ web/.env.local 파일이 없습니다.");
    console.error("   .env.example 을 복사해 URL과 anon key를 넣으세요.");
    process.exit(1);
  }
  const text = readFileSync(envPath, "utf8");
  const env = {};
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return env;
}

const env = loadEnv();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || url.includes("your-project")) {
  console.error("❌ NEXT_PUBLIC_SUPABASE_URL 이 없거나 예시 값입니다.");
  process.exit(1);
}
if (!anon || anon === "your-anon-key") {
  console.error("❌ NEXT_PUBLIC_SUPABASE_ANON_KEY 가 없거나 예시 값입니다.");
  process.exit(1);
}
if (env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY) {
  console.warn("⚠️  service_role 키가 .env.local 에 있습니다. 제거하는 것을 권장합니다.");
}

console.log("🔍 Supabase 연결 확인 중…");
console.log("   URL:", url);

const headers = {
  apikey: anon,
  Authorization: `Bearer ${anon}`,
};

try {
  const health = await fetch(`${url}/auth/v1/health`, { headers });
  if (!health.ok) {
    console.error("❌ Auth health 실패:", health.status, await health.text());
    process.exit(1);
  }
  console.log("✅ Auth 서버 응답 OK");

  const table = await fetch(
    `${url}/rest/v1/change_entries?select=id&limit=1`,
    { headers: { ...headers, Accept: "application/json" } },
  );
  const tableBody = await table.text();

  if (
    tableBody.includes("does not exist") ||
    tableBody.includes("42P01") ||
    tableBody.includes("PGRST205")
  ) {
    console.error("❌ change_entries 테이블이 없습니다.");
    console.error("   Supabase SQL Editor에서 supabase/schema.sql 을 실행하세요.");
    process.exit(1);
  }

  if (table.ok) {
    console.log("✅ change_entries 테이블 OK");
  } else {
    console.warn("⚠️  테이블 응답:", table.status, tableBody.slice(0, 200));
  }

  console.log("\n✅ 기본 연결 점검 통과. 다음: npm run dev → http://localhost:3000");
} catch (e) {
  console.error("❌ 네트워크 오류:", e.message);
  console.error("   URL이 맞는지, 인터넷 연결을 확인하세요.");
  process.exit(1);
}
