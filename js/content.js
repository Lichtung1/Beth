/* ==========================================================================
   SITE CONTENT: all placeholder words. Swap in the real things, or cut them.
   ========================================================================== */

window.SITE = {
  name: "BETH",

  // CHAPEL. Four digits: shown on the hymn board as two numbers, keyed into the terminal on the altar.
  code: "1995",

  // the big title across the screen when you come into each place, and the small line under it
  chapters: [
    ["CHAPEL", "the snow fell upon the just and the unjust"],
    ["THE DESCENT", "and he descended into hell"],
    ["RELIQUARY", "her flesh was kept from corruption"],
    ["HALL", "and the Word was made wire"],
  ],

  // one line when you arrive in each room (rim, stairwell, reliquary, hall, closer)
  rooms: ["", "", "", ""],

  // STAIRWELL. Painted on the walls in luminous paint, one word beside each tube,
  // glowing when that tube is off. Not a puzzle: the words build into a line in
  // the order you find them. Six pieces.
  writing: ["stay", "until", "the", "lights", "go", "out"],

  // what the big screen in THE DESCENT says, now and then, small, under the cross (one time in three)
  crt: ["who calls me", "come forth", "the hour comes"],

  // RELIQUARY. With this many candles lit, the powered CRT shows the mark (an inverted cross). Not needed for anything.
  channel: 7,

  // her screen. A video file works on the hosted site (or a local server), not from a
  // double-clicked index.html: browsers block that. Until then, a placeholder plays these lines.
  video: "",                    // e.g. "media/beth.mp4"
  videoLines: ["I thirst", "it is finished", "behold thy king"],      // under her film, on every screen in the HALL once she wakes

  lines: {
    dark: "my God, my God, why hast thou forsaken me?",                                     // the foot of the descent, the last light gone
    oneLeft: "one lamp yet burns",                                 // every tube off, the lamp still on
    reach: "thou canst not reach it",                          // trying the lamp's chain when it's out of reach
    candles: "and there was light",                                    // every candle lit
    power: "behold, an open door behind the shrine",
    tooMuch: "the cup runs over",                                       // the breaker trips
    notEnough: "the measure falls short",                                   // the CRT flickers and dies
    dead: "",                                                  // tapping the CRT before it has power
    near: "watch with me",                                      // HALL: she wakes as you come near
    opened: "follow me",                                    // HALL: the red opens
    last: "behold thy king",                                  // the drum falls
    ring: "it is finished",                                    // HALL: drawn into the ring where she stood, as the static comes
    grate: "behind the altar, the stone is rolled away",                      // the tower's lights line up
    beth: ["mine hour is not yet come", "draw near", "abide in me", "I thirst"],              // tapping her
    night: "at midnight there was a cry",                            // between midnight and 4am
  },

  // trying to go on before a room is solved (rim, stairwell, reliquary, hall)
  locked: ["the tomb is sealed", "", "the lamps have no oil", "seek her first"],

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
