const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { CALENDAR_DAYS, getCalendarStatus, claimSingleDay } = require('../utils/adventStore');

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
    const { status, unlockedDay, year } = getCalendarStatus();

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

    const requestedDay = interaction.options.getInteger('day') ?? unlockedDay;

    if (requestedDay > unlockedDay) {
      return interaction.reply({
        content: `🔒 Day **${requestedDay}** is still locked. Doors unlock daily at **00:00 UTC** (Current unlocked day: **Day ${unlockedDay}**).`,
        ephemeral: true,
      });
    }

    const guildId = interaction.guildId ?? 'dm';
    const userId = interaction.user.id;

    const { alreadyClaimed, entry } = await claimSingleDay({
      year,
      guildId,
      day: requestedDay,
      userId,
    });

    if (alreadyClaimed) {
      return interaction.reply({
        content: `❌ You have already claimed **Day ${requestedDay}** in this server!`,
        ephemeral: true,
      });
    }

    // TODO: Add your economy/credit-adding logic here using `entry.reward`

    const embed = new EmbedBuilder()
      .setColor('#ff0000')
      .setTitle(entry.title)
      .setDescription(`${entry.text}\n\n**Reward:** +${entry.reward} credits`)
      .setFooter({
        text: `Advent Calendar • Day ${requestedDay} of 24 • Unlocked up to Day ${unlockedDay} (UTC)`,
      })
      .setTimestamp();

    return interaction.reply({ embeds: [embed] });
  },
};
