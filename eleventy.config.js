import footnotes from "markdown-it-footnote";

export default function (eleventyConfig) {
  // Footnotes: write [^1] in the text and [^1]: the note, anywhere below it.
  let markdown;
  eleventyConfig.amendLibrary("md", (md) => {
    md.use(footnotes);
    md.renderer.rules.footnote_caption = (tokens, idx) => {
      let n = Number(tokens[idx].meta.id + 1).toString();
      if (tokens[idx].meta.subId > 0) n += ":" + tokens[idx].meta.subId;
      return n;
    };
    md.renderer.rules.footnote_block_open = () =>
      '<section class="footnotes" aria-label="Notes">\n<h2 class="footnotes-title">Notes</h2>\n<ol class="footnotes-list">\n';
    md.renderer.rules.footnote_anchor = (tokens, idx, options, env, slf) => {
      let id = slf.rules.footnote_anchor_name(tokens, idx, options, env, slf);
      if (tokens[idx].meta.subId > 0) id += ":" + tokens[idx].meta.subId;
      return ' <a href="#fnref' + id + '" class="footnote-backref" aria-label="Back to the text">↩&#xFE0E;</a>';
    };
    markdown = md;
  });
  // Lets a Nunjucks page include a block of Markdown, footnotes and all:
  // {% markdown %} ... {% endmarkdown %}
  eleventyConfig.addPairedShortcode("markdown", (content) => markdown.render(content));

  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.ignores.add("README.md");
  eleventyConfig.ignores.add("essay-template.md");

  // Essays, oldest first. Every Markdown file in /essays becomes one.
  eleventyConfig.addCollection("essays", (api) =>
    api.getFilteredByGlob("essays/*.md").sort((a, b) => a.date - b.date)
  );

  eleventyConfig.addFilter("readableDate", (d) =>
    new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
  );
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("rfcDate", (d) => new Date(d).toUTCString());
  eleventyConfig.addFilter("readingTime", (html) => {
    const words = String(html || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 230)) + " min read";
  });
  eleventyConfig.addFilter("plainText", (html) =>
    String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
  );
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v));
  eleventyConfig.addFilter("newestFirst", (arr) => arr.slice().reverse());
  eleventyConfig.addFilter("take", (arr, n) => arr.slice(0, n));

  return {
    dir: { input: ".", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
