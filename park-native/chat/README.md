# Park-native chat hosts (legacy)

**Product direction:** Clevertree Chat room / dock is the current UX (IRC via Ergo; browser WSS adapters). See `relay-gateway/docs/RELAY_CHAT.md` and `clevertree-chat/docs/irc-backbone.md`.

These files remain as **legacy** same-origin `/chat/ws` helpers published into **`relay-web-assets/assets/chat/`** by `relay-gateway/scripts/publish-web-assets.sh`. New work should mount Clevertree (`data-relay-park-native="fb-live-chat"` → Clevertree path on PT) rather than expanding LiveChat/ChatApp UI.

Channel prefixes and ops log rooms: `relay-gateway/docs/RELAY_CHAT.md`.

| File | Role |
|------|------|
| `ChatCommon.host.js` | Legacy API/WS helpers, `scopedChannel`, CSS |
| `LiveChat.host.js` | Legacy compact page embed |
| `ChatApp.host.js` | Legacy full-page chat UI |
| `LiveChat.js` | CleverScript stub (`data-relay-park-native=fb-live-chat`) — PT routes this to Clevertree |
