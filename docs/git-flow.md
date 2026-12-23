# Git Flow & 버전 관리 규칙

## 1. 브랜치 전략 (Git Flow)

| 브랜치 | 용도 | 분기 기준 | 병합 대상 |
| :--- | :--- | :--- | :--- |
| `main` | 릴리스 완료된 안정 버전 (버전 태그 부착) | — | — |
| `develop` | 다음 버전을 위한 통합 개발 브랜치 | `main` | — |
| `feature/<scope>` | 개별 기능 개발 | `develop` | `develop` |
| `release/vX.Y.Z` | 릴리스 준비 및 안정화 | `develop` | `main`, `develop` |
| `hotfix/vX.Y.Z` | 운영 긴급 수정 | `main` | `main`, `develop` |

---

## 2. 버전 관리 (Git Tag)

- **버전 체계**: SemVer (`vMAJOR.MINOR.PATCH`, 예: `v0.1.0`, `v1.0.0`)
- **태깅 시점**: `release/vX.Y.Z` 또는 `hotfix/vX.Y.Z`를 `main`에 병합한 직후 `main` 커밋에 Annotated Tag 생성

```bash
git tag -a v0.1.0 -m "release: v0.1.0 핵심 할 일 & 일정 MVP"
git push origin v0.1.0
```

---

## 3. 커밋 메시지 규칙

- **제목**: 영문 타입 + 한국어 간략 요약 (예: `feat: 할 일 반복 일정 추가`, `chore: 리포지터리 초기화`)
  - 주요 타입: `feat`, `fix`, `refactor`, `docs`, `style`, `test`, `chore`
- **본문**: 변경 대상과 As-Is → To-Be, 변경 사유를 한국어로 명시

```text
<type>: <한국어 요약>

<변경 배경 및 핵심 설명>

- 대상: <변경한 기능/컴포넌트/문서>
- As-Is: <변경 전 상태>
- To-Be: <변경 후 상태>
- 사유: <변경 이유>
```
