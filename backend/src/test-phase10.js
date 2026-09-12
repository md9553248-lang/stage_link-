const { Domain, Specialization, Skill } = require("./models");
const { calculateMatch } = require("./services/matching/matchingService");

async function runPhase10Tests() {
  console.log("==================================================");
  console.log("🧪 VÉRIFICATION DES CRITÈRES PHASE 10 MULTI-DOMAINES");
  console.log("==================================================\n");

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, message) {
    totalTests++;
    if (condition) {
      console.log(`✅ [TEST ${totalTests}] PASS: ${message}`);
      passedTests++;
    } else {
      console.error(`❌ [TEST ${totalTests}] FAIL: ${message}`);
    }
  }

  try {
    // 1. Test Base de données Domaines
    const domainsCount = await Domain.count({ where: { isActive: true } });
    assert(domainsCount >= 18, `Au moins 18 domaines actifs en base de données (trouvé: ${domainsCount})`);

    // 2. Test Spécialisations par domaine
    const infoDomain = await Domain.findOne({ where: { slug: "informatique-numerique" } });
    const infoSpecs = await Specialization.findAll({ where: { domainId: infoDomain.id } });
    assert(infoSpecs.length >= 6, `Le domaine Informatique a ses spécialisations (trouvé: ${infoSpecs.length})`);

    const financeDomain = await Domain.findOne({ where: { slug: "finance-comptabilite" } });
    const financeSpecs = await Specialization.findAll({ where: { domainId: financeDomain.id } });
    assert(financeSpecs.length >= 5, `Le domaine Finance & Comptabilité a ses spécialisations (trouvé: ${financeSpecs.length})`);

    const agriDomain = await Domain.findOne({ where: { slug: "agriculture-agronomie" } });
    const agriSpecs = await Specialization.findAll({ where: { domainId: agriDomain.id } });
    assert(agriSpecs.length >= 4, `Le domaine Agriculture & Agronomie a ses spécialisations (trouvé: ${agriSpecs.length})`);

    const santeDomain = await Domain.findOne({ where: { slug: "sante-medecine" } });
    const santeSpecs = await Specialization.findAll({ where: { domainId: santeDomain.id } });
    assert(santeSpecs.length >= 5, `Le domaine Santé & Médecine a ses spécialisations (trouvé: ${santeSpecs.length})`);

    // 3. Test Catalogue de compétences
    const totalSkills = await Skill.count({ where: { isActive: true } });
    assert(totalSkills >= 80, `Catalogue global de compétences riche (trouvé: ${totalSkills})`);

    const excelSkill = await Skill.findOne({ where: { slug: "excel" } });
    assert(!!excelSkill, "Compétence 'Excel' présente dans le catalogue");

    const soinsSkill = await Skill.findOne({ where: { slug: "soins-infirmiers" } });
    assert(!!soinsSkill, "Compétence 'Soins infirmiers' présente dans le catalogue");

    const commSkill = await Skill.findOne({ where: { slug: "communication" } });
    assert(commSkill && commSkill.category === "PROFESSIONNELLE", "Compétence transversale 'Communication' présente");

    // 4. Test Matching Générique Multi-Domaines

    // Scénario A : Étudiant Finance / Comptabilité
    const studentFinance = {
      level: "Licence 3",
      city: "Dakar",
      region: "Dakar",
      domain: { name: "Finance & Comptabilité" },
      preferences: {
        domains: ["Finance & Comptabilité"],
        regions: ["Dakar"],
        cities: ["Dakar"],
        type: "STAGE_ACADEMIQUE",
        duration: "3 mois",
        workModes: ["SUR_SITE"],
      },
      skills: [
        { name: "Excel", level: "EXPERT" },
        { name: "Sage", level: "AVANCE" },
        { name: "Comptabilité générale", level: "AVANCE" },
      ],
      educations: [
        { level: "Licence 3", fieldOfStudy: "Finance & Comptabilité", startDate: "2024-01-01" },
      ],
      experiences: [],
    };

    const offerFinance = {
      title: "Assistant Comptable Stagiaire",
      domain: "Finance & Comptabilité",
      region: "Dakar",
      type: "STAGE_ACADEMIQUE",
      workMode: "SUR_SITE",
      duration: "3 mois",
      requiredLevel: "Licence 3",
      skillsRequired: ["Excel", "Sage", "Comptabilité générale"],
      skillsNiceToHave: ["SYSCOHADA"],
      minExperienceMonths: 0,
    };

    const matchFinance = calculateMatch(studentFinance, offerFinance);
    assert(matchFinance.score >= 85, `Matching Finance élevé pour profil correspondant (Score obtenu: ${matchFinance.score}%)`);
    assert(matchFinance.breakdown.domain >= 12, `Points domaine attribués pour Finance (${matchFinance.breakdown.domain}/15)`);

    // Scénario B : Étudiant Agriculture
    const studentAgri = {
      level: "Licence 2",
      city: "Saint-Louis",
      region: "Saint-Louis",
      domain: { name: "Agriculture & Agronomie" },
      preferences: {
        domains: ["Agriculture & Agronomie"],
        regions: ["Saint-Louis"],
        type: "STAGE_PROFESSIONNEL",
        duration: "6 mois",
        workModes: ["SUR_SITE"],
      },
      skills: [
        { name: "Agronomie", level: "AVANCE" },
        { name: "Irrigation", level: "INTERMEDIAIRE" },
        { name: "Gestion agricole", level: "AVANCE" },
      ],
      educations: [
        { level: "Licence 2", fieldOfStudy: "Agronomie", startDate: "2024-01-01" },
      ],
      experiences: [],
    };

    const offerAgri = {
      title: "Technicien Agricole Stagiaire",
      domain: "Agriculture & Agronomie",
      region: "Saint-Louis",
      type: "STAGE_PROFESSIONNEL",
      workMode: "SUR_SITE",
      duration: "6 mois",
      requiredLevel: "Licence 2",
      skillsRequired: ["Agronomie", "Irrigation", "Gestion agricole"],
      skillsNiceToHave: [],
      minExperienceMonths: 0,
    };

    const matchAgri = calculateMatch(studentAgri, offerAgri);
    assert(matchAgri.score >= 85, `Matching Agriculture élevé pour profil correspondant (Score obtenu: ${matchAgri.score}%)`);

    // Scénario C : Étudiant Santé / Soins infirmiers
    const studentSante = {
      level: "Licence 3",
      city: "Dakar",
      region: "Dakar",
      domain: { name: "Santé & Médecine" },
      preferences: {
        domains: ["Santé & Médecine"],
        regions: ["Dakar"],
        type: "STAGE_ACADEMIQUE",
        duration: "3 mois",
        workModes: ["SUR_SITE"],
      },
      skills: [
        { name: "Soins infirmiers", level: "EXPERT" },
        { name: "Hygiène hospitalière", level: "AVANCE" },
        { name: "Communication", level: "AVANCE" },
      ],
      educations: [
        { level: "Licence 3", fieldOfStudy: "Soins infirmiers", startDate: "2024-01-01" },
      ],
      experiences: [],
    };

    const offerSante = {
      title: "Stagiaire Soins Infirmiers",
      domain: "Santé & Médecine",
      region: "Dakar",
      type: "STAGE_ACADEMIQUE",
      workMode: "SUR_SITE",
      duration: "3 mois",
      requiredLevel: "Licence 3",
      skillsRequired: ["Soins infirmiers", "Hygiène hospitalière", "Communication"],
      skillsNiceToHave: [],
      minExperienceMonths: 0,
    };

    const matchSante = calculateMatch(studentSante, offerSante);
    assert(matchSante.score >= 85, `Matching Santé élevé pour profil correspondant (Score obtenu: ${matchSante.score}%)`);

    // Scénario D : Non-régression ancien profil (sans domainId, champ domain null)
    const oldStudent = {
      level: "Licence 3",
      city: "Dakar",
      region: "Dakar",
      domain: null, // Ancien profil sans domainId
      program: "Informatique",
      preferences: {
        domains: ["Informatique & Numérique"],
        regions: ["Dakar"],
        type: "STAGE_PROFESSIONNEL",
        duration: "6 mois",
        workModes: ["SUR_SITE"],
      },
      skills: [
        { name: "JavaScript", level: "AVANCE" },
        { name: "React", level: "AVANCE" },
      ],
      educations: [],
      experiences: [],
    };

    const offerDev = {
      title: "Stagiaire React",
      domain: "Informatique & Numérique",
      region: "Dakar",
      type: "STAGE_PROFESSIONNEL",
      workMode: "SUR_SITE",
      duration: "6 mois",
      requiredLevel: "Licence 3",
      skillsRequired: ["JavaScript", "React"],
      skillsNiceToHave: [],
      minExperienceMonths: 0,
    };

    const matchOld = calculateMatch(oldStudent, offerDev);
    assert(matchOld.score >= 70, `Rétrocompatibilité anciens profils sans domainId (Score obtenu: ${matchOld.score}%)`);

    // Scénario E : Étudiant Finance face à une offre Informatique (incompatible)
    const matchIncompatible = calculateMatch(studentFinance, offerDev);
    assert(matchIncompatible.score < 50, `Score bas pour profils de domaines incompatibles (Score obtenu: ${matchIncompatible.score}%)`);

    console.log("\n==================================================");
    console.log(`📊 RÉSULTAT : ${passedTests}/${totalTests} tests réussis`);
    console.log("==================================================");

    process.exit(passedTests === totalTests ? 0 : 1);
  } catch (err) {
    console.error("❌ Erreur pendant les tests:", err);
    process.exit(1);
  }
}

runPhase10Tests();

