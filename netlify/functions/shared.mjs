
import { createClient } from "@supabase/supabase-js";

export const db = () => createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

export const reply = (statusCode, body) => new Response(
  JSON.stringify(body),
  {
    status: statusCode,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  }
);

export async function staff(request) {
  const auth = request.headers.get("authorization") || "";

  if (!auth.startsWith("Bearer ")) {
    throw new Error("Please sign in.");
  }

  const client = db();

  const { data: { user }, error } = await client.auth.getUser(
    auth.slice(7)
  );

  if (error || !user) {
    throw new Error("Your session is invalid. Sign in again.");
  }

  const { data: profile, error: pe } = await client
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (pe || !profile || !["admin", "moderator"].includes(profile.role)) {
    throw new Error("You do not have dashboard permission.");
  }

  return { client, user, role: profile.role };
}

export function env(name) {
  const v = process.env[name];

  if (!v) {
    throw new Error("Missing Netlify environment variable: " + name);
  }

  return v;
}

export async function githubRead() {
  const owner = env("GH_OWNER");
  const repo = env("GH_REPO");
  const path = env("GH_FILE_PATH");
  const branch = process.env.GH_BRANCH || "main";

  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${encodeURIComponent(branch)}`;

  const r = await fetch(url, {
    headers: {
      Authorization: `Bearer ${env("GH_TOKEN")}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28"
    }
  });

  if (!r.ok) {
    throw new Error(
      "GitHub read failed (" + r.status + "). Check repository settings and token permissions."
    );
  }

  const file = await r.json();
  const raw = Buffer.from(
    file.content.replace(/\n/g, ""),
    "base64"
  ).toString("utf8");

  const data = JSON.parse(raw);

  if (!data || !Array.isArray(data.users)) {
    throw new Error("graphics.json must contain a users array.");
  }

  return {
    users: data.users,
    sha: file.sha,
    owner,
    repo,
    path,
    branch
  };
}

export async function githubWrite(users, sha, details) {
  const payload = {
    message: "Update LowTex approved players",
    content: Buffer.from(
      JSON.stringify({ users }, null, 2) + "\n"
    ).toString("base64"),
    sha,
    branch: details.branch
  };

  const r = await fetch(
    `https://api.github.com/repos/${details.owner}/${details.repo}/contents/${details.path}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${env("GH_TOKEN")}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    }
  );

  if (!r.ok) {
    const d = await r.json().catch(() => ({}));

    throw new Error(
      "GitHub update failed (" + r.status + "): " +
      (d.message || "Check token permissions.")
    );
  }

  return r.json();
}
