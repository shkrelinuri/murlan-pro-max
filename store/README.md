# Putting Murlan in the stores

Everything the store pages ask for is in this folder: the icon, the Google Play banner, and five pictures each for Android and iPhone in Albanian and English.

## Name

There are already apps called Murlan, Murlan Pro and Murlan Online, and the App Store wants a name nobody else uses. Pick one before the first upload, and keep "Pro" out of it. The app id `io.github.shkrelinuri.murlan` can't change after the first upload.

## Text

**Short, Albanian (80 letters at most):** Murlan pa reklama: kundër kompjuterit, dy kundër dy dhe dora e ditës.

**Short, English:** Murlan with no ads: play the computer, two against two, and a daily hand.

**Albanian**

> Murlan, loja shqiptare me letra, pa reklama dhe pa internet.
>
> • Secili për vete, dy kundër dy me partner, ose një kundër një
> • Tre nivele kundërshtarësh, që nuk i shohin kurrë letrat e tua
> • Lojëra deri në 11, 21, 31 ose 51
> • Kupa: tri raunde dhe një finale
> • Pas çdo dore sheh si u ndanë letrat
> • Dora e ditës: të njëjtat letra për të gjithë
> • Mësoje lojën në gjashtë duar të shkurtra
> • Detyra çdo ditë, distinktivë dhe grada
> • Shpina letrash si qilim, tavolina dhe fytyra që fitohen duke luajtur
> • Kur del i pari, kalon menjëherë te fundi
>
> Nuk ka baste dhe nuk ka rrota fati. Monedhat ndryshojnë vetëm pamjen.

**English**

> Murlan, the Albanian card game, with no ads and no internet needed.
>
> • Everyone alone, two against two with a partner, or one against one
> • Three levels of computer players that never see your cards
> • Matches to 11, 21, 31 or 51
> • The cup: three rounds and a final
> • After every hand, see how the cards were dealt
> • A hand of the day: the same cards for everyone
> • Learn the game in six short hands
> • Daily tasks, badges and ranks
> • Woven card backs, tables and faces you win by playing
> • Once you are out, skip straight to the end
>
> No betting and no lucky wheels. Coins only change how the game looks.

## Questions the stores ask

| Question | Answer for this version |
| --- | --- |
| Category | Games, Card |
| Price | Free |
| Ads | No |
| Data collected | With the server connected: username, game progress and messages to other players, used only to run the game, sent encrypted, and deleted with the account. Without it: none |
| Gambling or simulated gambling | No |
| Chat or content from users | No for now. With online play: yes. There is a filter, block, report and a switch to turn messages off. Reports are kept in the `reports` table and the server log, and someone has to read them |
| Privacy policy | The address of `web/privacy.html` once the page is online |
| Login needed to review | No |

## Google Play

1. Open a developer account at play.google.com/console.
2. Make an upload key and keep two copies of it: `keytool -genkeypair -v -keystore upload.keystore -alias murlan -keyalg RSA -keysize 2048 -validity 10000`
3. In the GitHub repository, under Settings, Secrets and variables, Actions, add `ANDROID_KEYSTORE` (the file as base64), `ANDROID_KEYSTORE_PASSWORD` and `ANDROID_KEY_ALIAS`.
4. Run the "Apps" workflow and upload `murlan-google-play` to a closed test.
5. New personal accounts need 12 testers for 14 days in a row before the app can go public.

## App Store

1. Join the Apple Developer Program.
2. In App Store Connect create the app with the id above, and an API key with the App Manager role.
3. Add `APPLE_API_KEY` (the text of the .p8 file), `APPLE_API_KEY_ID`, `APPLE_API_ISSUER` and `APPLE_TEAM_ID` as secrets.
4. Run the "Apps" workflow. The build arrives in TestFlight. Try it on a phone, then submit it.

## Connecting the rest

- **Online and accounts:** `cd online && npx wrangler deploy` for Cloudflare, or run `online/` on any server with https. Then put its `wss://` address in `web/js/config.js`. The button appears by itself and accounts move to the server.
- **Payments:** `web/js/payments.js`. The products are `plus`, `coins500` and `coins1500`. Plus and the coin packs appear when `connected` is true.
