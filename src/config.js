const { ChannelType, PermissionFlagsBits } = require('discord.js');

const roleDefinitions = [
  {
    name: 'Admin',
    color: 0xE74C3C,
    permissions: [PermissionFlagsBits.Administrator]
  },
  {
    name: 'Moderator',
    color: 0x3498DB,
    permissions: [
      PermissionFlagsBits.ViewChannel,
      PermissionFlagsBits.SendMessages,
      PermissionFlagsBits.ManageMessages,
      PermissionFlagsBits.ModerateMembers
    ]
  },
  {
    name: 'VIP',
    color: 0xF1C40F,
    permissions: [PermissionFlagsBits.ViewChannel]
  },
  {
    name: 'Member',
    color: 0x2ECC71,
    permissions: [PermissionFlagsBits.ViewChannel]
  }
];

const groups = {
  start: {
    name: '📌・START HERE',
    channels: [
      '👋・welcome',
      '📜・rules',
      '📢・announcements',
      '🎭・roles'
    ]
  },
  community: {
    name: '💬・COMMUNITY',
    channels: [
      '💬・general',
      '📸・media',
      '❓・questions',
      '🤖・bot-commands'
    ]
  },
  pokemon: {
    name: '⚡・POKÉMON',
    channels: [
      '🐾・pokemon-chat',
      '✨・shiny-hunt',
      '⚔️・battle-team',
      '📚・pokedex'
    ]
  },
  trading: {
    name: '💰・TRADING',
    channels: [
      '🏷️・marketplace',
      '🔨・auction',
      '🤝・trade-chat'
    ]
  },
  economy: {
    name: '🪙・POKÉCOIN',
    channels: [
      '💳・coin-balance',
      '📜・coin-transactions',
      '🎁・daily-rewards'
    ]
  },
  events: {
    name: '🎉・EVENTS',
    channels: [
      '📅・event-info',
      '🏆・event-results',
      '🎁・giveaways'
    ]
  },
  staff: {
    name: '🛡️・STAFF ONLY',
    private: true,
    channels: [
      '🔒・staff-chat',
      '📝・staff-logs',
      '🚨・reports'
    ]
  },
  voice: {
    name: '🔊・VOICE',
    channels: [
      '🎙️・General Voice',
      '🎮・Gaming Room',
      '🔇・AFK'
    ],
    type: ChannelType.GuildVoice
  }
};

function categoryOverwrites(guild, isPrivate) {
  const overwrites = [{
    id: guild.roles.everyone.id,
    deny: isPrivate ? [PermissionFlagsBits.ViewChannel] : []
  }];

  if (isPrivate) {
    for (const role of guild.roles.cache.values()) {
      if (['Admin', 'Moderator'].includes(role.name)) {
        overwrites.push({
          id: role.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory
          ]
        });
      }
    }
  }

  return overwrites;
}

module.exports = {
  groups,
  roleDefinitions,
  categoryOverwrites
};
