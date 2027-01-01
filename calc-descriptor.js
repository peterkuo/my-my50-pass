'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "my-my50-pass",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "MY",
    "jurisdiction": "MY-14",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "Prasarana Malaysia Berhad (Rapid KL)",
    "officialUrl": "https://myrapid.com.my/bus-train/rapid-kl/",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Kuala_Lumpur",
    "sources": [
      "Prasarana Malaysia Berhad & TNG Digital My50 Unlimited Travel Pass (https://www.tngdigital.com.my/gotravel/travel-pass/, https://www.tngdigital.com.my/blog/my50-pass-malaysia/, https://support.tngdigital.com.my/hc/en-my/articles/58865943138713-Can-I-purchase-a-My50-Pass-before-my-current-pass-expires): RM50.00 for 30 consecutive days of unlimited rides on Rapid KL LRT, MRT, KL Monorail, BRT Sunway, Rapid KL stage buses, and MRT feeder buses. Exclusively for Malaysian citizens with qualifying ID (MyKad/MyTentera; online purchase requires MyKad verification and Enhanced NFC Touch 'n Go card). Requires a minimum RM5.00 Touch 'n Go purse balance at all times; only one active pass at a time (wait for the current pass to expire before purchasing the next).",
      "Prasarana 2026 Pass Terms & Conditions (https://myrapid.com.my/wp-content/uploads/2026/01/ENG-RAPID-BULANAN-TERMS-CONDITIONS-DEC-2025.pdf#page=1, https://myrapid.com.my/wp-content/uploads/2026/01/ENG-RAPID-KOTA-TERMS-CONDITIONS-DEC-2025.pdf#page=1, https://myrapid.com.my/wp-content/uploads/2026/01/ENG-RAPID-KEMBARA-TERMS-CONDITIONS-DEC-2025.pdf#page=1): Rapid Bulanan 30-day unlimited pass RM150.00 (open to all users including non-citizens via Enhanced NFC Touch 'n Go card); Rapid Kota Pass for Malaysian citizens (1-Day RM10.00, 3-Day RM25.00); Rapid Kembara Pass open to all users (1-Day RM25.00, 3-Day RM55.00). Pass-only prices exclude the separate RM10 NFC card and retained RM5 purse balance; no SST surcharge.",
      "Historical MRT Feeder Bus Reference (https://www.mymrt.com.my/events/spad-inspects-mrt-feeder-buses/): Historical SPAD/MRT Corp RM1.00 flat feeder bus fare used as an optional illustrative modeling assumption only (not a verified universal 2026 statutory fare). Rapid On-Demand vans are separate from standard feeders (RM2 from 2026-02-01 even for My50 holders)."
    ],
    "exclusions": [
      "Covers Rapid KL Rail (LRT, MRT, KL Monorail), BRT Sunway, Rapid KL buses, and standard MRT feeder buses in the Klang Valley. Excludes KTM Komuter, ERL (KLIA Ekspres / KLIA Transit), Rapid Penang, Rapid Kuantan, Putrajaya Nadiputra, Rapid On-Demand vans (separate RM2 fare from 2026-02-01 even for My50), Rapid Pelajar/Emas/Mesra concession cards (excluded from Rapid Bulanan activation), separate physical Touch 'n Go NFC card cost (RM10), and the mandatory minimum RM5.00 Touch 'n Go stored-value purse balance."
    ],
    "assumptions": [
      "All monetary amounts are computed in exact Malaysian sen (MYR × 100, BigInt, HALF_UP/CEIL). Each commute day equals 2 one-way trips (return). Trips per 30-day pass cycle use an aggregate estimate: round_half_up(weeklyDays × 2 × 30 / 7) + extraTrips30d. The 1-day pass comparison (Rapid Kota RM10 / Rapid Kembara RM25) is an aggregate estimate buying ceil(commuteTrips30d / 2) day passes plus cashless single fares for unallocated extra trips (not an exact itinerary optimizer). MRT feeder bus +RM1.00/trip is an optional illustrative assumption based on historical reference. Annualized figures multiply the 30-day cycle by 12 (360 days)."
    ]
  },
  "ruleSets": [
    {
      "id": "my-rapidkl-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "rapidkl2026"
    }
  ],
  "format": {
    "currency": "MYR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "citizenship",
      "type": "enum",
      "options": [
        "citizen",
        "nonCitizen"
      ],
      "default": "citizen",
      "privacy": "public",
      "required": true
    },
    {
      "id": "singleFare",
      "type": "money",
      "min": "50",
      "max": "2000",
      "default": "3.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "feederBus",
      "type": "enum",
      "options": [
        "no",
        "yes"
      ],
      "default": "yes",
      "privacy": "public",
      "required": true
    },
    {
      "id": "weekdayDays",
      "type": "integer",
      "min": "0",
      "max": "5",
      "default": "5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "weekendDays",
      "type": "integer",
      "min": "0",
      "max": "2",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraTrips30d",
      "type": "integer",
      "min": "0",
      "max": "40",
      "default": "2",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "citizen-daily",
      "kind": "synthetic",
      "values": {
        "citizenship": "citizen",
        "singleFare": "3.00",
        "feederBus": "yes",
        "weekdayDays": "5",
        "weekendDays": "0",
        "extraTrips30d": "2"
      }
    },
    {
      "id": "citizen-occasional",
      "kind": "synthetic",
      "values": {
        "citizenship": "citizen",
        "singleFare": "1.80",
        "feederBus": "no",
        "weekdayDays": "2",
        "weekendDays": "0",
        "extraTrips30d": "2"
      }
    },
    {
      "id": "noncitizen-hybrid",
      "kind": "synthetic",
      "values": {
        "citizenship": "nonCitizen",
        "singleFare": "3.00",
        "feederBus": "yes",
        "weekdayDays": "3",
        "weekendDays": "0",
        "extraTrips30d": "2"
      }
    },
    {
      "id": "noncitizen-daily",
      "kind": "synthetic",
      "values": {
        "citizenship": "nonCitizen",
        "singleFare": "4.50",
        "feederBus": "yes",
        "weekdayDays": "5",
        "weekendDays": "0",
        "extraTrips30d": "2"
      }
    }
  ],
  "params": {
    "rapidkl2026": {
      "minSingleFareSen": "50",
      "maxSingleFareSen": "2000",
      "maxWeekdayDays": "5",
      "maxWeekendDays": "2",
      "maxExtraTrips30d": "40",
      "bulananRefSen": "15000",
      "tariffs": {
        "citizen": {
          "monthlyPassSen": "5000",
          "day1PassSen": "1000",
          "day3PassSen": "2500"
        },
        "nonCitizen": {
          "monthlyPassSen": "15000",
          "day1PassSen": "2500",
          "day3PassSen": "5500"
        }
      },
      "feederAddon": {
        "no": {
          "addonSen": "0"
        },
        "yes": {
          "addonSen": "100"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedSingleFareSen",
      "op": "round.clamp",
      "args": [
        "$in.singleFare"
      ],
      "hardMin": "$p.minSingleFareSen",
      "hardMax": "$p.maxSingleFareSen",
      "errorField": "singleFare"
    },
    {
      "id": "checkedWeekdayDays",
      "op": "round.clamp",
      "args": [
        "$in.weekdayDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeekdayDays",
      "errorField": "weekdayDays"
    },
    {
      "id": "checkedWeekendDays",
      "op": "round.clamp",
      "args": [
        "$in.weekendDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeekendDays",
      "errorField": "weekendDays"
    },
    {
      "id": "checkedExtraTrips30d",
      "op": "round.clamp",
      "args": [
        "$in.extraTrips30d"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxExtraTrips30d",
      "errorField": "extraTrips30d"
    },
    {
      "id": "monthlyPassFareSen",
      "op": "lookup.exact",
      "args": [
        "$p.tariffs",
        "$in.citizenship"
      ],
      "field": "monthlyPassSen"
    },
    {
      "id": "day1PassFareSen",
      "op": "lookup.exact",
      "args": [
        "$p.tariffs",
        "$in.citizenship"
      ],
      "field": "day1PassSen"
    },
    {
      "id": "day3PassFareSen",
      "op": "lookup.exact",
      "args": [
        "$p.tariffs",
        "$in.citizenship"
      ],
      "field": "day3PassSen"
    },
    {
      "id": "feederAddonSen",
      "op": "lookup.exact",
      "args": [
        "$p.feederAddon",
        "$in.feederBus"
      ],
      "field": "addonSen"
    },
    {
      "id": "effectiveSingleFareSen",
      "op": "math.add",
      "args": [
        "$n.checkedSingleFareSen",
        "$n.feederAddonSen"
      ]
    },
    {
      "id": "weeklyCommuteDays",
      "op": "math.add",
      "args": [
        "$n.checkedWeekdayDays",
        "$n.checkedWeekendDays"
      ]
    },
    {
      "id": "weeklyCommuteTrips",
      "op": "math.mul",
      "args": [
        "$n.weeklyCommuteDays",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "commuteTrips30d",
      "op": "math.mulDivRound",
      "args": [
        "$n.weeklyCommuteTrips",
        {
          "int": "30"
        },
        {
          "int": "7"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalTrips30d",
      "op": "math.add",
      "args": [
        "$n.commuteTrips30d",
        "$n.checkedExtraTrips30d"
      ]
    },
    {
      "id": "dayPassCount30d",
      "op": "math.mulDivRound",
      "args": [
        "$n.commuteTrips30d",
        {
          "int": "1"
        },
        {
          "int": "2"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "singleTotal30dSen",
      "op": "math.mul",
      "args": [
        "$n.totalTrips30d",
        "$n.effectiveSingleFareSen"
      ]
    },
    {
      "id": "monthlyPassTotal30dSen",
      "op": "math.add",
      "args": [
        "$n.monthlyPassFareSen",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "dayPassCommutePartSen",
      "op": "math.mul",
      "args": [
        "$n.dayPassCount30d",
        "$n.day1PassFareSen"
      ]
    },
    {
      "id": "dayPassExtraPartSen",
      "op": "math.mul",
      "args": [
        "$n.checkedExtraTrips30d",
        "$n.effectiveSingleFareSen"
      ]
    },
    {
      "id": "dayPassTotal30dSen",
      "op": "math.add",
      "args": [
        "$n.dayPassCommutePartSen",
        "$n.dayPassExtraPartSen"
      ]
    },
    {
      "id": "noDayPass",
      "op": "logic.eq",
      "args": [
        "$n.dayPassCount30d",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "maxSingleMonthly",
      "op": "math.max",
      "args": [
        "$n.singleTotal30dSen",
        "$n.monthlyPassTotal30dSen"
      ]
    },
    {
      "id": "dayPassSentinelSen",
      "op": "math.add",
      "args": [
        "$n.maxSingleMonthly",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "dayPassComparableSen",
      "op": "logic.if",
      "args": [
        "$n.noDayPass",
        "$n.dayPassSentinelSen",
        "$n.dayPassTotal30dSen"
      ]
    },
    {
      "id": "minMonthlyDay",
      "op": "math.min",
      "args": [
        "$n.monthlyPassTotal30dSen",
        "$n.dayPassComparableSen"
      ]
    },
    {
      "id": "bestCost30dSen",
      "op": "math.min",
      "args": [
        "$n.singleTotal30dSen",
        "$n.minMonthlyDay"
      ]
    },
    {
      "id": "singleIsBest",
      "op": "logic.eq",
      "args": [
        "$n.singleTotal30dSen",
        "$n.bestCost30dSen"
      ]
    },
    {
      "id": "monthlyIsBest",
      "op": "logic.eq",
      "args": [
        "$n.monthlyPassTotal30dSen",
        "$n.bestCost30dSen"
      ]
    },
    {
      "id": "codeMonthlyOrDay",
      "op": "logic.if",
      "args": [
        "$n.monthlyIsBest",
        {
          "int": "1"
        },
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "cheapestOptionCode",
      "op": "logic.if",
      "args": [
        "$n.singleIsBest",
        {
          "int": "0"
        },
        "$n.codeMonthlyOrDay"
      ]
    },
    {
      "id": "minWithoutMonthly",
      "op": "math.min",
      "args": [
        "$n.singleTotal30dSen",
        "$n.dayPassComparableSen"
      ]
    },
    {
      "id": "minWithoutDay",
      "op": "math.min",
      "args": [
        "$n.singleTotal30dSen",
        "$n.monthlyPassTotal30dSen"
      ]
    },
    {
      "id": "secondMonthlyOrDay",
      "op": "logic.if",
      "args": [
        "$n.monthlyIsBest",
        "$n.minWithoutMonthly",
        "$n.minWithoutDay"
      ]
    },
    {
      "id": "secondBestCost30dSen",
      "op": "logic.if",
      "args": [
        "$n.singleIsBest",
        "$n.minMonthlyDay",
        "$n.secondMonthlyOrDay"
      ]
    },
    {
      "id": "savingsVsNextBest30dSen",
      "op": "math.sub",
      "args": [
        "$n.secondBestCost30dSen",
        "$n.bestCost30dSen"
      ]
    },
    {
      "id": "savingsVsSingle30dSen",
      "op": "math.sub",
      "args": [
        "$n.singleTotal30dSen",
        "$n.bestCost30dSen"
      ]
    },
    {
      "id": "annualizedBestCostSen",
      "op": "math.mul",
      "args": [
        "$n.bestCost30dSen",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "annualizedSavingsVsNextBestSen",
      "op": "math.mul",
      "args": [
        "$n.savingsVsNextBest30dSen",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "annualizedSavingsVsSingleSen",
      "op": "math.mul",
      "args": [
        "$n.savingsVsSingle30dSen",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "breakEvenSingleVsMonthlyTrips",
      "op": "math.mulDivRound",
      "args": [
        "$n.monthlyPassFareSen",
        {
          "int": "1"
        },
        "$n.effectiveSingleFareSen"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "isZeroTrips",
      "op": "logic.eq",
      "args": [
        "$n.totalTrips30d",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeTripDenom",
      "op": "math.max",
      "args": [
        "$n.totalTrips30d",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawCostPerTripSen",
      "op": "math.mulDivRound",
      "args": [
        "$n.bestCost30dSen",
        {
          "int": "1"
        },
        "$n.safeTripDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveCostPerTripSen",
      "op": "logic.if",
      "args": [
        "$n.isZeroTrips",
        {
          "int": "0"
        },
        "$n.rawCostPerTripSen"
      ]
    },
    {
      "id": "citizenSubsidyVsBulananSen",
      "op": "math.sub",
      "args": [
        "$p.bulananRefSen",
        "$n.monthlyPassFareSen"
      ]
    }
  ],
  "outputs": [
    {
      "id": "monthlyPassFareSen",
      "ref": "$n.monthlyPassFareSen",
      "type": "money"
    },
    {
      "id": "day1PassFareSen",
      "ref": "$n.day1PassFareSen",
      "type": "money"
    },
    {
      "id": "day3PassFareSen",
      "ref": "$n.day3PassFareSen",
      "type": "money"
    },
    {
      "id": "feederAddonSen",
      "ref": "$n.feederAddonSen",
      "type": "money"
    },
    {
      "id": "effectiveSingleFareSen",
      "ref": "$n.effectiveSingleFareSen",
      "type": "money"
    },
    {
      "id": "weeklyCommuteDays",
      "ref": "$n.weeklyCommuteDays",
      "type": "integer"
    },
    {
      "id": "commuteTrips30d",
      "ref": "$n.commuteTrips30d",
      "type": "integer"
    },
    {
      "id": "totalTrips30d",
      "ref": "$n.totalTrips30d",
      "type": "integer"
    },
    {
      "id": "dayPassCount30d",
      "ref": "$n.dayPassCount30d",
      "type": "integer"
    },
    {
      "id": "singleTotal30dSen",
      "ref": "$n.singleTotal30dSen",
      "type": "money"
    },
    {
      "id": "monthlyPassTotal30dSen",
      "ref": "$n.monthlyPassTotal30dSen",
      "type": "money"
    },
    {
      "id": "dayPassTotal30dSen",
      "ref": "$n.dayPassTotal30dSen",
      "type": "money"
    },
    {
      "id": "cheapestOptionCode",
      "ref": "$n.cheapestOptionCode",
      "type": "integer"
    },
    {
      "id": "bestCost30dSen",
      "ref": "$n.bestCost30dSen",
      "type": "money"
    },
    {
      "id": "secondBestCost30dSen",
      "ref": "$n.secondBestCost30dSen",
      "type": "money"
    },
    {
      "id": "savingsVsNextBest30dSen",
      "ref": "$n.savingsVsNextBest30dSen",
      "type": "money"
    },
    {
      "id": "savingsVsSingle30dSen",
      "ref": "$n.savingsVsSingle30dSen",
      "type": "money"
    },
    {
      "id": "annualizedBestCostSen",
      "ref": "$n.annualizedBestCostSen",
      "type": "money"
    },
    {
      "id": "annualizedSavingsVsNextBestSen",
      "ref": "$n.annualizedSavingsVsNextBestSen",
      "type": "money"
    },
    {
      "id": "annualizedSavingsVsSingleSen",
      "ref": "$n.annualizedSavingsVsSingleSen",
      "type": "money"
    },
    {
      "id": "breakEvenSingleVsMonthlyTrips",
      "ref": "$n.breakEvenSingleVsMonthlyTrips",
      "type": "integer"
    },
    {
      "id": "effectiveCostPerTripSen",
      "ref": "$n.effectiveCostPerTripSen",
      "type": "money"
    },
    {
      "id": "citizenSubsidyVsBulananSen",
      "ref": "$n.citizenSubsidyVsBulananSen",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "bestCost30dSen",
          "savingsVsNextBest30dSen",
          "effectiveCostPerTripSen",
          "breakEvenSingleVsMonthlyTrips"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "MY-RKL-01-DEFAULT-CITIZEN-DAILY-MY50-WINS",
      "MY-RKL-02-CITIZEN-OCCASIONAL-SINGLE-WINS",
      "MY-RKL-03-NONCITIZEN-HYBRID-SINGLE-WINS",
      "MY-RKL-04-NONCITIZEN-DAILY-BULANAN-WINS",
      "MY-RKL-05-CITIZEN-EXACT-TIE-AT-25-TRIPS-RM2",
      "MY-RKL-06-CITIZEN-ABOVE-CLIFF-26-TRIPS-RM2-MY50-WINS",
      "MY-RKL-07-CITIZEN-BELOW-CLIFF-16-TRIPS-RM3-SINGLE-WINS",
      "MY-RKL-08-CITIZEN-AT-CLIFF-17-TRIPS-RM3-MY50-WINS",
      "MY-RKL-09-NONCITIZEN-EXACT-TIE-AT-30-TRIPS-RM5",
      "MY-RKL-10-NONCITIZEN-ABOVE-CLIFF-31-TRIPS-RM5-BULANAN-WINS",
      "MY-RKL-11-NONCITIZEN-LONG-1DAY-KEMBARA-WINS",
      "MY-RKL-12-ZERO-TRIPS-BOUNDARY",
      "MY-RKL-13-MIN-FARE-BOUNDARY-RM0.50",
      "MY-RKL-14-MAX-BOUNDARY-7DAYS-40EXTRA-RM20",
      "MY-RKL-15-CITIZEN-WEEKEND-ONLY-FEEDER-SINGLE-WINS",
      "MY-RKL-16-NONCITIZEN-DAILY-NO-FEEDER-RM3.50-BULANAN-WINS"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
