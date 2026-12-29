import api from "../services/api";

// Les CV et documents exigent le jeton de connexion : un simple lien ne suffit pas.
export async function openProtectedFile(path, { download, onError } = {}) {
  const tab = download ? null : window.open("", "_blank");
  try {
    const { data } = await api.get(path, { responseType: "blob" });
    const url = URL.createObjectURL(data);
    if (tab) {
      tab.location.href = url;
    } else {
      const link = document.createElement("a");
      link.href = url;
      link.download = download || "document";
      link.click();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (err) {
    tab?.close();
    if (onError) onError(err);
    else window.alert("Impossible d'ouvrir ce fichier.");
  }
}
