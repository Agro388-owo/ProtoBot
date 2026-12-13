const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'advent.json');

const CALENDAR_DAYS = {
  1: { title: 'Day 1 — First Frost', reward: 100 },
  2: { title: 'Day 2 — Winter Sparks', reward: 120 },
  3: { title: 'Day 3 — Lantern Light', reward: 120 },
  4: { title: 'Day 4 — Frostbite Cache', reward: 150 },
  5: { title: 'Day 5 — Signal Boost', reward: 150 },
  6: { title: 'Day 6 — Crystal Core', reward: 175 },
  7: { title: 'Day 7 — Week One Drop', reward: 200 },
  8: { title: 'Day 8 — Silent Drift', reward: 150 },
  9: { title: 'Day 9 — Amber Embers', reward: 175 },
  10: { title: 'Day 10 — Double Digit Stash', reward: 220 },
  11: { title: 'Day 11 — Iron & Ice', reward: 175 },
  12: { title: 'Day 12 — Mid-Month Surge', reward: 220 },
  13: { title: 'Day 13 — Lucky Thirteenth', reward: 250 },
  14: { title: 'Day 14 — Week Two Drop', reward: 250 },
  15: { title: 'Day 15 — Halfway Mark', reward: 275 },
  16: { title: 'Day 16 — Starlight Relay', reward: 200 },
  17: { title: 'Day 17 — Deep Freeze', reward: 220 },
  18: { title: 'Day 18 — Gold Trim', reward: 275 },
  19: { title: 'Day 19 — Long Night', reward: 220 },
  20: { title: 'Day 20 — Final Stretch', reward: 300 },
  21: { title: 'Day 21 — Solstice Light', reward: 350 },
  22: { title: 'Day 22 — Heavy Snowfall', reward: 350 },
  23: { title: 'Day 23 — Christmas Eve Eve', reward: 500 },
  24: { title: 'Day 24 — Christmas Eve Finale', reward: 1000 },
};

function loadState() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({}, null, 2));
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function saveState(state) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2));
}

function getCalendarStatus(now = new Date()) {
  const month = now.getUTCMonth();
  const day = now.getUTCDate();

  if (month < 11) {
    return { status: 'BEFORE', unlockedDay: 0 };
  }
  if (month === 11 && day <= 24) {
    return { status: 'ACTIVE', unlockedDay: day };
  }
  return { status: 'ENDED', unlockedDay: 24 };
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('advent-claimall')
    .setDescription('Claim all unlocked Advent Calendar doors you have missed'),

  async execute(interaction) {
    const { status, unlockedDay } = getCalendarStatus();

    if (status === 'BEFORE') {
      return interaction.reply({
        content: '🎄 The Advent Calendar is locked! It opens on **December 1st at 00:00 UTC** (International Time).',
        ephemeral: true,
      });
    }

    if (status === 'ENDED') {
      return interaction.reply({
        content: '🎅 The Advent Calendar season has ended! (Off as of December 25th, 00:00 UTC). See you next year!',
        ephemeral: true,
      });
    }

    const guildId = interaction.guildId ?? 'dm';
    const userId = interaction.user.id;
    const state = loadState();
    state[guildId] ??= {};

    const newlyClaimedDays = [];
    let totalReward = 0;

    for (let d = 1; d <= unlockedDay; d++) {
      state[guildId][d] ??= [];
      if (!state[guildId][d].includes(userId)) {
        state[guildId][d].push(userId);
        newlyClaimedDays.push(d);
        totalReward += CALENDAR_DAYS[d].reward;
      }
    }

    if (newlyClaimedDays.length === 0) {
      return interaction.reply({
        content: `✅ You have already claimed all unlocked doors up to **Day ${unlockedDay}**!`,
        ephemeral: true,
      });
    }

    saveState(state);

    // TODO: Add your economy/credit-adding logic here using `totalReward`

    const dayList = newlyClaimedDays.map((d) => `**Day ${d}** (+${CALENDAR_DAYS[d].reward})`).join('\n');

    const embed = new EmbedBuilder()
      .setColor('#00aa00')
      .setTitle('🎄 Advent Calendar — Bulk Claim!')
      .setDescription(
        `You opened **${newlyClaimedDays.length}** missed door${newlyClaimedDays.length > 1 ? 's' : ''}!\n\n` +
        `${dayList}\n\n` +
        `**Total Reward:** +${totalReward} credits`
      )
      .setFooter({
        text: `Advent Calendar • Unlocked up to Day ${unlockedDay} of 24 (UTC)`,
      })
      .setTimestamp();

    return interaction.reply({ embeds: [embed] });
  },
};
