use liquid_core::{Display_filter, Filter, FilterReflection, ParseFilter, Runtime, Value, ValueView};
use serde_json::{Value as Json, json};
use std::{
    collections::HashMap,
    fs,
    path::{Path, PathBuf},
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
    let out = Path::new("_site");
    if out.exists() {
        fs::remove_dir_all(out)?;
    }
    fs::create_dir(out)?;
    for name in ["assets", "site.webmanifest", "favicon.ico", "LICENSE"] {
        copy(Path::new(name), &out.join(name))?;
    }
    let mut site: Json = serde_yaml_ng::from_str(&fs::read_to_string("_config.yml")?)?;
    let projects: Json = serde_yaml_ng::from_str(&fs::read_to_string("_data/projects.yml")?)?;
    site["data"] = json!({ "projects": projects });
    let parser = build_parser()?;
    let layouts = load_layouts(&parser)?;
    let paths = render_pages(out, &site, &parser, &layouts)?;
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

fn page_files() -> Result<Vec<PathBuf>> {
    let mut pages = Vec::new();
    for file in fs::read_dir(".")? {
        let path = file?.path();
        if path.extension().is_some_and(|x| x == "html") {
            pages.push(path);
        }
    }
    for dir in fs::read_dir("work")? {
        let path = dir?.path().join("index.html");
        if path.is_file() {
            pages.push(path);
        }
    }
    pages.sort();
    Ok(pages)
}

fn render_pages(out: &Path, site: &Json, parser: &liquid::Parser, layouts: &Layouts) -> Result<Vec<String>> {
    let mut paths = Vec::new();
    let mut urls = std::collections::HashSet::new();
    for path in page_files()? {
        let source = fs::read_to_string(&path)?;
        let (mut page, body) = front_matter(&source)?;
        if !page["layout"].is_string() {
            return Err(format!("Missing layout in {}", path.display()).into());
        }
        let url = match page["permalink"].as_str() {
            Some(url) => url.to_owned(),
            None if path == Path::new("./index.html") => "/".to_owned(),
            None if path.ends_with("index.html") => format!("/{}/", path.parent().unwrap().display()),
            None => return Err(format!("Missing permalink in {}", path.display()).into()),
        };
        if !url.starts_with('/')
            || !url.ends_with('/')
            || !url.chars().all(|c| c.is_ascii_alphanumeric() || "/-_".contains(c))
            || url.contains("//")
            || !urls.insert(url.clone())
        {
            return Err(format!("Invalid or duplicate URL: {url}").into());
        }
        page["url"] = json!(url);
        if page["sitemap"] != false {
            paths.push(url.clone());
        }
        let mut globals = liquid::to_object(&json!({"site":site,"page":page}))?;
        let mut html = parser.parse(body)?.render(&globals)?;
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
