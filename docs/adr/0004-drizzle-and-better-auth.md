# ADR-0004: DB 계층 Drizzle 및 인증 Better Auth 채택

- **상태**: 채택됨 (Accepted)
- **일자**: 2026-12-23

## 맥락
Cloudflare Workers + D1 환경에서 SQL 접근 방식(Raw SQL / 쿼리 빌더 / ORM)과 사용자 인증 방식(직접 구현 / 오픈소스 라이브러리 / SaaS)을 결정해야 한다.

## 결정
- **DB 계층**: **Drizzle** (SQL 쿼리 빌더 + 스키마 정의 + 마이그레이션)
- **인증**: **Better Auth** (D1 내장 DB 세션 기반, 필요 시 Cookie Cache / JWT / KV 확장)

## 검토한 대안
- **Raw SQL**: 의존성이 없으나 동적 조건절(맞춤 필터) 조립과 스키마 변경 시 타입 안전성 유지, 향후 PostgreSQL 이식 비용이 크다.
- **Kysely**: 순수 타입 안전 SQL 쿼리 빌더로 훌륭하나 스키마·마이그레이션을 별도로 관리해야 한다.
- **Prisma / TypeORM**: Edge(Workers) 런타임에서 무겁거나 어댑터 제약이 있다.
- **외부 Auth SaaS (Auth0, Clerk 등)**: 빠른 도입이 가능하나 유저 데이터 종속, MAU 과금, 향후 구글 캘린더 OAuth 토큰 통합 시 구조가 복잡해진다.
- **인증 직접 구현**: 완전한 제어가 가능하나 웹(쿠키)·RN(토큰)·세션 무효화 등 보안 디테일 유지 비용이 크다.

## 선택 사유 및 트레이드오프
- Drizzle은 JPA 같은 무거운 영속성 매핑 없이 **SQL 쿼리 빌더** 감각을 유지하면서도 스키마·마이그레이션·타입 추론을 한 번에 제공하며, Workers 환경에서 매우 가볍다.
- Better Auth는 SaaS가 아닌 오픈소스 라이브러리로, 유저·세션이 내 DB(D1)에 저장되어 벤더 락인이 없고, 서버리스 환경에서도 별도 Redis 없이 D1 세션(+ Cookie Cache 또는 KV)으로 운영 가능하다.
- 추후 NestJS + PostgreSQL로 이전하더라도 Drizzle과 Better Auth 모두 동일하게 이식 가능하다.
