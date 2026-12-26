# 시스템 아키텍처

## 1. 기술 스택 (`v0.1.0` 기준)

| 영역 | 선택 | 역할 |
| :--- | :--- | :--- |
| **모노레포** | `pnpm workspace` + Turborepo | 웹·모바일·API·공유 패키지 단일 저장소 관리 |
| **웹 클라이언트** | React (Vite, SPA) | 정적 자산 기반 초고속 반응형 웹 앱 |
| **모바일 클라이언트** | React Native (Expo) | iOS/Android 앱 (`apps/mobile`) |
| **데스크톱 클라이언트** | React Native for macOS | macOS 네이티브 앱 (`apps/desktop`, 모바일과 화면 구조 분리) |
| **API / 호스팅** | Cloudflare Workers (+ Static Assets) | 서버리스 API 실행 + 웹 정적 파일 서빙 |
| **API 프레임워크** | Hono + oRPC (Contract-First) | HTTP 미들웨어(Hono) + 타입 안전 REST/OpenAPI 계약(oRPC) |
| **DB / 쿼리 계층** | Cloudflare D1 (SQLite) + Drizzle | 관계형 데이터 저장, 타입 안전 쿼리 빌딩 및 마이그레이션 |
| **인증** | Better Auth | 내장 DB(D1) 기반 오픈소스 인증/세션 관리 |

---

## 2. 예정 모노레포 구조

```text
todos/
├── apps/
│   ├── api/            # Cloudflare Workers + Hono + oRPC + Drizzle + Better Auth
│   ├── web/            # React (Vite) SPA
│   ├── mobile/         # React Native (Expo — iOS/Android)
│   └── desktop/        # React Native for macOS
├── packages/
│   ├── contract/       # oRPC Contract (REST 경로 + Zod 입출력 스키마)
│   └── core/           # 프레임워크 비종속 도메인 규칙 (반복 일정 계산, 포인트 등)
└── docs/
    ├── roadmap.md
    ├── git-flow.md
    ├── architecture.md
    └── adr/            # 아키텍처 의사결정 기록 (ADR)
```

---

## 3. 아키텍처 의사결정 기록 (ADR)

- [ADR-0001: CSR(SPA) 중심 웹 앱과 서버리스 API 분리](adr/0001-spa-and-serverless-api.md)
- [ADR-0002: Cloudflare Workers + D1 기반 최소 서버리스 인프라](adr/0002-cloudflare-workers-and-d1.md)
- [ADR-0003: 모노레포 + Hono + Contract-First oRPC 채택](adr/0003-monorepo-hono-orpc.md)
- [ADR-0004: DB 계층 Drizzle 및 인증 Better Auth 채택](adr/0004-drizzle-and-better-auth.md)
- [ADR-0005: 경량 TS DDD · 코드 레벨 CQRS · 내부 탑다운 오케스트레이션 채택](adr/0005-lightweight-ddd-cqrs-and-orchestration.md)
- [ADR-0006: 모노레포 도구 및 개발 환경 구성](adr/0006-monorepo-tooling.md)
