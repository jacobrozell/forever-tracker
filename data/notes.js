/* Hand notes for the Forever Armory — edit data/notes.json (or this file's source) and keep journeys/builds here. */
const NOTES = {
  "builds": {
    "leif": {
      "now": "Feral",
      "later": "Restoration",
      "note": "Cat order through level 30. If you are tanking, take Feral Charge at 20 instead of Shifting Power.",
      "order": [
        [
          "Ferocity",
          5
        ],
        [
          "Feral Swiftness",
          2
        ],
        [
          "Feral Instinct",
          3
        ],
        [
          "Savage Fury",
          2
        ],
        [
          "Shredding Attacks",
          3
        ],
        [
          "Shifting Power",
          1
        ],
        [
          "Primal Bite",
          1
        ],
        [
          "Sharpened Claws",
          2
        ],
        [
          "Blood Frenzy",
          1
        ],
        [
          "Leader of the Pack",
          1
        ]
      ]
    },
    "murus": {
      "now": "Retribution",
      "later": "Protection",
      "note": "Protection is the dungeon plan. This is the faster leveling order. The published level 30 list spends 26 points by treating Talented as five extra points, so stop five short.",
      "steps": [
        "Benediction",
        "Conviction",
        "Seal of Command",
        "Pursuit of Justice",
        "Sanctified Judgement",
        "Sacred Arbiter",
        "Vengeance",
        "Two-Handed Weapon Specialization"
      ]
    },
    "rum": {
      "now": "Enhancement",
      "note": "The order the leveling guides agree on, through Stormstrike and into Flurry.",
      "order": [
        [
          "Thundering Strikes",
          5
        ],
        [
          "Mental Dexterity",
          3
        ],
        [
          "Improved Ghost Wolf",
          2
        ],
        [
          "Shamanistic Focus",
          1
        ],
        [
          "Elemental Weapons",
          3
        ],
        [
          "Ancestral Knowledge",
          1
        ],
        [
          "Stormstrike",
          1
        ],
        [
          "Flurry",
          4,
          5
        ],
        [
          "Improved Stormstrike",
          1,
          2
        ]
      ]
    },
    "fatal": {
      "now": "Affliction",
      "note": "First 10 points, then the guide for the rest. Skip older lists that max Malediction. That talent is Grim Reach now.",
      "order": [
        [
          "Suppression",
          5
        ],
        [
          "Improved Corruption",
          5
        ]
      ],
      "steps": [
        "Pandemic",
        "Improved Bane of Agony",
        "Malevolence",
        "Siphon Life"
      ]
    },
    "libertty": {
      "now": "Beast Mastery",
      "note": "Unleashed Fury and Ferocity come first. The next point is a choice: Summon Hawk, Bestial Discipline for mana, or Intimidation.",
      "steps": [
        "Unleashed Fury",
        "Ferocity",
        "Summon Hawk, Bestial Discipline, or Intimidation"
      ]
    },
    "corwyn": {
      "now": "Shadow",
      "later": "Holy",
      "note": "Shadow while leveling, then one respec to Holy for dungeons. Lists from before mid-October moved Improved Power Word: Shield and Mental Strength, so follow the guides for the point order."
    },
    "redstone": {
      "now": "Frost",
      "note": "Open with Improved Frostbolt. Fire waits until later."
    },
    "warrior": {
      "now": "Arms",
      "later": "Fury",
      "note": "Arms while leveling, Fury after one respec at 60. Skip Fury lists that still take Improved Cleave. That talent was removed.",
      "steps": [
        "Cruelty",
        "Improved Rend",
        "Deep Wounds",
        "Bloodthrill",
        "Sweeping Strikes",
        "Weaponmaster",
        "Mortal Strike"
      ]
    },
    "rogue": {
      "now": "Combat",
      "note": "This path takes Puncturing Wounds for daggers. With swords, those 3 points go to Endurance and Lightning Reflexes. At 30, the two Remorseless Attacks points move into Dual Wield Specialization and Blade Flurry.",
      "order": [
        [
          "Remorseless Attacks",
          2
        ],
        [
          "Improved Sinister Strike",
          2
        ],
        [
          "Improved Eviscerate",
          3
        ],
        [
          "Puncturing Wounds",
          3
        ],
        [
          "Deflection",
          3
        ],
        [
          "Riposte",
          1
        ],
        [
          "Precision",
          3
        ],
        [
          "Flawless Execution",
          1
        ],
        [
          "Dual Wield Specialization",
          3
        ]
      ]
    }
  },
  "routes": {
    "leif": [
      [
        "Auberdine",
        "You're 17 in Auberdine. Buzzbox 525, Deep Ocean, Vast Sea, Fruit of the Sea, Onu, The Blackwood Corrupted, and A Lost Master are in the log."
      ],
      [
        "Druid and Ashenvale",
        "Curing the Sick is open. Trek to Ashenvale is ready when you want Raene Wolfrunner."
      ],
      [
        "Don't ride back",
        "Data Hoarders, Find Bingles, Humble Beginnings, Stormpike's Delivery, Collecting Memories, Journey to Sentinel Hill, and Fight for Warsong Gulch can wait."
      ],
      [
        "Skinning",
        "Skinning is 116. Keep skinning on the road to Ashenvale for medium leather."
      ]
    ],
    "murus": [
      [
        "Stormwind stop",
        "You're 18 in the Dwarven District. Finish city turn-ins, then head back out."
      ],
      [
        "Craft quests",
        "Supplying the Front and Gearing Redridge are still open. Copper axes, belts, and the Redridge order are skill-ups and turn-ins."
      ],
      [
        "Redridge and Westfall",
        "The Lost Tools, Assessing the Threat, Show of Force, The Defias Brotherhood, and ... and that note you found are in the log."
      ],
      [
        "Duskwood is early",
        "Deliveries to Sven, The Night Watch, and the cooking pickups are already grabbed. Take them when you're in the zone."
      ],
      [
        "Leftovers",
        "Dun Morogh and Hall of Thanes quests stay in the log. Only grab them if you pass through."
      ]
    ],
    "rum": [
      [
        "Sentinel Hill",
        "You're 14 in Westfall. The People's Militia, Patrolling Westfall, Westfall Stew, Goretusk Liver Pie, Murloc Gills, Red Leather Bandanas, and The Defias Brotherhood are in the log."
      ],
      [
        "Herbs",
        "Herbalism is 81. Alchemy isn't on him in this scan — train it when you're ready to craft."
      ],
      [
        "Class",
        "Call of Fire is still open. Dun Morogh leftovers stay parked until you pass through."
      ]
    ],
    "fatal": [
      [
        "Stormwind",
        "You're 15 in the Trade District. Enchanting is 52 and Skinning is 106."
      ],
      [
        "Westfall",
        "The People's Militia, Patrolling Westfall, Red Leather Bandanas, The State of the Mines, The Defias Brotherhood, and ... and that note you found are in the log."
      ],
      [
        "Disenchant",
        "Mail him spare greens. Dun Morogh leftovers wait until you're there."
      ]
    ],
    "libertty": [
      [
        "Goldshire",
        "You're 6 at the Lion's Pride Inn. Book Return, Bottles and Baubles, Gold Dust Exchange, and Kobold Candles are in the log."
      ],
      [
        "Bags",
        "Equip the Book Bag from the backpack, then fill the empty slot."
      ],
      [
        "Mining",
        "Mining is still 4. Train Engineering in Stormwind once Elwynn is moving, and mine copper on the road."
      ]
    ],
    "corwyn": [
      [
        "Thelsamar",
        "You're 14 at the Stoutlager Inn. Rat Catching, Thelsamar Blood Sausages, In Defense of the King's Lands, Mountaineer Stormpike's Task, Ironband's Excavation, and Find Bingles are in the log."
      ],
      [
        "Tailoring",
        "Tailoring is capped at 75. Train Journeyman Tailoring before the cloth piles up."
      ],
      [
        "Elwynn leftovers",
        "Gold Dust Exchange, Kobold Candles, Collecting Kelp, Good Steel, Rough Wolf Pelts, and Report to Gryan Stoutmantle are still open. Grab them only if you pass through."
      ],
      [
        "Skinning for now",
        "Skinning is 97 in the gathering slot. Drop it for Mining when the bags and gold allow."
      ]
    ],
    "redstone": [
      [
        "Stay the bank",
        "Level 1 in the Trade District with four Red Linen Bags. Mail and portals are the job."
      ],
      [
        "The level 25 point",
        "Only when a main doesn't need you. Start in Northshire. Nothing is in the log yet."
      ],
      [
        "Herbalism",
        "Optional, and not trained. Don't spend the gold on it until the crafters are moving."
      ]
    ],
    "warrior": [
      [
        "Log in once",
        "No scan yet, so this is the plan rather than a quest log."
      ],
      [
        "Train both gathering skills",
        "Mining and Skinning. Ore to Murus, leather to Leif."
      ],
      [
        "Starter zone to 10",
        "Quest wherever you wake up. Arms while leveling."
      ],
      [
        "Toward 25",
        "The level 10 zone after that. One respec to Fury waits until 60."
      ]
    ],
    "rogue": [
      [
        "Log in once",
        "No scan yet. A gnome starts in Coldridge."
      ],
      [
        "Train Herbalism and Skinning",
        "Herbs to Rum, leather to Leif."
      ],
      [
        "Dun Morogh to 10",
        "Coldridge, then Kharanos. Combat while leveling."
      ],
      [
        "Toward 25",
        "Loch Modan after Dun Morogh."
      ]
    ]
  }
};
const BUILDS = NOTES.builds;
const ROUTES = NOTES.routes;
