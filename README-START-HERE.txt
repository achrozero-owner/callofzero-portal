CALL OF ZERO PORTAL — START HERE
================================

IMPORTANT
- This starter project keeps your existing GitHub file format: {"users":[...]}.
- Do NOT put a GitHub token or Supabase service-role key in config.js or browser code.
- Do not upload secrets to GitHub.
- The website does not automatically upload APK binaries. Put the APK at a file host you control, then enter its HTTPS direct-download URL in the admin dashboard.

PART A — CREATE SUPABASE (database + staff sign-in)
1. Open https://supabase.com/ and create a project.
2. Open SQL Editor > New query.
3. Open SETUP-SUPABASE.sql from this folder, copy everything, paste it into SQL Editor, and click Run.
4. Open Project Settings > API. Copy the Project URL and the publishable key (or legacy anon key).
5. Open config.js and replace:
   PASTE_SUPABASE_PROJECT_URL
   PASTE_SUPABASE_PUBLISHABLE_OR_ANON_KEY
   Save the file.
6. In Supabase, open Authentication > Users > Add user. Create your own staff email/password.
7. Copy that user's UUID.
8. Open SQL Editor and run this command, replacing the UUID:
   insert into public.profiles(id, role) values ('YOUR-USER-UUID','admin');
   This creates the first administrator. Keep the UUID private.
9. Create moderator accounts the same way, then insert each moderator UUID with role 'moderator':
   insert into public.profiles(id, role) values ('MODERATOR-UUID','moderator');

PART B — CREATE A GITHUB TOKEN
1. Sign in to the GitHub account that owns achrozero-owner/callofzero-server.
2. Open GitHub Settings > Developer settings > Personal access tokens > Fine-grained tokens.
3. Generate a token limited to repository callofzero-server.
4. Give it Contents: Read and write permission. No other repository permissions are needed for this project.
5. Copy the token once. Do not send it to anyone or paste it into website files.

PART C — CREATE THE NETLIFY SITE
1. Create a new empty GitHub repository for this WEBSITE, for example callofzero-portal. Do not put this portal code inside your game server repository unless you deliberately want them combined.
2. Upload all files and folders from this ZIP into the root of that new repository. Keep the folder names exactly as shown.
3. Sign in to Netlify and choose Add new site > Import an existing project.
4. Connect GitHub and choose the callofzero-portal repository.
5. Build command: leave blank.
6. Publish directory: .
7. Deploy the site.

PART D — ADD NETLIFY ENVIRONMENT VARIABLES
In Netlify, open your site > Project configuration > Environment variables.
Add these exact variables (scope must include Functions):
  SUPABASE_URL = your Supabase Project URL
  SUPABASE_SERVICE_ROLE_KEY = your Supabase secret/service_role key
  GH_TOKEN = your fine-grained GitHub token
  GH_OWNER = achrozero-owner
  GH_REPO = callofzero-server
  GH_BRANCH = main
  GH_FILE_PATH = graphics.json
Then trigger a new deploy. The Supabase service-role key and GH_TOKEN are server secrets. Never put them in config.js.

PART E — TEST THE WEBSITE
1. Open your Netlify URL. The homepage should load.
2. Open /lowtex.html and submit a test username that is NOT already approved.
3. Save the Request ID and Tracking Code shown on screen.
4. Open /login.html and sign in using your admin account.
5. The dashboard should show the test request.
6. Click Approve. The function should add the username to users[] in:
   https://github.com/achrozero-owner/callofzero-server/blob/main/graphics.json
7. Confirm the JSON still has the same {"users":[...]} structure.
8. Test the status checker with the saved Request ID and Tracking Code.

ADMIN PERMISSIONS
- Admin: can approve/reject, remove approved usernames, and change APK download settings.
- Moderator: can approve/reject requests. They cannot remove approved players or change download settings.
- Staff registration is not public. Create staff users in Supabase yourself.

HOW TO UPDATE THE APK
1. Upload your APK to a file host you control.
2. Copy its HTTPS direct-download URL.
3. Sign in to /login.html.
4. In the dashboard, enter the version label and APK URL, then Save.
5. The homepage download button will use that URL.

TROUBLESHOOTING
- "Missing Netlify environment variable": check spelling and Functions scope, then redeploy.
- "GitHub read failed": confirm GH_OWNER, GH_REPO, GH_BRANCH, GH_FILE_PATH and token repository access.
- "GitHub update failed": token needs Contents: Read and write on callofzero-server.
- "Please sign in" / dashboard access denied: confirm the Supabase Auth user has a matching row in profiles with role admin or moderator.
- Supabase URL/key warning: check config.js.
- After changing environment variables, trigger a new deploy.
- Do not test approval using a username already present in graphics.json.

SECURITY NOTES
- Keep the GitHub token and Supabase service-role key only in Netlify environment variables.
- Use a unique password for each staff account and remove access when a moderator leaves.
- This starter does not provide public user accounts. The request tracking code is a private lookup credential.
- For a public launch, add CAPTCHA/rate limiting and audit logging, and test with a spare username first.
