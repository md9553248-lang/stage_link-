/**
 * Phase 10 — Seed Data: Domains, Specializations, Skills
 *
 * Run with: node src/seeders/domainSeeder.js
 *
 * Safe to re-run — uses findOrCreate so it never duplicates.
 * Existing data is preserved.
 */

const { sequelize, Domain, Specialization, Skill } = require("../models");

// ─── 18 Domains ──────────────────────────────────────────────────────────────
const DOMAINS = [
  { name: "Informatique & Numérique", slug: "informatique-numerique", icon: "💻", description: "Développement, réseaux, cybersécurité, data science, intelligence artificielle.", displayOrder: 1 },
  { name: "Finance & Comptabilité", slug: "finance-comptabilite", icon: "💰", description: "Comptabilité, audit, finance d'entreprise, analyse financière.", displayOrder: 2 },
  { name: "Gestion & Commerce", slug: "gestion-commerce", icon: "📊", description: "Management, commerce, vente, ressources humaines, administration.", displayOrder: 3 },
  { name: "Marketing & Communication", slug: "marketing-communication", icon: "📣", description: "Marketing digital, communication, relations publiques, stratégie de marque.", displayOrder: 4 },
  { name: "Droit & Sciences Juridiques", slug: "droit-sciences-juridiques", icon: "⚖️", description: "Droit des affaires, droit du travail, droit civil, sciences politiques.", displayOrder: 5 },
  { name: "Santé & Médecine", slug: "sante-medecine", icon: "🏥", description: "Médecine, soins infirmiers, pharmacie, santé publique.", displayOrder: 6 },
  { name: "Agriculture & Agronomie", slug: "agriculture-agronomie", icon: "🌾", description: "Agronomie, élevage, agroalimentaire, développement rural.", displayOrder: 7 },
  { name: "BTP & Génie Civil", slug: "btp-genie-civil", icon: "🏗️", description: "Bâtiment, travaux publics, architecture, génie civil, urbanisme.", displayOrder: 8 },
  { name: "Génie Industriel", slug: "genie-industriel", icon: "⚙️", description: "Mécanique, électrotechnique, automatisme, production industrielle.", displayOrder: 9 },
  { name: "Éducation & Formation", slug: "education-formation", icon: "🎓", description: "Enseignement, formation professionnelle, pédagogie, orientation.", displayOrder: 10 },
  { name: "Logistique & Transport", slug: "logistique-transport", icon: "🚚", description: "Supply chain, logistique, transport, gestion des stocks.", displayOrder: 11 },
  { name: "Design & Création", slug: "design-creation", icon: "🎨", description: "Design graphique, UI/UX, mode, arts visuels, multimédia.", displayOrder: 12 },
  { name: "Sciences & Recherche", slug: "sciences-recherche", icon: "🔬", description: "Chimie, biologie, physique, mathématiques appliquées, recherche.", displayOrder: 13 },
  { name: "Environnement & Développement Durable", slug: "environnement-developpement-durable", icon: "🌱", description: "Écologie, gestion environnementale, énergies renouvelables, RSE.", displayOrder: 14 },
  { name: "Administration & Services Publics", slug: "administration-services-publics", icon: "🏛️", description: "Administration publique, collectivités, diplomatie, ONG.", displayOrder: 15 },
  { name: "Hôtellerie & Tourisme", slug: "hotellerie-tourisme", icon: "🏨", description: "Hôtellerie, restauration, tourisme, événementiel.", displayOrder: 16 },
  { name: "Énergie & Électricité", slug: "energie-electricite", icon: "⚡", description: "Électricité, énergies renouvelables, pétrole et gaz, électrotechnique.", displayOrder: 17 },
  { name: "Autre", slug: "autre", icon: "📁", description: "Tout autre domaine professionnel.", displayOrder: 18 },
];

