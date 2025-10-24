import { Container, getRandom } from "@cloudflare/containers";
import { env } from "cloudflare:workers"

export class Backend extends Container<Env>{
  defaultPort = 8080; // pass requests to port 8080 in the container
  sleepAfter = "2h"; // only sleep a container if it hasn't gotten requests in 2 hours
  envVars = {
    R2_ACCESS_KEY: this.env.R2_ACCESS_KEY,
    R2_SECRET_KEY: this.env.R2_SECRET_KEY,
  }
}

export interface Env {
  BACKEND: DurableObjectNamespace<Backend>;
  ASSETS: Fetcher;
  R2_ACCESS_KEY: string;
  R2_SECRET_KEY: string;
}

const INSTANCE_COUNT = 3;

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api")) {
      // note: "getRandom" to be replaced with latency-aware routing in the near future
      // this is a temporary helper
      const containerInstance = await getRandom(env.BACKEND, INSTANCE_COUNT);
      // Rewrite the path to remove /api prefix for the container
      const newUrl = new URL(request.url);
      newUrl.pathname = newUrl.pathname.replace(/^\/api/, "");
      const modifiedRequest = new Request(newUrl, request);
      return containerInstance.fetch(modifiedRequest);
    }
    // Fall through to serve static assets - wrangler will handle this automatically
    return env.ASSETS.fetch(request);
  },
};
