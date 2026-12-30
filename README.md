# Malaysia Rapid KL My50 vs. Rapid Bulanan & Cashless Fare Calculator (`my-my50-pass`)

> **Beta (`v001`) · `(A)`-Class Malaysia Klang Valley Regional Calculator (`MY` · `MY-14` · `Asia/Kuala_Lumpur`)**

100% client-side, exact MYR sen (`BigInt`) commuter pass break-even calculator for the Klang Valley **Rapid KL** rail and bus network (LRT, MRT, KL Monorail, BRT Sunway, Rapid KL stage buses, and MRT feeder buses).

## Official 2026 Rapid KL Pass Tariffs (effective `2026-01-01`)

Source: [Prasarana Malaysia Berhad / Rapid KL (`myrapid.com.my`)](https://myrapid.com.my/bus-train/rapid-kl/)

| Pass / Fare | Eligibility | Price (MYR) | Validity / Scope |
| --- | --- | ---: | --- |
| **My50 Unlimited Travel Pass** | Malaysian Citizens (MyKad / MyTentera / Enhanced NFC TnG via TNG eWallet) | **RM50.00** | 30 consecutive days unlimited Rapid KL rail & bus |
| **Rapid Bulanan** | All users (Non-Citizens / Expats & Citizens) | **RM150.00** | 30 consecutive days unlimited Rapid KL rail & bus |
| **Rapid Kota** *(formerly MyCity, renamed 2025-11-01)* | Malaysian Citizens | **RM10.00** (1-Day) / **RM25.00** (3-Day) | Unlimited Rapid KL rail & bus |
| **Rapid Kembara** *(formerly MyTourist, renamed 2025-11-01)* | All users (including Non-Citizens / Tourists) | **RM25.00** (1-Day) / **RM55.00** (3-Day) | Unlimited Rapid KL rail & bus |
| **MRT Feeder Bus** | Cashless (Touch 'n Go, standard modeling assumption) | **RM1.00** / trip | Flat cashless fare per trip |

### Key Exclusions & Conditions
- **Excludes** KTM Komuter and ERL (KLIA Ekspres / KLIA Transit).
- **Minimum RM5.00 Touch 'n Go purse balance** is required at all times to pass Rapid KL fare gates (RM55.00 if using card purse auto-renewal).
- Effective **2026-06-01**, advance renewal of My50 while an active pass is running was discontinued.

## Features
- Exact `BigInt` MYR sen (`moneyDigits: 2`, `HALF_UP` / `CEIL`) calculations via `calculator-kit`.
- 4 quick scenarios demonstrating distinct winners (Citizen Occasional → Cashless TnG, Citizen Daily + Feeder → My50, Non-Citizen Hybrid → Cashless TnG, Non-Citizen Full-Time → Rapid Bulanan) plus 3 verified 1-click distance fare presets (`RM1.60`, `RM3.00`, `RM5.00`).
- Bilingual UI (`Bahasa Melayu` + `English`), 18-language directory metadata (`tools/directory-names.json`), default-deny Share privacy (`privacy.share: "none"`), UTF-8 CSV export, A4 print layout, and self-contained `offline.html`.

## Verification
```powershell
node --test tools/verify.mjs
node ../webapp-kit/tools/test-profile.mjs . --require-confirmed
node ../webapp-kit/tools/upgrade-fleet.mjs --apps my-my50-pass --rebuild-offline --verify --smoke
```

MIT License · by TaiOne.
