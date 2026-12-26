import execa from "execa"
import { build } from "lib/build"
import fs from "fs"
import path from "path"

// Copies the sample project next to the original (so it still resolves nsm's
// peer dependencies from the repo's node_modules) and moves it to Next 16.5.x.
export const getNext16SampleProject = async () => {
  const assetsPath = path.resolve(__dirname, "assets")
  const projectPath = path.join(assetsPath, "nextjs16-sample-project")

  fs.rmSync(projectPath, { recursive: true, force: true })
  fs.cpSync(path.join(assetsPath, "nextjs-sample-project"), projectPath, {
    recursive: true,
    filter: (src) => !/[\\/](node_modules|\.next|\.nsm)$/.test(src),
  })

  // nsm can't serve the chunked edge output Next 16 emits, so Next 16 projects
  // can't have edge API routes yet.
  fs.rmSync(path.join(projectPath, "pages", "api", "edge.ts"), { force: true })

  await execa(
    "yarn",
    [
      "add",
      "next@16.5.3",
      "react@^19.0.0",
      "react-dom@^19.0.0",
      "--ignore-engines",
    ],
    { cwd: projectPath },
  )

  await build({ dir: projectPath, verbose: false })

  const nsmPath = path.join(projectPath, ".nsm")
  return {
    projectPath,
    getNsmIndex: require(path.join(nsmPath, "index.ts")).default,
  }
}
