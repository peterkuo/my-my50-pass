# `my-my50-pass` Handoff (`v003 · Beta`)

- **App**: Malaysia Rapid KL My50 vs. Rapid Bulanan & Cashless Single Fare Calculator (`my-my50-pass`)
- **Classification**: `(A)`-class regional calculator (`data-region="MY"`, `MY-14`, `Asia/Kuala_Lumpur`, ISO 4217 `MYR`, `moneyDigits: 2`)
- **UI Languages**: `ms` (Bahasa Melayu, default) + `en` (English); 18-language public directory metadata in `tools/directory-names.json`
- **Test Profile**: [test-profile.json](../tools/test-profile.json) (`status: "confirmed"`, `checkedVersion: "v003"`)
- **Status**: `R0-VERIFIED` (`v003`), remediated T3-LOW Section 5 statutory copy/metadata gaps, 16/16 Oracles + 5 §4 spot checks passing, published to `origin/main`.

## Official 2026 Tariff Basis (`my-rapidkl-2026`)
- **Effective**: `2026-01-01` through `2026-12-31` (`reviewDue: "2026-12-31"`, `Asia/Kuala_Lumpur`)
- **Authority**: Prasarana Malaysia Berhad (Rapid KL) — `https://myrapid.com.my/bus-train/rapid-kl/`
- **Passes**:
  - Citizen **My50**: `RM50.00` / 30 consecutive days (`5000` sen); **Rapid Kota**: `RM10.00` (1-day) / `RM25.00` (3-day)
  - Open to all users (including Non-Citizens) **Rapid Bulanan**: `RM150.00` / 30 consecutive days (`15000` sen); **Rapid Kembara**: `RM25.00` (1-day) / `RM55.00` (3-day)
  - **MRT Feeder Bus**: optional illustrative modeling assumption `RM1.00` / trip (`100` sen, historical SPAD/MRT Corp reference only)
- **Exclusions**: KTM Komuter, ERL (KLIA Ekspres / KLIA Transit), Rapid Penang/Kuantan, Putrajaya Nadiputra, Rapid On-Demand vans (RM2 from 2026-02-01 even for My50), Rapid Pelajar/Emas/Mesra concession cards, separate RM10 physical Touch 'n Go NFC card cost, and mandatory minimum RM5.00 Touch 'n Go stored-value purse balance.

## Architecture & R266 Guardrails
- `calculator-kit` compiled descriptor (`tools/calculator-kit/descriptor.json` → `calc-descriptor.js`, `calc-kit.js`) with exact `BigInt` MYR sen arithmetic and `lookup.exact` tariff resolution.
- 16 independent hand-calculated Oracles (`MY-RKL-01`..`MY-RKL-16`) + 8 R230 probes (`amountInput`, 4 field probes, 3 boundary cliffs).
- Atomic retraction of all derived outputs + `traceRuleVal` + dynamic bar labels on invalid draft.
- Default-deny Share privacy (`privacy.share: "none"`) with opt-in `#shareIncludeScenarioBtn`.

## Next Steps
1. Independent read-only Codex review (R1 target ≥ 92, zero P0/P1).
2. Clean local `git commit`, register in `catalog.mjs`, release lock, and hand off to GH Publisher.
