import test from "ava"
import getPort from "get-port"
import axios from "axios"
import { getNext16SampleProject } from "./fixtures/get-sample-project-next16"

// Next 16.5 hands the second positional arg of build() to a native bool, which
// used to make `nsm build` fail with BooleanExpected.
test("build with next 16.5 and check health", async (t) => {
  const { getNsmIndex } = await getNext16SampleProject()
  const port = await getPort()
  const server = await getNsmIndex({ port })

  const { data: res } = await axios.get(`http://localhost:${port}/api/health`)
  t.truthy(res.includes("healthy!"))

  server.close()
})
