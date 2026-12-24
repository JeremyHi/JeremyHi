use liquid_core::{Display_filter, Filter, FilterReflection, ParseFilter, Runtime, Value, ValueView};
use serde_json::{Value as Json, json};
use std::{
    collections::HashMap,
    fs,
    path::Path,
};
use time::{OffsetDateTime, format_description::well_known::Rfc3339};

type Result<T> = std::result::Result<T, Box<dyn std::error::Error>>;

#[derive(Clone, ParseFilter, FilterReflection)]
#[filter(
    name = "jsonify",
    description = "Encode a string for an inline script",
    parsed(JsonString)
)]
struct Jsonify;

#[derive(Debug, Default, Display_filter)]
#[name = "jsonify"]
struct JsonString;

impl Filter for JsonString {
    fn evaluate(&self, input: &dyn ValueView, _: &dyn Runtime) -> liquid_core::Result<Value> {
        Ok(Value::scalar(
            json!(input.to_kstr().as_str()).to_string().replace('<', "\\u003c"),
        ))
    }
}

fn front_matter(source: &str) -> Result<(Json, &str)> {
    if let Some(rest) = source.strip_prefix("---\n") {
        let (yaml, body) = rest.split_once("\n---\n").ok_or("Unclosed front matter")?;
        Ok((serde_yaml_ng::from_str(yaml)?, body))
    } else {
        Ok((json!({}), source))
    }
}

fn copy(from: &Path, to: &Path) -> Result<()> {
    if from.is_symlink() {
        return Err(format!("Refusing symlink {}", from.display()).into());
    }
    if from.is_dir() {
        fs::create_dir_all(to)?;
        for entry in fs::read_dir(from)? {
            let entry = entry?;
            if !entry.file_name().to_string_lossy().starts_with('.') {
                copy(&entry.path(), &to.join(entry.file_name()))?;
            }
        }
    } else {
        fs::copy(from, to)?;
    }
    Ok(())
}

fn main() -> Result<()> {
    if !Path::new("_config.yml").is_file() {
        return Err("Run from the site root".into());
    }
    let mut site: Json = serde_yaml_ng::from_str(&fs::read_to_string("_config.yml")?)?;
    let projects: Json = serde_yaml_ng::from_str(&fs::read_to_string("_data/projects.yml")?)?;
    site["data"] = json!({ "projects": projects });
    let pages = pages(&site)?;
    if std::env::args().nth(1).as_deref() == Some("--cards") {
        let cards: Vec<_> = pages.iter().map(|(page, _)| &page["card"]).collect();
        println!("{}", json!({"url":site["url"],"cards":cards}));
        return Ok(());
    }
    let out = Path::new("_site");
    if out.exists() {
        fs::remove_dir_all(out)?;
    }
    fs::create_dir(out)?;
    for name in ["assets", "site.webmanifest", "favicon.ico", "LICENSE"] {
        copy(Path::new(name), &out.join(name))?;
    }
    let parser = build_parser()?;
    let layouts = load_layouts(&parser)?;
    let paths = render_pages(out, &site, &parser, &layouts, pages)?;
    let updated = OffsetDateTime::now_utc().replace_nanosecond(0)?.format(&Rfc3339)?;
    let globals = liquid::to_object(&json!({"site":site,"paths":paths,"updated":updated}))?;
    for name in ["robots.txt", "feed.xml", "sitemap.xml"] {
        let template = parser.parse_file(Path::new("_metadata").join(name))?;
        fs::write(out.join(name), template.render(&globals)?)?;
    }
    Ok(())
}

fn build_parser() -> Result<liquid::Parser> {
    let mut partials = liquid::partials::EagerCompiler::<liquid::partials::InMemorySource>::empty();
    for file in fs::read_dir("_includes")? {
        let file = file?;
        partials.add(
            file.file_name().to_string_lossy().to_string(),
            fs::read_to_string(file.path())?,
        );
    }
    let parser = liquid::ParserBuilder::with_stdlib()
        .tag(liquid_lib::jekyll::IncludeTag)
        .filter(Jsonify)
        .partials(partials)
        .build()?;
    Ok(parser)
}

type Layouts = HashMap<String, (Json, liquid::Template)>;
fn load_layouts(parser: &liquid::Parser) -> Result<Layouts> {
    let mut layouts = HashMap::new();
    for file in fs::read_dir("_layouts")? {
        let path = file?.path();
        if path.extension().is_none_or(|x| x != "html") {
            continue;
        }
        let source = fs::read_to_string(&path)?;
        let (meta, body) = front_matter(&source)?;
        layouts.insert(
            path.file_stem().unwrap().to_string_lossy().to_string(),
            (meta, parser.parse(body)?),
        );
    }
    Ok(layouts)
}