// ─── Specializations by domain slug ──────────────────────────────────────────
const SPECIALIZATIONS_BY_DOMAIN = {
  "informatique-numerique": [
    { name: "Développement Web", slug: "developpement-web", displayOrder: 1 },
    { name: "Développement Mobile", slug: "developpement-mobile", displayOrder: 2 },
    { name: "Data Science & IA", slug: "data-science-ia", displayOrder: 3 },
    { name: "Cybersécurité", slug: "cybersecurite", displayOrder: 4 },
    { name: "Réseaux & Systèmes", slug: "reseaux-systemes", displayOrder: 5 },
    { name: "Cloud & DevOps", slug: "cloud-devops", displayOrder: 6 },
    { name: "Génie Logiciel", slug: "genie-logiciel", displayOrder: 7 },
    { name: "Support & Administration SI", slug: "support-administration-si", displayOrder: 8 },
  ],
  "finance-comptabilite": [
    { name: "Comptabilité Générale", slug: "comptabilite-generale", displayOrder: 1 },
    { name: "Audit & Contrôle de Gestion", slug: "audit-controle-gestion", displayOrder: 2 },
    { name: "Finance d'Entreprise", slug: "finance-entreprise", displayOrder: 3 },
    { name: "Banque & Assurance", slug: "banque-assurance", displayOrder: 4 },
    { name: "Fiscalité", slug: "fiscalite", displayOrder: 5 },
    { name: "Analyse Financière", slug: "analyse-financiere", displayOrder: 6 },
  ],
  "gestion-commerce": [
    { name: "Management & Gestion", slug: "management-gestion", displayOrder: 1 },
    { name: "Commerce & Vente", slug: "commerce-vente", displayOrder: 2 },
    { name: "Ressources Humaines", slug: "ressources-humaines", displayOrder: 3 },
    { name: "Administration des Affaires", slug: "administration-affaires", displayOrder: 4 },
    { name: "Entrepreneuriat", slug: "entrepreneuriat", displayOrder: 5 },
    { name: "Supply Chain Management", slug: "supply-chain-management", displayOrder: 6 },
  ],
  "marketing-communication": [
    { name: "Marketing Digital", slug: "marketing-digital", displayOrder: 1 },
    { name: "Communication d'Entreprise", slug: "communication-entreprise", displayOrder: 2 },
    { name: "Relations Publiques", slug: "relations-publiques", displayOrder: 3 },
    { name: "Publicité & Média", slug: "publicite-media", displayOrder: 4 },
    { name: "E-commerce", slug: "e-commerce", displayOrder: 5 },
    { name: "Brand Management", slug: "brand-management", displayOrder: 6 },
  ],
  "droit-sciences-juridiques": [
    { name: "Droit des Affaires", slug: "droit-affaires", displayOrder: 1 },
    { name: "Droit du Travail", slug: "droit-travail", displayOrder: 2 },
    { name: "Droit Civil & Notarial", slug: "droit-civil-notarial", displayOrder: 3 },
    { name: "Droit Pénal", slug: "droit-penal", displayOrder: 4 },
    { name: "Droit International", slug: "droit-international", displayOrder: 5 },
    { name: "Sciences Politiques", slug: "sciences-politiques", displayOrder: 6 },
  ],
  "sante-medecine": [
    { name: "Médecine Générale", slug: "medecine-generale", displayOrder: 1 },
    { name: "Soins Infirmiers", slug: "soins-infirmiers", displayOrder: 2 },
    { name: "Pharmacie", slug: "pharmacie", displayOrder: 3 },
    { name: "Santé Publique", slug: "sante-publique", displayOrder: 4 },
    { name: "Radiologie & Imagerie", slug: "radiologie-imagerie", displayOrder: 5 },
    { name: "Kinésithérapie", slug: "kinesitherapie", displayOrder: 6 },
    { name: "Biologie Médicale", slug: "biologie-medicale", displayOrder: 7 },
  ],
  "agriculture-agronomie": [
    { name: "Agronomie", slug: "agronomie", displayOrder: 1 },
    { name: "Élevage & Zootechnie", slug: "elevage-zootechnie", displayOrder: 2 },
    { name: "Agroalimentaire", slug: "agroalimentaire", displayOrder: 3 },
    { name: "Développement Rural", slug: "developpement-rural", displayOrder: 4 },
    { name: "Horticulture", slug: "horticulture", displayOrder: 5 },
    { name: "Pêche & Aquaculture", slug: "peche-aquaculture", displayOrder: 6 },
  ],
  "btp-genie-civil": [
    { name: "Génie Civil", slug: "genie-civil", displayOrder: 1 },
    { name: "Architecture", slug: "architecture", displayOrder: 2 },
    { name: "Bâtiment & Travaux Publics", slug: "batiment-travaux-publics", displayOrder: 3 },
    { name: "Urbanisme & Aménagement", slug: "urbanisme-amenagement", displayOrder: 4 },
    { name: "Topographie", slug: "topographie", displayOrder: 5 },
  ],
  "genie-industriel": [
    { name: "Génie Mécanique", slug: "genie-mecanique", displayOrder: 1 },
    { name: "Électrotechnique", slug: "electrotechnique", displayOrder: 2 },
    { name: "Automatisme & Robotique", slug: "automatisme-robotique", displayOrder: 3 },
    { name: "Génie des Procédés", slug: "genie-procedes", displayOrder: 4 },
    { name: "Maintenance Industrielle", slug: "maintenance-industrielle", displayOrder: 5 },
    { name: "Qualité & HSE", slug: "qualite-hse", displayOrder: 6 },
  ],
  "education-formation": [
    { name: "Enseignement Primaire & Secondaire", slug: "enseignement-primaire-secondaire", displayOrder: 1 },
    { name: "Formation Professionnelle", slug: "formation-professionnelle", displayOrder: 2 },
    { name: "Sciences de l'Éducation", slug: "sciences-education", displayOrder: 3 },
    { name: "Orientation Scolaire", slug: "orientation-scolaire", displayOrder: 4 },
  ],
  "logistique-transport": [
    { name: "Logistique & Entreposage", slug: "logistique-entreposage", displayOrder: 1 },
    { name: "Transport & Livraison", slug: "transport-livraison", displayOrder: 2 },
    { name: "Gestion des Stocks", slug: "gestion-stocks", displayOrder: 3 },
    { name: "Import / Export", slug: "import-export", displayOrder: 4 },
    { name: "Chaîne d'Approvisionnement", slug: "chaine-approvisionnement", displayOrder: 5 },
  ],
  "design-creation": [
    { name: "Design Graphique", slug: "design-graphique", displayOrder: 1 },
    { name: "UI/UX Design", slug: "ui-ux-design", displayOrder: 2 },
    { name: "Mode & Textile", slug: "mode-textile", displayOrder: 3 },
    { name: "Photographie & Vidéo", slug: "photographie-video", displayOrder: 4 },
    { name: "Arts Visuels & Multimédia", slug: "arts-visuels-multimedia", displayOrder: 5 },
  ],
  "sciences-recherche": [
    { name: "Biologie", slug: "biologie", displayOrder: 1 },
    { name: "Chimie", slug: "chimie", displayOrder: 2 },
    { name: "Physique", slug: "physique", displayOrder: 3 },
    { name: "Mathématiques Appliquées", slug: "mathematiques-appliquees", displayOrder: 4 },
    { name: "Géologie", slug: "geologie", displayOrder: 5 },
    { name: "Recherche & Développement", slug: "recherche-developpement", displayOrder: 6 },
  ],
  "environnement-developpement-durable": [
    { name: "Gestion Environnementale", slug: "gestion-environnementale", displayOrder: 1 },
    { name: "Énergies Renouvelables", slug: "energies-renouvelables", displayOrder: 2 },
    { name: "RSE & Développement Durable", slug: "rse-developpement-durable", displayOrder: 3 },
    { name: "Hydrologie & Eau", slug: "hydrologie-eau", displayOrder: 4 },
    { name: "Foresterie & Biodiversité", slug: "foresterie-biodiversite", displayOrder: 5 },
  ],
  "administration-services-publics": [
    { name: "Administration Publique", slug: "administration-publique", displayOrder: 1 },
    { name: "Diplomatie & Relations Internationales", slug: "diplomatie-relations-internationales", displayOrder: 2 },
    { name: "ONG & Développement International", slug: "ong-developpement-international", displayOrder: 3 },
    { name: "Collectivités Territoriales", slug: "collectivites-territoriales", displayOrder: 4 },
  ],
  "hotellerie-tourisme": [
    { name: "Hôtellerie", slug: "hotellerie", displayOrder: 1 },
    { name: "Restauration", slug: "restauration", displayOrder: 2 },
    { name: "Tourisme & Voyage", slug: "tourisme-voyage", displayOrder: 3 },
    { name: "Événementiel", slug: "evenementiel", displayOrder: 4 },
  ],
  "energie-electricite": [
    { name: "Électricité & Électrotechnique", slug: "electricite-electrotechnique", displayOrder: 1 },
    { name: "Énergies Solaire & Éolienne", slug: "energies-solaire-eolienne", displayOrder: 2 },
    { name: "Pétrole & Gaz", slug: "petrole-gaz", displayOrder: 3 },
    { name: "Distribution d'Énergie", slug: "distribution-energie", displayOrder: 4 },
  ],
  "autre": [
    { name: "Autre domaine", slug: "autre-domaine", displayOrder: 1 },
  ],
};

