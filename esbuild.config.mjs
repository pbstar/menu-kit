import * as esbuild from "esbuild";

// prettier 内部按需动态加载解析器插件，打进 bundle 会失效，所以保持外部依赖，
// 由 vsce 随插件一起打包 node_modules/prettier。
await esbuild.build({
  entryPoints: ["src/extension.ts"],
  outfile: "dist/extension.js",
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node20",
  external: ["vscode", "prettier", "prettier-plugin-markdown-compact-tables"],
  minify: true,
});
