require('dotenv').config();

const {
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits
} = require('discord.js');

const commands = [
  new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Tạo toàn bộ cấu trúc server Pokémon')
    .setDefaultMemberPermissions(
      PermissionFlagsBits.Administrator
    ),

  new SlashCommandBuilder()
    .setName('panel')
    .setDescription('Mở bảng điều khiển tạo kênh')
    .setDefaultMemberPermissions(
      PermissionFlagsBits.Administrator
    )
].map(command => command.toJSON());

async function deploy() {
  const rest = new REST({ version: '10' })
    .setToken(process.env.DISCORD_TOKEN);

  const CLIENT_ID = '1586608306036805714';

const route = process.env.GUILD_ID
  ? Routes.applicationGuildCommands(
      CLIENT_ID,
      process.env.GUILD_ID
    )
  : Routes.applicationCommands(
      CLIENT_ID
    );

  await rest.put(route, { body: commands });

  console.log('Slash commands deployed successfully!');
}

deploy().catch(console.error);
