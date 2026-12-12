import createMDX from "@next/mdx";
import remarkFrontmatter from "remark-frontmatter";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";

const withMDX = createMDX({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter],
  },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["js", "jsx", "ts", "tsx", "md", "mdx"],
  // Production is a static export served by nginx (see deploy/README.md):
  // `next build` writes plain HTML/CSS/JS to out/.
  output: "export",
  // The Next image optimizer needs a Node server, which a static export
  // doesn't have, so images are served as-is from public/assets/.
  images: { unoptimized: true },
};

export default withMDX(nextConfig);
