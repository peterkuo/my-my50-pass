'use strict';

// Single-source-of-truth adapter delegating all Malaysia Klang Valley Rapid KL
// My50 (Citizens RM50/30d) vs Rapid Bulanan (Non-Citizens RM150/30d) vs
// Rapid Kota/Kembara 1-Day vs Touch 'n Go Cashless Single Fare exact MYR sen BigInt calculations
// to calculator-kit + descriptor.
const MyMy50PassCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const RKL_PARAMS = DESCRIPTOR.params.rapidkl2026;
const ACTIVE_RULESET = DESCRIPTOR.ruleSets[0];

const LAW_META = Object.freeze({
  region: 'MY',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Asia/Kuala_Lumpur',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const CITIZENSHIPS = Object.freeze(['citizen', 'nonCitizen']);
const FEEDER_OPTS = Object.freeze(['no', 'yes']);
const MIN_SINGLE_FARE_SEN = Number(RKL_PARAMS.minSingleFareSen);
const MAX_SINGLE_FARE_SEN = Number(RKL_PARAMS.maxSingleFareSen);
const MAX_WEEKDAY_DAYS = Number(RKL_PARAMS.maxWeekdayDays);
const MAX_WEEKEND_DAYS = Number(RKL_PARAMS.maxWeekendDays);
const MAX_EXTRA_TRIPS = Number(RKL_PARAMS.maxExtraTrips30d);

const RKL_TARIFFS = Object.freeze(
  Object.fromEntries(
    Object.entries(RKL_PARAMS.tariffs).map(([k, v]) => [
      k,
      Object.freeze({
        monthlyPassSen: Number(v.monthlyPassSen),
        day1PassSen: Number(v.day1PassSen),
        day3PassSen: Number(v.day3PassSen)
      })
    ])
  )
);

const DEFAULT_STATE = Object.freeze({
  citizenship: 'citizen',
  singleFareSen: 300,
  feederBus: 'yes',
  weekdayDays: 5,
  weekendDays: 0,
  extraTrips30d: 2
});

const SCENARIO_PRESETS = Object.freeze({
  citizenOccasional: Object.freeze({ citizenship: 'citizen', singleFareSen: 180, feederBus: 'no', weekdayDays: 2, weekendDays: 0, extraTrips30d: 2 }),
  citizenDaily: Object.freeze({ citizenship: 'citizen', singleFareSen: 300, feederBus: 'yes', weekdayDays: 5, weekendDays: 0, extraTrips30d: 2 }),
  nonCitizenHybrid: Object.freeze({ citizenship: 'nonCitizen', singleFareSen: 300, feederBus: 'yes', weekdayDays: 3, weekendDays: 0, extraTrips30d: 2 }),
  nonCitizenDaily: Object.freeze({ citizenship: 'nonCitizen', singleFareSen: 450, feederBus: 'yes', weekdayDays: 5, weekendDays: 0, extraTrips30d: 2 })
});

const FARE_QUICK_SEN = Object.freeze({
  short: 160,
  medium: 300,
  long: 500
});

function formatSenToInput(sen) {
  const num = Math.max(0, Math.round(Number(sen) || 0));
  const rm = Math.floor(num / 100);
  const cents = String(num % 100).padStart(2, '0');
  return `${rm}.${cents}`;
}

// Sign-after-rounding exact integer-sen MYR formatter: -0.4 sen prints "RM0.00", -1 sen prints "−RM0.01".
function fmtMyr(sen, lang = 'ms') {
  const num = Number(sen) || 0;
  const roundedMag = Math.round(Math.abs(num));
  const neg = num < 0 && roundedMag > 0 ? '−' : '';
  const rm = Math.floor(roundedMag / 100);
  const cents = String(roundedMag % 100).padStart(2, '0');
  const intStr = new Intl.NumberFormat(lang === 'ms' ? 'ms-MY' : 'en-MY', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(rm);
  return `${neg}RM${intStr}.${cents}`;
}

function fmtSignedMyr(sen, lang = 'ms') {
  const num = Number(sen) || 0;
  const roundedMag = Math.round(Math.abs(num));
  const sign = roundedMag === 0 ? '' : (num > 0 ? '+' : '−');
  const rm = Math.floor(roundedMag / 100);
  const cents = String(roundedMag % 100).padStart(2, '0');
  const intStr = new Intl.NumberFormat(lang === 'ms' ? 'ms-MY' : 'en-MY', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(rm);
  return `${sign}RM${intStr}.${cents}`;
}

// Strict MYR decimal parser (dot decimal, up to 2 fractional digits, no grouping, unsigned).
function parseMyrSenStrict(raw, { minSen = MIN_SINGLE_FARE_SEN, maxSen = MAX_SINGLE_FARE_SEN } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',') || /\s/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'grouping-or-comma', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(minSen),
    max: BigInt(maxSen)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

// Strict whole-integer parser for days/trips: rejects empty, negatives, decimals, grouping, or out-of-range.
function parseWholeIntStrict(raw, { min = 0, max = 100 } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',') || trimmed.includes('.') || /\s/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'fractional-or-grouped', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const citizenship = CITIZENSHIPS.includes(obj.citizenship) ? obj.citizenship : DEFAULT_STATE.citizenship;
  const singleFareSen = clampInt(obj.singleFareSen, MIN_SINGLE_FARE_SEN, MAX_SINGLE_FARE_SEN, DEFAULT_STATE.singleFareSen);
  const feederBus = FEEDER_OPTS.includes(obj.feederBus) ? obj.feederBus : DEFAULT_STATE.feederBus;
  const weekdayDays = clampInt(obj.weekdayDays, 0, MAX_WEEKDAY_DAYS, DEFAULT_STATE.weekdayDays);
  const weekendDays = clampInt(obj.weekendDays, 0, MAX_WEEKEND_DAYS, DEFAULT_STATE.weekendDays);
  const extraTrips30d = clampInt(obj.extraTrips30d, 0, MAX_EXTRA_TRIPS, DEFAULT_STATE.extraTrips30d);
  return { citizenship, singleFareSen, feederBus, weekdayDays, weekendDays, extraTrips30d };
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    cz: s.citizenship,
    sf: String(s.singleFareSen),
    fb: s.feederBus,
    wd: String(s.weekdayDays),
    we: String(s.weekendDays),
    ex: String(s.extraTrips30d)
  });
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('cz') && !p.has('sf') && !p.has('wd')) return null;

    const cz = p.get('cz') ?? DEFAULT_STATE.citizenship;
    const fb = p.get('fb') ?? DEFAULT_STATE.feederBus;
    if (!CITIZENSHIPS.includes(cz) || !FEEDER_OPTS.includes(fb)) return null;

    const parseBounded = (key, min, max, fallback) => {
      if (!p.has(key)) return fallback;
      const v = p.get(key);
      if (!/^\d+$/.test(v)) return null;
      const n = Number(v);
      if (!Number.isSafeInteger(n) || n < min || n > max) return null;
      return n;
    };

    const sf = parseBounded('sf', MIN_SINGLE_FARE_SEN, MAX_SINGLE_FARE_SEN, DEFAULT_STATE.singleFareSen);
    const wd = parseBounded('wd', 0, MAX_WEEKDAY_DAYS, DEFAULT_STATE.weekdayDays);
    const we = parseBounded('we', 0, MAX_WEEKEND_DAYS, DEFAULT_STATE.weekendDays);
    const ex = parseBounded('ex', 0, MAX_EXTRA_TRIPS, DEFAULT_STATE.extraTrips30d);
    if ([sf, wd, we, ex].some(x => x === null)) return null;

    return normalizeStateRuntime({ citizenship: cz, singleFareSen: sf, feederBus: fb, weekdayDays: wd, weekendDays: we, extraTrips30d: ex });
  } catch {
    return null;
  }
}

