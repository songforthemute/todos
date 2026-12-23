# ADR-0003: 모노레포 + Hono + Contract-First oRPC 채택

- **상태**: 채택됨 (Accepted)
- **일자**: 2026-12-23

## 맥락
웹(React), 모바일(React Native), 백엔드 API를 함께 개발하면서 타입 안전성을 확보하되, 향후 백엔드를 NestJS 등 다른 프레임워크로 이식할 가능성도 열어둬야 한다.

## 결정
- **모노레포 (`pnpm workspace` + Turborepo)**로 클라이언트·API·공유 패키지를 통합 관리한다.
- API 서버는 **Hono** 위에 **oRPC (Contract-First)**를 마운트해 구현한다.
- API 계약(`packages/contract`)과 순수 비즈니스 로직(`packages/core`)을 프레임워크 어댑터와 분리한다.

## 검토한 대안
- **tRPC**: TypeScript 풀스택 DX가 뛰어나지만 자체 RPC 프로토콜에 종속되어, 향후 NestJS나 타 백엔드로 이전 시 클라이언트 호출 계층을 크게 수정해야 한다.

## 선택 사유 및 트레이드오프
- Hono는 Fetch API 표준 기반으로 Cloudflare Workers에서 매우 가볍고 미들웨어(CORS, 인증, 에러 처리) 구성이 간결하다.
- oRPC는 End-to-End 타입 안전성과 함께 **표준 REST + OpenAPI**를 1급 지원하며, Contract를 분리해 두면 추후 NestJS 등으로 서버를 교체해도 API 스펙과 클라이언트 호출부를 유지하기 쉽다.
