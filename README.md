# 이벤트형 리워드 웹앱 MVP

Next.js(App Router) + Prisma + SQLite + Tailwind 기반의 이벤트형 리워드 웹앱 MVP입니다.

## 기능 요약

- 사용자 로그인: `phone + password(전화번호 뒷자리 4자리)`
- 화이트리스트 기반 접근 제어 (`whitelist_phones.is_active = true`)
- 사용자당 리워드 3회 제한
- 3회 동안 동일 리워드 키워드 중복 금지
- 리워드 지급 시 공급처 3~5개 추천 (태그 우선 + 전체 fallback)
- 공급처 노출 필터: `contact_phone` 또는 `website_link` 없는 경우 미노출
- 관리자(`/admin`) 화이트리스트 CRUD (추가/토글/삭제/라벨 수정)
- 카드팩 오픈 애니메이션 + `canvas-confetti`
- 히스토리 + 공유 링크(`share_token`)

## 기술 스택

- Next.js (App Router)
- Prisma
- SQLite (dev)
- Tailwind CSS
- Vitest (간단 테스트)

## 실행 방법

1. 환경변수 파일 생성

```bash
cp .env.example .env
```

2. 의존성 설치

```bash
npm install
```

3. DB 생성 + 시드

```bash
npm run db:setup
```

또는 순차 실행:

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

4. 개발 서버 실행

```bash
npm run dev
```

- 사용자 페이지: [http://localhost:3000](http://localhost:3000)
- 관리자 로그인: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

## 기본 시드 데이터

- 리워드 3종: `양배추`, `로메인`, `고구마`
- 화이트리스트 전화번호 6개 (활성)
- 공급처 샘플 데이터 (노출 필터 조건 테스트용으로 일부 항목은 연락처/링크 없음)

예시 로그인:

- 아이디(phone): `010-1111-2222`
- 비밀번호(password): `2222`

## 테스트

간단한 단위 테스트 포함:

- 3회 제한 강제
- 동일 유저 3회 동안 중복 리워드 방지
- whitelist 미등록/비활성 차단

실행:

```bash
npm test
```

## 주요 경로

- 사용자 UI: `/`
- 공유 페이지: `/share/[token]`
- 관리자 로그인: `/admin/login`
- 관리자 화이트리스트: `/admin/whitelist`

## 참고

- 리워드 썸네일은 `/public/rewards/양배추.png`, `/public/rewards/로메인.png`, `/public/rewards/고구마.png`를 사용합니다.
- 세션은 `SESSION_SECRET` 기반 서명 쿠키(MVP)로 처리합니다.