const INT_FIELD_SPECS = Object.freeze([
  { stateKey: 'weekdayDays', domId: 'weekdayDaysInput', min: 0, max: MAX_WEEKDAY_DAYS },
  { stateKey: 'weekendDays', domId: 'weekendDaysInput', min: 0, max: MAX_WEEKEND_DAYS },
  { stateKey: 'extraTrips30d', domId: 'extraTripsInput', min: 0, max: MAX_EXTRA_TRIPS }
]);

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    monthlyPassFareSen: intOut('monthlyPassFareSen'),
    day1PassFareSen: intOut('day1PassFareSen'),
    day3PassFareSen: intOut('day3PassFareSen'),
    feederAddonSen: intOut('feederAddonSen'),
    effectiveSingleFareSen: intOut('effectiveSingleFareSen'),
    weeklyCommuteDays: intOut('weeklyCommuteDays'),
    commuteTrips30d: intOut('commuteTrips30d'),
    totalTrips30d: intOut('totalTrips30d'),
    dayPassCount30d: intOut('dayPassCount30d'),
    singleTotal30dSen: intOut('singleTotal30dSen'),
    monthlyPassTotal30dSen: intOut('monthlyPassTotal30dSen'),
    dayPassTotal30dSen: intOut('dayPassTotal30dSen'),
    cheapestOptionCode: intOut('cheapestOptionCode'),
    bestCost30dSen: intOut('bestCost30dSen'),
    secondBestCost30dSen: intOut('secondBestCost30dSen'),
    savingsVsNextBest30dSen: intOut('savingsVsNextBest30dSen'),
    savingsVsSingle30dSen: intOut('savingsVsSingle30dSen'),
    annualizedBestCostSen: intOut('annualizedBestCostSen'),
    annualizedSavingsVsNextBestSen: intOut('annualizedSavingsVsNextBestSen'),
    annualizedSavingsVsSingleSen: intOut('annualizedSavingsVsSingleSen'),
    breakEvenSingleVsMonthlyTrips: intOut('breakEvenSingleVsMonthlyTrips'),
    effectiveCostPerTripSen: intOut('effectiveCostPerTripSen'),
    citizenSubsidyVsBulananSen: intOut('citizenSubsidyVsBulananSen')
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options.evaluationDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const citizenship = CITIZENSHIPS.includes(state.citizenship) ? state.citizenship : DEFAULT_STATE.citizenship;
  const feederBus = FEEDER_OPTS.includes(state.feederBus) ? state.feederBus : DEFAULT_STATE.feederBus;
  const cleanRuntime = { ...normalizeStateRuntime(state), citizenship, feederBus };

  if (Object.hasOwn(drafts, 'singleFareSen')) {
    const rawDraft = drafts.singleFareSen === '__BAD_INPUT__' ? '' : String(drafts.singleFareSen);
    const parsed = parseMyrSenStrict(rawDraft, { minSen: MIN_SINGLE_FARE_SEN, maxSen: MAX_SINGLE_FARE_SEN });
    if (!parsed.ok) {
      return {
        ok: false,
        status: parsed.status,
        errorDomId: 'singleFareInput',
        errorKind: 'money',
        reason: parsed.reason,
        actionsAllowed: false,
        snapshot: null,
        dateCtx
      };
    }
    cleanRuntime.singleFareSen = parsed.value;
  }

  for (const fSpec of INT_FIELD_SPECS) {
    if (Object.hasOwn(drafts, fSpec.stateKey)) {
      const rawDraft = drafts[fSpec.stateKey] === '__BAD_INPUT__' ? '' : String(drafts[fSpec.stateKey]);
      const parsed = parseWholeIntStrict(rawDraft, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: fSpec.domId,
          errorKind: 'int',
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[fSpec.stateKey] = parsed.value;
    }
  }

  const engineInputs = {
    citizenship: cleanRuntime.citizenship,
    singleFare: formatSenToInput(cleanRuntime.singleFareSen),
    feederBus: cleanRuntime.feederBus,
    weekdayDays: String(cleanRuntime.weekdayDays),
    weekendDays: String(cleanRuntime.weekendDays),
    extraTrips30d: String(cleanRuntime.extraTrips30d)
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }
  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

function computeMy50Pass(input = {}, options = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const citizenship = src.citizenship !== undefined ? src.citizenship : DEFAULT_STATE.citizenship;
  const feederBus = src.feederBus !== undefined ? src.feederBus : DEFAULT_STATE.feederBus;
  if (!CITIZENSHIPS.includes(citizenship)) {
    return { ok: false, status: 'invalid', errorField: 'citizenship', actionsAllowed: false, snapshot: null };
  }
  if (!FEEDER_OPTS.includes(feederBus)) {
    return { ok: false, status: 'invalid', errorField: 'feederBus', actionsAllowed: false, snapshot: null };
  }

  const runtimePatch = { ...DEFAULT_STATE, citizenship, feederBus };

  if (src.singleFare !== undefined) {
    if (typeof src.singleFare === 'string') {
      const parsed = parseMyrSenStrict(src.singleFare, { minSen: MIN_SINGLE_FARE_SEN, maxSen: MAX_SINGLE_FARE_SEN });
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: 'singleFare', reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch.singleFareSen = parsed.value;
    } else {
      return { ok: false, status: 'invalid', errorField: 'singleFare', actionsAllowed: false, snapshot: null };
    }
  } else if (src.singleFareSen !== undefined) {
    if (typeof src.singleFareSen === 'number' && Number.isSafeInteger(src.singleFareSen) && src.singleFareSen >= MIN_SINGLE_FARE_SEN && src.singleFareSen <= MAX_SINGLE_FARE_SEN) {
      runtimePatch.singleFareSen = src.singleFareSen;
    } else {
      return { ok: false, status: 'outOfRange', errorField: 'singleFareSen', actionsAllowed: false, snapshot: null };
    }
  }

  for (const fSpec of INT_FIELD_SPECS) {
    const rawVal = src[fSpec.stateKey];
    if (rawVal === undefined) continue;
    if (typeof rawVal === 'string') {
      const parsed = parseWholeIntStrict(rawVal, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: fSpec.stateKey, reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (!Number.isSafeInteger(rawVal) || rawVal < fSpec.min || rawVal > fSpec.max) {
        return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = rawVal;
    } else {
      return { ok: false, status: 'invalid', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
    }
  }

  const hasExplicitDateOrClock = src.evaluationDate !== undefined || options.evaluationDate !== undefined || options.now !== undefined;
  return evaluateRuntimeWithDrafts(runtimePatch, {}, {
    evaluationDate: src.evaluationDate ?? options.evaluationDate ?? (hasExplicitDateOrClock ? undefined : ACTIVE_RULESET.from),
    now: options.now
  });
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  CITIZENSHIPS,
  FEEDER_OPTS,
  MIN_SINGLE_FARE_SEN,
  MAX_SINGLE_FARE_SEN,
  MAX_WEEKDAY_DAYS,
  MAX_WEEKEND_DAYS,
  MAX_EXTRA_TRIPS,
  RKL_TARIFFS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  FARE_QUICK_SEN,
  formatSenToInput,
  fmtMyr,
  fmtSignedMyr,
  parseMyrSenStrict,
  parseWholeIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeMy50Pass
});
})();

if (typeof module !== 'undefined') {
  module.exports = MyMy50PassCalc;
}
