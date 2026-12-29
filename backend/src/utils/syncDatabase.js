// Lancer avec : npm run db:migrate
// Crée les tables manquantes et ajoute les colonnes manquantes, sans toucher au
// reste (sync({ alter: true }) ajoutait un index en double à chaque exécution sur MySQL).
// Un changement de type ou une suppression de colonne demandera une vraie migration.
const { sequelize } = require("../models");

async function main() {
  try {
    await sequelize.authenticate();
    console.log("✅ Connected to the database.");

    await sequelize.sync();

    const queryInterface = sequelize.getQueryInterface();
    for (const model of Object.values(sequelize.models)) {
      const table = model.getTableName();
      const columns = await queryInterface.describeTable(table);
      for (const attribute of Object.values(model.getAttributes())) {
        if (attribute.type.key === "VIRTUAL" || columns[attribute.field]) continue;
        await queryInterface.addColumn(table, attribute.field, attribute);
        console.log(`   + ${table}.${attribute.field}`);
      }
    }
    console.log("✅ All tables synchronized successfully.");

    process.exit(0);
  } catch (err) {
    console.error("❌ Failed to synchronize the database:", err.message);
    process.exit(1);
  }
}

main();
