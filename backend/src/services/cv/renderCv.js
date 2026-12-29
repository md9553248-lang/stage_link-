const PDFDocument = require("pdfkit");

// DejaVu gère les accents et les caractères wolof (ŋ).
const FONTS = {
  regular: require.resolve("dejavu-fonts-ttf/ttf/DejaVuSans.ttf"),
  bold: require.resolve("dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf"),
};

// Une seule colonne partout : les logiciels de tri de CV la lisent correctement.
const STYLES = {
  classique: { accent: "#14211B", margin: 50, size: 10, gap: 0.9 },
  moderne: { accent: "#146B47", margin: 48, size: 10, gap: 0.9 },
  compact: { accent: "#14365C", margin: 36, size: 8.8, gap: 0.5 },
};

const GREY = "#55635B";
const month = (value) =>
  value ? new Date(value).toLocaleDateString("fr-FR", { month: "short", year: "numeric", timeZone: "UTC" }) : "";
const period = (item) => [month(item.startDate), item.current ? "aujourd'hui" : month(item.endDate)].filter(Boolean).join(" – ");
const level = (value) => (value ? value.toLowerCase().replace(/_/g, " ") : "");

function renderCv(cv) {
  const style = STYLES[cv.template] || STYLES.classique;
  const doc = new PDFDocument({ size: "A4", margin: style.margin, info: { Title: `CV - ${cv.name}`, Author: cv.name } });
  doc.registerFont("regular", FONTS.regular);
  doc.registerFont("bold", FONTS.bold);

  const width = doc.page.width - style.margin * 2;
  const text = (value, { bold, size = style.size, color = "#14211B", ...options } = {}) =>
    doc.font(bold ? "bold" : "regular").fontSize(size).fillColor(color).text(value, options);

  header(doc, cv, style, width, text);

  const section = (title, items, draw) => {
    if (!items || (Array.isArray(items) && !items.length)) return;
    // Un titre ne reste pas seul en bas de page.
    if (doc.y > doc.page.height - style.margin - 80) doc.addPage();
    doc.moveDown(style.gap);
    text(title.toUpperCase(), { bold: true, size: style.size + 1, color: style.accent });
    doc.moveTo(style.margin, doc.y + 2).lineTo(style.margin + width, doc.y + 2).lineWidth(0.7).strokeColor(style.accent).stroke();
    doc.moveDown(0.5);
    draw(items);
  };

  const entry = (heading, sub, date, description) => {
    text(heading, { bold: true });
    const line = [sub, date].filter(Boolean).join("  |  ");
    if (line) text(line, { color: GREY, size: style.size - 0.5 });
    if (description) text(description, { align: "left" });
    doc.moveDown(style.gap / 2);
  };

  section("Profil", cv.summary, (value) => text(value));
  section("Expériences", cv.experiences, (items) =>
    items.forEach((e) => entry(e.title, [e.company, e.location].filter(Boolean).join(", "), period(e), e.description))
  );
  section("Formation", cv.educations, (items) =>
    items.forEach((e) => entry([e.degree, e.fieldOfStudy].filter(Boolean).join(" – "), e.institution, period(e), e.description))
  );
  section("Projets", cv.projects, (items) =>
    items.forEach((p) => {
      const technologies = Array.isArray(p.technologies) ? p.technologies.join(", ") : p.technologies;
      entry(p.name, technologies, month(p.date), [p.description, p.githubUrl || p.demoUrl].filter(Boolean).join("\n"));
    })
  );
  section("Compétences", cv.skills, (items) => text(items.map((s) => s.name).join("  •  ")));
  section("Certifications", cv.certifications, (items) =>
    items.forEach((c) => entry(c.name, c.organization, month(c.issueDate)))
  );
  section("Langues", cv.languages, (items) =>
    text(items.map((l) => `${l.name} (${level(l.level)})`).join("  •  "))
  );

  doc.end();
  return doc;
}

function header(doc, cv, style, width, text) {
  const contacts = [cv.email, cv.phone, cv.location].filter(Boolean).join("  •  ");
  const extra = [cv.birthDate && `Né(e) le ${new Date(cv.birthDate).toLocaleDateString("fr-FR", { timeZone: "UTC" })}`, ...cv.links]
    .filter(Boolean)
    .join("  •  ");

  if (cv.template === "moderne") {
    const height = 140;
    doc.rect(0, 0, doc.page.width, height).fill(style.accent);
    let textWidth = width;
    if (cv.photo) {
      const x = doc.page.width - style.margin - 92;
      try {
        doc.save().circle(x + 46, 70, 46).clip();
        doc.image(cv.photo, x, 24, { cover: [92, 92], align: "center", valign: "center" });
        textWidth -= 110;
      } catch {
        // image illisible : le CV est généré sans photo
      } finally {
        doc.restore();
      }
    }
    doc.x = style.margin;
    doc.y = 30;
    const white = { color: "#FFFFFF", width: textWidth };
    text(cv.name, { ...white, bold: true, size: 22 });
    if (cv.title) text(cv.title, { ...white, size: 12 });
    text(contacts, { ...white, size: 8.5 });
    if (extra) text(extra, { ...white, size: 8.5 });
    doc.y = Math.max(height + 8, doc.y + 8);
    doc.x = style.margin;
    return;
  }

  const align = cv.template === "classique" ? "center" : "left";
  text(cv.name, { bold: true, size: cv.template === "compact" ? 17 : 22, align });
  if (cv.title) text(cv.title, { color: style.accent, size: style.size + 1.5, align });
  text(contacts, { color: GREY, size: style.size - 1, align });
  if (extra) text(extra, { color: GREY, size: style.size - 1, align });
}

// Le PDF complet en mémoire.
function renderToBuffer(cv) {
  return new Promise((resolve, reject) => {
    const doc = renderCv(cv);
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
}

module.exports = { renderToBuffer };