// ─── Skills catalogue (multi-domain) ─────────────────────────────────────────
const SKILLS = [
  // Techniques informatiques
  { name: "JavaScript", slug: "javascript", category: "TECHNIQUE" },
  { name: "Python", slug: "python", category: "TECHNIQUE" },
  { name: "Java", slug: "java", category: "TECHNIQUE" },
  { name: "C++", slug: "cpp", category: "TECHNIQUE" },
  { name: "React", slug: "react", category: "TECHNIQUE" },
  { name: "Node.js", slug: "nodejs", category: "TECHNIQUE" },
  { name: "PHP", slug: "php", category: "TECHNIQUE" },
  { name: "SQL", slug: "sql", category: "TECHNIQUE" },
  { name: "PostgreSQL", slug: "postgresql", category: "TECHNIQUE" },
  { name: "MongoDB", slug: "mongodb", category: "TECHNIQUE" },
  { name: "Docker", slug: "docker", category: "TECHNIQUE" },
  { name: "Git", slug: "git", category: "TECHNIQUE" },
  { name: "Linux", slug: "linux", category: "TECHNIQUE" },
  { name: "Réseaux & TCP/IP", slug: "reseaux-tcp-ip", category: "TECHNIQUE" },
  { name: "Cisco", slug: "cisco", category: "TECHNIQUE" },
  { name: "Flutter / Dart", slug: "flutter-dart", category: "TECHNIQUE" },
  { name: "Machine Learning", slug: "machine-learning", category: "TECHNIQUE" },
  { name: "Data Analysis", slug: "data-analysis", category: "TECHNIQUE" },
  // Finance & Comptabilité
  { name: "Excel", slug: "excel", category: "OUTIL" },
  { name: "Sage", slug: "sage", category: "OUTIL" },
  { name: "SYSCOHADA", slug: "syscohada", category: "TECHNIQUE" },
  { name: "Comptabilité générale", slug: "comptabilite-generale", category: "TECHNIQUE" },
  { name: "Modélisation financière", slug: "modelisation-financiere", category: "TECHNIQUE" },
  { name: "Audit comptable", slug: "audit-comptable", category: "TECHNIQUE" },
  { name: "Fiscalité", slug: "fiscalite", category: "TECHNIQUE" },
  { name: "Contrôle de gestion", slug: "controle-gestion", category: "TECHNIQUE" },
  // Outils généraux
  { name: "Microsoft Office", slug: "microsoft-office", category: "OUTIL" },
  { name: "Word", slug: "word", category: "OUTIL" },
  { name: "PowerPoint", slug: "powerpoint", category: "OUTIL" },
  { name: "Canva", slug: "canva", category: "OUTIL" },
  { name: "Figma", slug: "figma", category: "OUTIL" },
  { name: "AutoCAD", slug: "autocad", category: "OUTIL" },
  { name: "Revit", slug: "revit", category: "OUTIL" },
  { name: "MATLAB", slug: "matlab", category: "OUTIL" },
  { name: "SolidWorks", slug: "solidworks", category: "OUTIL" },
  { name: "SPSS", slug: "spss", category: "OUTIL" },
  // Marketing & Communication
  { name: "Réseaux sociaux", slug: "reseaux-sociaux", category: "TECHNIQUE" },
  { name: "Google Ads", slug: "google-ads", category: "OUTIL" },
  { name: "SEO / SEA", slug: "seo-sea", category: "TECHNIQUE" },
  { name: "Email marketing", slug: "email-marketing", category: "TECHNIQUE" },
  { name: "Montage vidéo", slug: "montage-video", category: "TECHNIQUE" },
  { name: "Rédaction web", slug: "redaction-web", category: "TECHNIQUE" },
  // Droit
  { name: "Droit du travail", slug: "droit-du-travail", category: "TECHNIQUE" },
  { name: "Droit des affaires", slug: "droit-des-affaires", category: "TECHNIQUE" },
  { name: "Rédaction juridique", slug: "redaction-juridique", category: "TECHNIQUE" },
  // Santé
  { name: "Soins infirmiers", slug: "soins-infirmiers", category: "TECHNIQUE" },
  { name: "Pharmacologie", slug: "pharmacologie", category: "TECHNIQUE" },
  { name: "Hygiène hospitalière", slug: "hygiene-hospitaliere", category: "TECHNIQUE" },
  { name: "Premiers secours", slug: "premiers-secours", category: "TECHNIQUE" },
  // Agriculture
  { name: "Agronomie", slug: "agronomie", category: "TECHNIQUE" },
  { name: "Irrigation", slug: "irrigation", category: "TECHNIQUE" },
  { name: "Gestion agricole", slug: "gestion-agricole", category: "TECHNIQUE" },
  { name: "Phytosanité", slug: "phytosanite", category: "TECHNIQUE" },
  { name: "Élevage", slug: "elevage", category: "TECHNIQUE" },
  // BTP / Génie Civil
  { name: "Topographie", slug: "topographie", category: "TECHNIQUE" },
  { name: "Béton armé", slug: "beton-arme", category: "TECHNIQUE" },
  { name: "Métrés & devis", slug: "metres-devis", category: "TECHNIQUE" },
  { name: "Gestion de chantier", slug: "gestion-chantier", category: "TECHNIQUE" },
  // Industriel
  { name: "Automates programmables (PLC)", slug: "plc", category: "TECHNIQUE" },
  { name: "Maintenance préventive", slug: "maintenance-preventive", category: "TECHNIQUE" },
  { name: "Électrotechnique", slug: "electrotechnique", category: "TECHNIQUE" },
  { name: "Hydraulique", slug: "hydraulique", category: "TECHNIQUE" },
  // Logistique
  { name: "Gestion de stock", slug: "gestion-de-stock", category: "TECHNIQUE" },
  { name: "Supply chain", slug: "supply-chain", category: "TECHNIQUE" },
  { name: "Douanes & Commerce international", slug: "douanes-commerce-international", category: "TECHNIQUE" },
  // Design
  { name: "Design graphique", slug: "design-graphique", category: "TECHNIQUE" },
  { name: "Illustrator", slug: "illustrator", category: "OUTIL" },
  { name: "Photoshop", slug: "photoshop", category: "OUTIL" },
  { name: "InDesign", slug: "indesign", category: "OUTIL" },
  { name: "Prototypage", slug: "prototypage", category: "TECHNIQUE" },
  { name: "Sens esthétique", slug: "sens-esthetique", category: "TECHNIQUE" },
  // Compétences professionnelles (transversales)
  { name: "Communication", slug: "communication", category: "PROFESSIONNELLE" },
  { name: "Gestion de projet", slug: "gestion-de-projet", category: "PROFESSIONNELLE" },
  { name: "Travail en équipe", slug: "travail-en-equipe", category: "PROFESSIONNELLE" },
  { name: "Leadership", slug: "leadership", category: "PROFESSIONNELLE" },
  { name: "Organisation", slug: "organisation", category: "PROFESSIONNELLE" },
  { name: "Rigueur", slug: "rigueur", category: "PROFESSIONNELLE" },
  { name: "Résolution de problèmes", slug: "resolution-problemes", category: "PROFESSIONNELLE" },
  { name: "Créativité", slug: "creativite", category: "PROFESSIONNELLE" },
  { name: "Autonomie", slug: "autonomie", category: "PROFESSIONNELLE" },
  { name: "Adaptabilité", slug: "adaptabilite", category: "PROFESSIONNELLE" },
  { name: "Sens du service client", slug: "sens-service-client", category: "PROFESSIONNELLE" },
  { name: "Négociation", slug: "negociation", category: "PROFESSIONNELLE" },
  { name: "Rédaction", slug: "redaction", category: "PROFESSIONNELLE" },
  { name: "Analyse de données", slug: "analyse-donnees", category: "PROFESSIONNELLE" },
  { name: "Discrétion", slug: "discretion", category: "PROFESSIONNELLE" },
  // Linguistiques
  { name: "Français", slug: "francais", category: "LINGUISTIQUE" },
  { name: "Anglais", slug: "anglais", category: "LINGUISTIQUE" },
  { name: "Wolof", slug: "wolof", category: "LINGUISTIQUE" },
  { name: "Arabe", slug: "arabe", category: "LINGUISTIQUE" },
  { name: "Espagnol", slug: "espagnol", category: "LINGUISTIQUE" },
  { name: "Diola", slug: "diola", category: "LINGUISTIQUE" },
  { name: "Pulaar", slug: "pulaar", category: "LINGUISTIQUE" },
];

