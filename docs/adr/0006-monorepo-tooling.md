# ADR-0006: 모노레포 도구 및 개발 환경 구성

- **상태**: 채택됨 (Accepted)
- **일자**: 2026-12-26

## 맥락
Web(React), Mobile(React Native/Expo), API(Cloudflare Workers), 공유 패키지(`core`, `contract`)를 단일 저장소에서 관리하기 위한 패키지 매니저, 태스크 러너, 공유 패키지 소비 방식, 린터/포매터, 테스트 러너를 결정해야 한다.

## 결정
1. **패키지 매니저**: `pnpm` (`pnpm-workspace.yaml`)
2. **태스크 러너**: `Turborepo` (`turbo.json`)
3. **공유 패키지 소비 방식**: **JIT (소스 직접 참조)** — `package.json`의 `exports`가 `./src/index.ts`를 직접 가리킨다.
4. **린터 · 포매터**: `ESLint` (Flat Config + `typescript-eslint`) + `Prettier`
5. **테스트 러너 (앱별 분리)**:
   - `packages/core`, `packages/contract`, `apps/api`, `apps/web`: `Vitest`
   - `apps/mobile`, `apps/desktop`: `Jest` (`jest-expo` / RN Jest)

## 검토한 대안 및 선택 사유
- **패키지 매니저 (`pnpm` vs `Bun` vs `npm workspaces`)**:
  - `pnpm`은 Content-Addressable Store + 하드링크로 디스크 중복을 제거하고, 선언되지 않은 의존성(Phantom Dependency)을 기본 차단하며 Cloudflare Workers·Expo 생태계에서 검증되었다.
- **태스크 러너 (`Turborepo` vs `pnpm -r` vs `Nx`)**:
  - `Turborepo`는 `turbo.json` 1개로 입력 해시 기반 증분 캐싱과 병렬 실행(`turbo dev`)을 제공하며, 실무 경험으로 학습 비용이 0이다. `Nx`의 플러그인 추상화는 현재 규모에서 과하다.
- **공유 패키지 (`JIT` vs `사전 빌드 dist`)**:
  - Vite(Web), Metro(RN), Workers(`workerd`), Vitest 모두 TS 직접 번들링을 지원하므로 별도 watch 빌드 없이 즉시 반영되는 JIT 방식을 채택한다. *(추후 순수 Node 실행이 필요할 때 빌드 스크립트 추가)*
- **린터 · 포매터 (`ESLint + Prettier` vs `Biome`)**:
  - `typescript-eslint` 기반의 TS 타입 정보 린트와 추후 React Native(`eslint-config-expo`) 전용 규칙까지 일관되게 커버하기 위해 `ESLint + Prettier`를 채택한다.
- **테스트 러너 (`Vitest` / 모바일 `Jest` 분리)**:
  - Cloudflare Workers 공식 런타임 테스트(`@cloudflare/vitest-pool-workers`)가 Vitest 전용이며, React Native(Expo)는 `jest-expo`가 표준이므로 패키지별 `"test"` 스크립트로 러너를 분리하고 `turbo test`로 통합 실행한다.
