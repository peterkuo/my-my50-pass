# `my-my50-pass` Knowledge Base

## 🎯 願景、憲法與真人原話
- 協助馬來西亞巴生谷（Klang Valley）通勤族（大馬公民與外籍／非公民居民）以 100% 本地端精確 `BigInt` 分（MYR sen）比較 Rapid KL **My50（RM50／30 天）**、**Rapid Bulanan（RM150／30 天）**、**Rapid Kota／Rapid Kembara 單日卡** 與 **Touch 'n Go 無現金單程票（含選配 RM1.00 MRT 接駁巴士）**，即時得出 30 天最省方案與損益平衡趟數。

## 💡 給人看的技術真相與決策依據
- **2026-01-01 Rapid KL 票種重整**：Prasarana 自 2026 年 1 月 1 日起淘汰舊名 MyCity Pass，改為公民專屬 **Rapid Kota（1 天 RM10 / 3 天 RM25）** 與非公民 **Rapid Kembara（1 天 RM25 / 3 天 RM55）**，並同步推出開放所有用戶（含非公民與外派人士）的 **Rapid Bulanan（30 天無限搭乘 RM150）**；大馬公民專屬補貼 **My50（RM50／30 天）** 持續施行，並自 2026-06-01 起取消舊卡未到期前提前續購。
- **RM5.00 Touch 'n Go 最低餘額與排除路線**：無論購買 My50 或 Rapid Bulanan，實體 TnG 卡（或具 TnG 晶片之 MyKad）皆須維持至少 **RM5.00** 餘額方可進出閘門；且所有 Rapid KL 通票皆**不含 KTM Komuter 與 ERL（KLIA Ekspres / Transit）**。
- **單步四捨五入防累積誤差**：30 天通勤趟數採單步整數 `round_half_up(weeklyDays * 2 * 30 / 7) + extraTrips30d`，避免先算週數再乘的進位偏差；1 日卡對照採 `ceil(commuteTrips30d / 2)` 張加上額外單程票，確保每一趟都被誠實計費。

## ⭐ 核心決策與踩坑解法
- `singleFare` 在 descriptor 中宣告為 `type: "money"`（`min: "50"`, `max: "2000"`, `default: "3.00"`），前端 `state.singleFareSen` 以整數 sen（`50..2000`）保存並透過 `±0.50`（`stepDelta: 50`）步進，全程零浮點誤差。
- 預設 4 組快速情境涵蓋公民輕度（Cashless TnG 勝）、公民每日＋接駁巴士（My50 勝）、非公民混合辦公（Cashless TnG 勝）與非公民全日長程（Rapid Bulanan 勝），並附 3 顆實證距離單程票快捷鍵（`RM1.60` / `RM3.00` / `RM5.00`）。

## 📥 近期收件區
- `2026-12-30`：完成 `v001 · Beta` 建置、16 組獨立手算 Oracle 與 8 組 R230 探針。
