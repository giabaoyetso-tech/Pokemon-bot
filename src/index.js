require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  Events,
  ChannelType,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');

const {
  groups,
  roleDefinitions,
  categoryOverwrites
} = require('./config');

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const labels = {
  start: '📌 Start Here',
  community: '💬 Community',
  pokemon: '⚡ Pokémon',
  trading: '💰 Trading',
  economy: '🪙 PokéCoin',
  events: '🎉 Events',
  staff: '🛡️ Staff',
  voice: '🔊 Voice'
};

async function createRoles(guild) {
  for (const role of roleDefinitions) {
    if (!guild.roles.cache.find(r => r.name === role.name)) {
      await guild.roles.create({
        name: role.name,
        color: role.color,
        permissions: role.permissions
      });
    }
  }
}

async function createGroup(guild, key) {
  const group = groups[key];

  let category = guild.channels.cache.find(
    c => c.type === ChannelType.GuildCategory &&
    c.name === group.name
  );

  if (!category) {
    category = await guild.channels.create({
      name: group.name,
      type: ChannelType.GuildCategory,
      permissionOverwrites: categoryOverwrites(
        guild,
        Boolean(group.private)
      )
    });
  }

  let created = 0;
  let skipped = 0;

  for (const name of group.channels) {
    const existing = guild.channels.cache.find(
      c => c.name === name &&
      c.parentId === category.id
    );

    if (existing) {
      skipped++;
      continue;
    }

    await guild.channels.create({
      name,
      type: group.type || ChannelType.GuildText,
      parent: category.id,
      permissionOverwrites: group.private
        ? categoryOverwrites(guild, true)
        : undefined
    });

    created++;
  }

  return { name: labels[key], created, skipped };
}

async function setup(guild, keys) {
  await guild.roles.fetch();
  await createRoles(guild);

  const results = [];

  for (const key of keys) {
    results.push(await createGroup(guild, key));
  }

  return results;
}

function makeEmbed(results) {
  const embed = new EmbedBuilder()
    .setColor(0x5865F2)
    .setTitle('✅ Pokémon Server Setup');

  for (const item of results) {
    embed.addFields({
      name: item.name,
      value: `Tạo mới: ${item.created} | Đã có: ${item.skipped}`
    });
  }

  return embed;
}

function makePanel() {
  const embed = new EmbedBuilder()
    .setColor(0x5865F2)
    .setTitle('⚙️ Pokémon Setup Panel')
    .setDescription(
      'Chọn nhóm kênh muốn tạo.\n' +
      'Bot sẽ tự bỏ qua các kênh đã tồn tại.'
    );

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('setup:start')
      .setLabel('Start Here')
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId('setup:community')
      .setLabel('Community')
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId('setup:pokemon')
      .setLabel('Pokémon')
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId('setup:trading')
      .setLabel('Trading')
      .setStyle(ButtonStyle.Primary)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('setup:economy')
      .setLabel('PokéCoin')
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId('setup:events')
      .setLabel('Events')
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId('setup:staff')
      .setLabel('Staff')
      .setStyle(ButtonStyle.Secondary),

    new ButtonBuilder()
      .setCustomId('setup:voice')
      .setLabel('Voice')
      .setStyle(ButtonStyle.Secondary)
  );

  const row3 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('setup:all')
      .setLabel('TẠO TẤT CẢ')
      .setStyle(ButtonStyle.Success)
  );

  return {
    embeds: [embed],
    components: [row1, row2, row3]
  };
}

client.once(Events.ClientReady, bot => {
  console.log(`Bot online: ${bot.user.tag}`);
});

client.on(Events.InteractionCreate, async interaction => {
  try {
    if (
      !interaction.memberPermissions?.has(
        PermissionFlagsBits.Administrator
      )
    ) {
      return;
    }

    if (interaction.isChatInputCommand()) {
      if (interaction.commandName === 'panel') {
        return interaction.reply({
          ...makePanel(),
          ephemeral: true
        });
      }

      if (interaction.commandName === 'setup') {
        await interaction.deferReply({ ephemeral: true });

        const results = await setup(
          interaction.guild,
          Object.keys(groups)
        );

        return interaction.editReply({
          embeds: [makeEmbed(results)]
        });
      }
    }

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('setup:')
    ) {
      await interaction.deferReply({ ephemeral: true });

      const key = interaction.customId.split(':')[1];

      const results = await setup(
        interaction.guild,
        key === 'all' ? Object.keys(groups) : [key]
      );

      return interaction.editReply({
        embeds: [makeEmbed(results)]
      });
    }
  } catch (error) {
    console.error(error);

    const message = 'Có lỗi! Hãy kiểm tra quyền của bot.';
    if (interaction.deferred) {
      await interaction.editReply({ content: message });
    } else {
      await interaction.reply({
        content: message,
        ephemeral: true
      }).catch(() => {});
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
