const { sequelize, CompanyProfile, CompanyMember } = require("../models");
const { COMPANY_ROLES, VERIFICATION_STATUSES } = require("../utils/constants");

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function migrate() {
  try {
    await sequelize.authenticate();
    console.log("✅ Connecté à la base pour la migration Phase 11.");

    const companies = await CompanyProfile.findAll();
    console.log(`Traitement de ${companies.length} entreprises existantes...`);

    for (const c of companies) {
      // 1. Slug
      if (!c.slug) {
        let base = slugify(c.name || "entreprise");
        let candidate = base;
        let counter = 1;
        while (await CompanyProfile.findOne({ where: { slug: candidate } })) {
          candidate = `${base}-${counter++}`;
        }
        c.slug = candidate;
      }

      // 2. Status
      if (!c.verificationStatus) {
        c.verificationStatus = VERIFICATION_STATUSES.UNVERIFIED;
      }

      await c.save();

      // 3. Ensure OWNER member exists
      if (c.userId) {
        await CompanyMember.findOrCreate({
          where: { companyId: c.id, userId: c.userId },
          defaults: {
            companyId: c.id,
            userId: c.userId,
            role: COMPANY_ROLES.OWNER,
            isActive: true,
          },
        });
      }
    }

    console.log("✅ Migration des entreprises terminée avec succès !");
    process.exit(0);
  } catch (err) {
    console.error("❌ Erreur pendant la migration des entreprises:", err);
    process.exit(1);
  }
}

migrate();
