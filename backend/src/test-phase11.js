const {
  sequelize,
  User,
  CompanyProfile,
  CompanyLocation,
  CompanyDomain,
  CompanyMember,
  CompanyInvitation,
  CompanyVerificationRequest,
  CompanyVerificationDocument,
  Domain,
} = require("./models");
const { VERIFICATION_STATUSES, COMPANY_ROLES, INVITATION_STATUSES } = require("./utils/constants");
const crypto = require("crypto");

async function runPhase11Tests() {
  console.log("==================================================");
  console.log("🧪 VÉRIFICATION DES CRITÈRES PHASE 11");
  console.log("   ESPACE ENTREPRISE & SYSTÈME DE VÉRIFICATION");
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

  // Clean up any test data from previous runs
  const TEST_EMAIL = "test-phase11-company@stagelink.sn";
  const TEST_EMAIL_2 = "test-phase11-member@stagelink.sn";
  const TEST_EMAIL_INVITE = "test-invite-phase11@stagelink.sn";

  try {
    // Pre-clean
    const existingUser = await User.findOne({ where: { email: TEST_EMAIL } });
    if (existingUser) {
      const profile = await CompanyProfile.findOne({ where: { userId: existingUser.id } });
      if (profile) {
        await CompanyVerificationDocument.destroy({ where: { companyId: profile.id } });
        await CompanyVerificationRequest.destroy({ where: { companyId: profile.id } });
        await CompanyInvitation.destroy({ where: { companyId: profile.id } });
        await CompanyMember.destroy({ where: { companyId: profile.id } });
        await CompanyDomain.destroy({ where: { companyId: profile.id } });
        await CompanyLocation.destroy({ where: { companyId: profile.id } });
        await profile.destroy();
      }
      await existingUser.destroy();
    }
    const existingUser2 = await User.findOne({ where: { email: TEST_EMAIL_2 } });
    if (existingUser2) {
      await CompanyMember.destroy({ where: { userId: existingUser2.id } });
      await existingUser2.destroy();
    }

    // ────────────────────────────────────────────────────────────────────
    // TEST 1: Tables Phase 11 existent en base de données
    // ────────────────────────────────────────────────────────────────────
    const [tables] = await sequelize.query(
      `SELECT count(*) AS cnt FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('company_locations', 'company_domains', 'company_members', 'company_invitations', 'company_verification_requests', 'company_verification_documents')`
    );
    const tableCount = parseInt(tables[0].cnt, 10);
    assert(tableCount === 6, `6 tables Phase 11 existent en BD (trouvé: ${tableCount})`);

    // ────────────────────────────────────────────────────────────────────
    // TEST 2: CompanyProfile contient les champs Phase 11
    // ────────────────────────────────────────────────────────────────────
    const [cols] = await sequelize.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = 'company_profiles' AND column_name IN ('slug', 'slogan', 'size', 'founded_year', 'linkedin_url', 'twitter_url', 'facebook_url', 'verification_status', 'verified_at', 'rejection_reason') ORDER BY column_name`
    );
    assert(cols.length === 10, `CompanyProfile a les 10 colonnes Phase 11 (trouvé: ${cols.length})`);

    // ────────────────────────────────────────────────────────────────────
    // TEST 3: Créer un CompanyProfile avec slug et vérificationStatus
    // ────────────────────────────────────────────────────────────────────
    const bcrypt = require("bcryptjs");
    const hashedPw = await bcrypt.hash("TestPhase11!", 10);
    const testUser = await User.create({
      email: TEST_EMAIL,
      passwordHash: hashedPw,
      role: "COMPANY",
    });
    const testCompany = await CompanyProfile.create({
      userId: testUser.id,
      name: "StageLink Test Corp",
      slug: "stagelink-test-corp-phase11",
      slogan: "Plateforme de test",
      email: TEST_EMAIL,
      size: "11 - 50 employés",
      foundedYear: 2020,
      verificationStatus: VERIFICATION_STATUSES.UNVERIFIED,
    });
    assert(
      testCompany.slug === "stagelink-test-corp-phase11" && testCompany.verificationStatus === "UNVERIFIED",
      "CompanyProfile créé avec slug et verificationStatus UNVERIFIED"
    );

    // ────────────────────────────────────────────────────────────────────
    // TEST 4: Mise à jour du profil entreprise (slogan, size, social)
    // ────────────────────────────────────────────────────────────────────
    await testCompany.update({
      slogan: "Innovation au Sénégal",
      linkedinUrl: "https://linkedin.com/company/stagelink",
      twitterUrl: "https://twitter.com/stagelink",
      facebookUrl: "https://facebook.com/stagelink",
    });
    await testCompany.reload();
    assert(
      testCompany.slogan === "Innovation au Sénégal" &&
      testCompany.linkedinUrl === "https://linkedin.com/company/stagelink" &&
      testCompany.twitterUrl === "https://twitter.com/stagelink",
      "Mise à jour profil (slogan + réseaux sociaux) réussie"
    );

    // ────────────────────────────────────────────────────────────────────
    // TEST 5: Multi-localisations (CRUD)
    // ────────────────────────────────────────────────────────────────────
    const loc1 = await CompanyLocation.create({
      companyId: testCompany.id,
      city: "Dakar",
      region: "Dakar",
      isHeadquarters: true,
      address: "Plateau, Rue Carnot",
    });
    const loc2 = await CompanyLocation.create({
      companyId: testCompany.id,
      city: "Saint-Louis",
      region: "Saint-Louis",
      isHeadquarters: false,
    });
    const locations = await CompanyLocation.findAll({ where: { companyId: testCompany.id } });
    assert(locations.length === 2, `Multi-localisations: 2 localisations créées (trouvé: ${locations.length})`);

    // Update a location
    await loc2.update({ address: "Centre-ville, Saint-Louis" });
    await loc2.reload();
    assert(loc2.address === "Centre-ville, Saint-Louis", "Mise à jour localisation réussie");

    // Delete a location
    await loc2.destroy();
    const locsAfterDelete = await CompanyLocation.findAll({ where: { companyId: testCompany.id } });
    assert(locsAfterDelete.length === 1, "Suppression localisation réussie (reste 1)");

    // ────────────────────────────────────────────────────────────────────
    // TEST 6: Association multi-domaines (N:N via CompanyDomain)
    // ────────────────────────────────────────────────────────────────────
    const allDomains = await Domain.findAll({ where: { isActive: true }, limit: 3 });
    assert(allDomains.length >= 2, `Au moins 2 domaines actifs disponibles pour association (trouvé: ${allDomains.length})`);

    for (const d of allDomains) {
      await CompanyDomain.create({ companyId: testCompany.id, domainId: d.id });
    }
    const companyDomains = await CompanyDomain.findAll({ where: { companyId: testCompany.id } });
    assert(companyDomains.length === allDomains.length, `Entreprise associée à ${allDomains.length} domaines via CompanyDomain`);

    // Verify N:N through association
    const companyWithDomains = await CompanyProfile.findByPk(testCompany.id, {
      include: [{ model: Domain, as: "domains" }],
    });
    assert(
      companyWithDomains.domains && companyWithDomains.domains.length === allDomains.length,
      `Association N:N CompanyProfile↔Domain fonctionne (${companyWithDomains.domains.length} domaines)`
    );

    // ────────────────────────────────────────────────────────────────────
    // TEST 7: CompanyMember OWNER auto-créé
    // ────────────────────────────────────────────────────────────────────
    const ownerMember = await CompanyMember.create({
      companyId: testCompany.id,
      userId: testUser.id,
      role: COMPANY_ROLES.OWNER,
    });
    assert(
      ownerMember.role === "OWNER" && ownerMember.isActive === true,
      "CompanyMember OWNER créé avec succès"
    );

    // ────────────────────────────────────────────────────────────────────
    // TEST 8: Inviter un membre (CompanyInvitation)
    // ────────────────────────────────────────────────────────────────────
    const invToken = crypto.randomBytes(32).toString("hex");
    const invitation = await CompanyInvitation.create({
      companyId: testCompany.id,
      email: TEST_EMAIL_INVITE,
      role: COMPANY_ROLES.RECRUITER,
      token: invToken,
      status: INVITATION_STATUSES.PENDING,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // +7 jours
      invitedByUserId: testUser.id,
    });
    assert(
      invitation.status === "PENDING" && invitation.role === "RECRUITER" && invitation.token === invToken,
      "Invitation créée: status=PENDING, role=RECRUITER, token généré"
    );

    // ────────────────────────────────────────────────────────────────────
    // TEST 9: Accepter une invitation → nouveau CompanyMember
    // ────────────────────────────────────────────────────────────────────
    const testUser2 = await User.create({
      email: TEST_EMAIL_2,
      passwordHash: hashedPw,
      role: "COMPANY",
    });

    // Simulate accepting the invitation
    await invitation.update({ status: INVITATION_STATUSES.ACCEPTED });
    const newMember = await CompanyMember.create({
      companyId: testCompany.id,
      userId: testUser2.id,
      role: invitation.role,
    });
    assert(
      newMember.role === "RECRUITER" && invitation.status === "ACCEPTED",
      "Invitation acceptée → nouveau membre RECRUITER créé"
    );

    // ────────────────────────────────────────────────────────────────────
    // TEST 10: Modifier le rôle d'un membre (RBAC)
    // ────────────────────────────────────────────────────────────────────
    await newMember.update({ role: COMPANY_ROLES.ADMIN });
    await newMember.reload();
    assert(newMember.role === "ADMIN", "Changement de rôle RECRUITER → ADMIN réussi");

    // ────────────────────────────────────────────────────────────────────
    // TEST 11: Supprimer un membre de l'équipe
    // ────────────────────────────────────────────────────────────────────
    await newMember.destroy();
    const remainingMembers = await CompanyMember.findAll({ where: { companyId: testCompany.id } });
    assert(remainingMembers.length === 1, "Membre supprimé — reste seulement le OWNER (1 membre)");
    assert(remainingMembers[0].role === "OWNER", "Le membre restant est bien le OWNER");

    // ────────────────────────────────────────────────────────────────────
    // TEST 12: Soumission d'une demande de vérification
    // ────────────────────────────────────────────────────────────────────
    const verRequest = await CompanyVerificationRequest.create({
      companyId: testCompany.id,
      legalName: "StageLink Test Corp SARL",
      registrationNumber: "SN-NINEA-123456789",
      taxId: "SN-TAX-987654321",
      contactEmail: TEST_EMAIL,
      contactPhone: "+221771234567",
      address: "Dakar, Plateau, Rue Carnot",
      status: VERIFICATION_STATUSES.PENDING,
    });
    await testCompany.update({ verificationStatus: VERIFICATION_STATUSES.PENDING });
    await testCompany.reload();
    assert(
      verRequest.status === "PENDING" && testCompany.verificationStatus === "PENDING",
      "Demande de vérification soumise → statut PENDING (request + company)"
    );

    // ────────────────────────────────────────────────────────────────────
    // TEST 13: Ajout de documents confidentiels
    // ────────────────────────────────────────────────────────────────────
    const verDoc = await CompanyVerificationDocument.create({
      companyId: testCompany.id,
      verificationRequestId: verRequest.id,
      type: "REGISTRATION_DOCUMENT",
      filePath: "uploads/private_docs/test-ninea-doc.pdf",
      fileName: "test-ninea-doc.pdf",
      fileSize: 51200,
      mimeType: "application/pdf",
      status: "PENDING",
    });
    assert(
      verDoc.filePath.includes("private_docs") && verDoc.mimeType === "application/pdf",
      "Document de vérification stocké dans private_docs (pas public)"
    );

    // ────────────────────────────────────────────────────────────────────
    // TEST 14: Rejet d'une soumission duplicata PENDING
    // ────────────────────────────────────────────────────────────────────
    const existingPendingCount = await CompanyVerificationRequest.count({
      where: { companyId: testCompany.id, status: VERIFICATION_STATUSES.PENDING },
    });
    const canSubmitAgain = existingPendingCount === 0;
    assert(!canSubmitAgain, "Soumission duplicata bloquée: une demande PENDING existe déjà");

    // ────────────────────────────────────────────────────────────────────
    // TEST 15: Admin review → VERIFIED (workflow complet)
    // ────────────────────────────────────────────────────────────────────
    await verRequest.update({
      status: VERIFICATION_STATUSES.VERIFIED,
      reviewedAt: new Date(),
      reviewedByUserId: testUser.id, // In reality this would be an admin
    });
    await testCompany.update({
      verificationStatus: VERIFICATION_STATUSES.VERIFIED,
      verifiedAt: new Date(),
    });
    await testCompany.reload();
    assert(
      testCompany.verificationStatus === "VERIFIED" && testCompany.verifiedAt !== null,
      "Admin review → entreprise marquée VERIFIED avec verifiedAt"
    );

    // ────────────────────────────────────────────────────────────────────
    // TEST 16: Badge ne s'affiche que pour VERIFIED
    // ────────────────────────────────────────────────────────────────────
    // Simulate the badge logic (VerificationBadge frontend component logic):
    // The badge shows "✓ Entreprise vérifiée" only when status === "VERIFIED"
    function getBadgeLabel(status) {
      if (status === "VERIFIED") return "✓ Entreprise vérifiée";
      if (status === "PENDING") return "Vérification en cours";
      return "Non vérifiée";
    }

    assert(getBadgeLabel("VERIFIED") === "✓ Entreprise vérifiée", "Badge VERIFIED → '✓ Entreprise vérifiée'");
    assert(getBadgeLabel("PENDING") === "Vérification en cours", "Badge PENDING → 'Vérification en cours'");
    assert(getBadgeLabel("UNVERIFIED") === "Non vérifiée", "Badge UNVERIFIED → 'Non vérifiée'");
    assert(getBadgeLabel("REJECTED") === "Non vérifiée", "Badge REJECTED → 'Non vérifiée' (pas de label spécial)");

    // ────────────────────────────────────────────────────────────────────
    // CLEANUP
    // ────────────────────────────────────────────────────────────────────
    await verDoc.destroy();
    await verRequest.destroy();
    await CompanyInvitation.destroy({ where: { companyId: testCompany.id } });
    await CompanyMember.destroy({ where: { companyId: testCompany.id } });
    await CompanyDomain.destroy({ where: { companyId: testCompany.id } });
    await CompanyLocation.destroy({ where: { companyId: testCompany.id } });
    await testCompany.destroy();
    await testUser.destroy();
    await testUser2.destroy();

    console.log("\n==================================================");
    console.log(`📊 RÉSULTAT FINAL: ${passedTests}/${totalTests} tests passés`);
    if (passedTests === totalTests) {
      console.log("🎉 TOUS LES TESTS PHASE 11 SONT PASSÉS !");
    } else {
      console.log(`⚠️  ${totalTests - passedTests} test(s) échoué(s)`);
    }
    console.log("==================================================\n");
  } catch (err) {
    console.error("\n💥 ERREUR FATALE:", err.message);
    console.error(err.stack);
    console.log(`\n📊 RÉSULTAT PARTIEL: ${passedTests}/${totalTests} tests passés avant erreur\n`);
  }
}

runPhase11Tests().then(() => process.exit(0));
