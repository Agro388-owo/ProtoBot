const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'advent.json');
const TEMP_FILE = path.join(DATA_DIR, 'advent.json.tmp');

const CALENDAR_DAYS = {
  1: { title: 'Day 1 — First Frost', reward: 100, text: 'The December counter is online. Grab a warm drink and claim your opening stash.' },
  2: { title: 'Day 2 — Winter Sparks', reward: 120, text: 'Static in the cold air—ProtoBot found a small cache of credits.' },
  3: { title: 'Day 3 — Lantern Light', reward: 120, text: 'A quiet glow over the snowfields.' },
  4: { title: 'Day 4 — Frostbite Cache', reward: 150, text: 'Sealed supply crate recovered from the perimeter.' },
  5: { title: 'Day 5 — Signal Boost', reward: 150, text: 'Relay antennas tuned for winter broadcasts.' },
  6: { title: 'Day 6 — Crystal Core', reward: 175, text: 'A clean, high-purity shard for your stash.' },
  7: { title: 'Day 7 — Week One Drop', reward: 200, text: 'First week complete—bonus credits unlocked.' },
  8: { title: 'Day 8 — Silent Drift', reward: 150, text: 'Fresh snow covers the tracks outside.' },
  9: { title: 'Day 9 — Amber Embers', reward: 175, text: 'A warm pocket of heat against the chill.' },
  10: { title: 'Day 10 — Double Digit Stash', reward: 220, text: 'Ten days in—here is an extra haul.' },
  11: { title: 'Day 11 — Iron & Ice', reward: 175, text: 'Cold metal holds its edge.' },
  12: { title: 'Day 12 — Mid-Month Surge', reward: 220, text: 'Power draw spikes across the grid.' },
  13: { title: 'Day 13 — Lucky Thirteenth', reward: 250, text: 'Odds look good today.' },
  14: { title: 'Day 14 — Week Two Drop', reward: 250, text: 'Two weeks down—steady progress.' },
  15: { title: 'Day 15 — Halfway Mark', reward: 275, text: 'Past the middle mark—the countdown is on.' },
  16: { title: 'Day 16 — Starlight Relay', reward: 200, text: 'Clear skies over the ridge.' },
  17: { title: 'Day 17 — Deep Freeze', reward: 220, text: 'Sub-zero readings across every sensor.' },
  18: { title: 'Day 18 — Gold Trim', reward: 275, text: 'A gilded token turns up in the vault.' },
  19: { title: 'Day 19 — Long Night', reward: 220, text: 'Longest shadows of the season.' },
  20: { title: 'Day 20 — Final Stretch', reward: 300, text: 'Four doors left until Christmas Eve.' },
  21: { title: 'Day 21 — Solstice Light', reward: 350, text: 'The winter solstice brings a big stash boost.' },
  22: { title: 'Day 22 — Heavy Snowfall', reward: 350, text: 'Everything muffled under a thick white blanket.' },
  23: { title: 'Day 23 — Christmas Eve Eve', reward: 500, text: 'One day left! Emergency reserves opened for the season.' },
  24: { title: 'Day 24 — Christmas Eve Finale', reward: 1000, text: 'Šťastné a veselé! The grand jackpot and final Advent door are unlocked!' },
};

// Serialize read-modify-write operations in-process to avoid race conditions
let queue = Promise.resolve();

function runSerialized(fn) {
  const next = queue.then(fn, fn);
  queue = next.catch(() => {});
  return next;
}

function loadState() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '{}', 'utf8');
    return {};
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function saveState(state) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(TEMP_FILE, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(TEMP_FILE, DATA_FILE);
}

function getCalendarStatus(now = new Date()) {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth(); // 0 = Jan, 11 = Dec
  const day = now.getUTCDate();

  if (month < 11) {
    return { status: 'BEFORE', unlockedDay: 0, year };
  }
  if (month === 11 && day <= 24) {
    return { status: 'ACTIVE', unlockedDay: day, year };
  }
  return { status: 'ENDED', unlockedDay: 24, year };
}

function claimSingleDay({ year, guildId, day, userId }) {
  return runSerialized(() => {
    const state = loadState();
    state[year] ??= {};
    state[year][guildId] ??= {};
    state[year][guildId][day] ??= [];

    const claimedUsers = state[year][guildId][day];
    if (claimedUsers.includes(userId)) {
      return { alreadyClaimed: true, entry: CALENDAR_DAYS[day] };
    }

    claimedUsers.push(userId);
    saveState(state);
    return { alreadyClaimed: false, entry: CALENDAR_DAYS[day] };
  });
}

function claimAllUnlocked({ year, guildId, unlockedDay, userId }) {
  return runSerialized(() => {
    const state = loadState();
    state[year] ??= {};
    state[year][guildId] ??= {};

    const newlyClaimedDays = [];
    let totalReward = 0;

    for (let d = 1; d <= unlockedDay; d++) {
      state[year][guildId][d] ??= [];
      if (!state[year][guildId][d].includes(userId)) {
        state[year][guildId][d].push(userId);
        newlyClaimedDays.push(d);
        totalReward += CALENDAR_DAYS[d].reward;
      }
    }

    if (newlyClaimedDays.length > 0) {
      saveState(state);
    }

    return { newlyClaimedDays, totalReward };
  });
}

module.exports = {
  CALENDAR_DAYS,
  getCalendarStatus,
  claimSingleDay,
  claimAllUnlocked,
};
