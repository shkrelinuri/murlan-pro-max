// Words for the newer screens: single matches, online, the hand of the day, tasks, the shop and learning.
Object.assign(TEXT.en, {
  solo: "Play the computer", soloStart: "Start the match", teams: "Who plays", teamKinds: { false: "Everyone alone", true: "Two against two" }, partner: "Partner", teamScore: (us, them, to) => `Us ${us}, them ${them}. To ${to}`,
  online: "Play with friends", shop: "Shop", learn: "Learn to play", learnNote: "Six short hands", about: "About", coins: (n) => `${n} coins`, done: "Done",
  daily: "Hand of the day", dailyNew: "Everyone gets the same cards today. One try.", dailyOn: "You have started. Finish it.", dailyDone: (place, streak) => `${place} today${streak > 1 ? `, ${streak} days in a row` : ""}. A new one tomorrow.`, dailyEnd: (place) => `Hand of the day: ${place}`, dailyStreak: (n) => (n === 1 ? "Come back tomorrow to start a streak." : `${n} days in a row.`), dailyShare: (date, place, n) => `Murlan, hand of the day ${date}: ${place}${n > 1 ? `, ${n} days in a row` : ""}. Same cards for everyone. Can you do better?`,
  tasks: "Today's tasks", task: { hands: "Play 5 hands", first: "Come first in 2 hands", won: "Win a match", points: "Get 10 points", fours: "Play four of a kind", scales: "Play 3 scales", daily: "Play the hand of the day" }, taskDone: (name, n) => `${name}: +${n} coins`,
  share: "Share", copied: "Copied", leave: "Leave the match", leaveOnline: "Leave the table? The computer takes over your cards.", leaveYes: "Leave", stay: "Stay", skip: "Skip to the end", menu: "Menu", say: "Say something", chatter: "Computer players say things", counter: "Cards still out", counterNote: "What the other three hold together.",
  phrases: ["Bravo!", "What a hand!", "Come on, play!", "Thank you", "Sorry!", "One more!", "No way!", "Cheers!"],
  crowns: "Plus", use: "Use", using: "In use", buyFor: (n) => `${n}`, needCoins: (n) => `You need ${n} more coins. Play hands and tasks to get them.`, shopLead: "Coins come from playing. They only change how the game looks, never your cards.", faces: "Faces", plusTitle: "Murlan Plus", plusLead: "Every table, card back and face, now and later. You pay once.", plusHave: "You have Plus. Thank you.", getPlus: (p) => `Get Plus for ${p}`, restore: "Restore purchases", morecoins: "More coins", notConnected: "Payments are not connected yet.", nothingFound: "No purchases were found.", bought: (name) => `${name} is yours`,
  onlineLead: "Open a table and send the code to your friends. The computer fills empty seats.", createTable: "Open a table", quick: "Find players now", joinTable: "Join with a code", code: "Table code", join: "Join", yourName: "Your name at the table", waiting4: "Free seat", lobbyLead: "Send this code to your friends.", hostStarts: "The person who opened the table starts the match.", startTable: "Start", startsSoon: "The match starts in a few seconds. Empty seats go to the computer.", invite: (code) => `Play Murlan with me. Table code: ${code}`, connecting: "Connecting", offline: "No connection. Trying again.", away: "away", ready: "Waiting for the others", toTable: "Back to the table", computer: "computer", notOpen: "Online play needs the server, which is not running yet.",
  netErrors: { noTable: "There is no table with that code.", full: "That table is full.", started: "That match has already started.", notHost: "Only the person who opened the table can start.", slow: "", busy: "All tables are taken. Try again soon.", badName: "Use 3 to 16 letters or numbers for the name." },
  aboutText: "Murlan is free, has no ads and works without internet.", privacy: "Privacy", report: "Report a problem", version: (v) => `Version ${v}`,
  lessonOf: (n, all) => `Hand ${n} of ${all}`, right: "That's it.", lessonNext: "Next", lessonEnd: "You know Murlan now.", lessonCoins: "+50 coins for finishing.", firstMatch: "Play your first match", tryAgain: "Not that. Try again.",
  lessons: [
    ["Higher beats lower", "Someone played a 9. Pick one card that is higher."],
    ["Pairs beat pairs", "You have to play the same number of cards. Beat the pair of 6s."],
    ["Scales", "Five or more in a row is a scale, suits don't matter. You lead, so play one."],
    ["The 2 is the trick", "Alone the 2 beats the ace. In a scale it is the lowest card. Beat this scale."],
    ["Four of a kind", "Nothing beats the red joker, except four of a kind."],
    ["Knowing when to pass", "A pair of 2s. Look at your cards. If nothing beats it, pass."],
  ],
});
Object.assign(TEXT.en.tables, { wood: "Café wood", crown: "Crown" });
Object.assign(TEXT.en.backs, { sea: "Sea", plum: "Plum", gold: "Gold", crown: "Crown" });

