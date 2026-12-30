# `my-my50-pass` Handoff (`v001 · Beta`)

- **App**: Malaysia Rapid KL My50 vs. Rapid Bulanan & Cashless Single Fare Calculator (`my-my50-pass`)
- **Classification**: `(A)`-class regional calculator (`data-region="MY"`, `MY-14`, `Asia/Kuala_Lumpur`, ISO 4217 `MYR`, `moneyDigits: 2`)
- **UI Languages**: `ms` (Bahasa Melayu, default) + `en` (English); 18-language public directory metadata in `tools/directory-names.json`
- **Test Profile**: [test-profile.json](../tools/test-profile.json) (`status: "confirmed"`, `checkedVersion: "v001"`)
- **Status**: Codex Round-2 audited (`96/100 PASS: 0 P0 / 0 P1`, 16/16 Oracles), committed locally on `main`, registered in Local `catalog.mjs`, and unlocked for standing GH Publisher (`GH 發布員`).

## Official 2026 Tariff Basis (`my-rapidkl-2026`)
- **Effective**: `2026-01-01` through `2026-12-31` (`reviewDue: "2027-01-01"`, `Asia/Kuala_Lumpur`)
- **Authority**: Prasarana Malaysia Berhad (Rapid KL) — `https://myrapid.com.my/bus-train/rapid-kl/`
- **Passes**:
  - Citizen **My50**: `RM50.00` / 30 consecutive days (`5000` sen); **Rapid Kota**: `RM10.00` (1-day) / `RM25.00` (3-day)
  - Open to all users (including Non-Citizens) **Rapid Bulanan**: `RM150.00` / 30 consecutive days (`15000` sen); **Rapid Kembara** (formerly MyTourist, renamed 2025-11-01): `RM25.00` (1-day) / `RM55.00` (3-day)
  - **MRT Feeder Bus**: standard modeling assumption `RM1.00` / trip (`100` sen)
- **Exclusions**: KTM Komuter, ERL (KLIA Ekspres / KLIA Transit), physical Touch 'n Go card cost, and mandatory minimum RM5.00 Touch 'n Go stored-value purse balance.

## Architecture & R266 Guardrails
- `calculator-kit` compiled descriptor (`tools/calculator-kit/descriptor.json` → `calc-descriptor.js`, `calc-kit.js`) with exact `BigInt` MYR sen arithmetic and `lookup.exact` tariff resolution.
- 16 independent hand-calculated Oracles (`MY-RKL-01`..`MY-RKL-16`) + 8 R230 probes (`amountInput`, 4 field probes, 3 boundary cliffs).
- Atomic retraction of all derived outputs + `traceRuleVal` + dynamic bar labels on invalid draft.
- Default-deny Share privacy (`privacy.share: "none"`) with opt-in `#shareIncludeScenarioBtn`.

## Next Steps
1. Independent read-only Codex review (R1 target ≥ 92, zero P0/P1).
2. Clean local `git commit`, register in `catalog.mjs`, release lock, and hand off to GH Publisher.
