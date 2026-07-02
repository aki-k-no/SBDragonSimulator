const DRAGON_VARIANTS = [
  { key: "protector", name: "Protector", chance: 16, hp: 9000000 },
  { key: "old", name: "Old", chance: 16, hp: 15000000 },
  { key: "wise", name: "Wise", chance: 16, hp: 9000000 },
  { key: "unstable", name: "Unstable", chance: 16, hp: 9000000 },
  { key: "young", name: "Young", chance: 16, hp: 7500000 },
  { key: "strong", name: "Strong", chance: 16, hp: 9000000 },
  { key: "superior", name: "Superior", chance: 4, hp: 12000000 },
];

const MAJOR_LOOT_TABLE = [
  { id: "legendary_drag_pet", name: "Legendary Ender Dragon Pet", weight: 450, chance: "legendaryPet" },
  { id: "epic_drag_pet", name: "Epic Ender Dragon Pet", weight: 449, chance: "epicPet" },
  { id: "dragon_horn", name: "Dragon Horn", weight: 448, chance: 0.3, dragon: "superior" },
  { id: "aspect_of_the_dragons", name: "Aspect of the Dragons", weight: 447, chance: "aotd", excludeDragon: "superior" },
  { id: "dragon_claw", name: "Dragon Claw", weight: 446, chance: "dragonClaw" },
  { id: "dragon_chestplate", name: "Dragon Chestplate", weight: 410, chance: 0.3 },
  { id: "dragon_leggings", name: "Dragon Leggings", weight: 360, chance: 0.3 },
  { id: "dragon_scale", name: "Dragon Scale", weight: 296, chance: 0.3, dragon: "young" },
  { id: "dragon_helmet", name: "Dragon Helmet", weight: 295, chance: 0.3 },
  { id: "dragon_boots", name: "Dragon Boots", weight: 290, chance: 0.3 },
  { id: "travel_scroll", name: "Travel Scroll to Dragon's Nest", weight: 250, chance: 0.35, dragon: "unstable" },
];

const OTHER_DROP_RULES = [
  { id: "dragon_fragment", name: "Dragon Fragment", weight: 22 },
  { id: "enchanted_ender_pearl", name: "Enchanted Ender Pearl", weight: 15 },
  { id: "ender_pearl", name: "Ender Pearl", weight: 5 },
];

const RARE_DROP_DISPLAY_ORDER = [
  "Legendary Ender Dragon Pet",
  "Epic Ender Dragon Pet",
  "Dragon Horn",
  "Aspect of the Dragons",
  "Dragon Claw",
  "Dragon Chestplate",
  "Dragon Leggings",
  "Dragon Scale",
  "Dragon Helmet",
  "Dragon Boots",
  "Travel Scroll to Dragon's Nest",
  "Pearlescent Dye",
];

const PRICE_DRAGON_ORDER = ["protector", "old", "wise", "unstable", "young", "strong", "superior"];

const state = {
  players: [],
};

const playerRows = document.getElementById("playersTableBody");
const dragonPriceTableBody = document.getElementById("dragonPriceTableBody");
const validationMessage = document.getElementById("validationMessage");
const singleRunSummary = document.getElementById("singleRunSummary");
const singleRunPlayers = document.getElementById("singleRunPlayers");
const batchSummary = document.getElementById("batchSummary");
const batchDistribution = document.getElementById("batchDistribution");
const simulationCountInput = document.getElementById("simulationCount");
const recombEyesInput = document.getElementById("recombEyes");
const eyePriceInput = document.getElementById("eyePrice");
const priceDragonHornInput = document.getElementById("priceDragonHorn");
const priceLegendaryDragonPetInput = document.getElementById("priceLegendaryDragonPet");
const priceEpicDragonPetInput = document.getElementById("priceEpicDragonPet");
const priceAotdInput = document.getElementById("priceAotd");

document.getElementById("addPlayerButton").addEventListener("click", () => {
  addPlayer();
  renderPlayers();
});

document.getElementById("resetPlayersButton").addEventListener("click", () => {
  resetPlayers();
  renderPlayers();
});