// ─── Main seeder function ─────────────────────────────────────────────────────
async function seed() {
  try {
    await sequelize.authenticate();
    console.log("✅ Connected to the database.");

    // Sync new tables if they don't exist yet
    await sequelize.sync({ alter: true });
    console.log("✅ Tables synchronized.");

    // ── 1. Seed domains ──────────────────────────────────────────────────────
    let createdDomains = 0;
    const domainMap = {};
    for (const d of DOMAINS) {
      const [domain, wasCreated] = await Domain.findOrCreate({
        where: { slug: d.slug },
        defaults: { name: d.name, slug: d.slug, icon: d.icon, description: d.description, displayOrder: d.displayOrder, isActive: true },
      });
      domainMap[d.slug] = domain;
      if (wasCreated) createdDomains++;
    }
    console.log(`✅ Domains: ${createdDomains} créés, ${DOMAINS.length - createdDomains} déjà existants.`);

    // ── 2. Seed specializations ──────────────────────────────────────────────
    let createdSpecs = 0;
    for (const [domainSlug, specs] of Object.entries(SPECIALIZATIONS_BY_DOMAIN)) {
      const domain = domainMap[domainSlug];
      if (!domain) {
        console.warn(`⚠️  Domain not found for slug: ${domainSlug}`);
        continue;
      }
      for (const spec of specs) {
        const [, wasCreated] = await Specialization.findOrCreate({
          where: { domainId: domain.id, slug: spec.slug },
          defaults: { domainId: domain.id, name: spec.name, slug: spec.slug, displayOrder: spec.displayOrder, isActive: true },
        });
        if (wasCreated) createdSpecs++;
      }
    }
    const totalSpecs = Object.values(SPECIALIZATIONS_BY_DOMAIN).reduce((sum, arr) => sum + arr.length, 0);
    console.log(`✅ Specializations: ${createdSpecs} créées, ${totalSpecs - createdSpecs} déjà existantes.`);

    // ── 3. Seed skills ───────────────────────────────────────────────────────
    let createdSkills = 0;
    for (const skill of SKILLS) {
      const [, wasCreated] = await Skill.findOrCreate({
        where: { slug: skill.slug },
        defaults: { name: skill.name, slug: skill.slug, category: skill.category, isActive: true },
      });
      if (wasCreated) createdSkills++;
    }
    console.log(`✅ Skills: ${createdSkills} créées, ${SKILLS.length - createdSkills} déjà existantes.`);

    console.log("\n🎉 Seed Phase 10 terminé avec succès !");
    console.log(`   ${DOMAINS.length} domaines | ${totalSpecs} spécialisations | ${SKILLS.length} compétences`);

    process.exit(0);
  } catch (err) {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  }
}

seed();
