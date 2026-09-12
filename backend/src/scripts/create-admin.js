const { sequelize, User } = require("../models");
const { hashPassword } = require("../utils/password");
const { ROLES } = require("../utils/constants");

function fail(message) {
  console.error(`❌ ${message}`);
  process.exitCode = 1;
}

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    fail("ADMIN_EMAIL et ADMIN_PASSWORD doivent être définies dans l'environnement.");
    return;
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    fail("ADMIN_EMAIL doit être une adresse email valide.");
    return;
  }

  if (password.length < 8) {
    fail("ADMIN_PASSWORD doit contenir au moins 8 caractères.");
    return;
  }

  await sequelize.authenticate();

  const existing = await User.findOne({ where: { email }, attributes: ["id", "email", "role"] });
  if (existing) {
    console.log(`ℹ️ Un compte existe déjà pour ${existing.email} (rôle: ${existing.role}). Aucun doublon créé.`);
    return;
  }

  const passwordHash = await hashPassword(password);
  await User.create({ email, passwordHash, role: ROLES.ADMIN });
  console.log(`✅ Compte ADMIN de développement créé pour ${email}.`);
}

main()
  .catch((error) => {
    fail(error.message);
  })
  .finally(async () => {
    await sequelize.close();
  });