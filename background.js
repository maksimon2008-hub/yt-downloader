const MAX_HISTORY = 20;

async function updateHistory(id, patch) {
  const {recentDownloads = []} = await chrome.storage.local.get("recentDownloads");
  const index = recentDownloads.findIndex(item => item.id === id);
  if (index >= 0) recentDownloads[index] = {...recentDownloads[index], ...patch};
  else recentDownloads.unshift({id, ...patch});
  await chrome.storage.local.set({recentDownloads:recentDownloads.slice(0, MAX_HISTORY)});
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "START_DOWNLOAD") return;
  (async () => {
    try {
      const url = new URL(message.url);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("Разрешены только HTTP и HTTPS.");
      const options = {url:url.href, saveAs:true};
      if (message.filename) options.filename = message.filename;
      const id = await chrome.downloads.download(options);
      await updateHistory(id, {filename:message.filename || url.pathname.split("/").pop() || "Медиафайл", state:"in_progress", progress:0, startedAt:Date.now()});
      sendResponse({id});
    } catch (error) {
      sendResponse({error:error.message || "Ошибка загрузки."});
    }
  })();
  return true;
});

chrome.downloads.onChanged.addListener(async delta => {
  if (!delta.id) return;
  const patch = {};
  if (delta.state?.current) patch.state = delta.state.current;
  if (delta.error?.current) patch.error = delta.error.current;
  if (delta.filename?.current) patch.filename = delta.filename.current.split(/[\\/]/).pop();
  if (Object.keys(patch).length) await updateHistory(delta.id, patch);
});

chrome.downloads.onCreated.addListener(async item => {
  const {recentDownloads = []} = await chrome.storage.local.get("recentDownloads");
  const exists = recentDownloads.some(entry => entry.id === item.id);
  if (!exists) {
    recentDownloads.unshift({id:item.id, filename:item.filename?.split(/[\\/]/).pop() || "Медиафайл", state:item.state, progress:item.totalBytes ? Math.round(item.bytesReceived / item.totalBytes * 100) : 0, startedAt:item.startTime ? Date.parse(item.startTime) : Date.now()});
    await chrome.storage.local.set({recentDownloads:recentDownloads.slice(0, MAX_HISTORY)});
  }
});

chrome.downloads.onChanged.addListener(async delta => {
  if (delta.id === undefined) return;
  const items = await chrome.downloads.search({id:delta.id});
  const item = items[0];
  if (!item) return;
  const progress = item.totalBytes > 0 ? Math.round(item.bytesReceived / item.totalBytes * 100) : 0;
  await updateHistory(item.id, {progress, state:item.state, filename:item.filename?.split(/[\\/]/).pop() || "Медиафайл"});
});
