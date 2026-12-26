const path = require("path")
const findUp = require("find-up")
const { init } = require("./init")

const getNextjsOptions = ({ packageDirWithNext, dir }) => ({
  build: require(`${packageDirWithNext}/node_modules/next/dist/build/index`)
    .default,
  generateRoutes: require(`${dir}/.nsm/scripts/generate-routes.js`)
    .generateRoutes,
})

const getNextlessOptions = ({ dir }) => ({
  build: require(`${dir}/.nsm/scripts/nsm-build.js`).nsmBuild,
  generateRoutes: require(`${dir}/.nsm/scripts/generate-routes.js`)
    .generateNsmRoutes,
})

const build = async ({
  dir,
  verbose,
  skipBuild = false,
  nextless = false,
  onlyApiFiles = false,
  skipNextBuild = false,
}) => {
  if (skipNextBuild) {
    console.log("Deprecated. Use --skip-build and/or --nextless instead")
    return
  }

  const logv = verbose ? console.log : () => {}
  const packageDirWithNext =
    (await findUp(
      async (directory) => {
        const hasNext = await findUp.exists(
          path.join(directory, "node_modules/next"),
        )
        return hasNext && directory
      },
      {
        type: "directory",
        cwd: dir,
      },
    )) || dir
  logv({ packageDirWithNext })

  if (!nextless) {
    try {
      require.resolve(`${packageDirWithNext}/node_modules/next`)
    } catch (e) {
      throw new Error(
        `Couldn't find next module, it might not be installed in your project. I checked the path: "${dir}/node_modules/next"`,
      )
    }
  }

  await init({ dir, verbose })

  logv({ skipBuild, onlyApiFiles })

  const executionOptions = nextless
    ? getNextlessOptions({
        dir,
      })
    : getNextjsOptions({
        packageDirWithNext,
        dir,
      })

  if (!skipBuild) {
    // Run the build command
    logv("building...")
    // Next's internal build() is positional and its signature differs across
    // majors (<=14: dir, reactProductionProfiling, debugOutput, runLint, ...;
    // 15: dir, reactProductionProfiling, debugOutput, debugPrerender, runLint;
    // 16: dir, analyze, reactProductionProfiling, debugOutput, debugPrerender).
    // Pass strict booleans: Next 16.5+ hands the 2nd arg (analyze) to a native
    // bool field, so null throws BooleanExpected.
    await executionOptions.build(dir, false, false, false, false)
  }

  logv("generating routes...")
  await executionOptions.generateRoutes({
    onlyApiFiles,
    skipBuild,
  })

  logv("copying nextjs config...")
  await require(`${dir}/.nsm/scripts/copy-nextjs-config.js`).copyNextjsConfig()
}

module.exports = { build, default: build }
