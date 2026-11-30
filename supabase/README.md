# KITSAMBA AI — Cloud Chat History Setup

The website code for this feature is already deployed. Existing browser chats are preserved, and signed-in chats will be synchronized between devices **after the database migration is applied**.

## One-time Supabase database setup

1. Open the Supabase dashboard for project `jvyhvnkfwxumwsbtxmve`.
2. Select **SQL Editor** → **New query**.
3. Open [the cloud chat migration](migrations/20261130_kitsamba_ai_cloud_history.sql), copy its full SQL contents, and paste into the query editor.
4. Click **Run**. This creates `public.kitsamba_ai_chats` with Row Level Security (RLS).
5. Refresh [KITSAMBA AI](https://ai.kitsambawritesafrica.com/), sign in with the same Google/email account used previously, open **Settings** and click **Sync chats now**.
6. Verify the sidebar/account says **Chats synced across devices**. Sign into the **same account** on another device to see those chats.

## Security and retention

- **Only the Supabase publishable key is used in the browser.** Never place a service-role key or database password in site files or Vercel's public config.
- The SQL migration restricts reads, inserts, updates, and deletes to rows with `user_id = auth.uid()`. Anonymous visitors cannot read cloud chats.
- Chat data is stored locally per signed-in user as before, and uploaded after cloud setup; sync failures do not erase device chats.
- Guest-mode chats are left separate on the device. This deliberately avoids uploading private conversations from guest mode into the wrong account.
- Deleting a signed-in chat creates a deletion marker so older copies from other devices do not bring it back.
- The browser currently displays up to 45 recent chats and the latest 100 messages per chat. Extremely large conversations may be trimmed in the **cloud copy** to respect database size limits; the local copy remains intact.
- AI conversation content is sent to the configured model provider when users submit prompts. Supabase cloud history is private per user, not end-to-end encrypted.
- If the sidebar says **Cloud setup pending**, the migration is missing. If it says **Cloud unavailable**, check the browser console/network and Supabase Row Level Security.

## Diagnostic request

Before running the migration, a read of `/rest/v1/kitsamba_ai_chats` returns `PGRST205` (table not found). After running, a signed-in client can select only its own rows; anonymous requests must not see chat content.