// Render each project at its own URL from the same Work template and data.
// A link reader sees the project metadata without following a redirect.
type Pages = Vec<(Json, String)>;
fn pages(site: &Json) -> Result<Pages> {
    let mut files = Vec::new();
    for file in fs::read_dir(".")? {
        let path = file?.path();
        if path.extension().is_some_and(|x| x == "html") {
            files.push(path);
        }
    }
    files.sort();
    let mut pages = Vec::new();
    for path in files {
        let source = fs::read_to_string(&path)?;
        let (mut page, body) = front_matter(&source)?;
        if !page["layout"].is_string() {
            return Err(format!("Missing layout in {}", path.display()).into());
        }
        let url = match page["permalink"].as_str() {
            Some(url) => url.to_owned(),
            None if path == Path::new("./index.html") => "/".to_owned(),
            None => return Err(format!("Missing permalink in {}", path.display()).into()),
        };
        page["url"] = json!(url);
        page["section"] = Json::Null;
        page["card_name"] = page["heading"].clone();
        pages.push((page.clone(), body.to_owned()));
        if url == "/work/" {
            for group in ["professional", "products", "previous"] {
                for project in site["data"]["projects"][group].as_array().ok_or("Missing work group")? {
                    let slug = project["slug"].as_str().ok_or("Missing project slug")?;
                    let mut detail = page.clone();
                    detail["url"] = json!(format!("/work/{slug}/"));
                    detail["section"] = json!(slug);
                    detail["sitemap"] = json!(false);
                    detail["card_name"] = project.get("card_name").unwrap_or(&project["name"]).clone();
                    detail["caption"] = project["caption"].clone();
                    detail["phase"] = project["phase"].clone();
                    detail["og_description"] = project["summary"].clone();
                    pages.push((detail, body.to_owned()));
                }
            }
        }
    }
    let mut urls = std::collections::HashSet::new();
    let mut ids = std::collections::HashSet::new();
    for (page, _) in &mut pages {
        let url = page["url"].as_str().unwrap();
        if !url.starts_with('/')
            || !url.ends_with('/')
            || !url.chars().all(|c| c.is_ascii_alphanumeric() || "/-_".contains(c))
            || url.contains("//")
            || !urls.insert(url.to_owned())
        {
            return Err(format!("Invalid or duplicate URL: {url}").into());
        }
        let id = url
            .trim_matches('/')
            .rsplit('/')
            .next()
            .filter(|s| !s.is_empty())
            .unwrap_or("home");
        if !ids.insert(id.to_owned()) {
            return Err(format!("Duplicate preview filename: {id}").into());
        }
        if !matches!(page["phase"].as_str(), Some("day" | "night" | "blue")) {
            return Err(format!("Missing or invalid skyline phase for {url}").into());
        }
        let name = page["card_name"].as_str().ok_or("Missing card name")?;
        let caption = page["caption"].as_str().ok_or("Missing card caption")?;
        let description = page["og_description"].as_str().ok_or("Missing card description")?;
        let title = if url == "/" {
            format!("{name} · {caption}")
        } else {
            format!("{name} · {}", site["name"].as_str().ok_or("Missing site name")?)
        };
        page["card"] = json!({
            "id":id, "url":url, "name":name, "title":title, "caption":caption,
            "phase":page["phase"], "description":description
        });
    }
    Ok(pages)
}

fn render_pages(
    out: &Path,
    site: &Json,
    parser: &liquid::Parser,
    layouts: &Layouts,
    pages: Pages,
) -> Result<Vec<String>> {
    let mut paths = Vec::new();
    for (page, body) in pages {
        let url = page["url"].as_str().unwrap();
        if page["sitemap"] != false {
            paths.push(url.to_owned());
        }
        let mut globals = liquid::to_object(&json!({"site":site,"page":page}))?;
        let mut html = parser.parse(&body)?.render(&globals)?;
        let mut layout = page["layout"].as_str();
        let mut depth = 0;
        while let Some(name) = layout {
            depth += 1;
            if depth > layouts.len() {
                return Err("Layout cycle".into());
            }
            let (meta, template) = layouts.get(name).ok_or_else(|| format!("Unknown layout {name}"))?;
            globals.insert("content".into(), Value::scalar(html));
            html = template.render(&globals)?;
            layout = meta["layout"].as_str();
        }
        let dir = out.join(&url[1..]);
        fs::create_dir_all(&dir)?;
        fs::write(dir.join("index.html"), html)?;
    }
    Ok(paths)
}
