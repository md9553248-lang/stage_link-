// Lancer avec : npm run test:cv (sur une base de développement).
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const app = require("./app");
const { sequelize, User, StudentProfile, Education, Experience, StudentSkill } = require("./models");
const { signToken } = require("./utils/jwt");
const { loadProfile, buildCv, cleanOptions } = require("./services/cv/cvData");
const { UPLOADS_ROOT } = require("./config/upload");

const stamp = Date.now();
const users = [];
let passed = 0;

async function main() {
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api/v1`;

  const call = async (method, url, user, body) => {
    const headers = { "Content-Type": "application/json" };
    if (user) headers.Authorization = `Bearer ${signToken({ userId: user.id, role: user.role })}`;
    const res = await fetch(base + url, { method, headers, body: body && JSON.stringify(body) });
    const isPdf = (res.headers.get("content-type") || "").includes("pdf");
    return isPdf
      ? { status: res.status, pdf: Buffer.from(await res.arrayBuffer()) }
      : { status: res.status, ...(await res.json()) };
  };
  const check = (label, actual, expected) => {
    assert.deepEqual(actual, expected, label);
    passed += 1;
    console.log("✅", label);
  };
  const account = async (role, name) => {
    const user = await User.create({ email: `cv-${name}-${stamp}@test.sn`, passwordHash: "x", role });
    users.push(user);
    return user;
  };

  try {
    const student = await account("STUDENT", "etu");
    const company = await account("COMPANY", "ent");
    const profile = await StudentProfile.create({ userId: student.id, firstName: "Ŋaari", lastName: "Sène", dateOfBirth: "2004-05-02" });

    check("anonyme refusé", (await call("GET", "/cv")).status, 401);
    check("entreprise refusée", (await call("GET", "/cv", company)).status, 403);

    const empty = await call("GET", "/cv", student);
    check("profil vide accepté", empty.status, 200);
    check("manques signalés", empty.data.warnings.length >= 3, true);
    const emptyPdf = await call("POST", "/cv/pdf", student, {});
    check("PDF d'un profil vide", emptyPdf.pdf.subarray(0, 4).toString(), "%PDF");

    const job = await Experience.create({ studentId: profile.id, title: "Stagiaire web", company: "Teranga", startDate: "2026-01-01" });
    await Education.create({ studentId: profile.id, institution: "UAD Bambey", degree: "Licence", startDate: "2025-01-01" });
    for (let i = 0; i < 40; i += 1) {
      await Experience.create({ studentId: profile.id, title: `Mission ${i}`, company: "X", description: "Texte long. ".repeat(12) });
    }
    await StudentSkill.create({ studentId: profile.id, name: "JavaScript" });

    for (const template of ["classique", "moderne", "compact"]) {
      const res = await call("POST", "/cv/pdf", student, { template });
      check(`modèle ${template} généré`, res.pdf.subarray(0, 4).toString(), "%PDF");
    }

    const full = await loadProfile(student.id);
    const cv = buildCv(full, cleanOptions({ hidden: [job.id, "skills"] }));
    check("élément masqué absent", cv.experiences.some((e) => e.id === job.id), false);
    check("section masquée vide", cv.skills.length, 0);
    check("date de naissance masquée par défaut", cv.birthDate, null);
    check("réglages inconnus ignorés", cleanOptions({ template: "pirate", admin: true }).template, "classique");

    check("enregistrer", (await call("PUT", "/cv", student, { template: "moderne", title: "Développeuse web" })).status, 200);
    check("réglages relus", (await call("GET", "/cv", student)).data.options.title, "Développeuse web");
    check("le profil n'est pas modifié", (await StudentProfile.findByPk(profile.id)).professionalTitle, null);

    await call("POST", "/cv/use", student, { template: "compact" });
    const first = (await StudentProfile.findByPk(profile.id)).cvUrl;
    const file = (url) => path.join(UPLOADS_ROOT, "cvs", path.basename(url));
    check("CV enregistré sur le profil", fs.existsSync(file(first)), true);
    await call("POST", "/cv/use", student, {});
    const second = (await StudentProfile.findByPk(profile.id)).cvUrl;
    check("ancien fichier supprimé", [fs.existsSync(file(first)), fs.existsSync(file(second))], [false, true]);
    fs.rmSync(file(second), { force: true });
  } finally {
    await StudentProfile.destroy({ where: { userId: users.map((u) => u.id) } });
    await User.destroy({ where: { id: users.map((u) => u.id) } });
    server.close();
    await sequelize.close();
  }
  console.log(`\nCV : ${passed} vérifications réussies`);
}

main().catch((err) => {
  console.error("❌", err.message);
  process.exitCode = 1;
});
