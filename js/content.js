(() => {
  const album = {
    title: "Bedded",
    cover: "cover.png",
    tracks: [
      ["VI Chimes", "02:36"],
      ["Bedded", "02:29"],
      ["823.91", "01:12"],
      ["Taste Like Wine", "03:14"],
      ["841.8", "00:12"],
      ["Nature of the Crime", "04:04"],
      ["813.54", "00:41"],
      ["Young River", "02:44"],
      ["941.2", "01:01"],
      ["Intangible", "02:56"],
      ["Isolation", "03:31"],
      ["In bows", "05:04"],
      ["839.8238", "01:33"],
    ],
  };
  const signal = n => "SIGNAL " + album.tracks[n - 1][0];

  window.SITE = {
    name: "BETH",

    // CHAPEL. Four digits: shown on the hymn board as two numbers, keyed into the terminal on the altar.
    code: "1995",

    about: [
      "Bedded is a thirteen-track album by Beth. This game is a companion to the record.",
      "You arrive in the snow. Inside the chapel, a terminal waits for a hymn number. Somewhere below the floor, a television is still on.",
      "Four songs give the rooms their chapter titles. The five tracks with numbers for names turn up as signals on the screens below.",
    ],

    // Track numbers in room order. The navigation labels stay geographical.
    chapters: [1, 11, 4, 10],

    // one line when you arrive in each room (rim, stairwell, reliquary, hall, closer)
    rooms: ["", "", "", ""],

    // STAIRWELL. Painted on the walls in luminous paint, one word beside each tube,
    // glowing when that tube is off. Not a puzzle: the words build into a line in
    // the order you find them. Six pieces.
    writing: ["stay", "until", "the", "lights", "go", "out"],

    // what the big screen in THE DESCENT says, now and then, small, under the cross (one time in three)
    crt: [3, 5, 7].map(signal),

    // RELIQUARY. With this many candles lit, the powered CRT shows the mark (an inverted cross). Not needed for anything.
    channel: 7,

    // Captions on the Hall screens.
    videoLines: [9, 13].map(signal),      // under her film, on every screen in the HALL once she wakes

    lines: {
      dark: "the last light goes out",                                     // the foot of the descent, the last light gone
      oneLeft: "one lamp still burns",                                 // every tube off, the lamp still on
      reach: "the chain is out of reach",                          // trying the lamp's chain when it's out of reach
      candles: "every candle is lit",                                    // every candle lit
      power: "a door opens behind the shrine",
      tooMuch: "overload",                                       // the breaker trips
      notEnough: "not enough power",                                   // the CRT flickers and dies
      dead: "",                                                  // tapping the CRT before it has power
      near: "she sees you",                                      // HALL: she wakes as you come near
      opened: "the red opens",                                    // HALL: the red opens
      last: "the cables give way",                                  // the drum falls
      ring: "signal lost",                                    // HALL: drawn into the ring where she stood, as the static comes
      grate: "the floor opens behind the altar",                      // the tower's lights line up
      beth: ["a face in the static", "the picture holds", "a flicker", "only glass"],              // tapping her
      night: "the night signal",                            // between midnight and 4am
    },

    // trying to go on before a room is solved (rim, stairwell, reliquary, hall)
    locked: ["the way down is sealed", "", "the hall needs power", "find her first"],

    // INDEX: a way round each puzzle (rim, stairwell, reliquary, hall). Using it leaves the room as if solved.
    skip: ["go down by the crypt door", "keep going down", "restore power to the hall", "walk to her, then into the red"],

    secret: { title: "B-SIDE" },
    album,
    // who built the site: shown at the foot of ABOUT, and hidden in the world (the maker's plate under the big
    // screen in THE DESCENT: tap it once and the screen shows it, tap again and this credit opens)
    maker: { name: "George Dyck", site: "https://www.georgedyck.com", siteLabel: "georgedyck.com", handle: "@void.raster", ig: "https://www.instagram.com/void.raster/", line: "built by george dyck · @void.raster" },
  };
})();
