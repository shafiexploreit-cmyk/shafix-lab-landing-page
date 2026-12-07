import fs from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

/** Public address of the site. Switch to https://shafixlab.com once that domain is live: every link and preview follows. */
const SITE_URL = "https://shafix-lab.vercel.app";

/** Routes that get their own HTML head, so a shared link previews with its own title, text and image. */
const PAGES = [
  {
    path: "/world",
    file: "world.html", // vercel.json serves /world from this file
    title: "Inside Shafix — a journey a million times smaller | Shafix Lab",
    description:
      "Shrink 10× at a time through Shafix Lab: the agency, its work, process, crew, AI layer and values, down to the idea at its core.",
    image: "/og-world.png",
    imageAlt: "Inside Shafix: a journey a million times smaller.",
  },
];

const metaTag = (key: string) => new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*(")`);

/** Replaces the value captured between a tag's two groups; fails the build if index.html no longer has the tag. */
const setTag = (html: string, pattern: RegExp, value: string) => {
  if (!pattern.test(html)) throw new Error(`shafix-seo: ${pattern} not found in index.html`);
  return html.replace(pattern, (_match, start: string, end: string) => `${start}${value}${end}`);
};

/** Fills __SITE_URL__ in index.html, writes a page per entry in PAGES, and generates sitemap.xml and robots.txt. */
const seo = (): Plugin => {
  let outDir = "dist";
  return {
    name: "shafix-seo",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    // "pre": before Vite's own HTML pass, which would otherwise treat "__SITE_URL__/" as a relative path and prefix it.
    transformIndexHtml: { order: "pre", handler: (html) => html.replaceAll("__SITE_URL__", SITE_URL) },
    writeBundle() {
      const index = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
      for (const page of PAGES) {
        const url = SITE_URL + page.path;
        const image = SITE_URL + page.image;
        let html = setTag(index, /(<title>)[^<]*(<\/title>)/, page.title);
        html = setTag(html, /(<link rel="canonical" href=")[^"]*(")/, url);
        const values: [string, string][] = [
          ["description", page.description],
          ["og:title", page.title],
          ["og:description", page.description],
          ["og:url", url],
          ["og:image", image],
          ["og:image:alt", page.imageAlt],
          ["twitter:title", page.title],
          ["twitter:description", page.description],
          ["twitter:image", image],
        ];
        for (const [key, value] of values) html = setTag(html, metaTag(key), value);
        fs.writeFileSync(path.join(outDir, page.file), html);
      }

      const today = new Date().toISOString().slice(0, 10);
      const urls = ["/", ...PAGES.map((page) => page.path)]
        .map((p) => `  <url>\n    <loc>${SITE_URL}${p}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
        .join("\n");
      fs.writeFileSync(
        path.join(outDir, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
      );
      fs.writeFileSync(path.join(outDir, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
    },
  };
};

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), seo(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
