const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const app = require("./app");
const { signToken } = require("./utils/jwt");
const {
  sequelize,
  User,
  CompanyProfile,
  CompanyVerificationDocument,
  CompanyVerificationRequest,
} = require("./models");

const suffix = Date.now();
const passwordHash = bcrypt.hashSync("Phase13Lot3!", 10);

async function request(baseUrl, path, { token, method = "GET", body } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, body: await response.json() };
}

async function run() {
  const server = app.listen(0);
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;
  let admin;
  let student;
  let companyRejected;
  let companyApproved;
  let rejectedProfile;
  let approvedProfile;
  let rejectedRequest;
  let approvedRequest;
  let rejectedDocument;
  let approvedDocument;

  try {
    [admin, student, companyRejected, companyApproved] = await Promise.all([
      User.create({ email: `phase13-lot3-admin-${suffix}@test.local`, passwordHash, role: "ADMIN" }),
      User.create({ email: `phase13-lot3-student-${suffix}@test.local`, passwordHash, role: "STUDENT" }),
      User.create({ email: `phase13-lot3-rejected-${suffix}@test.local`, passwordHash, role: "COMPANY" }),
      User.create({ email: `phase13-lot3-approved-${suffix}@test.local`, passwordHash, role: "COMPANY" }),
    ]);
    rejectedProfile = await CompanyProfile.create({ userId: companyRejected.id, name: "Rejected Verification", slug: `rejected-${suffix}` });
    approvedProfile = await CompanyProfile.create({ userId: companyApproved.id, name: "Approved Verification", slug: `approved-${suffix}` });
    rejectedRequest = await CompanyVerificationRequest.create({ companyId: rejectedProfile.id, legalName: "Rejected Verification SARL", contactEmail: companyRejected.email, contactPhone: "+221770000001", status: "PENDING" });
    approvedRequest = await CompanyVerificationRequest.create({ companyId: approvedProfile.id, legalName: "Approved Verification SARL", contactEmail: companyApproved.email, contactPhone: "+221770000002", status: "PENDING" });
    rejectedDocument = await CompanyVerificationDocument.create({ companyId: rejectedProfile.id, verificationRequestId: rejectedRequest.id, type: "REGISTRATION_DOCUMENT", filePath: "rejected-test.pdf", fileName: "rejected-test.pdf", fileSize: 100, mimeType: "application/pdf", status: "PENDING" });
    approvedDocument = await CompanyVerificationDocument.create({ companyId: approvedProfile.id, verificationRequestId: approvedRequest.id, type: "REGISTRATION_DOCUMENT", filePath: "approved-test.pdf", fileName: "approved-test.pdf", fileSize: 100, mimeType: "application/pdf", status: "PENDING" });

    const adminToken = signToken({ userId: admin.id, role: admin.role });
    const studentToken = signToken({ userId: student.id, role: student.role });
    let result = await request(baseUrl, "/admin/verifications?status=PENDING", { token: adminToken });
    assert.equal(result.status, 200, "ADMIN peut lister les vérifications en attente");
    assert.ok(result.body.data.some((item) => item.id === rejectedRequest.id));

    result = await request(baseUrl, `/admin/verifications/${rejectedRequest.id}`, { token: adminToken });
    assert.equal(result.status, 200, "ADMIN peut consulter une vérification");
    assert.equal(result.body.data.documents[0].filePath, undefined, "le chemin privé du document n'est pas exposé");

    result = await request(baseUrl, `/admin/verifications/${rejectedRequest.id}/review`, { token: adminToken, method: "PATCH", body: { status: "REJECTED" } });
    assert.equal(result.status, 400, "un refus sans motif est rejeté");

    result = await request(baseUrl, `/admin/verifications/${rejectedRequest.id}/review`, { token: studentToken, method: "PATCH", body: { status: "REJECTED", rejectionReason: "Document illisible" } });
    assert.equal(result.status, 403, "un étudiant ne peut pas revoir une vérification");

    result = await request(baseUrl, `/admin/verifications/${rejectedRequest.id}/review`, { token: adminToken, method: "PATCH", body: { status: "REJECTED", rejectionReason: "Document illisible" } });
    assert.equal(result.status, 200, "ADMIN peut refuser une vérification");
    await rejectedProfile.reload();
    await rejectedDocument.reload();
    assert.equal(rejectedProfile.verificationStatus, "REJECTED");
    assert.equal(rejectedDocument.status, "REJECTED");

    result = await request(baseUrl, `/admin/verifications/${approvedRequest.id}/review`, { token: adminToken, method: "PATCH", body: { status: "VERIFIED" } });
    assert.equal(result.status, 200, "ADMIN peut approuver une vérification");
    await approvedProfile.reload();
    await approvedDocument.reload();
    assert.equal(approvedProfile.verificationStatus, "VERIFIED");
    assert.equal(approvedDocument.status, "APPROVED");

    console.log("✅ Phase 13 Lot 3: 12 assertions réussies");
  } finally {
    if (rejectedDocument) await rejectedDocument.destroy();
    if (approvedDocument) await approvedDocument.destroy();
    if (rejectedRequest) await rejectedRequest.destroy();
    if (approvedRequest) await approvedRequest.destroy();
    if (rejectedProfile) await rejectedProfile.destroy();
    if (approvedProfile) await approvedProfile.destroy();
    await User.destroy({ where: { id: [admin?.id, student?.id, companyRejected?.id, companyApproved?.id].filter(Boolean) } });
    await new Promise((resolve) => server.close(resolve));
    await sequelize.close();
  }
}

run().catch((error) => {
  console.error("❌ Phase 13 Lot 3 échoué:", error.message);
  process.exitCode = 1;
});