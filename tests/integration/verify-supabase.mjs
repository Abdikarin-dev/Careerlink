import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..", "..");
const envPath = path.join(repoRoot, "frontend", ".env");
const requireFromFrontend = createRequire(
  path.join(repoRoot, "frontend", "package.json")
);

function loadEnvFile(filePath) {
  const vars = {};
  if (!fs.existsSync(filePath)) return vars;
  const content = fs.readFileSync(filePath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    vars[key] = value;
  }
  return vars;
}

async function run() {
  const env = { ...loadEnvFile(envPath), ...process.env };
  const url = env.VITE_SUPABASE_URL;
  const key = env.VITE_SUPABASE_ANON_KEY;

  if (!url || !key) {
    console.error(
      "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in frontend/.env"
    );
    process.exit(1);
  }

  const { createClient } = requireFromFrontend("@supabase/supabase-js");
  const supabase = createClient(url, key);

  console.log("1) Checking seeded skills catalog...");
  const { data: skills, error: skillsError } = await supabase
    .from("skills")
    .select("id, name, category")
    .order("name");

  if (skillsError) {
    throw new Error(`Skills query failed: ${skillsError.message}`);
  }
  console.log(`   PASS: Loaded ${skills.length} skills.`);

  console.log("2) Checking get_skill_matches RPC...");
  const dummyUuid = "00000000-0000-0000-0000-000000000000";
  const { error: matchError } = await supabase.rpc("get_skill_matches", {
    target_user_id: dummyUuid,
  });
  if (matchError) {
    throw new Error(`get_skill_matches RPC failed: ${matchError.message}`);
  }
  console.log("   PASS: get_skill_matches RPC is callable.");

  console.log("3) Checking get_user_rating_summary RPC...");
  const { error: ratingError } = await supabase.rpc(
    "get_user_rating_summary",
    { target_user_id: dummyUuid }
  );
  if (ratingError) {
    throw new Error(`get_user_rating_summary RPC failed: ${ratingError.message}`);
  }
  console.log("   PASS: get_user_rating_summary RPC is callable.");

  console.log("4) Checking RLS blocks anonymous reads on private notifications...");
  const { data: notifData, error: notifError } = await supabase
    .from("notifications")
    .select("id")
    .limit(1);

  if (notifError) {
    console.log(`   PASS: Anonymous notifications access denied (${notifError.message}).`);
  } else if (Array.isArray(notifData) && notifData.length === 0) {
    console.log("   PASS: Anonymous notifications query returned 0 rows under RLS.");
  } else {
    throw new Error("Unexpected notifications rows visible to anonymous user.");
  }

  console.log("\nAll Supabase integration checks passed!");
}

run().catch((err) => {
  console.error("\nIntegration check failed:", err.message);
  process.exit(1);
});
