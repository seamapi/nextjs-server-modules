const path = require("path")
const fs = require("fs/promises")

const init = async ({ dir, verbose }) => {
  const logv = verbose ? console.log : () => {}

  const nsmDir = `${dir}/.nsm`

  logv("removing and copying nsm... ", { nsmDir })
  await fs.rm(nsmDir, { recursive: true, force: true })
  await fs.cp(path.resolve(__dirname, "../nsm"), nsmDir, { recursive: true })

  return { nsmDir }
}

module.exports = { init, default: init }
