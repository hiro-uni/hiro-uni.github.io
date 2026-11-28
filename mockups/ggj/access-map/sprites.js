/* 16-bit Super Famicom (SNES) style pixel-art sprite library for GGJ Setouchi Access Map */
(() => {
  const ns = (window.GGJAccessMap = window.GGJAccessMap || {});

  // Cohesive 16-bit SNES RPG palette inspired by classic coastal/mountain world maps
  const PAL = {
    ".": null,
    // Outlines & deep shadows
    k: "#14262e", // deep dark slate-teal outline
    n: "#1d3540", // secondary dark outline
    s: "#263847", // building dark outline
    I: "#34315d", // Global Game Jam badge background

    // Greens (foliage, pine, deciduous, highlights)
    d: "#224437", // darkest pine shadow
    p: "#31583f", // pine body
    g: "#456b49", // mid forest green
    l: "#658456", // sunlit grass/canopy
    y: "#8ea268", // bright leaf highlight
    m: "#7b8f60", // muted meadow green
    E: "#7a802e", // Hiroden bus olive
    A: "#545b24", // Hiroden bus olive shadow

    // Sakura & blossoms
    P: "#d2a0a8", // mid sakura pink
    L: "#ebc6c7", // sakura highlight
    D: "#a76679", // sakura shadow

    // Wood & earth & rocks
    t: "#593b25", // trunk dark
    b: "#7c5432", // trunk/wood mid
    e: "#a67c52", // light wood/path
    R: "#4e4942", // rock dark
    r: "#7f7768", // rock mid
    C: "#b4aa93", // rock light
    S: "#cebda0", // sand / stone pavement

    // Architecture walls & roofs
    w: "#e7d8b8", // warm cream stucco
    W: "#c8b796", // shaded cream wall
    X: "#eee9db", // warm white facade (Nexus21 wings)
    Z: "#c4c5bc", // gray-white shaded wing (Nexus21 side)
    z: "#96a3b0", // deep precast shadow
    G: "#aab4bd", // concrete gray
    H: "#74818e", // shaded concrete
    c: "#618ba9", // blue window glass
    Q: "#94b7b1", // teal curtain-wall glass highlight (Nexus21)
    q: "#8aa5a9", // foam/wake
    J: "#577e7c", // teal curtain-wall mid glass (Nexus21)
    j: "#2e6168", // mint-teal curtain-wall mullion/shadow (Nexus21)
    B: "#3e6596", // blue glass/roof
    N: "#283f66", // deep navy roof/trim
    T: "#a75b46", // terracotta roof/annex
    h: "#9e442c", // dark terracotta shadow (Nexus21 circular wing)
    O: "#e67c4f", // bright orange/terracotta highlight
    M: "#547653", // moss green roof
    V: "#d94a38", // vermilion (torii/shrine/red wing)
    v: "#962921", // dark vermilion
    Y: "#ffd447", // gold/yellow accent
    F: "#ffed00", // venue ripple
    u: "#f0a629", // amber/gold shadow

    // Water & boat & steam
    a: "#42667d", // blue river water
    f: "#ffffff", // crisp white
  };

  function makeCanvas(w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }

  function bakeMatrix(rows, customPal) {
    const h = rows.length;
    const w = rows[0].length;
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext("2d");
    const pal = customPal ? { ...PAL, ...customPal } : PAL;
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        const col = pal[ch];
        if (col) {
          ctx.fillStyle = col;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    return canvas;
  }

  // ---- Sprite Definitions (SNES 1px dark outlines + crisp top-left sunlit shading) ----
  const DEFS = {
    // 1. Nature: Pines, Deciduous Trees, Sakura, Cliffs, Islets, Paddies, Waterfall
    pineTall: [
      "....kk....",
      "...klgk...",
      "..kyllpk..",
      "..kggppk..",
      ".kllgpgpk.",
      ".kggpddpk.",
      "kyllglggdk",
      "klggpgppdk",
      "kgpdddpddk",
      ".kgpppddk.",
      ".kkddddkk.",
      "..kkkkkk..",
    ],
    pineMed: [
      "...kk...",
      "..klgk..",
      "..klpdk.",
      ".kllgpk.",
      ".kggpddk",
      "kylgpgdk",
      "klgppddk",
      ".kppddk.",
      "..kkkk..",
    ],
    pineCluster: [
      "...kk....kk....",
      "..kgpk..klgk...",
      ".kllgpkklggpk..",
      "kyllgpdkggppdk.",
      "kggpgddklgpgpdk",
      ".kppddkggppdddk",
      "..kkdkppddddkk.",
      "....kkkkkkkk...",
    ],
    oakBright: [
      "..kkkk....",
      ".kllgkkk..",
      "kyllgllgk.",
      "kllggylgpk",
      "klpgllllgk",
      "kgpgggpddk",
      ".kggppddk.",
      ".kkddddkk.",
      "...kkkk...",
    ],
    oakMid: [
      "..kkk...",
      ".klgkk..",
      "kllglgk.",
      "klgglgpk",
      "kgppgpdk",
      "kpgppddk",
      ".kddddk.",
      "..kkkk..",
    ],
    oakDark: [
      "..kkk...",
      ".kggkk..",
      "kgppggk.",
      "kpgpppdk",
      "kgppdddk",
      ".kppddk.",
      "..kkkk..",
    ],
    sakuraLarge: [
      "...kkkkk...",
      ".kkLLLPPLk.",
      "kLLLPPPPPDk",
      "kLLPPPPDDDk",
      "kLPPPDDDDDk",
      ".kPPDDDDkk.",
      "..kkbtkk...",
      "...kbtk....",
      "....kk.....",
    ],
    sakuraSmall: [
      "..kkkk..",
      ".kLLPPk.",
      "kLLPPPDk",
      "kPPPDDDk",
      ".kPDDkk.",
      "..kbtk..",
      "...kk...",
    ],
    cliffRock: [
      "..kkkkkk...",
      ".kCCrCCrk..",
      "kCCrrrRRrk.",
      "kCrrRRRRRrk",
      "kRrRRRRRRRk",
      ".kkkkkkkkk.",
    ],
    seaRock: ["..kkkk..", ".kCCrrk.", "kCrRRRr.", "qkkkkkkq"],
    seaIslet: [
      ".....kkkkkk.....",
      "...kkllllgpk....",
      "..klllgpppddk...",
      ".kCllgppddddrk..",
      "kSSrrrrrrrrSSSk.",
      "qqkkkkkkkkkkkqq.",
    ],
    paddyField: [
      "kkkkkkkkkkkk",
      "kllmaaallmak",
      "keellmaaallk",
      "kllmaaallmak",
      "kkkkkkkkkkkk",
    ],
    waterfall: ["kRRqfRRk", "kRqffqRk", "kRqfqqRk", "kqqffqqk", "qqqffqqq"],

    // 2. Urban & Residential Variety (Japanese roofs, apartments, commercial, towers)
    houseBlue: [
      "..kkkkkkkk..",
      ".kBBBBBBBBk.",
      "kBBNNNNNNNNk",
      "kBwwwwwwwwBk",
      "k.kwcwwcwk.k",
      "k.kwwttwwk.k",
      "..kkkkkkkk..",
    ],
    houseRed: [
      "..kkkkkkkk..",
      ".kOOOOOOOTk.",
      "kOOTTTTTTTTk",
      "kTwwwwwwwwTk",
      "k.kwcwwcwk.k",
      "k.kwwttwwk.k",
      "..kkkkkkkk..",
    ],
    houseNavy: [
      ".kkkkkkkk.",
      "kBBBBNNNNk",
      "kBwwwwwwNk",
      "k.kwcwtw.k",
      "k.kwwwww.k",
      ".kkkkkkkk.",
    ],
    houseGreen: [
      ".kkkkkkkk.",
      "kllMMMMMMk",
      "klwwwwwwMk",
      "k.kwcwtw.k",
      "k.kwwwww.k",
      ".kkkkkkkk.",
    ],
    shopA: [
      "kkkkkkkkkk",
      "kGGGGGGGGk",
      "kVVffVVffk",
      "kwwccwwcck",
      "kwwttwwcck",
      "kkkkkkkkkk",
    ],
    shopB: [
      "kkkkkkkkkk",
      "kBBBBBBBBk",
      "kYYccYYcck",
      "kwwwwwwwwk",
      "kwwttwcwck",
      "kkkkkkkkkk",
    ],
    mansionSmall: [
      ".kkkkkkkkkk.",
      "kGGGGGGGGGGk",
      "kwwcwwcwwcwk",
      "kWWcWWcWWcWk",
      "kwwcwwcwwcwk",
      "kWWcwwtwWWck",
      "kkkkkkkkkkkk",
    ],
    mansionWide: [
      ".kkkkkkkkkkkkkk.",
      "kGGGGGGGGGGGGGGk",
      "kwwcwwcwwcwwcwwk",
      "kWWcWWcWWcWWcWWk",
      "kwwcwwcwwcwwcwwk",
      "kWWcWWcttWWcWWck",
      "kkkkkkkkkkkkkkkk",
    ],
    officeA: [
      ".kkkkkkkk.",
      "kXwwXXwwZk",
      "kXccXXccZk",
      "kXwwXXwwZk",
      "kXccXXccZk",
      "kXwwXXwwZk",
      "kXccXXccZk",
      "kHHkttkHHk",
      "kkkkkkkkkk",
    ],
    officeB: [
      ".kkkkkkkk.",
      "kSSSSSSSSk",
      "kWccWWccWk",
      "kGwwGGwwGk",
      "kWccWWccWk",
      "kGwwGGwwGk",
      "kWccWWccWk",
      "kHHkttkHHk",
      "kkkkkkkkkk",
    ],
    officeGlass: [
      "..kkkkkk..",
      ".kGGGGGGk.",
      "kXQJJJJQXk",
      "kXjQQQQjXk",
      "kXQJJJJQXk",
      "kXjQQQQjXk",
      "kZccccccZk",
      "kHHkttkHHk",
      "kkkkkkkkkk",
    ],
    towerA: [
      "..kkkkkk..",
      ".kSSSSSSk.",
      ".kXXccXXk.",
      "kXXcGGcZZk",
      "kXXcwwcZZk",
      "kXXcGGcZZk",
      "kXXcwwcZZk",
      "kXXcGGcZZk",
      "kXXcwwcZZk",
      "kHHkttkHHk",
      "kkkkkkkkkk",
    ],
    towerB: [
      "...kkkk...",
      "..kTTTTk..",
      ".kXXXXXXk.",
      ".kXccXXZk.",
      "kXXccXXZZk",
      "kWWccWWZZk",
      "kXXccXXZZk",
      "kWWccWWZZk",
      "kXXccXXZZk",
      "kHHkttkHHk",
      "kkkkkkkkkk",
    ],
    warehouse: [
      ".kkkkkkkkkkkk.",
      "kGGGGGGGGGGGGk",
      "kHHHHHHHHHHHHk",
      "kGGGGGGGGGGGGk",
      "kGGHkkkkkkHGGk",
      "kkkkkkkkkkkkkk",
    ],
    aeonMall: [
      "..kkkkkkkkkkkkkkkk..",
      ".kPPPPGGGGGGGGPPPPk.",
      "kPPffPPffGGGGGGGGGGk",
      "kwwwwwwcwcwcwcwcwwwk",
      "kWWcWWcwcwcwcwcWWcWk",
      "kkkkkkkkkkkkkkkkkkkk",
    ],

    // 3. Hero Landmarks (Accurate Hiroshima, HIT Campus, Itsukaichi, Miyajima landmarks)
    hiroshimaCastle: [
      ".........Y....Y.........",
      ".........kkkkkk.........",
      "........kHHHHGGk........",
      ".......kHHHHHHHHk.......",
      "........kWbttbwk........",
      "........ktbWbbbk........",
      ".......kHGGGGHHk........",
      "......kHHHHHHHHHHk......",
      ".......kWWbbbtWWk.......",
      ".......ktbWttWbbk.......",
      "......kHGGGGGGGGHk......",
      ".....kHHHHHHHHHHHHk.....",
      "......kWWbWWbbtWWk......",
      "......ktbWttbbWbbk......",
      ".....kHHGGGGGGGGHHk.....",
      "....kHHHHHHHHHHHHHHk....",
      ".....kWWbbbbbbbtWWk.....",
      ".....ktbWttWttWbbbk.....",
      "....kHHHGGGGGGGGHHHk....",
      "...kHHHHHHHHHHHHHHHHk...",
      "...kWWbbbbbbbbbbbtWWk...",
      "...ktbWttWttWttWbbbbk...",
      "...ktbbttbttbttbbbbbk...",
      "...krrCrrCRrrCRrrRRrk...",
      "..kCrRrCCrrRrCCrRrRRrk..",
      ".kCrCrrRrCCrrRRrrRrrRRk.",
      "krrCrCrRRrCrRrRRrRrRRRRk",
      "kkkkkkkkkkkkkkkkkkkkkkkk",
    ],
    abombDome: [
      "..........kkkk..........",
      "........kkrrrRkk........",
      ".......kr..r..Rrk.......",
      "......kr..r.r..Rrk......",
      "......kr..r.r..Rrk......",
      ".....kr..r...R..Rrk.....",
      ".....kr..r...R..Rrk.....",
      ".....krrrrrrrrrrRrk.....",
      ".....kCCCCCrrrrRRrk.....",
      ".....krkCCrkCCrkRrk.....",
      ".....krk..rk..rkRrk.....",
      "...k.krk..rk..rkRrk..k..",
      "..kCkkCCrrCCrrCCRrkkRrk.",
      "..krCrCrCCrCrCCrRrCRRrk.",
      ".krCrCCCCrCCCCrRRRCRRrRk",
      ".kCrrCkCrCrCkCrrrRkCRRrk",
      ".kCrCk.kCrCk.krrRk.kRRrk",
      "kCrCrk.kCrCk.krRRk.kRRRk",
      "kCCrCrCrCCrCrCrRRrCRrRRk",
      ".kkkkkkkkkkkkkkkkkkkkkk.",
    ],
    peaceMuseum: [
      ".kkkkkkkkkkkkk.",
      "kwwwwwwwwwwwwwk",
      "kNccNccNccNccNk",
      "kWWWWWWWWWWWWWk",
      ".k.k.k.k.k.k.k.",
      ".k.k.k.k.k.k.k.",
      "..rrrrrrrrrrr..",
    ],
    balcomStadium: [
      "..kkk...................kkk..",
      "..kck...................kck..",
      "...k.....................k...",
      "...k..kkkkkkkkkkkkkkkkk..k...",
      "...kkkHHHHHHHHHHHHHHHHHkkk...",
      ".kHHGGZGGGGGGGGGGGGGGZGGHHk..",
      ".kGGGkkkkkkkkkkkkkkkkkGGGGk..",
      ".kHGkOTTTTTTTTTTTTTTTTTOkGHk.",
      "kHGkOTOOOOOOOOOOOOOOOOOTOkGHk",
      ".kHGkTkmyyyyyyyyyyyyymkTkGHk.",
      ".kHGkTkmwlmllywlyllmwmkTkGHk.",
      ".kHGkTkmwlmllywlyllmwmkTkGHk.",
      ".kHGkTkmyyyyyyyyyyyyymkTkGHk.",
      "kHGkOTOOOOOOOOOOOOOOOOOTOkGHk",
      ".kHGkOTTTTTTTTTTTTTTTTTOkGHk.",
      "..kHHGkkkkkkkkkkkkkkkkkGHHk..",
      "..kHHHGGGGGGGGGGGGGGGGGHHHk..",
      "...kkkkkkkkkkkkkkkkkkkkkkk...",
      "...kZZZkZZZkZZZkZZZkZZZkZk...",
      "...kkkkkkkkkkkkkkkkkkkkkkk...",
    ],
    ebayamaWeatherMuseum: [
      "........k.....k........",
      ".......kCk...kCk.......",
      "........k.....k........",
      "........k.....k........",
      "......kkkkkkkkkkkk.....",
      "....kkGGGGGGGGGGGZkk...",
      "..kkwXXwwwwwwwwwwZZZkk.",
      ".kwwwwwwwwwwwwwwwwZZZk.",
      ".kwcjwwcjwwcjwwcjwZZZk.",
      ".kwjjwwjjwwjjwwjjwZZZk.",
      ".kwwwwwwwwwwwwwwwwWZZk.",
      ".kwcjwwkkkkkkwwcjwWZZk.",
      ".kwjjwkSSSSSSkwjjwWZZk.",
      ".kWwwkwwQjjQwwkwwWZZZk.",
      "..kkkkkWJjjJWkkkkkkkkk.",
      "......kSSSSSSk.........",
      "......kkkkkkkk.........",
    ],
    hiroshimaStation: [
      "..kkkkkkkkkkkkkkkkkkkkkkkk..",
      ".kGGGGGGGGGGGGGGGGGGGGGGGGk.",
      "kBBccccccccccccccccccccccBBk",
      "kwwwGwwGwwGYYffYYGwwGwwGwwwk",
      "kHHHkttkHHHkcccckHHHkttkHHHk",
      "kkkkkkkkkkkkkkkkkkkkkkkkkkkk",
    ],
    hitNexus21: [
      ".....kkkkkkkkkkkkkkkkk........................",
      "....kZZZZZZZZZZZZZZZZZkk......................",
      "..kkZwwwwwwwwwwwwwwGHZZkk.....................",
      ".kWWWWWWWWWWWWWWWWWWkHZZkk....................",
      ".kXQQcQQcQQXwXjXjXjXjXwXZzZk..................",
      ".kXJJjJJjJJXwXjXjXjXjXwXZjHk..................",
      ".kXHHHHHHHHXwXWXWXWXWXwXZZZk..................",
      ".kXQQcQQcQQXwXjXjXjXjXwXZZZk..................",
      ".kXJJjJJjJJXwXjXjXjXjXwXZzZk..................",
      ".kXHHHHHHHHXwXWXWXWXWXwXZjHk..................",
      ".kXQQcQQcQQXwXjXjXjXjXwXZZZk..................",
      ".kXJJjJJjJJXwXjXjXjXjXwXZZZk.........kkkkkkkk.",
      ".kXHHHHHHHHXwXWXWXWXWXwXZzZk..kkkkkk.kXjcjXHk.",
      ".kXQQcQQcQQXwXjXjXjXjXwXZjHkkOOOOTThkkXjjjXHk.",
      ".kXJJjJJjJJXwXjXjXjXjXwXZkkOwwwwwwTTThkkZZZZk.",
      ".kXHHHHHHHHXwXWXWXWXWXwkkOTTTTTOOOTTTTThhkkHk.",
      ".kXQQcQQcQQXwXjXjXjXjXkOTwTwTwTwTwTwTTTThhkHk.",
      ".kXJJjJJjJJXwXjXjXjXjkOTTTTTTTTTTTTTTTTThhhkk.",
      ".kXHHHHHHHHXwXWXWXWXkOTTOTTTTTTTTTTTTTTThhhkk.",
      ".kXWWkjkHHkjkWXXSSWSkOTTTkkTTTTTTTkkTTTThhhkk.",
      ".kXSSkjkHjkjkSXXSSWSkOTTTjkkTTTTTkkjkTTThhhkk.",
      ".kWSSkjkHjkjkSWWSSWSkTTTTjjkTTTTTkjjkTTThhkk..",
      "..kkkkkkkkkkkkkkkkkk.kkkkkkkkkkkkkkkkkkkkkk...",
    ],
    hitNew4: [
      ".kkkk.............................",
      ".kYYYk............................",
      ".kYYk.............................",
      ".k.....kkkkkkkkkkkkkkkkkkkkkkkk...",
      ".k...kkZZZZZZGZHHZZZZZZZZGGZZZkk..",
      ".k..kWwXXXXXXZHHXXXXXXZGGXXXXXXZk.",
      ".k..kXQQcQcQQXjXjXjXjXQcQQcQQXZk..",
      ".k..kXJJjJjJJXjXjXjXjXJjJJjJJXZk..",
      ".k..kXwwwwwwwXWXWXWXWXwwwwwwwXZk..",
      ".k..kXQQcQcQQXjXjXjXjXQcQQcQQXZk..",
      ".k..kXJJjJjJJXjXjXjXjXJjJJjJJXzk..",
      ".k..kWSSSSSSSXkkkkkkkXSSSSSSSWzk..",
      ".k..kZSSSSSSSXkHjjjHkXSSSSSSSZZk..",
      "...kkSSSSSSSSWkHjjjHkWSSSSSSSZZkk.",
      "....kkkkkkkkkkkkkkkkkkkkkkkkkkk...",
    ],
    hitGate: [
      "kk..........kk",
      "kCk........kCk",
      "kCk.kkkkkk.kCk",
      "kCk.kSSSSk.kCk",
      "kkk.kSSSSk.kkk",
    ],
    honoyuOnsen: [
      "......f...f.......",
      ".....f.....f......",
      "...kkkkkkkkkkkk...",
      "..kNNNNNNNNNNNNk..",
      ".kNNTTTTTTTTTTNNk.",
      "kNNwwwwwwwwwwwwNNk",
      "kwwkBBkwwwwkBBkwwk",
      "kWWkBBkSSSSkBBkWWk",
      "kkkkkkkkkkkkkkkkkk",
    ],
    kaikatsuBuilding: [
      "..kkkkkkkkkk..",
      ".kBBBBBBBBBBk.",
      "kBYYffYYffYYBk",
      "kBwwccwwccwwBk",
      "kGwwccwwccwwGk",
      "kHwwccwwccwwHk",
      "kGwwccwwccwwGk",
      "kHHkcckkcckHHk",
      "kkkkkkkkkkkkkk",
    ],
    stationItsukaichi: [
      "..kkkkkkkkkkkkkkkkkkkk..",
      ".kBBBBGGGGGGGGGGGGBBBBk.",
      "kBccccccccccccccccccccBk",
      "kwwwGYYffYYGwwwwGwwwGwwk",
      "kHHHkcccccckHHHHktttkHHk",
      "kkkkkkkkkkkkkkkkkkkkkkkk",
    ],
    stationRakurakuen: [
      "..kkkkkkkkkkkkkk..",
      ".kMMMMGGGGGGMMMMk.",
      "kMwwwwYYffYYwwwwMk",
      "kWWcWWkcccckWWcWWk",
      "kkkkkkkkkkkkkkkkkk",
    ],
    miyajimaTorii: [
      "..kkkkkkkkkkkkkk..",
      ".kVVVVVVVVVVVVVVk.",
      "kVVvvvvvvvvvvvvVVk",
      "..kkVV......VVkk..",
      "...kVVVVVVVVVVk...",
      "...kVV......VVk...",
      "...kVv......vVk...",
      "...kVv......vVk...",
      "..qkvvkq..qkvvkq..",
    ],
    itsukushimaShrine: [
      "....kkkkkkkkkkkkkkkkkkkk....",
      "..kkVVVVVVVVVVVVVVVVVVVVkk..",
      ".kVVwwwwwwwwwwwwwwwwwwwwVVk.",
      "kVVvvvvvvvvvvvvvvvvvvvvvvVVk",
      "kVV..kVV..kVV..kVV..kVV..VVk",
      "qkkkkkkkkkkkkkkkkkkkkkkkkkkq",
    ],
    miyajimaPagoda: [
      "....kk....",
      "...kYYk...",
      "..kkVVkk..",
      ".kVVvvVVk.",
      "..kVVVVk..",
      ".kVVvvVVk.",
      "..kVVVVk..",
      ".kVVvvVVk.",
      "..kVVVVk..",
      ".kVVvvVVk.",
      "..kwwwwk..",
      "..kkkkkk..",
    ],
    ferryTerminal: [
      "..kkkkkkkkkkkkkkkk..",
      ".kBBBBBBBBBBBBBBBBk.",
      "kBwwwwcwcwcwcwcwwwBk",
      "kGwwwwkcccccckwwwwGk",
      "kSSSSSkSSSSSSkSSSSSk",
      "qqkkkkkkkkkkkkkkkkqq",
    ],

    // 4. Vehicles & Living Details
    hirodenTram: [
      "....kkkkk.....",
      "...k.k.k.k....",
      ".kkkkkkkkkkkk.",
      "kllffllffllffk",
      "klcwwlcwwlcwwk",
      "kggggggggggggk",
      ".kk.kk..kk.kk.",
    ],
    jrTrain: [
      ".kkkkkkkkkkkkkk.",
      "kVVGGGGGGGGGGVVk",
      "kVcwwcwwcwwcwwVk",
      "kVVGGGGVVGGGGVVk",
      ".kk..kk..kk..kk.",
    ],
    localBus: [
      ".kkkkkkkkkk.",
      "kffBBBBBBffk",
      "kBccBccBccBk",
      "kBBBBBBBBBBk",
      ".kk......kk.",
    ],
    miyajimaFerry: [
      "....kkkk....",
      "..kkffffkk..",
      ".kfccfccfck.",
      "kffffffffffk",
      "kVVVVVVVVVVk",
      "qkkkkkkkkkkq",
    ],
    sailboatLarge: [
      "....k....",
      "...kfk...",
      "..kffk...",
      ".kfffk...",
      ".kfffk...",
      "kSSSSSk..",
      "qkVVVkq..",
      "qqkkkqq..",
    ],
    sailboatSmall: ["...k...", "..kfk..", ".kffk..", "kSSSk..", "qkkkq.."],
    oysterRaft: [
      ".eeeeeeeeee.",
      "ebtbtbtbtbte",
      "ebtbtbtbtbte",
      "eeeeeeeeeeee",
      "jbbbbbbbbbbj",
      ".q........q.",
    ],
    gullGlide: ["ff.......ff", "..ff...ff..", "...zfwfz...", ".....z....."],
    gullLift: ["f.......f", ".f.....f.", "..f...f..", "...fwf...", "....z...."],
    fishingBoat: ["...kk...", "..kffk..", "kSSSSSk.", "qkkkkkq."],
    harborCrane: ["kkkkkk..", "kO..k...", "k...k...", "k...k...", "k..kkk.."],
  };

  // Dedicated 16x16 UI pixel-art icons (used on markers & bottom access instruction cards)
  const ICON_DEFS = {
    zoomIn: [
      "...kkk...",
      "...kck...",
      "...kck...",
      "kkkkckkkk",
      "kccccccck",
      "kkkkckkkk",
      "...kck...",
      "...kck...",
      "...kkk...",
    ],
    zoomOut: [
      ".........",
      ".........",
      ".........",
      "kkkkkkkkk",
      "kccccccck",
      "kkkkkkkkk",
      ".........",
      ".........",
      ".........",
    ],
    close: [
      "kk.....kk",
      "kck...kck",
      ".kck.kck.",
      "..kckck..",
      "...kck...",
      "..kckck..",
      ".kck.kck.",
      "kck...kck",
      "kk.....kk",
    ],
    venueRipple: [
      "...........tttttt...........",
      "........tttFFFFFFttt........",
      ".......tFFFFFFFFFFFFt.......",
      ".....ttFFFttttttttFFFtt.....",
      "....tFFFtt........ttFFFt....",
      "...tFFtt............ttFFt...",
      "...tFt................tFt...",
      "..tFFt................tFFt..",
      ".tFFt..................tFFt.",
      ".tFFt..................tFFt.",
      ".tFt....................tFt.",
      "tFFt....................tFFt",
      "tFFt....................tFFt",
      "tFFt....................tFFt",
      "tFFt....................tFFt",
      "tFFt....................tFFt",
      "tFFt....................tFFt",
      ".tFt....................tFt.",
      ".tFFt..................tFFt.",
      ".tFFt..................tFFt.",
      "..tFFt................tFFt..",
      "...tFt................tFt...",
      "...tFFtt............ttFFt...",
      "....tFFFtt........ttFFFt....",
      ".....ttFFFttttttttFFFtt.....",
      ".......tFFFFFFFFFFFFt.......",
      "........tttFFFFFFttt........",
      "...........tttttt...........",
    ],
    mapLink: [
      ".....ppbbbb.....",
      "...rpppbbbbcc...",
      "..rrrrpbbbbccc..",
      "..rrr......ccc..",
      ".rrr........ccc.",
      ".rrr........ccg.",
      ".oor........ccg.",
      ".ooo........cgg.",
      "..yoo......ggg..",
      "..yygggggggggg..",
      "...yygggggggg...",
      "....yggggggg....",
      ".....gggggg.....",
      "......gggg......",
      ".......gg.......",
      ".......gg.......",
    ],
    airplane: [
      ".....kk.........",
      ".....kBk........",
      "......kBk.......",
      ".kk....kBk......",
      ".kZk....kBBk....",
      "..kZk..kkBBBk...",
      "..kXkkkXXBBXXkk.",
      ".kXXXXXXXZXXXXZk",
      "..kZZZZZZZZZNNk.",
      "..kZk..kkNNNk...",
      ".kZk....kNNk....",
      ".kk....kNk......",
      "......kNk.......",
      ".....kNk........",
      ".....kk.........",
    ],
    shinkansen: [
      "......kkkk......",
      "....kkffffkk....",
      "...kffffffZZk...",
      "..kffffffffZZk..",
      "..kfNNNfNNNfZk..",
      ".kffNccfNccfXZk.",
      ".kffNNNfNNNfZZk.",
      ".kfffffffffXZZk.",
      "kfffYffffffYfZZk",
      "kffYYffffffYYZZk",
      "kBfffXXXXXXffBNk",
      "kBBfffffffffBNNk",
      ".kzZZZZZZZZzzzk.",
      "..kkkkkkkkkkkk..",
      "...kk......kk...",
      "..kk........kk..",
    ],
    tram: [
      "....kkkkkkkk....",
      "...kppppppppk...",
      "..kpkkkkkkkkpk..",
      "..kpkYOYOOYkpk..",
      "..kpkkkkkkkkpk..",
      "..kpkccjjjjkpk..",
      "..kpkcjjcjjkpk..",
      "..kpkjjcjjjkpk..",
      "..kpkkkkkkkkpk..",
      "..kpggZZZZggpk..",
      "..kpffggggffpk..",
      "...kppppppppk...",
      "....kkkkkkkk....",
      ".....k....k.....",
    ],
    bus: [
      "...kkkkkkkkkk...",
      "..kEEEEEEEEEAk..",
      "..kEkYYYOOYkAk..",
      "..kEkkkkkkkkAk..",
      ".kkEccccNjjEAkk.",
      "k.kEcccNjjjEAk.k",
      "..kEccNjjjjEAk..",
      "..kENNNNNNNEAk..",
      "..kfffffffffZk..",
      "..kEEEEEEEEEAk..",
      "..kfffffffffZk..",
      "..kEEEEEEEEEAk..",
      "..kfffffffffZk..",
      "..kkffkEEkffkk..",
      "...kZZZZZZZZk...",
      "...kk......kk...",
    ],
    flag: [
      "...kk...........",
      "..kYYk..........",
      "..kYYkkkkkkkk...",
      "..kYYkYYYYYYYk..",
      "..kYYkYYffYYkk..",
      "..kYYkYYYYYYk...",
      "..kYYkkkkkkkk...",
      "..kYYk..........",
      "..kYYk..........",
      "..kYYk..........",
      ".kSSSSk.........",
      "kSSSSSSk........",
      "kkkkkkkk........",
    ],
    redWing: [
      "...kkkkkkkkkk...",
      "..kGjjHccHjjZk..",
      ".kGjjjHNNHjjjZk.",
      ".kGjccHZZHjcjZk.",
      ".kGjcjHccHcjjZk.",
      ".kGjjjHjjHjjjZk.",
      ".kGjNjHjjHjNjZk.",
      ".kVVVVHjjHVVVVk.",
      ".kVVVVHjjHVVVvk.",
      ".kZVVVHVVHVVZGk.",
      ".kZZffVVVVffZGk.",
      ".kZGffZGGZffGGk.",
      ".kZZZZZGGZZZGGk.",
      "..kkkkGGGGkkkk..",
      "...kk.kGGk.kk...",
      "..kk..kkkk..kk..",
    ],
    onsen: [
      "........VV......",
      "....VV.VV...VV..",
      "...VV..VV..VV...",
      "...VV...VV.VV...",
      "....VV..VV..VV..",
      "....VV.VV...VV..",
      "...VV..VV..VV...",
      "................",
      "....VV....VV....",
      "..VV........VV..",
      ".VV..........VV.",
      "..VV........VV..",
      "...VVVVVVVVVV...",
      ".....VVVVVV.....",
    ],
    ggj: [
      ".....IIIIII.....",
      "...IIIIIIIIII...",
      "..IIIIIIIIIIII..",
      ".IIIIIIIIIIIIII.",
      ".IYYYYffcccIIII.",
      "IYIIfIYfcccfIIII",
      "IYIcffcYcccIIIII",
      "IYIcffcYccffIIII",
      "IIYcfcccYcfffYII",
      "IIIYfccccYfffIYI",
      "IIIIIcccccYffIYI",
      ".IIIccccccfYYYI.",
      ".IIIIIcccccIIII.",
      "..IIIIIIIIIIII..",
      "...IIIIIIIIII...",
      ".....IIIIII.....",
    ],
    cafe: [
      "..kkkk..........",
      ".kkebkk.........",
      ".kebbbk.........",
      "..kebbk.........",
      "..kebbbk........",
      "...kebbk..kkkk..",
      "...kebbbk.kebk..",
      "....kebbk..k....",
      "....kebbbkkk....",
      "....kkebeeeeekk.",
      ".....kbbbbbbbhk.",
      "......kkkkkkkk..",
      ".........kGk....",
      ".......kkkGkkk..",
      "......kGGGGGGGk.",
      "......kk.k..kk..",
    ],
    ferry: [
      "......kkk.......",
      "......kBk.......",
      ".....kkkkkk.....",
      "....kffffZZk....",
      "...kfccNccZZk...",
      "...kfccNccZzk...",
      "..kfffffffZZzk..",
      "..kkkkkffkkkkk..",
      ".kfffkfffZkZZZk.",
      "kBBBffffffZZNNNk",
      ".kBBBffffZZNNNk.",
      "..kBBfffZZNNNk..",
      "...kBBBBBNNNk...",
      "....kkkkkkkk....",
      "qq..qq..qq..qq..",
      "..cc..cc..cc..cc",
    ],
    torii: [
      "kk............kk",
      "kRkk........kkRk",
      ".kRRkkkkkkkkRRk.",
      ".kkVVVVVVVVVVkk.",
      "...kVk.tt.kVk...",
      "...kVk.tY.kVk...",
      ".kkkVkkkkkkVkkk.",
      ".kVVVVVVVVVVVVk.",
      "..kkVk.kk.kVkk..",
      "...kVk....kVk...",
      "..kkVk....kVkk..",
      "..kVVk....kVVk..",
      "..kvVk....kVvk..",
      "..kvVk....kVvk..",
      ".kkkkk....kkkkk.",
      "..qq........qq..",
    ],
    gate: [
      ".kkk........kkk.",
      "kSSSk......kSSSk",
      "kSSSkkkkkkkkSSSk",
      "kSSSkGkkGGkkSSSk",
      "kSSSkGkkGGkkSSSk",
      "kSSSkkkkkkkkSSSk",
      "kkkkk......kkkkk",
    ],
    nexus: [
      "..kkkkkkkkkk....",
      ".kXQQJQQkXXZk...",
      ".kXjjjjjkXjZk...",
      ".kXQQJQQkXjZk...",
      ".kXjjjjjkXkkk...",
      ".kXQQJQQkTTTfk..",
      ".kXjjjjjkTTTThk.",
      ".kXXkkkkkTkkThk.",
      "..kkkkkkkkkkkk..",
    ],
  };

  const FOLIAGE_SPRITES = new Set([
    "pineTall",
    "pineMed",
    "pineCluster",
    "oakBright",
    "oakMid",
    "oakDark",
    "sakuraLarge",
    "sakuraSmall",
  ]);
  const FOLIAGE_PAL = { k: "#1c352d" };

  const cache = {};
  function getSprite(name) {
    if (!cache[name]) {
      const def = DEFS[name];
      if (!def) throw new Error(`Unknown sprite: ${name}`);
      cache[name] = bakeMatrix(
        def,
        FOLIAGE_SPRITES.has(name) ? FOLIAGE_PAL : null,
      );
    }
    return cache[name];
  }

  const MAP_LINK_PAL = {
    r: "#f74643",
    o: "#fb852b",
    y: "#edca29",
    p: "#a761c6",
    b: "#407df4",
    c: "#0ca4bc",
    g: "#17b45e",
  };
  const iconCache = {};
  function getIconDataUrl(name, pixelScale = 2) {
    const key = `${name}:${pixelScale}`;
    if (!iconCache[key]) {
      const def = ICON_DEFS[name];
      if (!def) throw new Error(`Unknown icon: ${name}`);
      const raw = bakeMatrix(def, name === "mapLink" ? MAP_LINK_PAL : null);
      const pad = 2;
      const out = makeCanvas(
        (raw.width + pad * 2) * pixelScale,
        (raw.height + pad * 2) * pixelScale,
      );
      const ctx = out.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        raw,
        pad * pixelScale,
        pad * pixelScale,
        raw.width * pixelScale,
        raw.height * pixelScale,
      );
      iconCache[key] = out.toDataURL();
    }
    return iconCache[key];
  }

  ns.sprites = {
    PAL,
    getSprite,
    getIconDataUrl,
    names: Object.keys(DEFS),
  };
})();
