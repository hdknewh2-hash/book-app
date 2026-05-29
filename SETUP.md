# Supabase 연결 — 한 번에 하기 (체크리스트 1~8)

약 **10~15분**. 아래 순서대로만 하면 됩니다.

---

## A. Supabase 웹 (대시보드) — 본인만 가능

### 1) 프로젝트 + API 키
1. https://supabase.com → 프로젝트 생성 (없으면)
2. **Project Settings → API**
3. 복사할 것:
   - **Project URL**
   - **anon public** key (⚠️ `service_role` 은 복사하지 마세요)

### 2) DB 테이블 + RLS
1. **SQL Editor** → New query
2. 이 파일 **전체** 붙여넣기 → **Run**: `supabase/schema.sql`
3. **Table Editor** → `change_entries` 테이블 확인

### 3) Auth URL
**Authentication → URL Configuration**
- Site URL: `http://localhost:3000`
- Redirect URLs에 추가:
  - `http://localhost:3000/auth/callback`

### 4) 이메일 가입 (선택)
**Authentication → Providers → Email**
- MVP 빠른 테스트: **Confirm email 끄기**
- 나중에 보안 강화: 켜기

### 5) Google 로그인 (선택)
- Supabase에서 Google Provider 켜기
- Google Cloud redirect URI = Supabase callback URL 과 **완전 일치**

---

## B. 내 컴퓨터 — 로컬

### 6) 환경 변수
`web/.env.local` 생성 (`.env.example` 참고):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

- Git에 올리지 않음 (이미 ignore 됨)
- 키는 채팅/스크린샷에 공유하지 않기

### 7) 서버 실행
```bash
cd web
npm run check:supabase   # 연결 점검 (선택)
npm run dev
```

`.env` 수정 후에는 **반드시 dev 서버 재시작**.

---

## C. 동작 확인 (체크리스트 7)

브라우저 http://localhost:3000

- [ ] 회원가입 또는 로그인 성공
- [ ] `/library` 접속
- [ ] **+ 새 변화 기록** → 저장 → 타임라인에 표시
- [ ] Supabase Table Editor → `change_entries`에 내 데이터만 있음

---

## D. Vercel 배포 + 7일 알림 Cron

### 1) GitHub에 코드 올리기 (처음 한 번)

프로젝트 폴더에 Git이 없으면:

```bash
cd "/Users/hdk/Desktop/책 리뷰"
git init
git add web
git commit -m "Initial commit: 책어플 web"
```

GitHub에서 **새 저장소** 만들기 → 안내에 따라 `git remote add` / `git push`.

> `web/.env.local` 은 `.gitignore` 되어 있어야 합니다. **키는 절대 push 하지 마세요.**

### 2) Vercel에서 프로젝트 연결

1. https://vercel.com → **Add New → Project**
2. 방금 만든 GitHub 저장소 **Import**
3. **Root Directory** → **Edit** → `web` 입력 (필수)
4. Environment Variables → `.env.example` 항목 전부 추가 (아래 표)
5. **Deploy**

### 3) 배포 후 꼭 바꿀 env (Vercel → Settings → Environment Variables)

| 변수 | 값 |
|------|-----|
| `NEXT_PUBLIC_APP_URL` | `https://프로젝트명.vercel.app` (실제 배포 URL, 슬래시 없음) |

변경 후 **Deployments → … → Redeploy**.

### 4) Supabase Auth URL

**Authentication → URL Configuration**

- Site URL: 배포 URL
- Redirect URLs **추가**: `https://프로젝트명.vercel.app/auth/callback`

(로컬 `http://localhost:3000/...` 은 그대로 두기)

### 5) Cron 확인

`web/vercel.json` — 매일 **UTC 0:00** (한국 **09:00**)에 `/api/cron/checkin-reminders` 호출.

- Vercel에 `CRON_SECRET` 있으면 Bearer 자동 첨부
- **Production** 배포에서만 cron 동작 (Hobby 플랜: 하루 1회)

수동 테스트:

```bash
curl -s -H "Authorization: Bearer 여기_CRON_SECRET" \
  "https://프로젝트명.vercel.app/api/cron/checkin-reminders"
```

### 6) Git 없이 빠르게 올리기 (선택)

```bash
cd "/Users/hdk/Desktop/책 리뷰/web"
npx vercel
```

로그인 후 안내 따르기. env는 Vercel 대시보드에서 동일하게 넣기.

---

## 자주 하는 실수

| 실수 | 결과 |
|------|------|
| service_role을 .env에 넣음 | 보안 위험 |
| schema.sql 안 실행 | 저장 오류 |
| Redirect URL 누락 | 로그인 후 실패 |
| dev 서버 재시작 안 함 | env 반영 안 됨 |

---

## 연결 점검 명령

```bash
npm run check:supabase
```

성공하면 `OK` 메시지, 실패하면 무엇이 빠졌는지 안내합니다.

---

## 책 검색 API (선택, 권장)

`.env.local`에 **하나만** 추가 후 `npm run dev` 재시작.

**카카오 (한국 도서 추천)**  
https://developers.kakao.com → 앱 → **REST API 키**

```
KAKAO_REST_API_KEY=여기에_키
```

**또는 Google Books**  
Google Cloud → Books API 활성화 → API 키

```
GOOGLE_BOOKS_API_KEY=여기에_키
```

---

## 7일 회고 이메일 알림

### 1) DB 컬럼 추가 (한 번)
Supabase SQL Editor → `supabase/migrations/002_reminder_sent_at.sql` 실행

### 2) `.env.local` 추가
```
SUPABASE_SERVICE_ROLE_KEY=service_role_키
CRON_SECRET=아무문자열32자이상
RESEND_API_KEY=re_...        # https://resend.com 무료 가입
EMAIL_FROM=onboarding@resend.dev
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

`service_role`은 **절대** Git/채팅에 공유하지 마세요.

### 3) 매일 자동 발송 (로컬 테스트)
서버 켠 뒤:
```bash
npm run reminders:send
```

### 4) 빠른 테스트 (7일 안 기다리기)
Supabase Table Editor → `change_entries` → 해당 행의 `checkin_due_at`을 **어제 날짜**로 수정 → `npm run reminders:send`
