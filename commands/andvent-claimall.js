const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { CALENDAR_DAYS, getCalendarStatus, claimAllUnlocked } = require('../utils/adventStore');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('advent-claimall')
    .setDescription('Claim all unlocked Advent Calendar doors you have missed'),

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

    const guildId = interaction.guildId ?? 'dm';
    const userId = interaction.user.id;

    const { newlyClaimedDays, totalReward } = await claimAllUnlocked({
      year,
      guildId,
      unlockedDay,
      userId,
    });

    if (newlyClaimedDays.length === 0) {
      return interaction.reply({
        content: `✅ You have already claimed all unlocked doors up to **Day ${unlockedDay}**!`,
        ephemeral: true,
      });
    }

    // TODO: Add your economy/credit-adding logic here using `totalReward`

    const dayList = newlyClaimedDays
      .map((d) => `**Day ${d}** (+${CALENDAR_DAYS[d].reward})`)
      .join('\n');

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
