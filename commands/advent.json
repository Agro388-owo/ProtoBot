const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'advent.json');

// Customized for 24 days ending on Christmas Eve (Dec 24)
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

/**
 * Calculates current status strictly using UTC (International Time):
 * - BEFORE: Before Dec 1st 00:00 UTC
 * - ACTIVE: Dec 1st 00:00 UTC to Dec 24th 23:59 UTC
 * - ENDED: Dec 25th 00:00 UTC onwards (Calendar turns OFF)
 */
function getCalendarStatus(now = new Date()) {
  const month = now.getUTCMonth(); // 0 = Jan, 11 = Dec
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
    .setName('advent')
    .setDescription('Open an Advent Calendar door (Dec 1–24, resets at 00:00 UTC)')
    .addIntegerOption((option) =>
      option
        .setName('day')
        .setDescription('Calendar day (1-24). Defaults to current day in UTC.')
        .setMinValue(1)
        .setMaxValue(24)
        .setRequired(false)
    ),

  async execute(interaction) {
    const { status, unlockedDay } = getCalendarStatus();

    // 1. Calendar hasn't started yet
    if (status === 'BEFORE') {
      return interaction.reply({
        content: '🎄 The Advent Calendar is locked! It opens on **December 1st at 00:00 UTC** (International Time).',
        ephemeral: true,
      });
    }

    // 2. Calendar is OFF (Season ended Dec 25 00:00 UTC)
    if (status === 'ENDED') {
      return interaction.reply({
        content: '🎅 The Advent Calendar season has ended! (Off as of December 25th, 00:00 UTC). See you next year!',
        ephemeral: true,
      });
    }

    const requestedDay = interaction.options.getInteger('day') ?? unlockedDay;

    // 3. User attempts to open a future locked door
    if (requestedDay > unlockedDay) {
      return interaction.reply({
        content: `🔒 Day **${requestedDay}** is still locked. Doors unlock daily at **00:00 UTC** (Current unlocked day: **Day ${unlockedDay}**).`,
        ephemeral: true,
      });
    }

    const guildId = interaction.guildId ?? 'dm';
    const userId = interaction.user.id;
    const state = loadState();

    state[guildId] ??= {};
    state[guildId][requestedDay] ??= [];

    const claimedUsers = state[guildId][requestedDay];
    if (claimedUsers.includes(userId)) {
      return interaction.reply({
        content: `❌ You have already claimed **Day ${requestedDay}** in this server!`,
        ephemeral: true,
      });
    }

    claimedUsers.push(userId);
    saveState(state);

    const entry = CALENDAR_DAYS[requestedDay];

    const embed = new EmbedBuilder()
      .setColor('#ff0000')
      .setTitle(entry.title)
      .setDescription(`${entry.text}\n\n**Reward:** +${entry.reward} credits`)
      .setFooter({ 
        text: `Advent Calendar • Day ${requestedDay} of 24 • Unlocked up to Day ${unlockedDay} (UTC)` 
      })
      .setTimestamp();

    return interaction.reply({ embeds: [embed] });
  },
};