document.getElementById("simulateOnceButton").addEventListener("click", () => {
  const fight = buildFightInput();
  if (!fight) {
    return;
  }
  renderSingleRun(simulateFight(fight));
});

document.getElementById("simulateManyButton").addEventListener("click", () => {
  const fight = buildFightInput();
  if (!fight) {
    return;
  }
  const trials = clampInt(simulationCountInput.value, 1, 100000);
  renderBatchSummary(runBatchSimulation(fight, trials), trials);
});

function resetPlayers() {
  state.players = [
    createPlayer("Player 1", 4, 3000000),
    createPlayer("Player 2", 4, 3000000),
  ];
}

function createPlayer(name, eyes, damage) {
  return {
    id: crypto.randomUUID(),
    name,
    eyes,
    damage,
    magicFind: 300,
    petLuck: 180,
  };
}

function addPlayer() {
  state.players.push(createPlayer(`Player ${state.players.length + 1}`, 0, 0));
  normalizeEyesTotal(state.players[state.players.length - 1].id);
}

function renderPlayers() {
  playerRows.innerHTML = "";

  state.players.forEach((player) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><input data-field="name" data-id="${player.id}" value="${escapeHtml(player.name)}" /></td>
      <td><input data-field="eyes" data-id="${player.id}" type="number" min="0" max="8" step="1" value="${player.eyes}" /></td>
      <td><input data-field="damage" data-id="${player.id}" type="number" min="0" step="1" value="${player.damage}" /></td>
      <td><input data-field="magicFind" data-id="${player.id}" type="number" min="0" step="1" value="${player.magicFind}" /></td>
      <td><input data-field="petLuck" data-id="${player.id}" type="number" min="0" step="1" value="${player.petLuck}" /></td>
      <td><button class="remove-button" type="button" data-remove="${player.id}">削除</button></td>
    `;
    playerRows.appendChild(row);
  });

  playerRows.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", handlePlayerEdit);
  });

  playerRows.querySelectorAll("[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      if (state.players.length <= 1) {
        validationMessage.textContent = "最低 1 人のプレイヤーが必要です。";
        return;
      }
      state.players = state.players.filter((player) => player.id !== button.dataset.remove);
      renderPlayers();
    });
  });
}

function renderPriceTable() {
  const defaultFragmentPrices = {
    protector: 13000,
    old: 10000,
    wise: 20000,
    unstable: 13000,
    young: 13000,
    strong: 40000,
    superior: 100000,
  };
  const defaultArmorPrices = {
    old: {
      chestplate: 750000,
      leggings: 750000,
      boots: 750000,
      helmet: 650000,
    },
    protector: {
      chestplate: 600000,
      leggings: 600000,
      boots: 600000,
      helmet: 550000,
    },
    strong: {
      chestplate: 1800000,
      leggings: 3900000,
      boots: 3500000,
      helmet: 1500000,
    },
    wise: {
      chestplate: 1400000,
      leggings: 3000000,
      boots: defaultFragmentPrices.wise * 40,
      helmet: 1000000,
    },
    unstable: {
      chestplate: defaultFragmentPrices.unstable * 80,
      leggings: defaultFragmentPrices.unstable * 70,
      boots: defaultFragmentPrices.unstable * 40,
      helmet: 700000,
    },
    young: {
      chestplate: 700000,
      leggings: 1100000,
      boots: 900000,
      helmet: 1100000,
    },
    superior: {
      chestplate: 7300000,
      leggings: 8900000,
      boots: 5200000,
      helmet: 3400000,
    },
  };
  dragonPriceTableBody.innerHTML = PRICE_DRAGON_ORDER
    .map((dragonKey) => {
      const dragon = DRAGON_VARIANTS.find((entry) => entry.key === dragonKey);
      const armorPrices = defaultArmorPrices[dragonKey] || {};
      return `
        <tr>
          <td>${dragon.name}</td>
          <td><input id="price-${dragonKey}-fragment" type="number" min="0" step="1" value="${defaultFragmentPrices[dragonKey] || 0}" /></td>
          <td><input id="price-${dragonKey}-chestplate" type="number" min="0" step="1" value="${armorPrices.chestplate || 0}" /></td>
          <td><input id="price-${dragonKey}-leggings" type="number" min="0" step="1" value="${armorPrices.leggings || 0}" /></td>
          <td><input id="price-${dragonKey}-boots" type="number" min="0" step="1" value="${armorPrices.boots || 0}" /></td>
          <td><input id="price-${dragonKey}-helmet" type="number" min="0" step="1" value="${armorPrices.helmet || 0}" /></td>
        </tr>
      `;
    })
    .join("");
}

function handlePlayerEdit(event) {
  const { id, field } = event.target.dataset;
  const player = state.players.find((entry) => entry.id === id);
  if (!player) {
    return;
  }

  if (field === "name") {
    player[field] = event.target.value;
    return;
  }

  player[field] = Number(event.target.value || 0);
  if (field === "eyes") {
    player[field] = clampInt(player[field], 0, 8);
    normalizeEyesTotal(id);
    renderPlayers();
  }
}

function normalizeEyesTotal(changedPlayerId) {
  const changedPlayer = state.players.find((player) => player.id === changedPlayerId);
  if (!changedPlayer) {
    return;
  }

  let totalEyes = state.players.reduce((sum, player) => sum + clampInt(player.eyes, 0, 8), 0);

  if (totalEyes > 8) {
    let overflow = totalEyes - 8;
    const others = state.players.filter((player) => player.id !== changedPlayerId).reverse();
    for (const player of others) {
      if (overflow <= 0) {
        break;
      }
      const removable = Math.min(player.eyes, overflow);
      player.eyes -= removable;
      overflow -= removable;
    }
    if (overflow > 0) {
      changedPlayer.eyes = Math.max(0, changedPlayer.eyes - overflow);
    }
  }

  totalEyes = state.players.reduce((sum, player) => sum + clampInt(player.eyes, 0, 8), 0);
  if (totalEyes < 8) {
    changedPlayer.eyes = Math.min(8, changedPlayer.eyes + (8 - totalEyes));
  }
}

function buildFightInput() {
  validationMessage.textContent = "";

  const players = state.players.map((player) => ({
    ...player,
    name: player.name.trim() || "Unnamed Player",
    eyes: clampInt(player.eyes, 0, 8),
    damage: Math.max(0, Number(player.damage) || 0),
    magicFind: Math.max(0, Number(player.magicFind) || 0),
    petLuck: Math.max(0, Number(player.petLuck) || 0),
  }));

  const totalEyes = players.reduce((sum, player) => sum + player.eyes, 0);
  if (totalEyes !== 8) {
    validationMessage.textContent = `Summoning Eyes の合計は 8 である必要があります。現在は ${totalEyes} です。`;
    return null;
  }

  return {
    players,
    recombEyes: clampInt(recombEyesInput.value, 0, 8),
    pricing: buildPricingInput(),
  };
}

function buildPricingInput() {
  const dragonPrices = Object.fromEntries(
    PRICE_DRAGON_ORDER.map((dragonKey) => [
      dragonKey,
      {
        fragment: readPriceInput(`price-${dragonKey}-fragment`),
        chestplate: readPriceInput(`price-${dragonKey}-chestplate`),
        leggings: readPriceInput(`price-${dragonKey}-leggings`),
        boots: readPriceInput(`price-${dragonKey}-boots`),
        helmet: readPriceInput(`price-${dragonKey}-helmet`),
      },
    ]),
  );

  return {
    eye: Math.max(0, Number(eyePriceInput.value) || 0),
    dragonHorn: Math.max(0, Number(priceDragonHornInput.value) || 0),
    dragonPetLegendary: Math.max(0, Number(priceLegendaryDragonPetInput.value) || 0),
    dragonPetEpic: Math.max(0, Number(priceEpicDragonPetInput.value) || 0),
    aotd: Math.max(0, Number(priceAotdInput.value) || 0),
    dragonPrices,
  };
}

function readPriceInput(id) {
  const input = document.getElementById(id);
  return Math.max(0, Number(input?.value) || 0);
}

function simulateFight(fight) {
  const dragon = selectDragonVariant(fight.recombEyes);
  const standings = [...fight.players].sort((a, b) => b.damage - a.damage);
  const firstDamage = standings[0]?.damage || 0;
  const results = standings.map((player, index) => {
    const weight = calculateDragonWeight(player, index, firstDamage);
    return resolveDrops({
      player,
      dragon,
      rank: index + 1,
      weight,
      pricing: fight.pricing,
    });
  });

  const totalCost = fight.players.reduce((sum, player) => sum + player.eyes * fight.pricing.eye, 0);
  const totalRevenue = results.reduce((sum, player) => sum + player.revenue, 0);

  return {
    dragon,
    players: results,
    totalCost,
    totalRevenue,
    totalProfit: totalRevenue - totalCost,
  };
}

function runBatchSimulation(fight, trials) {
  const dragonCounts = Object.fromEntries(DRAGON_VARIANTS.map((dragon) => [dragon.key, 0]));
  const overallStats = {
    totalWeight: 0,
    majorLootHits: 0,
    dropCounts: {},
    totalCost: 0,
    totalRevenue: 0,
  };

  const playerStats = fight.players.map((player) => ({
    playerId: player.id,
    playerName: player.name,
    totalWeight: 0,
    majorLootHits: 0,
    dropCounts: {},
    totalCost: player.eyes * fight.pricing.eye * trials,
    totalRevenue: 0,
  }));

  for (let index = 0; index < trials; index += 1) {
    const result = simulateFight(fight);
    dragonCounts[result.dragon.key] += 1;
    overallStats.totalCost += result.totalCost;
    overallStats.totalRevenue += result.totalRevenue;

    result.players.forEach((playerResult) => {
      overallStats.totalWeight += playerResult.weight;
      if (playerResult.majorLoot) {
        overallStats.majorLootHits += 1;
      }
      incrementDrop(overallStats.dropCounts, playerResult.majorLoot?.name);
      incrementDrop(overallStats.dropCounts, "Dragon Fragment", playerResult.otherDrops.dragon_fragment);
      incrementDrop(overallStats.dropCounts, "Enchanted Ender Pearl", playerResult.otherDrops.enchanted_ender_pearl);
      incrementDrop(overallStats.dropCounts, "Ender Pearl", playerResult.otherDrops.ender_pearl);
      if (playerResult.pearlescentDye) {
        incrementDrop(overallStats.dropCounts, "Pearlescent Dye");
      }

      const bucket = playerStats.find((entry) => entry.playerId === playerResult.playerId);
      if (!bucket) {
        return;
      }

      bucket.totalWeight += playerResult.weight;
      bucket.totalRevenue += playerResult.revenue;
      if (playerResult.majorLoot) {
        bucket.majorLootHits += 1;
      }
      incrementDrop(bucket.dropCounts, playerResult.majorLoot?.name);
      incrementDrop(bucket.dropCounts, "Dragon Fragment", playerResult.otherDrops.dragon_fragment);
      incrementDrop(bucket.dropCounts, "Enchanted Ender Pearl", playerResult.otherDrops.enchanted_ender_pearl);
      incrementDrop(bucket.dropCounts, "Ender Pearl", playerResult.otherDrops.ender_pearl);
      if (playerResult.pearlescentDye) {
        incrementDrop(bucket.dropCounts, "Pearlescent Dye");
      }
    });
  }

  return { dragonCounts, overallStats, playerStats };
}

function calculateDragonWeight(player, rankIndex, firstDamage) {
  const placementWeight = getPlacementWeight(rankIndex + 1, player.damage);
  const eyeWeight = player.eyes * 100;
  const damageRatioWeight = firstDamage > 0 ? 100 * (player.damage / firstDamage) : 0;
  return Math.floor(placementWeight + eyeWeight + damageRatioWeight);
}

function getPlacementWeight(rank, damage) {
  if (rank === 1) return 300;
  if (rank === 2) return 250;
  if (rank === 3) return 200;
  if (rank === 4) return 125;
  if (rank === 5) return 110;
  if (rank >= 6 && rank <= 8) return 100;
  if (rank >= 9 && rank <= 10) return 90;
  if (rank >= 11 && rank <= 12) return 80;
  if (rank >= 13 && rank <= 25) return 70;
  if (damage > 1) return 70;
  return 10;
}

function resolveDrops({ player, dragon, rank, weight, pricing }) {
  let remainingWeight = weight;
  let majorLoot = null;
  let majorLootChance = null;

  for (const entry of MAJOR_LOOT_TABLE) {
    if (remainingWeight < entry.weight) {
      continue;
    }
    if (entry.dragon && entry.dragon !== dragon.key) {
      continue;
    }
    if (entry.excludeDragon === dragon.key) {
      continue;
    }

    const chance = resolveDropChance(entry, player);
    if (Math.random() < chance) {
      majorLoot = entry;
      majorLootChance = chance;
      remainingWeight -= entry.weight;
      break;
    }
  }

  const otherDrops = convertWeightToDrops(remainingWeight);
  const pearlescentDyeBaseChance = dragon.key === "superior" ? 0.00002 : 0.00001;
  const pearlescentDyeChance = applyMagicFindToRareDrop(pearlescentDyeBaseChance, player.magicFind);
  const pearlescentDye = Math.random() < pearlescentDyeChance;
  const cost = player.eyes * pricing.eye;
  const revenue = calculateDropRevenue({
    dragon,
    majorLoot,
    otherDrops,
    pricing,
  });

  return {
    playerId: player.id,
    playerName: player.name,
    rank,
    eyes: player.eyes,
    damage: player.damage,
    weight,
    dragon,
    majorLoot,
    majorLootChance,
    otherDrops,
    remainingWeight,
    pearlescentDye,
    pearlescentDyeChance,
    cost,
    revenue,
    profit: revenue - cost,
  };
}

function calculateDropRevenue({ dragon, majorLoot, otherDrops, pricing }) {
  const dragonPrice = pricing.dragonPrices[dragon.key] || {};
  let revenue = (otherDrops.dragon_fragment || 0) * (dragonPrice.fragment || 0);

  if (!majorLoot) {
    return revenue;
  }

  if (majorLoot.id === "legendary_drag_pet") {
    revenue += pricing.dragonPetLegendary;
  } else if (majorLoot.id === "epic_drag_pet") {
    revenue += pricing.dragonPetEpic;
  } else if (majorLoot.id === "dragon_horn") {
    revenue += pricing.dragonHorn;
  } else if (majorLoot.id === "aspect_of_the_dragons") {
    revenue += pricing.aotd;
  } else if (majorLoot.id === "dragon_chestplate") {
    revenue += dragonPrice.chestplate || 0;
  } else if (majorLoot.id === "dragon_leggings") {
    revenue += dragonPrice.leggings || 0;
  } else if (majorLoot.id === "dragon_boots") {
    revenue += dragonPrice.boots || 0;
  } else if (majorLoot.id === "dragon_helmet") {
    revenue += dragonPrice.helmet || 0;
  }

  return revenue;
}

function resolveDropChance(entry, player) {
  let baseChance;
  if (entry.chance === "legendaryPet") {
    baseChance = player.eyes * 0.0001;
    return applyPetLuckToPetDrop(baseChance, player.magicFind, player.petLuck);
  }
  if (entry.chance === "epicPet") {
    baseChance = player.eyes * 0.0005;
    return applyPetLuckToPetDrop(baseChance, player.magicFind, player.petLuck);
  }
  if (entry.chance === "aotd") {
    baseChance = player.eyes * 0.03;
    return applyMagicFindToRareDrop(baseChance, player.magicFind);
  }
  if (entry.chance === "dragonClaw") {
    baseChance = player.eyes * 0.02;
    return applyMagicFindToRareDrop(baseChance, player.magicFind);
  }
  return entry.chance;
}

function applyMagicFindToRareDrop(baseChance, magicFind) {
  if (baseChance >= 0.05) {
    return baseChance;
  }
  return baseChance * (1 + magicFind / 100);
}

function applyPetLuckToPetDrop(baseChance, magicFind, petLuck) {
  return baseChance * (1 + (magicFind + petLuck) / 100);
}

function convertWeightToDrops(weight) {
  let remaining = weight;
  const drops = {
    dragon_fragment: 0,
    enchanted_ender_pearl: 0,
    ender_pearl: 0,
  };

  OTHER_DROP_RULES.forEach((rule) => {
    const count = Math.floor(remaining / rule.weight);
    drops[rule.id] = count;
    remaining -= count * rule.weight;
  });

  return drops;
}

function selectDragonVariant(recombEyes) {
  if (recombEyes >= 7) {
    return DRAGON_VARIANTS.find((variant) => variant.key === "superior");
  }

  const roll = Math.random() * 100;
  let cursor = 0;
  for (const dragon of DRAGON_VARIANTS) {
    cursor += dragon.chance;
    if (roll < cursor) {
      return dragon;
    }
  }
  return DRAGON_VARIANTS[DRAGON_VARIANTS.length - 1];
}

function renderSingleRun(result) {
  singleRunSummary.classList.remove("muted");
  singleRunSummary.innerHTML = `
    <div class="distribution-header">
      <strong>${result.dragon.name} Dragon</strong>
      <span class="pill">${formatNumber(result.dragon.hp)} HP</span>
    </div>
    <div class="stat-row"><span>Total Revenue</span><strong>${formatCoins(result.totalRevenue)}</strong></div>
    <div class="stat-row"><span>Total Cost</span><strong>${formatCoins(result.totalCost)}</strong></div>
    <div class="stat-row"><span>Total Profit</span><strong class="${result.totalProfit >= 0 ? "success" : ""}">${formatCoins(result.totalProfit)}</strong></div>
    <p>入力された preset damage をそのまま順位計算と Dragon Weight 計算に使っています。</p>
  `;

  singleRunPlayers.innerHTML = result.players
    .map((player) => {
      const majorText = player.majorLoot ? player.majorLoot.name : "なし";
      return `
        <article class="result-card">
          <div class="result-header">
            <h3>${escapeHtml(player.playerName)}</h3>
            <span class="pill">Rank #${player.rank}</span>
          </div>
          <div class="stat-row"><span>Eyes</span><strong>${player.eyes}</strong></div>
          <div class="stat-row"><span>Damage</span><strong>${formatNumber(player.damage)}</strong></div>
          <div class="stat-row"><span>Dragon Weight</span><strong>${formatNumber(player.weight)}</strong></div>
          <div class="stat-row"><span>Revenue</span><strong>${formatCoins(player.revenue)}</strong></div>
          <div class="stat-row"><span>Cost</span><strong>${formatCoins(player.cost)}</strong></div>
          <div class="stat-row"><span>Profit</span><strong class="${player.profit >= 0 ? "success" : ""}">${formatCoins(player.profit)}</strong></div>
          <div class="stat-row"><span>Major Loot</span><strong>${majorText}</strong></div>
          <div class="stat-row"><span>Major Loot Chance</span><strong>${player.majorLootChance ? formatPercent(player.majorLootChance) : "-"}</strong></div>
          <div class="stat-row"><span>Dragon Fragment</span><strong>${player.otherDrops.dragon_fragment}</strong></div>
          <div class="stat-row"><span>Enchanted Ender Pearl</span><strong>${player.otherDrops.enchanted_ender_pearl}</strong></div>
          <div class="stat-row"><span>Ender Pearl</span><strong>${player.otherDrops.ender_pearl}</strong></div>
          <div class="stat-row"><span>Pearlescent Dye</span><strong>${player.pearlescentDye ? "Drop" : "No Drop"} (${formatPercent(player.pearlescentDyeChance)})</strong></div>
        </article>
      `;
    })
    .join("");
}

function renderBatchSummary(result, trials) {
  batchSummary.classList.remove("muted");
  batchSummary.innerHTML = `
    <p><strong>${formatNumber(trials)}</strong> 回試行しました。入力済み damage を固定値として使い、利益とレアドロップ個数を集計しています。</p>
  `;

  const dragonCards = Object.entries(result.dragonCounts)
    .map(([key, count]) => {
      const dragon = DRAGON_VARIANTS.find((entry) => entry.key === key);
      return `
        <article class="distribution-card">
          <div class="distribution-header">
            <strong>${dragon.name}</strong>
            <span>${((count / trials) * 100).toFixed(2)}%</span>
          </div>
          <p>${formatNumber(count)} / ${formatNumber(trials)} fights</p>
        </article>
      `;
    })
    .join("");

  const overallCard = `
    <article class="distribution-card">
      <div class="distribution-header">
        <strong>Overall Drops</strong>
        <span class="${result.overallStats.majorLootHits ? "success" : ""}">Major total ${formatNumber(result.overallStats.majorLootHits)}</span>
      </div>
      <div class="stat-row"><span>Average Weight / Fight</span><strong>${(result.overallStats.totalWeight / trials).toFixed(2)}</strong></div>
      <div class="stat-row"><span>Average Revenue / Fight</span><strong>${formatCoins(result.overallStats.totalRevenue / trials)}</strong></div>
      <div class="stat-row"><span>Average Cost / Fight</span><strong>${formatCoins(result.overallStats.totalCost / trials)}</strong></div>
      <div class="stat-row"><span>Average Profit / Fight</span><strong class="${result.overallStats.totalRevenue >= result.overallStats.totalCost ? "success" : ""}">${formatCoins((result.overallStats.totalRevenue - result.overallStats.totalCost) / trials)}</strong></div>
      ${buildPrioritizedDropRows(result.overallStats.dropCounts)}
    </article>
  `;

  const playerCards = result.playerStats
    .map((player) => {
      return `
        <article class="distribution-card">
          <div class="distribution-header">
            <strong>${escapeHtml(player.playerName)}</strong>
            <span class="${player.majorLootHits ? "success" : ""}">Major rate ${((player.majorLootHits / trials) * 100).toFixed(2)}%</span>
          </div>
          <div class="stat-row"><span>Average Weight</span><strong>${(player.totalWeight / trials).toFixed(2)}</strong></div>
          <div class="stat-row"><span>Average Revenue</span><strong>${formatCoins(player.totalRevenue / trials)}</strong></div>
          <div class="stat-row"><span>Average Cost</span><strong>${formatCoins(player.totalCost / trials)}</strong></div>
          <div class="stat-row"><span>Average Profit</span><strong class="${player.totalRevenue >= player.totalCost ? "success" : ""}">${formatCoins((player.totalRevenue - player.totalCost) / trials)}</strong></div>
          ${buildPrioritizedDropRows(player.dropCounts)}
        </article>
      `;
    })
    .join("");

  batchDistribution.innerHTML = dragonCards + overallCard + playerCards;
}

function buildPrioritizedDropRows(dropCounts) {
  const rareDrops = RARE_DROP_DISPLAY_ORDER
    .filter((name) => (dropCounts[name] || 0) > 0)
    .map((name) => [name, dropCounts[name]]);

  const commonDrops = [
    ["Dragon Fragment", dropCounts["Dragon Fragment"] || 0],
    ["Enchanted Ender Pearl", dropCounts["Enchanted Ender Pearl"] || 0],
    ["Ender Pearl", dropCounts["Ender Pearl"] || 0],
  ].filter(([, count]) => count > 0);

  const rows = [...rareDrops, ...commonDrops]
    .map(([name, count]) => `<div class="stat-row"><span>${escapeHtml(name)}</span><strong>${formatNumber(count)}</strong></div>`)
    .join("");

  return rows || '<div class="stat-row"><span>Drops</span><strong>0</strong></div>';
}

function incrementDrop(bucket, name, amount = 1) {
  if (!name || amount <= 0) {
    return;
  }
  bucket[name] = (bucket[name] || 0) + amount;
}

function clampInt(value, min, max) {
  return Math.min(max, Math.max(min, Math.floor(Number(value) || 0)));
}

function formatNumber(value) {
  return new Intl.NumberFormat("ja-JP").format(value);
}

function formatPercent(value) {
  return `${(value * 100).toFixed(value < 0.01 ? 3 : 2)}%`;
}

function formatCoins(value) {
  const rounded = Math.round(value);
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${formatNumber(rounded)} coins`;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

resetPlayers();
renderPlayers();
renderPriceTable();
