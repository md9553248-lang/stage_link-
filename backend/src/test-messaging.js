// Lancer avec : npm run test:messaging (sur une base de développement).
const assert = require("node:assert/strict");
const app = require("./app");
const { sequelize, User, StudentProfile, CompanyProfile, CompanyMember, Notification } = require("./models");
const { signToken } = require("./utils/jwt");

const stamp = Date.now();
const users = [];
let passed = 0;

async function main() {
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api/v1`;

  const call = async (method, path, user, body) => {
    const headers = { "Content-Type": "application/json" };
    if (user) headers.Authorization = `Bearer ${signToken({ userId: user.id, role: user.role })}`;
    const res = await fetch(base + path, { method, headers, body: body && JSON.stringify(body) });
    return { status: res.status, ...(await res.json()) };
  };
  const check = (label, actual, expected) => {
    assert.equal(actual, expected, label);
    passed += 1;
    console.log("✅", label);
  };
  const account = async (role, name) => {
    const user = await User.create({ email: `msg-${name}-${stamp}@test.sn`, passwordHash: "x", role });
    users.push(user);
    return user;
  };

  try {
    const student = await account("STUDENT", "etu");
    const intruder = await account("STUDENT", "autre");
    const owner = await account("COMPANY", "boss");
    const rival = await account("COMPANY", "concurrent");
    const reader = await account("COMPANY", "lecteur");
    const admin = await account("ADMIN", "admin");
    await StudentProfile.create({ userId: student.id, firstName: "Awa", lastName: "Test" });
    await StudentProfile.create({ userId: intruder.id, firstName: "Autre", lastName: "Test" });
    const company = await CompanyProfile.create({ userId: owner.id, name: "Messagerie SA", slug: `msg-${stamp}` });
    await CompanyProfile.create({ userId: rival.id, name: "Rivale", slug: `riv-${stamp}` });
    await CompanyMember.create({ companyId: company.id, userId: reader.id, role: "MEMBER" });

    const created = await call("POST", `/companies/${company.id}/stage-requests`, student, { message: "Bonjour" });
    check("candidature de départ créée", created.status, 201);
    const url = `/messages/${created.data.id}`;

    check("anonyme refusé", (await call("GET", url)).status, 401);
    check("admin refusé", (await call("GET", url, admin)).status, 403);
    check("autre étudiant : introuvable", (await call("GET", url, intruder)).status, 404);
    check("autre entreprise : introuvable", (await call("POST", url, rival, { body: "x" })).status, 404);
    check("message vide refusé", (await call("POST", url, student, { body: "   " })).status, 400);
    check("message trop long refusé", (await call("POST", url, student, { body: "a".repeat(2001) })).status, 400);

    check("l'étudiant écrit", (await call("POST", url, student, { body: "Bonjour Madame" })).status, 201);
    check("second message", (await call("POST", url, student, { body: "Je reste disponible" })).status, 201);
    check(
      "une seule notification pour deux messages non lus",
      await Notification.count({ where: { userId: owner.id, type: "NEW_MESSAGE" } }),
      1
    );
    check("2 non lus côté entreprise", (await call("GET", "/messages/unread-count", owner)).data.count, 2);
    check("0 non lu pour l'expéditeur", (await call("GET", "/messages/unread-count", student)).data.count, 0);

    check("un membre lit", (await call("GET", url, reader)).data.messages.length, 2);
    check("un membre n'écrit pas", (await call("POST", url, reader, { body: "x" })).status, 403);
    await call("PATCH", `${url}/read`, reader);
    check("la lecture d'un membre ne marque pas « lu »", (await call("GET", "/messages/unread-count", owner)).data.count, 2);

    await call("PATCH", `${url}/read`, owner);
    check("tout lu après lecture", (await call("GET", "/messages/unread-count", owner)).data.count, 0);
    check("l'entreprise répond", (await call("POST", url, owner, { body: "Merci" })).status, 201);
    const list = await call("GET", "/messages", student);
    check("une conversation listée", list.data.length, 1);
    check("avec un non lu", list.data[0].unread, 1);
    check("et le nom de l'entreprise", list.data[0].name, "Messagerie SA");

    await call("PATCH", `/applications/${created.data.id}/withdraw`, student);
    check("après retrait : écriture refusée", (await call("POST", url, owner, { body: "x" })).status, 403);
    check("après retrait : historique lisible", (await call("GET", url, student)).data.messages.length, 3);
  } finally {
    await CompanyProfile.destroy({ where: { userId: users.map((u) => u.id) } });
    await StudentProfile.destroy({ where: { userId: users.map((u) => u.id) } });
    await User.destroy({ where: { id: users.map((u) => u.id) } });
    server.close();
    await sequelize.close();
  }
  console.log(`\nMessagerie : ${passed} vérifications réussies`);
}

main().catch((err) => {
  console.error("❌", err.message);
  process.exitCode = 1;
});
