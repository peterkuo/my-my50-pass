'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const myCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof MyMy50PassCalc !== 'undefined' ? MyMy50PassCalc : null);

if (!myCalcMod) {
  throw new Error('MyMy50PassCalc (calc.js) must be loaded before app.js');
}

const {
  isLawReviewDue,
  CITIZENSHIPS,
  FEEDER_OPTS,
  MIN_SINGLE_FARE_SEN,
  MAX_SINGLE_FARE_SEN,
  MAX_WEEKDAY_DAYS,
  MAX_WEEKEND_DAYS,
  MAX_EXTRA_TRIPS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  FARE_QUICK_SEN,
  formatSenToInput,
  fmtMyr,
  parseMyrSenStrict,
  parseWholeIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts
} = myCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  // R266 Guardrail: include traceRuleVal and all derived outputs for atomic retraction on invalid draft.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'bestCostOut',
    'savingsInlineOut',
    'barSingleVal',
    'barMonthlyVal',
    'barDayPassVal',
    'tripsOut',
    'tripsSub',
    'costPerTripOut',
    'costPerTripSub',
    'breakEvenOut',
    'breakEvenSub',
    'savingsSingleOut',
    'savingsSingleSub',
    'traceRuleVal'
  ]);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    citizenship: { type: 'enum', options: [...CITIZENSHIPS], default: DEFAULT_STATE.citizenship },
    singleFareSen: { type: 'int', min: MIN_SINGLE_FARE_SEN, max: MAX_SINGLE_FARE_SEN, default: DEFAULT_STATE.singleFareSen },
    feederBus: { type: 'enum', options: [...FEEDER_OPTS], default: DEFAULT_STATE.feederBus },
    weekdayDays: { type: 'int', min: 0, max: MAX_WEEKDAY_DAYS, default: DEFAULT_STATE.weekdayDays },
    weekendDays: { type: 'int', min: 0, max: MAX_WEEKEND_DAYS, default: DEFAULT_STATE.weekendDays },
    extraTrips30d: { type: 'int', min: 0, max: MAX_EXTRA_TRIPS, default: DEFAULT_STATE.extraTrips30d }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['citizenOccasional', 'presetCitizenOccasionalBtn'],
    ['citizenDaily', 'presetCitizenDailyBtn'],
    ['nonCitizenHybrid', 'presetNonCitizenHybridBtn'],
    ['nonCitizenDaily', 'presetNonCitizenDailyBtn']
  ];

  const FARE_QUICK_BTN_MAP = [
    ['short', 'fareQuickShortBtn'],
    ['medium', 'fareQuickMediumBtn'],
    ['long', 'fareQuickLongBtn']
  ];

  function detectMatchingPreset(state) {
    for (const [key, preset] of Object.entries(SCENARIO_PRESETS)) {
      if (
        state.citizenship === preset.citizenship &&
        state.singleFareSen === preset.singleFareSen &&
        state.feederBus === preset.feederBus &&
        state.weekdayDays === preset.weekdayDays &&
        state.weekendDays === preset.weekendDays &&
        state.extraTrips30d === preset.extraTrips30d
      ) {
        return key;
      }
    }
    return null;
  }

  function monthlyOptionName(citizenship, t) {
    return citizenship === 'citizen' ? t.optNameMy50 : t.optNameBulanan;
  }

  function dayOptionName(citizenship, t) {
    return citizenship === 'citizen' ? t.optNameKota1d : t.optNameKembara1d;
  }

  function optionNameForCode(code, citizenship, t) {
    if (code === 0) return t.optNameSingle;
    if (code === 1) return monthlyOptionName(citizenship, t);
    return dayOptionName(citizenship, t);
  }

  function nextBestNameForResult(res, t) {
    const entries = [
      { code: 0, cost: res.singleTotal30dSen },
      { code: 1, cost: res.monthlyPassTotal30dSen },
      ...(res.dayPassCount30d > 0 ? [{ code: 2, cost: res.dayPassTotal30dSen }] : [])
    ].filter(e => e.code !== res.cheapestOptionCode);
    entries.sort((a, b) => a.cost - b.cost || a.code - b.code);
    return optionNameForCode(entries[0].code, res.state.citizenship, t);
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'my-my50-pass',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    inputs: [
      {
        id: 'singleFareInput',
        field: 'singleFareSen',
        parse: raw => parseMyrSenStrict(raw, { minSen: MIN_SINGLE_FARE_SEN, maxSen: MAX_SINGLE_FARE_SEN }),
        formatDisplay: val => formatSenToInput(val),
        formatFocus: val => formatSenToInput(val),
        stepDownId: 'singleFareDown',
        stepUpId: 'singleFareUp',
        stepDelta: 50,
        stepMin: MIN_SINGLE_FARE_SEN,
        stepMax: MAX_SINGLE_FARE_SEN
      },
      {
        id: 'weekdayDaysInput',
        field: 'weekdayDays',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_WEEKDAY_DAYS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'weekdayDaysDown',
        stepUpId: 'weekdayDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_WEEKDAY_DAYS
      },
      {
        id: 'weekendDaysInput',
        field: 'weekendDays',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_WEEKEND_DAYS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'weekendDaysDown',
        stepUpId: 'weekendDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_WEEKEND_DAYS
      },
      {
        id: 'extraTripsInput',
        field: 'extraTrips30d',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_EXTRA_TRIPS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'extraTripsDown',
        stepUpId: 'extraTripsUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_EXTRA_TRIPS
      }
    ],
    segmented: [
      {
        selector: '[data-citizenship]',
        datasetKey: 'citizenship',
        field: 'citizenship'
      },
      {
        selector: '[data-feeder-bus]',
        datasetKey: 'feederBus',
        field: 'feederBus'
      }
    ],
    renderView({ state, drafts, hasDraftError, lang, t }) {
      const citHint = el('citizenshipHint');
      if (citHint) {
        citHint.textContent = state.citizenship === 'citizen' ? t.citHintCitizen : t.citHintNonCitizen;
      }

      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const hasFareDraft = Object.hasOwn(drafts, 'singleFareSen');
      for (const [key, btnId] of FARE_QUICK_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(!hasFareDraft && state.singleFareSen === FARE_QUICK_SEN[key]));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('bestCostOut');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const errMsg = res.status === 'notApplicable'
          ? t.dateNotApplicableHint
          : (res.errorKind === 'money' ? t.invalidMoneyFmt : t.invalidIntFmt)
              .replaceAll('{min}', minAttr)
              .replaceAll('{max}', maxAttr);

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        // Retract all derived outputs + traceRuleVal + dynamic bar labels cleanly (R266).
        for (const id of DERIVED_OUTPUT_IDS) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        const mLbl = el('barMonthlyLabel');
        if (mLbl) mLbl.textContent = t.barMonthlyLabel;
        const dLbl = el('barDayPassLabel');
        if (dLbl) dLbl.textContent = t.barDayPassLabel;

        for (const fillId of ['barSingleFill', 'barMonthlyFill', 'barDayPassFill']) {
          const f = el(fillId);
          if (f) {
            f.style.width = '0%';
            f.classList.remove('is-winner');
          }
        }
        for (const valId of ['barSingleVal', 'barMonthlyVal', 'barDayPassVal']) {
          el(valId)?.classList.remove('accent-text');
        }
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const cz = res.state.citizenship;
      const winnerName = optionNameForCode(res.cheapestOptionCode, cz, t);
      const nextBestName = nextBestNameForResult(res, t);
      const dayName = dayOptionName(cz, t);

      heroOut.textContent = `${winnerName} · ${fmtMyr(res.bestCost30dSen, lang)}${t.per30dSuffix}`;
      el('savingsInlineOut').textContent = (res.savingsVsNextBest30dSen > 0 ? t.subMetricSavingsFmt : t.subMetricTieFmt)
        .replaceAll('{savings}', fmtMyr(res.savingsVsNextBest30dSen, lang))
        .replaceAll('{next}', nextBestName)
        .replaceAll('{perTrip}', fmtMyr(res.effectiveCostPerTripSen, lang))
        .replaceAll('{trips}', String(res.totalTrips30d));

      pill.dataset.status = 'ok';
      pill.textContent = res.savingsVsNextBest30dSen > 0
        ? t.statusWinnerSavingsFmt
            .replaceAll('{winner}', winnerName)
            .replaceAll('{savings}', fmtMyr(res.savingsVsNextBest30dSen, lang))
        : t.statusWinnerTieFmt.replaceAll('{winner}', winnerName);

      // Dynamic pass-name & day-pass-count bar labels
      const hasDayPass = res.dayPassCount30d > 0;
      el('barMonthlyLabel').textContent = cz === 'citizen' ? t.barMonthlyMy50 : t.barMonthlyBulanan;
      el('barDayPassLabel').textContent = hasDayPass
        ? t.barDayPassFmt
            .replaceAll('{count}', String(res.dayPassCount30d))
            .replaceAll('{dayName}', dayName)
        : t.barDayPassNaLabel;

      // 3-way visual 30-day cost bars (exclude N/A Day Pass at 0 commute days)
      const maxCost = Math.max(
        res.singleTotal30dSen,
        res.monthlyPassTotal30dSen,
        hasDayPass ? res.dayPassTotal30dSen : 0,
        1
      );
      const calcBarWidth = v => (v > 0 ? Math.min(100, Math.max(4, (v / maxCost) * 100)) : 0);

      const barSpecs = [
        [0, 'barSingleFill', 'barSingleVal', res.singleTotal30dSen, true],
        [1, 'barMonthlyFill', 'barMonthlyVal', res.monthlyPassTotal30dSen, true],
        [2, 'barDayPassFill', 'barDayPassVal', res.dayPassTotal30dSen, hasDayPass]
      ];
      for (const [code, fillId, valId, amount, applicable] of barSpecs) {
        const isWin = applicable && res.cheapestOptionCode === code;
        const fNode = el(fillId);
        const vNode = el(valId);
        fNode.style.width = applicable ? `${calcBarWidth(amount).toFixed(1)}%` : '0%';
        fNode.classList.toggle('is-winner', isWin);
        vNode.textContent = applicable ? fmtMyr(amount, lang) : '—';
        vNode.classList.toggle('accent-text', isWin);
      }

      // 4 KPI cells
      el('tripsOut').textContent = t.kpiTripsFmt.replaceAll('{trips}', String(res.totalTrips30d));
      el('tripsSub').textContent = t.kpiTripsSubFmt
        .replaceAll('{days}', String(res.weeklyCommuteDays))
        .replaceAll('{fare}', fmtMyr(res.effectiveSingleFareSen, lang));

      el('costPerTripOut').textContent = fmtMyr(res.effectiveCostPerTripSen, lang);
      el('costPerTripSub').textContent = t.kpiCostPerTripSubFmt
        .replaceAll('{annual}', fmtMyr(res.annualizedBestCostSen, lang));

      el('breakEvenOut').textContent = t.kpiBreakEvenFmt.replaceAll('{trips}', String(res.breakEvenSingleVsMonthlyTrips));
      el('breakEvenSub').textContent = t.kpiBreakEvenSubFmt
        .replaceAll('{pass}', fmtMyr(res.monthlyPassFareSen, lang))
        .replaceAll('{fare}', fmtMyr(res.effectiveSingleFareSen, lang));

      el('savingsSingleOut').textContent = fmtMyr(res.savingsVsSingle30dSen, lang);
      el('savingsSingleSub').textContent = t.kpiSavingsSingleSubFmt
        .replaceAll('{annualSav}', fmtMyr(res.annualizedSavingsVsSingleSen, lang));

      // Contextual insight banner (tie-aware)
      banner.dataset.tone = res.cheapestOptionCode === 0 ? 'info' : 'ok';
      if (res.savingsVsNextBest30dSen === 0) {
        banner.textContent = t.insightTieFmt
          .replaceAll('{winner}', winnerName)
          .replaceAll('{next}', nextBestName)
          .replaceAll('{cost}', fmtMyr(res.bestCost30dSen, lang))
          .replaceAll('{trips}', String(res.totalTrips30d));
      } else if (res.cheapestOptionCode === 0) {
        banner.textContent = t.insightSingleWinsFmt
          .replaceAll('{trips}', String(res.totalTrips30d))
          .replaceAll('{fare}', fmtMyr(res.effectiveSingleFareSen, lang))
          .replaceAll('{single}', fmtMyr(res.singleTotal30dSen, lang))
          .replaceAll('{savings}', fmtMyr(res.savingsVsNextBest30dSen, lang))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtMyr(res.secondBestCost30dSen, lang))
          .replaceAll('{be}', String(res.breakEvenSingleVsMonthlyTrips));
      } else if (res.cheapestOptionCode === 1) {
        banner.textContent = t.insightMonthlyWinsFmt
          .replaceAll('{winner}', winnerName)
          .replaceAll('{monthly}', fmtMyr(res.monthlyPassTotal30dSen, lang))
          .replaceAll('{savings}', fmtMyr(res.savingsVsNextBest30dSen, lang))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtMyr(res.secondBestCost30dSen, lang))
          .replaceAll('{annualSav}', fmtMyr(res.annualizedSavingsVsNextBestSen, lang));
      } else {
        banner.textContent = t.insightDayPassWinsFmt
          .replaceAll('{count}', String(res.dayPassCount30d))
          .replaceAll('{winner}', winnerName)
          .replaceAll('{dayCost}', fmtMyr(res.dayPassTotal30dSen, lang))
          .replaceAll('{savings}', fmtMyr(res.savingsVsNextBest30dSen, lang))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtMyr(res.secondBestCost30dSen, lang));
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, lang, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy (privacy.share: "none")
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const cz = state.citizenship;
      const citLabel = cz === 'citizen' ? t.citCitizen : t.citNonCitizen;
      const winnerName = optionNameForCode(res.cheapestOptionCode, cz, t);
      const monthlyName = monthlyOptionName(cz, t);
      const dayName = dayOptionName(cz, t);
      const summary = t.summaryTemplate
        .replaceAll('{cit}', citLabel)
        .replaceAll('{fare}', fmtMyr(res.effectiveSingleFareSen, lang))
        .replaceAll('{days}', String(res.weeklyCommuteDays))
        .replaceAll('{extra}', String(state.extraTrips30d))
        .replaceAll('{trips}', String(res.totalTrips30d))
        .replaceAll('{winner}', winnerName)
        .replaceAll('{best}', fmtMyr(res.bestCost30dSen, lang))
        .replaceAll('{perTrip}', fmtMyr(res.effectiveCostPerTripSen, lang))
        .replaceAll('{savings}', fmtMyr(res.savingsVsNextBest30dSen, lang))
        .replaceAll('{single}', fmtMyr(res.singleTotal30dSen, lang))
        .replaceAll('{monthlyName}', monthlyName)
        .replaceAll('{monthly}', fmtMyr(res.monthlyPassTotal30dSen, lang))
        .replaceAll('{dayName}', dayName)
        .replaceAll('{dayTotal}', res.dayPassCount30d > 0 ? fmtMyr(res.dayPassTotal30dSen, lang) : t.dayPassNaShort);

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const cz = state.citizenship;
      const citLabel = cz === 'citizen' ? t.citCitizen : t.citNonCitizen;
      const winnerName = optionNameForCode(res.cheapestOptionCode, cz, t);
      const monthlyName = monthlyOptionName(cz, t);
      const dayName = dayOptionName(cz, t);
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.citizenshipLabel }, { kind: 'text', value: citLabel }, { kind: 'text', value: t.csvUnitCat }],
        [{ kind: 'text', value: t.singleFareLabel }, { kind: 'validated-number', minor: BigInt(state.singleFareSen), digits: 2 }, { kind: 'text', value: t.csvUnitMyrTrip }],
        [{ kind: 'text', value: t.feederBusLabel }, { kind: 'validated-number', minor: BigInt(res.feederAddonSen), digits: 2 }, { kind: 'text', value: t.csvUnitMyrTrip }],
        [{ kind: 'text', value: t.weekdayDaysLabel }, { kind: 'validated-number', minor: BigInt(state.weekdayDays), digits: 0 }, { kind: 'text', value: t.csvUnitDaysWk }],
        [{ kind: 'text', value: t.weekendDaysLabel }, { kind: 'validated-number', minor: BigInt(state.weekendDays), digits: 0 }, { kind: 'text', value: t.csvUnitDaysWk }],
        [{ kind: 'text', value: t.extraTripsLabel }, { kind: 'validated-number', minor: BigInt(state.extraTrips30d), digits: 0 }, { kind: 'text', value: t.csvUnitTrips30d }],
        [{ kind: 'text', value: t.kpiTripsLabel }, { kind: 'validated-number', minor: BigInt(res.totalTrips30d), digits: 0 }, { kind: 'text', value: t.csvUnitTrips30d }],
        [{ kind: 'text', value: t.optNameSingle }, { kind: 'validated-number', minor: BigInt(res.singleTotal30dSen), digits: 2 }, { kind: 'text', value: t.csvUnitMyr30d }],
        [{ kind: 'text', value: monthlyName }, { kind: 'validated-number', minor: BigInt(res.monthlyPassTotal30dSen), digits: 2 }, { kind: 'text', value: t.csvUnitMyr30d }],
        res.dayPassCount30d > 0
          ? [{ kind: 'text', value: `${res.dayPassCount30d} × ${dayName}` }, { kind: 'validated-number', minor: BigInt(res.dayPassTotal30dSen), digits: 2 }, { kind: 'text', value: t.csvUnitMyr30d }]
          : [{ kind: 'text', value: dayName }, { kind: 'text', value: t.dayPassNaShort }, { kind: 'text', value: t.csvUnitOption }],
        [{ kind: 'text', value: t.heroLabel }, { kind: 'text', value: winnerName }, { kind: 'text', value: t.csvUnitOption }],
        [{ kind: 'text', value: t.csvRowLowest }, { kind: 'validated-number', minor: BigInt(res.bestCost30dSen), digits: 2 }, { kind: 'text', value: t.csvUnitMyr30d }],
        [{ kind: 'text', value: t.csvRowSavingsNext }, { kind: 'validated-number', minor: BigInt(res.savingsVsNextBest30dSen), digits: 2 }, { kind: 'text', value: t.csvUnitMyr30d }],
        [{ kind: 'text', value: t.kpiCostPerTripLabel }, { kind: 'validated-number', minor: BigInt(res.effectiveCostPerTripSen), digits: 2 }, { kind: 'text', value: t.csvUnitMyrTrip }],
        [{ kind: 'text', value: t.csvRowAnnualized }, { kind: 'validated-number', minor: BigInt(res.annualizedBestCostSen), digits: 2 }, { kind: 'text', value: t.csvUnitMyrYr }]
      ];
    }
  });

  // Wire 4 scenario presets via applyMutation so invalid drafts are cleared cleanly
  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    const preset = SCENARIO_PRESETS[key];
    btn.onclick = () => {
      workbench.applyMutation({
        patch: { ...preset },
        clearFieldDrafts: ['singleFareSen', 'weekdayDays', 'weekendDays', 'extraTrips30d'],
        mergeKey: `preset-${key}`
      });
    };
  }

  // Wire 3 verified distance fare quick-fill chips via applyMutation
  for (const [key, btnId] of FARE_QUICK_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    const sen = FARE_QUICK_SEN[key];
    btn.onclick = () => {
      workbench.applyMutation({
        patch: { singleFareSen: sen },
        clearFieldDrafts: ['singleFareSen'],
        mergeKey: `fare-quick-${key}`
      });
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = myCalcMod;
}
})();
