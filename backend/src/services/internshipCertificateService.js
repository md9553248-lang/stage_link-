const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");
const env = require("../config/env");

const FONTS = {
  regular: require.resolve("dejavu-fonts-ttf/ttf/DejaVuSans.ttf"),
  bold: require.resolve("dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf"),
};

function getVerificationUrl(publicId) {
  return new URL(`/verifier-attestation/${publicId}`, env.clientUrl).toString();
}

function formatDate(value) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

async function renderCertificatePdf(certificate) {
  const verificationUrl = getVerificationUrl(certificate.publicId);
  const qrCode = await QRCode.toBuffer(verificationUrl, {
    type: "png",
    errorCorrectionLevel: "M",
    margin: 1,
    width: 160,
  });

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 58,
      info: {
        Title: `Attestation de stage ${certificate.publicId}`,
        Author: certificate.companyName,
      },
    });
    const chunks = [];
    doc.registerFont("regular", FONTS.regular);
    doc.registerFont("bold", FONTS.bold);
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const width = doc.page.width - 116;
    doc.font("bold").fontSize(23).fillColor("#146B47").text("ATTESTATION DE STAGE", { align: "center", width });
    doc.moveDown(0.5);
    doc.font("regular").fontSize(12).fillColor("#55635B").text(certificate.companyName, { align: "center", width });
    doc.moveDown(2);
    doc.font("regular").fontSize(12).fillColor("#14211B").text("L'entreprise atteste que :", { align: "center", width });
    doc.moveDown(0.6);
    doc.font("bold").fontSize(20).fillColor("#14211B").text(certificate.studentName, { align: "center", width });
    doc.moveDown(0.8);
    doc.font("regular").fontSize(12).fillColor("#14211B").text("a effectué un stage au poste de", { align: "center", width });
    doc.moveDown(0.5);
    doc.font("bold").fontSize(16).fillColor("#146B47").text(certificate.positionTitle, { align: "center", width });
    doc.moveDown(0.6);
    doc.font("regular").fontSize(12).fillColor("#14211B").text(
      `du ${formatDate(certificate.startDate)} au ${formatDate(certificate.endDate)}`,
      { align: "center", width }
    );

    doc.moveDown(2.5);
    doc.moveTo(90, doc.y).lineTo(doc.page.width - 90, doc.y).lineWidth(0.8).strokeColor("#D8E2DC").stroke();
    doc.moveDown(1);
    doc.font("bold").fontSize(9).fillColor("#55635B").text("IDENTIFIANT DE VÉRIFICATION");
    doc.moveDown(0.3);
    doc.font("regular").fontSize(9).fillColor("#14211B").text(certificate.publicId);
    doc.moveDown(0.5);
    doc.font("regular").fontSize(9).fillColor("#55635B").text(
      `Délivrée le ${new Date(certificate.issuedAt).toLocaleDateString("fr-FR", { dateStyle: "long" })}`
    );

    const qrSize = 108;
    doc.image(qrCode, doc.page.width - 58 - qrSize, doc.page.height - 58 - qrSize - 16, {
      width: qrSize,
      height: qrSize,
    });
    doc.font("regular").fontSize(7).fillColor("#55635B").text(
      "Scanner pour vérifier la validité",
      doc.page.width - 58 - qrSize - 10,
      doc.page.height - 58 - 8,
      { width: qrSize + 20, align: "center" }
    );
    doc.end();
  });
}

module.exports = { getVerificationUrl, renderCertificatePdf };
