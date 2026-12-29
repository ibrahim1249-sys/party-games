# Rumpus

14 party games you play on your phones. No app, no sign-up.

One person starts a room, everyone else joins with the 4-letter code, QR code or link. Up to 12 players.

| Card | Game | Players |
|---|---|---|
| A | Bluff It | 2+ |
| 2 | Punchline | 3+ |
| 3 | Bad Art | 2+ |
| 4 | Imposter | 3+ |
| 5 | Tail Chase | 2+ |
| 6 | Most Likely To | 3+ |
| 7 | Hive Mind | 3+ |
| 8 | Ballpark | 2+ |
| 9 | Forehead | one phone |
| 10 | Time Bomb | one phone |
| J | Trivia Night | 2+ |
| Q | Quick Draw | 2+ |
| K | Two Truths | 3+ |
| ★ | Mafia | 4+ |

After Dark is an optional 18+ mode with its own prompts (`js/dark.js`) and one extra game, Never Have I Ever.

To add your own prompts and questions, edit `js/content.js`.

Phones connect directly to each other with [PeerJS](https://peerjs.com). If a network blocks that, they fall back to a public MQTT relay, with messages encrypted using the room code. The host's phone runs the game, so the host has to keep the page open.

Uses PeerJS (MIT), qrcode-generator (MIT), Alfa Slab One and Figtree (OFL).
