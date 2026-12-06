# Security & Safety Accuracy Policy / 安全策略

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `1.1.x` | ✅ |
| `< 1.1.0` | ❌ |

## 1. Reporting Code Security Vulnerabilities

PoMen (`pomen-ev-escape-atlas`) is a zero-dependency client-side ES Module web application and `<ev-escape-atlas>` Web Component with no backend server, user database, or telemetry collection.

If you discover a code vulnerability (such as DOM XSS, prototype pollution, or path traversal in `scripts/dev-server.mjs`), please report it via [GitHub Security Advisories](https://github.com/aicuc/ev-escape-atlas/security/advisories/new) so we can issue a patch promptly.

## 2. Urgent Vehicle Safety Data Corrections (实车逃生数据纠错优先通道)

Because inaccurate mechanical release or laminated-glass metadata could mislead users studying their car, **factual corrections to vehicle emergency procedures are treated with P0 priority**:

- Open an issue using the **Bug / Vehicle Data Correction** template with:
  1. Exact Model, Trim, Region, and Model Year (e.g., `2025 Zeekr 001 YOU Trim`)
  2. Official Owner's Manual page/screenshot or window corner 3C/DOT glazing stamp (`TEMPERED` / `LAMINATED`)
- Verified safety data corrections are reviewed and merged with top priority.
