// Routes determine the language, so shared links and offline previews work without storage.
export function locale(url: URL) {
  const zh = /^\/zh(?:\/|$)/.test(url.pathname);
  const path = url.pathname.replace(/^\/zh(?=\/|$)/, "").replace(/\/?$/, "/");
  const t = (en: string, cn: string) => zh ? cn : en;
  const page = (href: string) => zh && href.startsWith("/") && (!href.includes(".") || href === "/cv.pdf")
    ? "/zh" + href : href;
  return { zh, path, t, page, lang: t("en", "zh-Hans") };
}
