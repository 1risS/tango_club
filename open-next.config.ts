import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Pages are rendered per request (they read the database), so no incremental cache is configured.
export default defineCloudflareConfig();
