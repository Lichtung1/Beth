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
  window.SITE = {
    name: "BETH",

    // CHAPEL. Four digits: shown on the hymn board as two numbers, keyed into the terminal on the altar.
    code: "1995",

    about: [
      "Hey Beth, this space is yours. You could put a band bio here, share the story behind Bedded, or write a note to whoever finds their way into the chapel.",
      "We can rename this tab or add more for shows, merch, videos, or anything else you’d like. Just send over whatever you want to include.",
    ],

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

    // Captions on the Hall screens.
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

    secret: { title: "B-SIDE" },
    album,
    // who built the site: shown at the foot of ABOUT, and hidden in the world (the maker's plate under the big
    // screen in THE DESCENT: tap it once and the screen shows it, tap again and this credit opens)
    maker: { name: "George Dyck", site: "https://www.georgedyck.com", siteLabel: "georgedyck.com", handle: "@void.raster", ig: "https://www.instagram.com/void.raster/", line: "built by george dyck · @void.raster" },
  };
})();
