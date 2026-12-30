# LAW-SPEC — `my-my50-pass` (`Malaysia, Klang Valley` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `my-my50-pass`
- **Primary Model / Region**: `M01` · `MY` (`timeZone`: `Asia/Kuala_Lumpur`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
- **R0 Status**: `DRAFT` (Checked At: `2026-12-31`)
- **Rule pin**: MY.RapidKL.Passes@2026 (S1–S8), MY.MRT.Feeder (S9 historical only). Offline evidence SHA-256 (sections 2–3, UTF-8 LF through final content line): `7e6a00af674c17ffb988bafbc887dc6718512703e0e9cf33edf10dfb0d2dfd24`.
- **Review**: Second review confirmed the two main pass prices and five best costs. See §5 for outstanding operator evidence.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Prasarana, Rapid Bulanan Terms and Conditions (updated 30 December 2025) | 2026 | `in-force` | https://myrapid.com.my/wp-content/uploads/2026/01/ENG-RAPID-BULANAN-TERMS-CONDITIONS-DEC-2025.pdf#page=1 |
| S2 | TNG Digital, My50 travel pass and buying process | 2026 | `in-force` | https://www.tngdigital.com.my/gotravel/travel-pass/ |
| S3 | TNG Digital, guide to coverage and purse requirement | 2026 | `in-force` | https://www.tngdigital.com.my/blog/my50-pass-malaysia/ |
| S4 | TNG Help Centre, MyKad verification | 2026-04-23 guidance | `in-force` | https://support.tngdigital.com.my/hc/en-my/articles/50806897282585-My50-Pass-is-only-available-for-users-verified-with-MyKad |
| S5 | TNG Help Centre, no advance renewal | 2026-06-11 guidance | `in-force` | https://support.tngdigital.com.my/hc/en-my/articles/58865943138713-Can-I-purchase-a-My50-Pass-before-my-current-pass-expires |
| S6 | TNG Help Centre, My50 vs Rapid Bulanan eligibility | 2026 | `in-force` | https://support.tngdigital.com.my/hc/en-my/articles/59121134213273-What-is-the-difference-between-Rapid-Bulanan-and-My50-Pass-for-Malaysians |
| S7 | Prasarana, Rapid Kota T&C | 2026 | `in-force` | https://myrapid.com.my/wp-content/uploads/2026/01/ENG-RAPID-KOTA-TERMS-CONDITIONS-DEC-2025.pdf#page=1 |
| S8 | Prasarana, Rapid Kembara T&C | 2026 | `in-force` | https://myrapid.com.my/wp-content/uploads/2026/01/ENG-RAPID-KEMBARA-TERMS-CONDITIONS-DEC-2025.pdf#page=1 |
| S9 | MRT Corp, SPAD feeder fare announcement | historical RM1 basis only | `historical` | https://www.mymrt.com.my/events/spad-inspects-mrt-feeder-buses/ |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

Klang Valley, 2026 review period. Currency MYR, 100 sen = RM1. Pass-only prices assume a suitable card is already held.

| Product | Coverage period | Eligibility | Pass price | Source |
|---|---|---|---:|---|
| My50 | 30 consecutive days | Malaysian citizens with qualifying ID | RM50 | S2–S6 |
| Rapid Bulanan | 30 consecutive days | all users | RM150 | S1, S6 |
| Rapid Kota | 1 / 3 days | Malaysians | RM10 / RM25 | S7 |
| Rapid Kembara | 1 / 3 days | all users | RM25 / RM55 | S8 |

S1, S7, S8 exclude the NFC card and purse balance from ticket prices. The RM10 card, if needed, is a separate purchase subject to availability. The S7/S8 packages with a new RM10 card and RM10 purse are RM30 / RM45 and RM45 / RM75 respectively. Keep the required RM5 on the card. A retained balance is neither a fare nor a discount. No SST surcharge on the S1 pass.

### 3.2 Formula, Calculation Order & Statutory Rounding

1. Anchor the 30-day comparison at activation (days 1–30 inclusive). Filter by citizenship, ID, payment medium and route before comparing prices. Use actual one-way journeys, with two per round trip. Use station-specific charged fares after any discounts.
2. Let n = covered journeys, f = one-way fare in sen and b = separately charged standard feeder fare per journey when applicable. PAYG = n × (f + b) for a constant itinerary, otherwise sum actual fares. Do not double-count a feeder already included in f. Add uncovered services to both sides.
3. For an eligible pass priced P sen, savings = covered PAYG − P. If f + b > 0, first non-loss trip count = ceil(P / (f + b)), first strict saving = floor(P / (f + b)) + 1. At zero variable fare no finite break-even exists. Preserve all sen and display two decimals. There is no statutory rounding of estimated journey counts.
4. A separate one-day product for each of d travel days costs d × day price. Three-day products require actual travel dates for comparison. Daily passes are optional tickets, never automatic caps.

### 3.3 Eligibility, Exceptions & Exclusions

- S1–S3, S7–S8 cover Rapid KL LRT, MRT, Monorail, BRT, Rapid KL buses and MRT feeder buses in Klang Valley. Exclude KTM, ERL including KLIA services, Rapid Penang, Rapid Kuantan, Putrajaya Nadiputra and other operators. Rapid On-Demand vans are separate from standard feeders (S3, RM2 from 2026-02-01 even for My50).
- S2–S6 distinguish MyKad/MyTentera eligibility from online purchase. Online My50 requires MyKad verification, NFC smartphone, enhanced Touch ’n Go card and RM50 eWallet payment. Passport verification alone does not qualify. Retain the separate card balance. One active pass at a time, purchase again after expiry under S5.
- S1 excludes activation on Rapid Pelajar, Emas or Mesra cards and incompatible IDs without a Touch ’n Go chip. Wait for existing products on the card to expire. Check activation, stock and channel conditions before purchase.

**Statutory Rules vs Local Conventions / Product Assumptions**: Operator terms control pass prices and access. Commute frequency, distances and single fares below are explicit illustrative inputs. S9 supports an RM1 ordinary feeder scenario historically, without establishing every 2026 fare. No verified universal rail fare by distance is assumed.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

Existing eligible card, covered journeys, fixed one-way fares, no other trips or concessions. Compare one-day purchases on each travel day separately.

1. **Case 1 (Malaysian, short route)**: 13 return days × 2 × 160 sen = 4,160 sen. Kota 13 × 10 = RM130. My50 needs ceil(5000 / 160) = 32 trips. Cheapest = **RM41.60 PAYG**.
2. **Case 2 (Malaysian, ordinary feeder)**: 13 return days × 2 × (300 + 100) sen = 10,400 sen. Kota = RM130. RM104 − RM50 = **RM54 saved with My50**.
3. **Case 3 (Malaysian, near threshold)**: 9 return days × 2 × 300 sen = 5,400 sen. Kota = RM90. RM54 − RM50 = **RM4 saved with My50**.
4. **Case 4 (non-Malaysian, below Bulanan)**: 13 return days × 2 × 500 sen = 13,000 sen. Kembara 13 × 25 = RM325. RM150 − RM130 = **RM20 saved with PAYG**.
5. **Case 5 (non-Malaysian, above Bulanan)**: 17 return days × 2 × 500 sen = 17,000 sen. Kembara = RM425. Tie at 15000 / 500 = 30 journeys, strict savings from journey 31. RM170 − RM150 = **RM20 saved with Bulanan**.

---

## 5. Uncertainties & Open Questions
- **BLOCKED for full R0.** Core 2026 pass prices, scope and limited comparison match. Still need dated operator evidence for the exact 1 June change, RM55 auto-renewal balance and continued RM1 standard feeder price. S5 confirms current digital practice only. No tariff defect inferred. A second check of TNG’s June guidance and the five runtime cases did not establish those three points.
- After the first successful draft check, compared calc.js, the calculator-kit descriptor and the displayed scope. The two eligible price sets in sen are 5000/1000/2500 and 15000/2500/5500 for 30/1/3 days. The app compares one-day passes, using the three-day price as reference. Single-fare bounds 50–2000 sen, 0–5 weekdays, 0–2 weekend days and 0–40 extra journeys are input limits.
- Engine replay of cases 1–5 used 3/3/2/3/4 weekdays, zero weekend days and one extra journey only in case 3. Covered journeys = 26/26/18/26/34. PAYG = RM41.60/104/54/130/170. Best costs = RM41.60/50/50/130/150. Break-even journeys = 32/13/17/30/30. Non-citizen RM5 at 30 trips tied, 31 saved RM5 and zero trips cost RM0. Date checks returned notApplicable on 2025-12-31 and 2027-01-01, ok on 2026-01-01 and 2026-12-31.
- Case 3 is an aggregate replay only. The app rounds 2 × 2 × 30 / 7 to 17 journeys, estimates ceil(17/2) = 9 day passes, then charges the extra trip separately (RM93). Nine actual return days require RM90 with Kota. Actual trip dates are unavailable, so the app cannot tell whether extras share a pass day. The winning option and savings still agree. The one-day estimate is not an exact itinerary optimizer. Annualized costs represent twelve 30-day periods.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| 2026-12-31 | Pass prices, duration and eligibility | `verified-enacted-in-force` | S1–S8 | Pin 2026 comparison to eligible services. |
| 2026-12-31 | Exact 1 June change date and RM55 automatic renewal | `insufficient-evidence` | S2–S5 | Issuer guidance confirms expiry prerequisite only. |
| 2026-12-31 | Case 3 Kota estimate RM93 vs RM90 | `misread-or-false-alarm` | S7, §4 case 3 | Different trip grouping with an unallocated extra ride. Preserve scope warning. |
| 2026-12-31 | RM1 per standard feeder ride in 2026 | `insufficient-evidence` | S9 | Historical reference only. Retain as conditional scenario pending current fare notice. |

> Allowed classifications: `verified-enacted-in-force`（更新規格→Oracle→程式）｜`enacted-future-scheduled`（建未來版本規則集，不動現行）｜`draft-or-announcement`（僅追蹤，不改現行）｜`misread-or-false-alarm`（記誤判原因，維持原程式）｜`implementation-bug`（依已確認規格修程式）｜`insufficient-evidence`（暫緩變更，交叉查核）。
