(() => {
  if (window.__ytDownloaderHelperInstalled) return;
  window.__ytDownloaderHelperInstalled = true;

  const addButton = () => {
    if (!location.pathname.startsWith("/watch")) return;
    if (document.getElementById("ytdl-helper-button")) return;
    const target = document.querySelector("#top-level-buttons-computed") || document.querySelector("#actions");
    if (!target) return;
    const button = document.createElement("button");
    button.id = "ytdl-helper-button";
    button.type = "button";
    button.textContent = "↓ Загрузчик";
    button.title = "Открыть YT Downloader";
    button.style.cssText = "height:36px;padding:0 14px;margin-left:8px;border:0;border-radius:18px;background:#292b32;color:#f5f5f5;font:600 13px Arial,sans-serif;cursor:pointer;white-space:nowrap";
    button.addEventListener("mouseenter", () => button.style.background = "#3a3d46");
    button.addEventListener("mouseleave", () => button.style.background = "#292b32");
    button.addEventListener("click", () => {
      button.textContent = "Откройте расширение ↗";
      button.style.background = "#4a2429";
      setTimeout(() => { button.textContent = "↓ Загрузчик"; button.style.background = "#292b32"; }, 2200);
    });
    target.append(button);
  };

  const observer = new MutationObserver(addButton);
  observer.observe(document.documentElement, {childList:true, subtree:true});
  addButton();
})();
