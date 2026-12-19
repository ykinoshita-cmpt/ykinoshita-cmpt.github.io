const openSearch = document.querySelector("#open-search");
const dialog = document.querySelector("dialog");
const query = document.querySelector("#search-query");
const status = document.querySelector("#search-status");
const results = document.querySelector("#search-results");

if (typeof dialog.showModal === "function") {
  const isJapanese = document.documentElement.lang === "ja";
  const noResults = isJapanese ? "一致するページがありません。" : "No matching pages.";
  const unavailable = isJapanese ? "サイト内検索を利用できません。" : "Search is temporarily unavailable.";
  let pages;
  openSearch.hidden = false;

  function loadPages() {
    const navigation = [...document.querySelectorAll("nav a:not([hreflang])")];
    return Promise.all(navigation.map(async (link) => {
      const response = await fetch(link.href);
      if (!response.ok) throw new Error("Search could not load " + link.textContent);
      const page = new DOMParser().parseFromString(await response.text(), "text/html");
      return {
        title: link.textContent,
        url: link.href,
        text: page.querySelector("main").textContent.toLowerCase()
      };
    }));
  }

  async function showResults() {
    const currentQuery = query.value;
    const terms = currentQuery.trim().toLowerCase().split(/\s+/u).filter(Boolean);
    results.replaceChildren();
    status.textContent = "";
    if (terms.length === 0) return;

    try {
      pages ??= loadPages();
      const index = await pages;
      if (query.value !== currentQuery) return;
      const matches = index.filter((page) => terms.every((term) => page.text.includes(term)));
      results.replaceChildren(...matches.map(({ title, url }) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = url;
        link.textContent = title;
        item.append(link);
        return item;
      }));
      status.textContent = matches.length === 0 ? noResults : "";
    } catch {
      pages = undefined;
      if (query.value === currentQuery) status.textContent = unavailable;
    }
  }

  openSearch.addEventListener("click", () => {
    dialog.showModal();
    query.focus();
  });
  query.addEventListener("input", showResults);
}
