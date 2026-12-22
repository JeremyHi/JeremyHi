import { Liquid } from "liquidjs";
import { parse } from "yaml";
import {
  cpSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";

const read = (file: string) => readFileSync(file, "utf8");
const engine = new Liquid({
  root: "_includes",
  jekyllInclude: true,
  dynamicPartials: false,
  cache: true,
});
engine.registerFilter("jsonify", (s: string) =>
  JSON.stringify(s).replaceAll("<", "\\u003c"),
);
const site = {
  ...parse(read("_config.yml")),
  data: { projects: parse(read("_data/projects.yml")) },
};
function compile(file: string) {
  const source = read(file);
  const end = source.startsWith("---\n") ? source.indexOf("\n---\n", 4) : -1;
  return {
    meta: end < 0 ? {} : parse(source.slice(4, end)),
    template: engine.parse(end < 0 ? source : source.slice(end + 5)),
  };
}
const layouts = new Map(
  readdirSync("_layouts")
    .filter((n) => n.endsWith(".html"))
    .map((n) => [n.slice(0, -5), compile("_layouts/" + n)]),
);
rmSync("_site", { recursive: true, force: true });
mkdirSync("_site");
for (const name of ["assets", "site.webmanifest", "favicon.ico", "LICENSE"])
  cpSync(name, "_site/" + name, { recursive: true });
const paths: string[] = [];
const urls = new Set<string>();
const files = readdirSync(".")
  .filter((n) => n.endsWith(".html"))
  .concat(
    readdirSync("work", { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => "work/" + d.name + "/index.html"),
  );
for (const file of files.sort()) {
  const { meta: page, template } = compile(file);
  const url = page.permalink ?? "/" + file.replace(/index\.html$/, "");
  if (!/^\/(?:[\w-]+\/)*$/.test(url) || urls.has(url)) throw Error(url);
  urls.add(url);
  page.url = url;
  if (page.sitemap !== false) paths.push(url);
  let content = engine.renderSync(template, { site, page });
  let depth = 0;
  for (let name = page.layout; name;) {
    const layout = layouts.get(name);
    if (!layout || ++depth > layouts.size) throw Error(name);
    content = engine.renderSync(layout.template, { site, page, content });
    name = layout.meta.layout;
  }
  mkdirSync("_site" + url, { recursive: true });
  writeFileSync("_site" + url + "index.html", content);
}
const updated = new Date().toISOString().replace(/\.\d+Z$/, "Z");
for (const name of ["robots.txt", "feed.xml", "sitemap.xml"])
  writeFileSync(
    "_site/" + name,
    engine.parseAndRenderSync(read("_metadata/" + name), {
      site,
      paths,
      updated,
    }),
  );
