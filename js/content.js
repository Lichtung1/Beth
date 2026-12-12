/* ==========================================================================
   SITE CONTENT: all placeholder words. Swap in the real things, or cut them.
   ========================================================================== */

window.SITE = {
  name: "BETH",

  // CHAPEL. Four digits: shown on the hymn board as two numbers, keyed into the terminal on the altar.
  code: "1995",

  // the big title across the screen when you come into each place, and the small line under it
  chapters: [
    ["CHAPEL", "nobody has prayed here since the snow"],
    ["THE DESCENT", "it gets quieter the further down"],
    ["RELIQUARY", "what's left of her is kept warm"],
    ["HALL", "she is at the far end"],
  ],

  // one line when you arrive in each room (rim, stairwell, reliquary, hall, closer)
  rooms: ["", "", "", ""],

  // STAIRWELL. Painted on the walls in luminous paint, one word beside each tube,
  // glowing when that tube is off. Not a puzzle: the words build into a line in
  // the order you find them. Six pieces.
  writing: ["stay", "until", "the", "lights", "go", "out"],

  // what the big screen in THE DESCENT says, now and then, small, under the cross (one time in three)
  crt: ["are you still there", "come down", "it's almost dark"],

  // RELIQUARY. With this many candles lit, the powered CRT shows the mark (an inverted cross). Not needed for anything.
  channel: 7,

  // her screen. A video file works on the hosted site (or a local server), not from a
  // double-clicked index.html: browsers block that. Until then, a placeholder plays these lines.
  video: "",                    // e.g. "media/beth.mp4"
  videoLines: ["stay with me", "it's almost dark", "don't look away"],      // under her film, on every screen in the HALL once she wakes

  lines: {
    dark: "there you are",                                     // the foot of the descent, the last light gone
    oneLeft: "one light left",                                 // every tube off, the lamp still on
    reach: "it swings away from you",                          // trying the lamp's chain when it's out of reach
    candles: "all of them",                                    // every candle lit
    power: "",                                                 // the CRT holds its power
    tooMuch: "too much",                                       // the breaker trips
    notEnough: "not enough",                                   // the CRT flickers and dies
    dead: "",                                                  // tapping the CRT before it has power
    near: "stay with me",                                      // HALL: she wakes as you come near
    opened: "come with me",                                    // HALL: the red opens
    last: "don't look away",
    ring: "stay with me",                                    // HALL: drawn into the ring where she stood, as the static comes                                   // HALL: the cables let go and the weight comes down on her
    grate: "behind the altar, stone moves",                      // the tower's lights line up
    beth: ["not yet", "closer", "stay", "please"],              // tapping her
    night: "she's closer at night",                            // between midnight and 4am
  },

  // trying to go on before a room is solved (rim, stairwell, reliquary, hall)
  locked: ["the floor is shut", "", "there's no power", "go to her first"],

  // INDEX: a way round each puzzle (rim, stairwell, reliquary, hall). Using it leaves the room as if solved.
  skip: ["go down by the crypt door", "keep going down", "there's a generator in the next room", "walk to her, then into the red"],

  // tap the red line once it opens
  secret: {
    title: "B-SIDE",
    body: "Placeholder: an unreleased track, a demo, a note.",
    link: { label: "LISTEN", url: "#" },
  },

  // the MENU, BAND leaf: everything below is a placeholder. Cut any block (or leave its list empty) and it disappears.
  about: {
    text: [
      "Placeholder: two or three sentences about the band. Who you are, where you are from, what the record is.",
      "Placeholder: a second paragraph. A line from a review, how the album was made, who it is for.",
    ],
    members: [
      { name: "Name One", role: "voice, tape" },
      { name: "Name Two", role: "guitar, synth" },
      { name: "Name Three", role: "drums" },
    ],
    contact: [
      { label: "Booking", value: "booking@example.com", url: "mailto:booking@example.com" },
      { label: "Press", value: "press@example.com", url: "mailto:press@example.com" },
      { label: "Mailing list", value: "sign up", url: "#" },
      { label: "Merch", value: "shop", url: "#" },
    ],
    credit: "Placeholder: site and artwork credits, label, year.",
  },
  // who built the site: shown at the foot of the BAND menu, and hidden in the world (the maker's plate under the big
  // screen in THE DESCENT: tap it once and the screen shows it, tap again and this credit opens)
  maker: { name: "George Dyck", site: "https://www.georgedyck.com", siteLabel: "georgedyck.com", handle: "@void.raster", ig: "https://www.instagram.com/void.raster/", line: "built by george dyck · @void.raster" },
  release: { title: "New album", note: "2027", url: "#" },
  releases: [
    { title: "Release one", year: "2023", format: "Cassette", url: "#" },
    { title: "Release two", year: "2024", format: "Cassette", url: "#" },
  ],
  shows: [
    { date: "03.13.27", place: "City", venue: "TBA", url: "" },        // url: tickets (optional)
    { date: "03.20.27", place: "Another city", venue: "TBA", url: "" },
  ],
  links: [
    { label: "Bandcamp",  url: "#" },
    { label: "Instagram", url: "#" },
    { label: "Spotify",   url: "#" },
    { label: "YouTube",   url: "#" },
    { label: "Email",     url: "mailto:hello@example.com" },
  ],
};
