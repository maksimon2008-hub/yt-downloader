const $ = (id) => document.getElementById(id);
let activeTab = null;

function showStatus(message, error = false) {
  const el = $("status");
  el.textContent = message;
  el.classList.remove("hidden", "error");
  if (error) el.classList.add("error");
}
function safeName(value) {
  return value.replace(/[\\/:*?"<>|]+/g, "_").trim().slice(0, 160);
}

async function loadCurrentTab() {
  const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
  activeTab = tab;
  const isYouTube = tab?.url && /^https?:\/\/(www\.)?youtube\.com\/watch/.test(tab.url);
  $("pageTitle").textContent = isYouTube ? (tab.title || "Видео YouTube").replace(/ - YouTube$/, "") : "YouTube не открыт";
  $("pageUrl").textContent = isYouTube ? new URL(tab.url).pathname + new URL(tab.url).search : "Перейдите на страницу ролика";
  $("pageNote").textContent = isYouTube
    ? "Для собственного ролика используйте официальную загрузку в YouTube Studio. Расширение не извлекает защищённые потоки."
    : "Откройте ролик YouTube, чтобы увидеть информацию о текущей вкладке.";
  $("openStudio").classList.toggle("hidden", !isYouTube);
}

async function refreshDownloads() {
  const {recentDownloads = []} = await chrome.storage.local.get("recentDownloads");
  const list = $("downloadList");
  list.replaceChildren();
  if (!recentDownloads.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Пока здесь пусто";
    list.append(empty);
    return;
  }
  recentDownloads.slice(0,4).forEach(item => {
    const row = document.createElement("div");
    row.className = "download-item";
    const title = document.createElement("strong");
    title.textContent = item.filename || "Медиафайл";
    const meta = document.createElement("small");
    meta.textContent = item.state === "complete" ? "Завершено" : item.state === "interrupted" ? "Прервано" : "Загрузка";
    row.append(title, meta);
    if (item.state === "in_progress") {
      const bar = document.createElement("div"); bar.className = "progress";
      const fill = document.createElement("span"); fill.style.width = Math.max(3, item.progress || 0) + "%";
      bar.append(fill); row.append(bar);
    }
    list.append(row);
  });
}

$("downloadButton").addEventListener("click", async () => {
  const raw = $("fileUrl").value.trim();
  if (!raw) return showStatus("Вставьте прямую ссылку на файл.", true);
  let url;
  try { url = new URL(raw); } catch { return showStatus("Проверьте ссылку: формат URL неверный.", true); }
  if (!["http:", "https:"].includes(url.protocol)) return showStatus("Поддерживаются только ссылки HTTP и HTTPS.", true);
  if (/(^|\.)youtube\.com$|(^|\.)youtu\.be$/i.test(url.hostname)) {
    return showStatus("Ссылка на страницу YouTube не является прямой ссылкой на файл. Для своих роликов используйте YouTube Studio.", true);
  }
  const filename = safeName($("filename").value.trim());
  try {
    const id = await chrome.runtime.sendMessage({type:"START_DOWNLOAD", url:url.href, filename});
    if (id?.error) return showStatus(id.error, true);
    showStatus("Загрузка добавлена в очередь.");
    $("fileUrl").value = "";
    $("filename").value = "";
    await refreshDownloads();
  } catch (e) {
    showStatus("Не удалось начать загрузку: " + e.message, true);
  }
});

$("pasteUrl").addEventListener("click", async () => {
  try { $("fileUrl").value = await navigator.clipboard.readText(); }
  catch { showStatus("Браузер не разрешил чтение буфера обмена. Вставьте ссылку вручную.", true); }
});
$("openDownloads").addEventListener("click", () => chrome.tabs.create({url:"chrome://downloads"}));
$("openStudio").addEventListener("click", () => chrome.tabs.create({url:"https://studio.youtube.com/"}));
$("clearHistory").addEventListener("click", async () => {
  await chrome.storage.local.set({recentDownloads:[]});
  refreshDownloads();
});
loadCurrentTab();
refreshDownloads();
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.recentDownloads) refreshDownloads();
});
