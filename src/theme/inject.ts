export function injectThemeCSS(css: string) {
  let styleEl = document.getElementById("seiri-theme") as HTMLStyleElement;
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "seiri-theme";
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = css;
}