Object.assign(TEXT.sq, {
  solo: "Luaj me kompjuterin", soloStart: "Fillo lojën", teams: "Si luhet", teamKinds: { false: "Secili për vete", true: "Dy kundër dy" }, partner: "Partneri", teamScore: (us, them, to) => `Ne ${us}, ata ${them}. Deri në ${to}`,
  online: "Luaj me miq", shop: "Dyqani", learn: "Mëso lojën", learnNote: "Gjashtë duar të shkurtra", about: "Rreth lojës", coins: (n) => `${n} monedha`, done: "U krye",
  daily: "Dora e ditës", dailyNew: "Sot të gjithë marrin të njëjtat letra. Një provë.", dailyOn: "E ke nisur. Mbaroje.", dailyDone: (place, streak) => `${place} sot${streak > 1 ? `, ${streak} ditë radhazi` : ""}. Tjetra nesër.`, dailyEnd: (place) => `Dora e ditës: ${place}`, dailyStreak: (n) => (n === 1 ? "Kthehu nesër që të nisësh një seri." : `${n} ditë radhazi.`), dailyShare: (date, place, n) => `Murlan, dora e ditës ${date}: ${place}${n > 1 ? `, ${n} ditë radhazi` : ""}. Të njëjtat letra për të gjithë. A e bën më mirë?`,
  tasks: "Detyrat e sotme", task: { hands: "Luaj 5 duar", first: "Dil i pari në 2 duar", won: "Fito një lojë", points: "Merr 10 pikë", fours: "Luaj katër të njëjta", scales: "Luaj 3 kolorë", daily: "Luaj dorën e ditës" }, taskDone: (name, n) => `${name}: +${n} monedha`,
  share: "Ndaje", copied: "U kopjua", leave: "Dil nga loja", leaveOnline: "Të largohesh nga tavolina? Letrat e tua i merr kompjuteri.", leaveYes: "Largohu", stay: "Qëndro", skip: "Kalo te fundi", menu: "Menyja", say: "Thuaj diçka", chatter: "Lojtarët e kompjuterit flasin", counter: "Letrat që kanë mbetur", counterNote: "Çfarë kanë tre të tjerët së bashku.",
  phrases: ["Bravo!", "Çfarë dore!", "Hajde, luaj!", "Faleminderit", "Më fal!", "Edhe një!", "S'ka mundësi!", "Gëzuar!"],
  crowns: "Plus", use: "Përdor", using: "Në përdorim", buyFor: (n) => `${n}`, needCoins: (n) => `Të duhen edhe ${n} monedha. Fitohen duke luajtur dhe me detyrat.`, shopLead: "Monedhat fitohen duke luajtur. Ato ndryshojnë vetëm pamjen, kurrë letrat.", faces: "Fytyrat", plusTitle: "Murlan Plus", plusLead: "Të gjitha tavolinat, shpinat dhe fytyrat, tani dhe më vonë. Paguan një herë.", plusHave: "E ke Plus. Faleminderit.", getPlus: (p) => `Merr Plus për ${p}`, restore: "Rikthe blerjet", morecoins: "Më shumë monedha", notConnected: "Pagesat nuk janë lidhur ende.", nothingFound: "Nuk u gjet asnjë blerje.", bought: (name) => `${name} është e jotja`,
  onlineLead: "Hap një tavolinë dhe dërgoju kodin miqve. Vendet bosh i mbush kompjuteri.", createTable: "Hap tavolinë", quick: "Gjej lojtarë tani", joinTable: "Hyr me kod", code: "Kodi i tavolinës", join: "Hyr", yourName: "Emri yt në tavolinë", waiting4: "Vend bosh", lobbyLead: "Dërgoju këtë kod miqve.", hostStarts: "Lojën e nis ai që hapi tavolinën.", startTable: "Fillo", startsSoon: "Loja nis pas pak sekondash. Vendet bosh i merr kompjuteri.", invite: (code) => `Luaj Murlan me mua. Kodi i tavolinës: ${code}`, connecting: "Po lidhet", offline: "Nuk ka lidhje. Po provohet përsëri.", away: "larguar", ready: "Po priten të tjerët", toTable: "Kthehu te tavolina", computer: "kompjuter", notOpen: "Loja online ka nevojë për serverin, që nuk është ndezur ende.",
  netErrors: { noTable: "Nuk ka tavolinë me këtë kod.", full: "Tavolina është plot.", started: "Kjo lojë ka filluar.", notHost: "Vetëm ai që hapi tavolinën mund ta nisë.", slow: "", busy: "Të gjitha tavolinat janë zënë. Provo pas pak.", badName: "Emri duhet të ketë 3 deri në 16 shkronja ose numra." },
  aboutText: "Murlan është falas, pa reklama dhe punon pa internet.", privacy: "Privatësia", report: "Raporto një problem", version: (v) => `Versioni ${v}`,
  lessonOf: (n, all) => `Dora ${n} nga ${all}`, right: "Ashtu është.", lessonNext: "Tjetra", lessonEnd: "Tani e di Murlanin.", lessonCoins: "+50 monedha që e mbarove.", firstMatch: "Luaj lojën e parë", tryAgain: "Jo ajo. Provo përsëri.",
  lessons: [
    ["Më e larta kalon", "Dikush luajti 9. Zgjidh një letër më të lartë."],
    ["Dyshe me dyshe", "Duhet të luash të njëjtin numër letrash. Kaloji dy 6-shat."],
    ["Kolori", "Pesë a më shumë letra radhazi janë kolor, me çdo ngjyrë. Hap ti, luaj një kolor."],
    ["2-shi është dredhia", "Vetëm, 2-shi kalon asin. Në kolor është letra më e ulët. Kaloje këtë kolor."],
    ["Katër të njëjta", "Xhokerin e kuq nuk e kalon asgjë, përveç katër letrave të njëjta."],
    ["Kur duhet pas", "Dy 2-sha. Shiko letrat. Po s'pate gjë që i kalon, bëj pas."],
  ],
});
Object.assign(TEXT.sq.tables, { wood: "Dru kafeneje", crown: "Kurora" });
Object.assign(TEXT.sq.backs, { sea: "Deti", plum: "Kumbull", gold: "Ari", crown: "Kurora" });
