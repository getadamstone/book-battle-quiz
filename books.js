// Titles and authors: https://www.oregonbattleofthebooks.org/2026-2027-obob-title-list
//
// shelf    which group of four the book is learned with
// hook     the wordplay. *Stars* mark the letters that do the remembering.
// picture  what the scene shows, in words
// sky/ground  scene colors
// art      emoji in the scene: [emoji, x, y, size, turn]. The scene is 400 wide, 240 tall.
// coins    optional nickels: [x, y, radius, words]
// sign     optional words in the scene: [text, x, y]
// twin     optional warning about a book or author that is easy to mix up
// cover    the emoji and color on the home screen
const BOOKS = [
  {
    id: "frindle", shelf: 1, title: "Frindle", author: "Andrew Clements",
    hook: "An*DREW* *drew* with a frindle, and Clem*ENTS* has *ants* in it.",
    picture: "A line of ants marches along carrying a giant pen, and the pen is drawing.",
    sky: "#cfe8ff", ground: "#f6d978", sign: ["Andrew drew!", 200, 52],
    art: [["🖊️", 200, 122, 100, 0], ["🐜", 70, 200, 46, 0], ["🐜", 155, 200, 46, 0], ["🐜", 240, 200, 46, 0], ["🐜", 325, 200, 46, 0]],
    cover: ["🖊️", "#1f6fb5"]
  },
  {
    id: "lightning", shelf: 1, title: "The Lightning Thief", author: "Rick Riordan",
    hook: "Thunder goes *R*umble *R*umble, and so does *R*ick *R*iordan. A thief sneaks off with the lightning and leaves only the *R R* behind.",
    picture: "A sneaky runner dashes away under a storm cloud with a lightning bolt. The thunder rumbles R, R.",
    sky: "#38436b", ground: "#59648c", sign: ["R-R-Rumble!", 262, 60], light: true,
    art: [["⛈️", 90, 66, 92, 0], ["🏃", 215, 175, 96, 0], ["⚡", 130, 160, 74, 20]],
    twin: "Light*ning* has a thief. *Light and Air* is a different book, by Mindy Nichols Wendell.",
    cover: ["⚡", "#38436b"]
  },
  {
    id: "misfits", shelf: 1, title: "The Magic Misfits", author: "Neil Patrick Harris",
    hook: "What hops out of a magic hat? A *HARE*! So it's *Har*ris. The hare *kneels* to take a bow, and that's *Neil*.",
    picture: "A hare pops out of a magician's hat and kneels to take a bow while cards fly around.",
    sky: "#e3d3f7", ground: "#7a4fa3", sign: ["Kneel, Hare-is!", 200, 40],
    art: [["🎩", 200, 185, 104, 180], ["🐇", 200, 104, 84, 0], ["🃏", 80, 110, 52, -18], ["🪄", 325, 120, 62, 0], ["✨", 95, 190, 40, 0]],
    cover: ["🎩", "#7a4fa3"]
  },
  {
    id: "bathing", shelf: 1, title: "It's the End of the World and I'm in My Bathing Suit", author: "Justin A. Reynolds",
    hook: "Breaking news, *JUST IN*: the world is ending, and I'm *just in* my bathing suit! Then it *RAINs* on him: *Reyn*olds.",
    picture: "A news flash plays on TV: this JUST IN! A kid in pineapple swim trunks stands there while it starts to rain.",
    sky: "#bfe3ea", ground: "#f2c879", sign: ["This JUST IN!", 125, 48],
    art: [["📺", 110, 145, 120, 0], ["🩳", 285, 180, 84, 0], ["🍍", 350, 176, 50, 12], ["🌧️", 290, 72, 88, 0]],
    cover: ["🩳", "#c8551b"]
  },
  {
    id: "witchboy", shelf: 2, title: "The Witch Boy", author: "Lee Knox Ostertag",
    hook: "*Knox, Knox!* Who's there? The witch boy, playing *oyster tag*. Tag, you're it, *Ostertag*! (The boy is *Aster*, so *Aster* goes with *Oster*tag.)",
    picture: "A boy with a witch's broom knocks on a door. An oyster runs up behind him, playing tag.",
    sky: "#cfe3d2", ground: "#4d7a58", sign: ["Knox, Knox!", 205, 46],
    art: [["🚪", 85, 140, 130, 0], ["👦", 200, 140, 92, 0], ["🧹", 262, 170, 78, 0], ["🦪", 325, 178, 70, -10], ["💨", 372, 190, 30, 180]],
    note: "Some covers show an earlier first name. The Battle of the Books list says Lee.",
    cover: ["🧹", "#2f6b46"]
  },
  {
    id: "dogtown", shelf: 2, title: "Dogtown", author: "Katherine Applegate & Gennifer Choldenko",
    hook: "Dogtown has an *apple* on its *gate*, and the dogs sleep in a *den*. *Applegate* + Chol*den*ko. (And who guards the gate? A *Kat*!)",
    picture: "A big red apple sits on the gate of Dogtown with a cat on guard. A dog and a robot dog peek out of their den.",
    sky: "#fbe0c4", ground: "#a9743f", sign: ["DOGTOWN", 118, 40],
    art: [["🍎", 118, 86, 62, 0], ["🐈", 48, 188, 60, 0], ["🏠", 300, 130, 150, 0], ["🐕", 240, 194, 70, 0], ["🤖", 340, 192, 58, 0]],
    fence: true,
    cover: ["🐕", "#a4502a"]
  },
  {
    id: "snowrose", shelf: 2, title: "Snow and Rose", author: "Emily Winfield Martin",
    hook: "A *WIN*ter *FIELD* is covered in snow, and one rose grows in it: *Winfield*. A little bird called a *martin* lands beside the rose.",
    picture: "One red rose grows in a snowy winter field, and a small bird sits next to it.",
    sky: "#cddcec", ground: "#ffffff", sign: ["Winter field", 200, 44],
    art: [["🌲", 50, 128, 96, 0], ["🌲", 350, 122, 104, 0], ["🌹", 190, 158, 96, 0], ["🐦", 272, 192, 56, 0], ["❄️", 125, 88, 34, 0], ["❄️", 272, 92, 28, 0]],
    cover: ["🌹", "#a82a45"]
  },
  {
    id: "esperanza", shelf: 2, title: "Esperanza Rising", author: "Pam Muñoz Ryan",
    hook: "What's rising? The *moon* is *risin'*: *Muñ*oz *Ryan*. And *esperanza* is Spanish for *hope*, so hope is rising too.",
    picture: "A big yellow moon rises over rows of grapes.",
    sky: "#34456e", ground: "#5b7a3a", sign: ["The moon is risin'!", 200, 40], light: true,
    art: [["🌕", 200, 125, 116, 0], ["🍇", 70, 195, 64, 0], ["🍇", 200, 206, 64, 0], ["🍇", 330, 195, 64, 0], ["⭐", 75, 90, 26, 0], ["⭐", 330, 95, 26, 0]],
    cover: ["🌕", "#34456e"]
  },
  {
    id: "spark", shelf: 3, title: "A Kind of Spark", author: "Elle McNicoll",
    hook: "Strike one *nickel* and you get a spark: Mc*Nicoll*. *Elle* sounds like the letter *L*, so picture an L on the nickel. (Addie loves *sharks*, and shark rhymes with spark!)",
    picture: "One shiny nickel with an L on it throws off sparks, and a shark leaps up to see.",
    sky: "#c9eef0", ground: "#2c7fa3", coins: [[200, 112, 56, "L"]],
    art: [["✨", 110, 78, 58, 0], ["✨", 290, 78, 58, 0], ["🦈", 325, 192, 88, 0]],
    twin: "*One* nickel makes a spark: Mc*Nicoll*. A *pile* of nickels sits by the window: Mindy *Nichols* Wendell, *Light and Air*.",
    cover: ["🦈", "#1d6f86"]
  },
  {
    id: "museum", shelf: 3, title: "Murder at the Museum", author: "Alasdair Beckett-King",
    hook: "*Alas! Dare* we go in? The statue of the *king* has a *bucket* on his head! *Alas-dair Beckett-King*.",
    picture: "In a dark museum, a detective finds the statue of a king wearing a bucket for a hat.",
    sky: "#ded4c4", ground: "#8a6f4e", sign: ["Alas! Dare we?", 125, 46],
    art: [["🏛️", 95, 135, 120, 0], ["🤴", 285, 158, 110, 0], ["🪣", 285, 74, 78, 180], ["🔎", 185, 190, 60, 0]],
    cover: ["🔎", "#6a5237"]
  },
  {
    id: "fletcher", shelf: 3, title: "The Misadventures of the Family Fletcher", author: "Dana Alison Levy",
    hook: "Two *DA*ds, four *SON*s: *DA*na Ali*SON*. *Le*a*v*e it to them to find trouble, and that's *Lev*y.",
    picture: "Two dads and their four sons tumble out of the front door, chasing a soccer ball into trouble.",
    sky: "#d5ecc8", ground: "#5a9a4a", sign: ["2 dads + 4 sons", 215, 40],
    art: [["🏡", 72, 125, 116, 0], ["👨", 170, 122, 62, 0], ["👨", 238, 122, 62, 0], ["👦", 145, 198, 50, -8], ["👦", 205, 200, 50, 6], ["👦", 265, 198, 50, -6], ["👦", 322, 194, 44, 10], ["⚽", 368, 208, 34, 0]],
    cover: ["🏡", "#3f7a33"]
  },
  {
    id: "caterpillar", shelf: 3, title: "Caterpillar Summer", author: "Gillian McDunn",
    hook: "The caterpillar turned into a butterfly, so summer is *McDONE*: Mc*Dunn*! *Jill* went up the hill to wave goodbye: *Gill*ian.",
    picture: "Jill stands on a hill, waving goodbye to a butterfly that used to be a caterpillar. Summer is McDone!",
    sky: "#bfe6fb", ground: "#7dbb56", sign: ["Summer's McDONE!", 200, 40],
    art: [["☀️", 55, 82, 70, 0], ["👧", 200, 140, 86, 0], ["🐛", 85, 200, 62, 0], ["🦋", 312, 104, 74, 12]],
    hill: true,
    cover: ["🐛", "#4a7f1f"]
  },
  {
    id: "lightair", shelf: 4, title: "Light and Air", author: "Mindy Nichols Wendell",
    hook: "*Windy Mindy* opens the *wind*ow to let in the light and air: *Mindy Wendell*. The wind blows on a pile of *nickels*: *Nichols*.",
    picture: "A window is wide open. Sunlight pours in, wind blows through, and a pile of nickels rattles on the sill.",
    sky: "#fdf0b8", ground: "#d99b56", sign: ["Windy Mindy", 200, 38],
    coins: [[140, 212, 18, "5¢"], [180, 206, 18, "5¢"], [220, 212, 18, "5¢"], [260, 206, 18, "5¢"]],
    art: [["🪟", 200, 118, 120, 0], ["☀️", 70, 90, 74, 0], ["🌬️", 330, 105, 84, 0]],
    twin: "A *pile* of nickels by the window is *Nichols*. *One* nickel making a spark is Elle Mc*Nicoll*, *A Kind of Spark*.",
    cover: ["🌬️", "#96650a"]
  },
  {
    id: "grace", shelf: 4, title: "The Grace of Wild Things", author: "Heather Fawcett",
    hook: "Turn on the *faucet* and wild things pour out! Purple *heather* grows all around it: *Heather Fawcett*.",
    picture: "Someone turns on a faucet, and wild leaves and purple heather come pouring out.",
    sky: "#dfeccf", ground: "#5d7f3c", sign: ["Wild faucet!", 200, 42],
    art: [["🚰", 110, 130, 110, 0], ["🌿", 205, 150, 70, 20], ["🌿", 270, 185, 80, -10], ["🌸", 235, 110, 42, 0], ["🌸", 325, 150, 46, 0], ["🍃", 300, 95, 50, 0], ["🌿", 60, 205, 56, 0]],
    cover: ["🌿", "#5b3f8c"]
  },
  {
    id: "stars", shelf: 4, title: "Connect the Stars", author: "Marisa de los Santos & David Teague",
    hook: "*Santa* flies from star to star to connect them: *Santos*. He's in the big *league*: *Teague*. *Santos and Teague, the Star League!*",
    picture: "Santa flies across a desert night, drawing a line from star to star. A sign says Star League.",
    sky: "#232f5e", ground: "#c98d4e", sign: ["Star League", 300, 218],
    art: [["⭐", 50, 70, 40, 0], ["⭐", 150, 120, 40, 0], ["⭐", 250, 58, 40, 0], ["⭐", 350, 115, 40, 0], ["🎅", 98, 158, 78, 0], ["🌵", 172, 200, 58, 0]],
    line: "50,70 150,120 250,58 350,115",
    cover: ["⭐", "#232f5e"]
  },
  {
    id: "guardian", shelf: 4, title: "The Guardian Test", author: "Christina Soontornvat",
    hook: "The test is *SOON*! But the paper is *TORN*, and it fell in a *VAT*: *Soon-torn-vat*.",
    picture: "A test paper is torn in two, and the halves fall into a big bubbling vat. The clock says the test is SOON.",
    sky: "#cdeee2", ground: "#3f8f7c", sign: ["SOON!", 85, 48],
    art: [["⏰", 85, 118, 92, 0], ["📄", 215, 72, 62, -24], ["📄", 290, 82, 62, 26], ["🫕", 255, 175, 116, 0]],
    cover: ["📄", "#1e6b5a"]
  }
];
