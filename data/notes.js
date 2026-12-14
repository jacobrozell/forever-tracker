/* Hand notes for the Forever Armory. Edit data/notes.json, then run: python tools/build_notes.py */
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
        "Sentinel Hill",
        "You're 22 at Sentinel Hill. Leatherworking is 99 and Skinning is 132. Hall of Thanes is turned in. The Defias Brotherhood is in the log: kill Edwin VanCleef. The charred note is in the log too."
      ],
      [
        "Deadmines",
        "Red Silk Bandanas, Collecting Memories, Destruction in Deadmines, Oh Brother..., and Underground Assault are in the log with VanCleef. Researching the Corruption is the Blackfathom quest."
      ],
      [
        "Darkshore",
        "Grove of the Ancients, Onu, The Tower of Althalaxx, WANTED: Murkdeep!, A Lost Master, and The Absent Minded Prospector are still in the log."
      ],
      [
        "Redridge",
        "Murloc Poachers, Selling Fish, Solomon's Law, the Blackrock quests, Assessing the Threat, Show of Force, Redridge Goulash, Underbelly Scales, A Baying of Gnolls, The Everstill Bridge, and Messenger to Westfall are in the log. You have 1 Murloc Fin. Leave Murus's fins with him."
      ],
      [
        "Mail to Rum",
        "The 3 Stringy Vulture Meat are in the bank. Mail them to Rum for Westfall Stew. Keep the leather here."
      ],
      [
        "Parked",
        "Find Bingles, Stormpike's Delivery, and Unrequited Love can wait. Ashenvale still has Journey to Stonetalon Peak, Raene's Cleansing, The Zoram Strand, Bathran's Hair, On Guard in Stonetalon, and Culling the Threat."
      ]
    ],
    "murus": [
      [
        "Lakeshire",
        "You're 25 at the Lakeshire Inn. Blacksmithing is 105 and Mining is 130. Turn in Murloc Poachers. You have 14 Murloc Fins and it wants 8."
      ],
      [
        "Redridge",
        "Selling Fish is 6 of 10 Spotted Sunfish. Keep them and fish 4 more. Solomon's Law, Blackrock Blockade, Howling in the Hills, and the three wanted quests are still open."
      ],
      [
        "Mail out",
        "Send Rum 3 Murloc Eyes and all 3 Goretusk Livers. Send Fatal the Tough Condor Meat, then farm 4 more condor and 5 Great Goretusk Snouts while you're here. Do not mail the fins or the sunfish."
      ],
      [
        "Dungeons",
        "VanCleef and Hall of Thanes are turned in. Destruction in Deadmines, What Comes Around..., and Knowledge in the Deeps are still open."
      ],
      [
        "Wetlands",
        "The Greenwarden, Alchemical Hazards, Claws from the Deep, Spoils of War, Young Crocolisk Skins, Digging Through the Ooze, and In Search of the Excavation Team are in the log when you head north."
      ]
    ],
    "rum": [
      [
        "Sentinel Hill",
        "You're 14 at Sentinel Hill. Herbalism is 83 and Alchemy is 75/150. Journeyman is already trained. Old Ironforge Incursion is still in the log."
      ],
      [
        "Westfall mail",
        "You have the cook quests and none of the food. Leif sends 3 Stringy Vulture Meat. Redstone sends 3 Goretusk Snouts and 3 Okra. Murus sends 3 Murloc Eyes. Murus and Fatal send every Goretusk Liver (7). You still need 1 liver, 6 Handfuls of Oats, the bandanas, the paws, and the gills."
      ],
      [
        "Dry Times",
        "Bottle of Moonshine and Skin of Sweet Rum are already in your bags. Leif has the only Keg of Thunderbrew. Mail it here if it isn't soulbound. Buy the Cask of Merlot in Stormwind. Fatal already has Dry Times in his log, so this set stays with you."
      ],
      [
        "Carry these",
        "Crate of Horseshoes goes to Verner in Redridge. The General's Response goes to Magistrate Solomon. The Well Water Sample Kit stays with you for the Jansen and Molsen wells."
      ],
      [
        "Westfall kills",
        "The People's Militia, Patrolling Westfall, Red Leather Bandanas, The Killing Fields, The Forgotten Heirloom, Murloc Gills, Testing the Wells, and The Defias Brotherhood are in the log."
      ]
    ],
    "fatal": [
      [
        "Stormwind",
        "You're 20 in the Trade District. Enchanting is 100 and Skinning is 116. Verner's Note turns in to Smith Argus in Goldshire before you leave the city."
      ],
      [
        "Redridge Goulash",
        "You have 11 Crisp Spider Meat, so that part is done. Murus mails his condor meat and can farm the rest while he's in Lakeshire: 4 more Tough Condor Meat and 5 Great Goretusk Snouts. Those snouts are not Goretusk Snouts."
      ],
      [
        "Dry Times",
        "Rum already holds the moonshine and the sweet rum, so buy your own set. Stoutmantle's Response turns in to Solomon in Lakeshire. Send your 4 Goretusk Livers to Rum."
      ],
      [
        "Dungeons",
        "Hall of Thanes and VanCleef are turned in. The Stockade Riots and Gyrodrillmatic Excavationators are open."
      ],
      [
        "Redridge still open",
        "Messenger to Westfall, The Lost Tools, Assessing the Threat, Show of Force, The Price of Shoes, Selling Fish, Solomon's Law, and An Unwelcome Guest are in the log."
      ]
    ],
    "libertty": [
      [
        "Goldshire",
        "You're 6 at the Lion's Pride Inn. Book Return, Bottles and Baubles, Gold Dust Exchange, Kobold Candles, Slimy Menace, and The Fargodeep Mine are in the log."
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
        "Sentinel Hill",
        "You're 16 at Sentinel Hill. Skinning is 100. Tailoring still isn't trained, and 275 Linen Cloth is in the bank."
      ],
      [
        "Hall of Thanes",
        "An Ancient Grudge, Important Heirlooms, and Old Ironforge Incursion are done. The Restless Dead is still in the log."
      ],
      [
        "Mail out",
        "Light leather, ruined scraps, and the 2 Medium Leather go to Leif. The 3 Copper Ore goes to Murus. Hold the linen until Tailoring is trained."
      ],
      [
        "Loch Modan",
        "Return to Brock, Snowbound, Rat Catching, Thelsamar Blood Sausages, Find Bingles, In Defense of the King's Lands, Mountaineer Stormpike's Task, and Ironband's Excavation are in the log."
      ],
      [
        "Parked",
        "The Elwynn leftovers can wait. Shipping Label turns in at the Redridge trade hub when you pass through."
      ]
    ],
    "redstone": [
      [
        "Lion's Pride",
        "You're 8 at the Lion's Pride Inn. Bottles and Baubles, Collecting Kelp, Rare Books, Shipment to Stormwind, Slimy Menace, Rough Wolf Pelts, Princess Must Die!, Further Concerns, and The Jasperlode Mine are in the log."
      ],
      [
        "Mail the bank",
        "Send Rum 3 Goretusk Snouts, 3 Okra, the Peacebloom, and the Silverleaf. Send Leif the light leather and ruined scraps. Send Murus the Copper Ore. Keep Libertty's engineering parts for later."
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
  },
  "crafts": {
    "Leatherworking": {
      "who": "leif",
      "k": "druid",
      "slug": "leatherworking",
      "steps": [
        [
          1,
          30,
          "Light Leather",
          32,
          [
            [
              96,
              "Ruined Leather Scraps"
            ]
          ]
        ],
        [
          30,
          45,
          "Light Armor Kit",
          20,
          [
            [
              20,
              "Light Leather"
            ]
          ]
        ],
        [
          45,
          55,
          "Cured Light Hide",
          10,
          [
            [
              10,
              "Light Hide"
            ],
            [
              10,
              "Salt"
            ]
          ]
        ],
        [
          55,
          85,
          "Embossed Leather Gloves",
          35,
          [
            [
              105,
              "Light Leather"
            ],
            [
              70,
              "Coarse Thread"
            ]
          ]
        ],
        [
          85,
          100,
          "Fine Leather Belt",
          25,
          [
            [
              150,
              "Light Leather"
            ],
            [
              50,
              "Coarse Thread"
            ]
          ]
        ],
        [
          100,
          115,
          "Dark Leather Pants",
          15,
          [
            [
              180,
              "Medium Leather"
            ],
            [
              15,
              "Gray Dye"
            ],
            [
              15,
              "Fine Thread"
            ]
          ]
        ],
        [
          115,
          118,
          "Gray Leather Boots",
          7,
          [
            [
              28,
              "Medium Leather"
            ],
            [
              14,
              "Fine Thread"
            ],
            [
              7,
              "Gray Dye"
            ]
          ]
        ],
        [
          118,
          125,
          "Dark Leather Belt",
          7,
          [
            [
              7,
              "Fine Leather Belt"
            ],
            [
              7,
              "Cured Medium Hide"
            ],
            [
              14,
              "Fine Thread"
            ],
            [
              7,
              "Gray Dye"
            ]
          ]
        ],
        [
          125,
          135,
          "Cured Heavy Hide",
          10,
          [
            [
              10,
              "Heavy Hide"
            ],
            [
              30,
              "Salt"
            ]
          ]
        ],
        [
          135,
          143,
          "Dark Leather Belt",
          18,
          [
            [
              18,
              "Fine Leather Belt"
            ],
            [
              18,
              "Cured Medium Hide"
            ],
            [
              36,
              "Fine Thread"
            ],
            [
              18,
              "Gray Dye"
            ]
          ]
        ],
        [
          143,
          145,
          "Cured Heavy Hide",
          12,
          [
            [
              12,
              "Heavy Hide"
            ],
            [
              36,
              "Salt"
            ]
          ]
        ],
        [
          145,
          155,
          "Toughened Leather Gloves",
          25,
          [
            [
              100,
              "Medium Leather"
            ],
            [
              50,
              "Cured Medium Hide"
            ],
            [
              50,
              "Elixir of Lesser Defense"
            ],
            [
              50,
              "Spider's Silk"
            ],
            [
              50,
              "Fine Thread"
            ]
          ]
        ]
      ],
      "mid": [
        "Fine Leather Belt",
        "Cured Medium Hide"
      ],
      "tips": [
        "Leif skins as he levels. Fatal, Keg Kenobi and Sneaky Gnomes send spare leather.",
        "Make extra Fine Leather Belts in the 85–100 step. Dark Leather Belt needs 25 of them later.",
        "Medium Leather and Heavy Hide come from level 20–35 beasts.",
        "The last step needs 50 Elixirs of Lesser Defense. Check whether Rum can brew them before buying.",
        "Thread, Salt and Gray Dye are vendor items."
      ]
    },
    "Blacksmithing": {
      "who": "murus",
      "k": "paladin",
      "slug": "blacksmithing",
      "steps": [
        [
          1,
          30,
          "Rough Sharpening Stone",
          32,
          [
            [
              32,
              "Rough Stone"
            ]
          ]
        ],
        [
          30,
          65,
          "Rough Grinding Stone",
          42,
          [
            [
              84,
              "Rough Stone"
            ]
          ]
        ],
        [
          65,
          75,
          "Copper Chain Belt",
          10,
          [
            [
              60,
              "Copper Bar"
            ]
          ]
        ],
        [
          75,
          80,
          "Silver Skeleton Key",
          5,
          [
            [
              5,
              "Silver Bar"
            ],
            [
              5,
              "Rough Grinding Stone"
            ]
          ]
        ],
        [
          80,
          90,
          "Rough Bronze Leggings",
          10,
          [
            [
              60,
              "Bronze Bar"
            ]
          ]
        ],
        [
          90,
          100,
          "Runed Copper Belt",
          13,
          [
            [
              130,
              "Copper Bar"
            ]
          ]
        ],
        [
          100,
          105,
          "Heavy Sharpening Stone",
          5,
          [
            [
              5,
              "Heavy Stone"
            ]
          ]
        ],
        [
          105,
          110,
          "Runed Copper Belt",
          10,
          [
            [
              100,
              "Copper Bar"
            ]
          ]
        ],
        [
          110,
          125,
          "Rough Bronze Leggings",
          15,
          [
            [
              90,
              "Bronze Bar"
            ]
          ]
        ],
        [
          125,
          129,
          "Iron Buckle",
          6,
          [
            [
              6,
              "Iron Bar"
            ]
          ]
        ],
        [
          129,
          140,
          "Bronze Warhammer",
          11,
          [
            [
              88,
              "Bronze Bar"
            ],
            [
              11,
              "Strong Flux"
            ],
            [
              11,
              "Medium Leather"
            ]
          ]
        ],
        [
          140,
          147,
          "Patterned Bronze Bracers",
          17,
          [
            [
              85,
              "Bronze Bar"
            ],
            [
              34,
              "Coarse Grinding Stone"
            ]
          ]
        ],
        [
          147,
          155,
          "Green Iron Bracers",
          8,
          [
            [
              48,
              "Iron Bar"
            ],
            [
              8,
              "Green Dye"
            ]
          ]
        ]
      ],
      "mid": [
        "Rough Grinding Stone",
        "Coarse Grinding Stone",
        "Bronze Bar"
      ],
      "tips": [
        "Ore-hungry. Murus mines, and Corwyn, Libertty and Keg Kenobi send ore.",
        "Keep 5 Rough Grinding Stones from the 30–65 step for the Silver Skeleton Key.",
        "Bronze Bar = 1 Copper Bar + 1 Tin Bar at a forge. You need over 320 for this route.",
        "Silver comes rarely from copper and tin veins. Iron needs level 30+ zones.",
        "Leif can send the Medium Leather for the warhammers."
      ]
    },
    "Alchemy": {
      "who": "rum",
      "k": "shaman",
      "slug": "alchemy",
      "steps": [
        [
          1,
          12,
          "Elixir of Minor Force",
          11,
          [
            [
              11,
              "Silverleaf"
            ],
            [
              11,
              "Empty Vial"
            ]
          ]
        ],
        [
          12,
          55,
          "Elixir of Minor Defense",
          43,
          [
            [
              43,
              "Silverleaf"
            ],
            [
              43,
              "Peacebloom"
            ],
            [
              43,
              "Empty Vial"
            ]
          ]
        ],
        [
          55,
          65,
          "Minor Mana Potion",
          10,
          [
            [
              10,
              "Mageroyal"
            ],
            [
              10,
              "Peacebloom"
            ],
            [
              10,
              "Empty Vial"
            ]
          ]
        ],
        [
          65,
          90,
          "Elixir of Minor Fortitude",
          26,
          [
            [
              52,
              "Earthroot"
            ],
            [
              26,
              "Peacebloom"
            ],
            [
              26,
              "Empty Vial"
            ]
          ]
        ],
        [
          90,
          120,
          "Elixir of Wisdom",
          30,
          [
            [
              30,
              "Mageroyal"
            ],
            [
              60,
              "Briarthorn"
            ],
            [
              30,
              "Empty Vial"
            ]
          ]
        ],
        [
          120,
          160,
          "Lesser Mana Potion",
          43,
          [
            [
              43,
              "Mageroyal"
            ],
            [
              43,
              "Stranglekelp"
            ],
            [
              43,
              "Empty Vial"
            ]
          ]
        ]
      ],
      "mid": [],
      "tips": [
        "The cheapest route of the six. Rum picks every herb himself.",
        "Stranglekelp grows underwater along coasts and lakes.",
        "Empty Vials are a vendor item. Buy them in bulk.",
        "Sell or use the potions. Minor Mana and Lesser Mana sell to healers and casters."
      ]
    },
    "Tailoring": {
      "who": "corwyn",
      "k": "priest",
      "slug": "tailoring",
      "steps": [
        [
          1,
          43,
          "Bolt of Linen Cloth",
          54,
          [
            [
              108,
              "Linen Cloth"
            ]
          ]
        ],
        [
          43,
          45,
          "Brown Linen Vest",
          2,
          [
            [
              2,
              "Bolt of Linen Cloth"
            ],
            [
              2,
              "Coarse Thread"
            ]
          ]
        ],
        [
          45,
          70,
          "Linen Belt",
          33,
          [
            [
              33,
              "Bolt of Linen Cloth"
            ],
            [
              33,
              "Coarse Thread"
            ]
          ]
        ],
        [
          70,
          75,
          "Reinforced Linen Cape",
          7,
          [
            [
              14,
              "Bolt of Linen Cloth"
            ],
            [
              21,
              "Coarse Thread"
            ]
          ]
        ],
        [
          75,
          81,
          "Bolt of Woolen Cloth",
          12,
          [
            [
              36,
              "Wool Cloth"
            ]
          ]
        ],
        [
          81,
          100,
          "Woolen Cape",
          28,
          [
            [
              28,
              "Bolt of Woolen Cloth"
            ],
            [
              28,
              "Fine Thread"
            ]
          ]
        ],
        [
          100,
          110,
          "Bolt of Silk Cloth",
          10,
          [
            [
              40,
              "Silk Cloth"
            ]
          ]
        ],
        [
          110,
          125,
          "Double-stitched Woolen Shoulders",
          19,
          [
            [
              57,
              "Bolt of Woolen Cloth"
            ],
            [
              38,
              "Fine Thread"
            ]
          ]
        ],
        [
          125,
          132,
          "Azure Silk Hood",
          7,
          [
            [
              14,
              "Bolt of Silk Cloth"
            ],
            [
              14,
              "Blue Dye"
            ],
            [
              7,
              "Fine Thread"
            ]
          ]
        ],
        [
          132,
          139,
          "Lesser Wizard's Robe",
          8,
          [
            [
              16,
              "Bolt of Silk Cloth"
            ],
            [
              16,
              "Fine Thread"
            ],
            [
              16,
              "Spider's Silk"
            ]
          ]
        ],
        [
          139,
          140,
          "Formal White Shirt",
          1,
          [
            [
              3,
              "Bolt of Silk Cloth"
            ],
            [
              2,
              "Bleach"
            ],
            [
              1,
              "Fine Thread"
            ]
          ]
        ],
        [
          140,
          149,
          "Bolt of Mageweave",
          11,
          [
            [
              55,
              "Mageweave Cloth"
            ]
          ]
        ]
      ],
      "mid": [
        "Bolt of Linen Cloth",
        "Bolt of Woolen Cloth",
        "Bolt of Silk Cloth"
      ],
      "tips": [
        "Bags first: Linen Bag is known from skill 1 (3 Bolts of Linen + 3 Coarse Thread).",
        "Red Linen Bag (8 slots) unlocks at 50: 4 Bolts of Linen, Fine Thread and Red Dye. The pattern sells in Darkshore and Westfall, so Leif can buy it and mail it over.",
        "Linen Reagent Bag (skill 5, pattern) fills the new reagent slot: 6 Bolts of Linen + 6 Coarse Thread.",
        "Every character can send cloth. Mail it in full stacks.",
        "You'll run short of Woolen bolts. The route needs 85 but only makes 12, so turn extra Wool into bolts.",
        "Silk drops around level 25–35 and Mageweave around 35–45, so higher alts supply the end of the route.",
        "Thread, Blue Dye and Bleach are vendor items."
      ]
    },
    "Enchanting": {
      "who": "fatal",
      "k": "warlock",
      "slug": "enchanting",
      "steps": [
        [
          1,
          2,
          "Runed Copper Rod",
          1,
          [
            [
              1,
              "Copper Rod"
            ],
            [
              1,
              "Mote of Magic"
            ]
          ]
        ],
        [
          2,
          20,
          "Disenchant greens",
          0,
          []
        ],
        [
          20,
          79,
          "Lesser Magic Wand",
          59,
          [
            [
              59,
              "Simple Wood"
            ],
            [
              59,
              "Lesser Magic Essence"
            ]
          ]
        ],
        [
          79,
          90,
          "Enchant Chest - Minor Absorption",
          11,
          [
            [
              11,
              "Lesser Magic Essence"
            ]
          ]
        ],
        [
          90,
          100,
          "Enchant Bracer - Minor Stamina",
          10,
          [
            [
              20,
              "Strange Dust"
            ]
          ]
        ],
        [
          100,
          101,
          "Runed Silver Rod",
          1,
          [
            [
              1,
              "Silver Rod"
            ],
            [
              3,
              "Strange Dust"
            ],
            [
              4,
              "Lesser Magic Essence"
            ],
            [
              1,
              "Shadowgem"
            ]
          ]
        ],
        [
          101,
          110,
          "Greater Magic Wand",
          9,
          [
            [
              9,
              "Simple Wood"
            ],
            [
              18,
              "Lesser Magic Essence"
            ]
          ]
        ],
        [
          110,
          135,
          "Enchant Cloak - Minor Agility",
          25,
          [
            [
              25,
              "Lesser Astral Essence"
            ]
          ]
        ],
        [
          135,
          155,
          "Enchant Bracer - Lesser Stamina",
          20,
          [
            [
              20,
              "Soul Dust"
            ]
          ]
        ]
      ],
      "mid": [],
      "tips": [
        "Murus makes the Copper Rod and later the Silver Rod.",
        "Everyone mails Fatal their unwanted greens to disenchant.",
        "Lesser Magic Wands are useful. Give them to Corwyn and Redstone for leveling.",
        "Lesser Astral Essence and Soul Dust come from level 20–30 greens, so your higher characters supply those.",
        "Simple Wood is a vendor item."
      ]
    },
    "Engineering": {
      "who": "libertty",
      "k": "hunter",
      "slug": "engineering",
      "steps": [
        [
          1,
          30,
          "Rough Blasting Powder",
          32,
          [
            [
              32,
              "Rough Stone"
            ]
          ]
        ],
        [
          30,
          50,
          "Handful of Copper Bolts",
          20,
          [
            [
              20,
              "Copper Bar"
            ]
          ]
        ],
        [
          50,
          51,
          "Arclight Spanner",
          1,
          [
            [
              6,
              "Copper Bar"
            ]
          ]
        ],
        [
          51,
          75,
          "Rough Copper Bomb",
          29,
          [
            [
              29,
              "Copper Bar"
            ],
            [
              29,
              "Handful of Copper Bolts"
            ],
            [
              58,
              "Rough Blasting Powder"
            ],
            [
              29,
              "Linen Cloth"
            ]
          ]
        ],
        [
          75,
          90,
          "Coarse Blasting Powder",
          16,
          [
            [
              16,
              "Coarse Stone"
            ]
          ]
        ],
        [
          90,
          100,
          "Coarse Dynamite",
          15,
          [
            [
              45,
              "Coarse Blasting Powder"
            ],
            [
              15,
              "Linen Cloth"
            ]
          ]
        ],
        [
          100,
          105,
          "Silver Contact",
          5,
          [
            [
              5,
              "Silver Bar"
            ]
          ]
        ],
        [
          105,
          125,
          "Bronze Tube",
          25,
          [
            [
              50,
              "Bronze Bar"
            ],
            [
              25,
              "Weak Flux"
            ]
          ]
        ],
        [
          125,
          135,
          "Standard Scope",
          10,
          [
            [
              10,
              "Bronze Tube"
            ],
            [
              10,
              "Moss Agate"
            ]
          ]
        ],
        [
          135,
          150,
          "Whirring Bronze Gizmo",
          23,
          [
            [
              46,
              "Bronze Bar"
            ],
            [
              23,
              "Wool Cloth"
            ]
          ]
        ]
      ],
      "mid": [
        "Rough Blasting Powder",
        "Handful of Copper Bolts",
        "Coarse Blasting Powder",
        "Bronze Tube"
      ],
      "tips": [
        "Make extra Rough Blasting Powder and Copper Bolts early. The bomb step eats 58 powder and 29 bolts.",
        "Libertty mines his own ore. He'll share copper and tin with Murus, so plan who gets what.",
        "Moss Agate is a gem from tin veins.",
        "Linen is covered. Wool is also on Corwyn's Tailoring list, so the same cloth is not free for both."
      ]
    }
  },
  "gold": {
    "rules": [
      [
        "Mail full stacks only.",
        "Postage is 30 copper per attached stack, however many items are in it."
      ],
      [
        "Mail straight to the crafter.",
        "Stopping at Redstone first doubles the postage."
      ],
      [
        "Sell from the gatherer.",
        "Post raw mats on the Auction House from whoever picked them. No postage at all."
      ],
      [
        "Never vendor crafted gear.",
        "Vendor prices were cut in October. Sell to players or disenchant with Fatal."
      ],
      [
        "Sell common mats early, hold Scarce ones.",
        "Linen, copper and peacebloom flood the market. Pristine Leather and other Scarce mats climb."
      ],
      [
        "Craft what players buy.",
        "Rum's dyes and Sulfuric Acid go into lots of recipes. Corwyn's bags always sell."
      ],
      [
        "Turn in Waylaid Crates.",
        "Fill them with spare mats for Merchant's Favor, or sell them empty."
      ]
    ],
    "costs": [
      [
        "Apprentice Riding at 40",
        "100g"
      ],
      [
        "…at Honored with your home faction",
        "90g"
      ],
      [
        "Murus and Fatal's level 40 mounts",
        "Free"
      ],
      [
        "Extra mount color",
        "20g"
      ],
      [
        "Journeyman Riding at 60",
        "1,000g"
      ]
    ],
    "dates": [
      [
        "First raids open",
        "Dec 9"
      ],
      [
        "Post potions and food",
        "Before raid nights"
      ]
    ]
  }
};
const BUILDS = NOTES.builds;
const ROUTES = NOTES.routes;
const PL = NOTES.crafts;
