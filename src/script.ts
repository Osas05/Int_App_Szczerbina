const styles: Record<string, string> = {
  "Styl 1": "style-1.css",
  "Styl 2": "style-2.css",
  "Styl 3": "style-3.css"
};

function applyStyle(styleFile: string) {
  const old = document.getElementById("dynamic-style");
  if (old) old.remove();
  const link = document.createElement("link");
  link.id = "dynamic-style";
  link.rel = "stylesheet";
  link.href = styleFile;
  document.head.appendChild(link);
}

const linksContainer = document.getElementById("style-links");
Object.entries(styles).forEach(([name, file]) => {
  const btn = document.createElement("button");
  btn.textContent = name;
  btn.onclick = () => applyStyle(file);
  linksContainer?.appendChild(btn);
});

applyStyle(styles["Styl 1"]);
