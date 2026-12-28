const icons = {
  pen: "M4 16 16 4Q18 2 20 4T20 8L8 20 3 21Z M14 6l4 4M4 16l4 4",
  erase: "M10 20 3 13Q2 12 3 11L12 2Q13 1 14 2L22 10 12 20H21M7 7l10 10",
  hand: "M8 12V5a1.6 1.6 0 0 1 3.2 0v6-8a1.6 1.6 0 0 1 3.2 0v8-6a1.6 1.6 0 0 1 3.2 0v7-4a1.6 1.6 0 0 1 3.2 0v7c0 9-10 9-13 5l-5-7c-1.6-2 1-4 3-2L8 13Z",
  cube: "M12 2 21 7V17L12 22 3 17V7ZM3 7l9 5 9-5M12 12V22",
  home: "M3 9V4H8 M16 4H21V9 M21 15V20H16M8 20H3V15 M9 12H15M12 9V15",
  undo: "M9 5 3 11 9 17 M3 11H15Q21 11 21 17V19",
  redo: "M15 5 21 11 15 17 M21 11H9Q3 11 3 17V19",
  plus: "M5 12H19M12 5V19",
  minus: "M5 12H19",
  down: "M6 9 12 15 18 9",
  dive: "M16 10a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15 15l6 6M7 10h5M9.5 7.5v5",
  save: "M12 2V15M7 10l5 5 5-5M3 15V20Q3 21 4 21H20Q21 21 21 20V15",
};
export function icon(name) {
  const w = ["pen", "hand", "cube", "erase", "home"].includes(name) ? 22 : 18;
  return `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
}
document.querySelectorAll("[data-i]").forEach((el) => {
  el.insertAdjacentHTML("afterbegin", icon(el.dataset.i));
  if (el.title) el.setAttribute("aria-label", el.title);
});
