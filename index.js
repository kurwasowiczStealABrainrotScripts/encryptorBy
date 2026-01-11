const { 
    Client, 
    GatewayIntentBits, 
    SlashCommandBuilder, 
    REST, 
    Routes 
} = require("discord.js");

const TOKEN = process.env.BOT_TOKEN; // Bot token (set later in hosting)
const KEY = process.env.KEY; // Encryption key (same as your Lua decrypt key)
const CLIENT_ID = process.env.CLIENT_ID; // Discord app ID

// XOR + hex encryption
function encrypt(text, key) {
    let out = "";
    for (let i = 0; i < text.length; i++) {
        const c = text.charCodeAt(i) ^ key.charCodeAt(i % key.length);
        out += c.toString(16).padStart(2, "0");
    }
    return out;
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once("ready", async () => {
    console.log(`Logged in as ${client.user.tag}`);

    // Register slash command
    const command = new SlashCommandBuilder()
        .setName("encrypt")
        .setDescription("Encrypt a Discord webhook")
        .addStringOption(opt =>
            opt.setName("webhook")
               .setDescription("Webhook URL")
               .setRequired(true)
        );

    const rest = new REST({ version: "10" }).setToken(TOKEN);
    await rest.put(
        Routes.applicationCommands(CLIENT_ID),
        { body: [command.toJSON()] }
    );

    console.log("Slash command registered");
});

client.on("interactionCreate", interaction => {
    if (!interaction.isChatInputCommand()) return;
    if (interaction.commandName !== "encrypt") return;

    const webhook = interaction.options.getString("webhook");
    const encrypted = encrypt(webhook, KEY);

    interaction.reply({ content: "```" + encrypted + "```", ephemeral: true });
});

client.login(TOKEN);