# Decisions

- Window initial position: x/y set to 9999 in config so Tauri places it offscreen; on first render `snap_to_corner("bottom-right")` is called to position it properly.
- Task visibility: completed tasks hidden after 24h client-side (fetched with server-side cutoff filter too).
- Sent list: fetched on expand, not streamed — inserts come from current user so no need for realtime on own sends; status updates (accept/decline from recipient) are streamed via `subscribeToSent`.
- Avatar: initials from display_name, color from first char char-code — no image upload in MVP.
- Notification join: Supabase foreign key aliases (`from_profile:profiles!from_user_id`) used in select to get sender profile inline.
- Auth flow: session → profile check → if no profile → Onboarding. Magic link OTP only.
- Rust backend minimal: only `resize_window` and `snap_to_corner` commands. Everything else via Supabase directly from frontend.
