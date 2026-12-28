// Refaz a demo do PAR com as telas atuais do app e grava em public/demo/par.
// Uso: node scripts/demo-par/montar.mjs <pasta do projeto PAR>
// A pasta precisa ter o frontend instalado (npm ci dentro de frontend/). Nada muda nela.
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const par = resolve(process.argv[2] ?? "");
const frontend = join(par, "frontend");
if (!process.argv[2] || !existsSync(join(frontend, "node_modules"))) {
  console.error("Diga a pasta do PAR, com o frontend instalado: node scripts/demo-par/montar.mjs ../financas-casal");
  process.exit(1);
}

const pacote = (nome) => join(frontend, "node_modules", nome);
const doPar = createRequire(join(frontend, "package.json"));
const importar = async (nome) => import(pathToFileURL(doPar.resolve(nome)).href);
const { build } = await importar("vite");
const { default: react } = await importar("@vitejs/plugin-react");
const { version } = JSON.parse(readFileSync(join(par, "package.json"), "utf-8"));
const saida = resolve(aqui, "../../public/demo/par");

await build({
  configFile: false,
  root: aqui,
  base: "./",
  publicDir: false,
  plugins: [react()],
  resolve: {
    alias: {
      "@par": join(frontend, "src"),
      "firebase/app": join(aqui, "firebase-falso.ts"),
      "firebase/auth": join(aqui, "firebase-falso.ts"),
      "react-router-dom": pacote("react-router-dom"),
      "react-dom": pacote("react-dom"),
      react: pacote("react"),
    },
  },
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __APP_COMMIT__: '""',
    "import.meta.env.VITE_API_URL": '"/demo-api"',
  },
  build: {
    outDir: saida,
    emptyOutDir: false,
    // Nomes fixos: montar de novo troca os arquivos no lugar, sem sobrar velho.
    rollupOptions: { output: { entryFileNames: "assets/[name].js", chunkFileNames: "assets/[name].js", assetFileNames: "assets/[name][extname]" } },
  },
});
copyFileSync(join(frontend, "public/favicon.svg"), join(saida, "favicon.svg"));
console.log("Demo do PAR pronta em public/demo/par");
