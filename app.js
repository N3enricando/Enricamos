(function () {
  "use strict";

  const ENABLE_SW = true;
  const CONCURSO = 3100;
  const DRAW_ISO = "2027-01-01T11:00:00-03:00";
  const DRAW_TIME = new Date(DRAW_ISO).getTime();
  const AUTO_POLL_INTERVAL_MS = 30000;

  const STORAGE_KEYS = {
    theme: "mega3100_theme_v2",
    result: "mega3100_official_result",
    division: "mega3100_division",
    notifPref: "mega3100_notif_pref",
    notifOpts: "mega3100_notif_opts",
    firedAlerts: "mega3100_fired_alerts",
    customGames: "mega3100_custom_games"
  };

  const DEFAULT_DIVISION = {
    participants: 70,
    prizeTotal: 1000000000,
    nationalWinners: 1,
    customQuotas: 4
  };

  const DEFAULT_NOTIF_OPTS = {
    h5: true,
    h1: true,
    now: true,
    sound: true,
    vibrate: true
  };

  const FUNNY_QUOTES = [
    "Contagem regressiva para ficarmos ricos",
    "Sorte boa é aquela conferida sem pressa",
    "Se bater as 6, ninguém mais responde no grupo",
    "Modo milionário carregando... confia nas 6",
    "Falta pouco pra virar sócio da paz e do descanso",
    "Prepara o sorriso de quem fingiu costume",
    "O Pix de 2027 já está no aquecimento"
  ];

  const RAW_TICKETS = [
  [1,"IMG_6388","A43F-0AC5DCC3B068911714-1",[2, 5, 9, 12, 17, 19],[15, 16, 19, 22, 23, 45],[1, 3, 25, 26, 33, 37]],
  [2,"IMG_6388","A43F-C614F4B15067D2A577-3",[11, 19, 27, 31, 47, 54],[5, 15, 25, 35, 45, 55],[6, 9, 10, 30, 42, 53]],
  [3,"IMG_6388","A43F-871F7AAEA065B9C0AC-9",[3, 14, 20, 31, 49, 58],[4, 17, 20, 46, 52, 58],[8, 14, 27, 45, 48, 56]],
  [4,"IMG_6388","A43F-DD1C70E9D064ADE0CA-7",[24, 34, 36, 41, 43, 55],[7, 11, 32, 38, 39, 41],[8, 15, 16, 19, 25, 29]],
  [5,"IMG_6387","A43F-4B0BBFB250615BC5F9-7",[10, 13, 35, 38, 42, 60],[7, 19, 24, 38, 42, 55],[1, 10, 11, 22, 29, 31]],
  [6,"IMG_6387","A43F-4E7662FA6060B1181B-3",[1, 6, 18, 21, 43, 48],[3, 20, 25, 31, 47, 52],[8, 14, 23, 30, 46, 52]],
  [7,"IMG_6387","A43F-9CEA6E69206E9AAE59-5",[3, 7, 36, 47, 55, 59],[2, 13, 14, 27, 35, 58],[5, 13, 15, 36, 41, 57]],
  [8,"IMG_6387","A43F-36EFA419D062381E70-9",[7, 10, 12, 36, 47, 55],[3, 15, 27, 38, 47, 50],[5, 19, 22, 34, 48, 55]],
  [9,"IMG_6385","A43E-3DA6FBE90628758D9D-1",[17, 18, 24, 29, 53, 56],[4, 18, 26, 32, 47, 59],[1, 6, 7, 8, 9, 44]],
  [10,"IMG_6385","A43E-644C168506E476152E-5",[10, 17, 23, 46, 48, 57],[1, 3, 7, 12, 24, 26],[13, 25, 29, 36, 52, 60]],
  [11,"IMG_6386","A43F-483E1002406873F020-8",[13, 15, 27, 35, 48, 56],[6, 13, 28, 39, 47, 57],[3, 13, 29, 41, 53, 57]],
  [12,"IMG_6386","A43F-4A57DD73B06D6B19EA-4",[2, 7, 21, 30, 38, 52],[15, 23, 32, 36, 41, 50],[3, 32, 41, 46, 57, 60]],
  [13,"IMG_6386","A43F-E5AD25592069776990-0",[3, 10, 20, 21, 24, 28],[9, 10, 12, 34, 36, 42],[4, 15, 27, 52, 55, 57]],
  [14,"IMG_6386","A43F-15FD6488606AE324F7-1",[10, 20, 21, 30, 31, 55],[1, 7, 31, 41, 54, 57],[7, 17, 27, 37, 47, 57]],
  [15,"IMG_6384","A43E-49500999006A42F599F-7",[4, 13, 29, 44, 46, 55],[3, 8, 19, 36, 56, 58],[3, 25, 38, 44, 57, 59]],
  [16,"IMG_6384","A43E-316D56BE06889CF8C06-0",[5, 10, 17, 34, 47, 53],[7, 13, 28, 36, 44, 57],[1, 9, 16, 29, 33, 53]],
  [17,"IMG_6384","A43E-33BECEBD063C58E8A1-9",[5, 10, 15, 33, 36, 41],[5, 9, 10, 28, 33, 44],[1, 3, 10, 16, 32, 50]],
  [18,"IMG_6383","A43E-A2AFB6440608490884-1",[14, 20, 26, 41, 45, 48],[10, 26, 40, 41, 43, 45],[8, 9, 20, 21, 22, 38]],
  [19,"IMG_6383","A43E-7975E3F0064D8F45EB-4",[9, 27, 28, 30, 48, 51],[10, 22, 31, 41, 42, 51],[9, 12, 18, 19, 26, 45]],
  [20,"IMG_6383","A43E-1B1B191B0682E78D64-2",[1, 5, 10, 13, 25, 27],[10, 14, 17, 31, 47, 53],[1, 5, 10, 17, 44, 58]],
  [21,"IMG_6383","A43E-8031085A06111FFD91-8",[5, 10, 17, 33, 47, 58],[1, 10, 17, 33, 47, 53],[5, 10, 27, 33, 37, 53]],
  [22,"IMG_6382","A43E-709CF8C806622AD13A-5",[1, 12, 18, 19, 26, 45],[4, 19, 21, 31, 49, 60],[3, 33, 35, 38, 54, 56]],
  [23,"IMG_6382","A43E-79C3465C067B4CEA8B-3",[2, 5, 25, 26, 45, 53],[5, 6, 27, 34, 45, 52],[5, 10, 23, 36, 49, 58]],
  [24,"IMG_6382","A43B-50F6906459DA4CD558-1",[5, 10, 27, 33, 38, 53],[4, 10, 11, 32, 37, 53],[1, 10, 27, 33, 46, 53]],
  [25,"IMG_6382","A43B-E443006A3D180BB2C0-9",[3, 13, 34, 44, 58, 59],[41, 42, 44, 45, 48, 50],[19, 30, 39, 40, 49, 60]],
  [26,"IMG_6381","A43E-201F6D9C06C74CB405-7",[2, 9, 18, 22, 32, 46],[7, 9, 17, 26, 32, 36],[2, 18, 19, 35, 37, 59]],
  [27,"IMG_6381","A43E-705E039506F420B475-0",[13, 17, 31, 35, 49, 60],[3, 7, 24, 36, 41, 55],[3, 10, 29, 33, 47, 53]],
  [28,"IMG_6381","A43E-400624680676797115-6",[3, 11, 17, 34, 35, 47],[7, 19, 25, 37, 42, 47],[4, 28, 34, 37, 48, 51]],
  [29,"IMG_6381","A43E-6329898C06AE0B4EFB-4",[3, 6, 18, 25, 39, 57],[2, 13, 17, 26, 36, 47],[1, 9, 10, 13, 18, 22]],
  [30,"IMG_6380","A43E-29D365F206E36B63F2-3",[2, 14, 34, 44, 56, 59],[3, 10, 24, 31, 46, 60],[5, 18, 23, 38, 51, 55]],
  [31,"IMG_6380","A43E-034D4FFA068A00B979-9",[3, 17, 22, 35, 41, 55],[2, 5, 17, 18, 22, 33],[4, 11, 26, 34, 47, 54]],
  [32,"IMG_6380","A43E-44527DC306A3A97BDF-3",[2, 18, 22, 33, 47, 60],[5, 10, 24, 25, 55, 56],[3, 5, 8, 10, 12, 16]],
  [33,"IMG_6380","A43E-B9CCFC3706547AEE53-8",[1, 6, 22, 35, 44, 57],[7, 10, 12, 29, 33, 56],[2, 18, 23, 37, 51, 59]],
  [34,"IMG_6379","A43B-8A3A60643A0DA0424D-1",[3, 34, 39, 41, 56, 57],[5, 9, 17, 28, 33, 51],[7, 23, 24, 27, 30, 48]],
  [35,"IMG_6379","A43B-A2D640668329EA9837-5",[9, 14, 29, 32, 37, 54],[9, 16, 24, 32, 39, 47],[22, 29, 36, 48, 54, 60]],
  [36,"IMG_6379","A43B-1442906CE4D5324778-7",[2, 10, 15, 35, 42, 54],[13, 19, 31, 40, 44, 47],[23, 24, 29, 37, 45, 59]],
  [37,"IMG_6379","A43B-257D006731CA32D080-3",[2, 7, 17, 34, 37, 45],[1, 2, 4, 5, 26, 38],[3, 10, 20, 30, 33, 43]],
  [38,"IMG_6378","A43B-0A72206CEC4DD332E8-4",[6, 13, 28, 32, 37, 45],[4, 7, 12, 25, 37, 44],[2, 14, 18, 41, 48, 54]],
  [39,"IMG_6378","A43E-EE635DBA06D39069B4-9",[7, 17, 19, 35, 38, 56],[2, 7, 14, 26, 29, 45],[5, 14, 17, 26, 44, 48]],
  [40,"IMG_6378","A43E-8A921A16060BB2F95A-5",[3, 15, 17, 24, 36, 39],[7, 14, 19, 27, 30, 56],[4, 7, 15, 37, 39, 44]],
  [41,"IMG_6378","A43B-8F93E06ADC9E2710CD-0",[3, 7, 9, 13, 24, 33],[3, 7, 9, 11, 13, 33],[3, 7, 9, 11, 13, 33]],
  [42,"IMG_6377","A43E-4690426706385E3CF1-6",[2, 12, 17, 30, 33, 55],[5, 10, 15, 26, 53, 56],[11, 21, 33, 36, 44, 56]],
  [43,"IMG_6377","A43E-8EDC36B60637C52DED-2",[7, 9, 13, 14, 20, 28],[5, 10, 17, 27, 37, 53],[8, 15, 26, 45, 52, 56]],
  [44,"IMG_6377","A43E-DE35B4EB06F68533F1-7",[5, 10, 13, 16, 21, 52],[5, 10, 16, 19, 29, 60],[3, 10, 11, 19, 23, 26]],
  [45,"IMG_6377","A43E-F66D60B8062333D901-3",[3, 5, 10, 17, 20, 33],[1, 10, 16, 26, 32, 60],[8, 10, 15, 33, 39, 54]],
  [46,"IMG_6375","A43B-B959D067319AA468EC-9",[3, 11, 17, 22, 32, 36],[13, 20, 22, 33, 34, 44],[2, 5, 12, 37, 53, 59]],
  [47,"IMG_6375","A43B-50A480698A5FC82701-6",[3, 7, 9, 13, 17, 21],[2, 7, 9, 11, 13, 33],[2, 11, 13, 16, 24, 38]],
  [48,"IMG_6375","A43B-FC64706A93B9C2E27F-5",[8, 15, 30, 37, 46, 55],[4, 17, 23, 33, 43, 58],[2, 19, 24, 35, 44, 57]],
  [49,"IMG_6375","A43E-832EEEA106801FA8D0-7",[3, 14, 23, 24, 31, 33],[11, 12, 29, 40, 52, 56],[7, 8, 14, 29, 42, 51]],
  [50,"IMG_6374","A43B-57889067A04825FBE2-8",[1, 6, 14, 17, 19, 25],[3, 21, 29, 40, 46, 51],[4, 13, 22, 30, 45, 53]],
  [51,"IMG_6374","A43B-3109E06D42C6184DB9-2",[6, 7, 8, 21, 23, 25],[6, 7, 13, 19, 40, 41],[22, 23, 24, 37, 38, 39]],
  [52,"IMG_6374","A43E-20D0651806F0C4F048-1",[5, 6, 22, 32, 33, 45],[2, 6, 10, 29, 40, 41],[3, 10, 14, 52, 53, 60]],
  [53,"IMG_6374","A43B-AD1F006695F992755F-3",[1, 5, 16, 18, 23, 31],[14, 37, 41, 49, 53, 56],[7, 9, 20, 28, 33, 50]],
  [54,"IMG_6373","A43B-CFC0A06F0056D0141A-4",[18, 20, 26, 41, 44, 59],[10, 24, 26, 39, 42, 58],[13, 27, 35, 39, 42, 58]],
  [55,"IMG_6373","A43B-0A782063058D61EFCF-6",[9, 14, 32, 38, 52, 55],[8, 13, 29, 41, 44, 59],[2, 6, 24, 28, 45, 52]],
  [56,"IMG_6373","A43B-DFAC20674455ECB49A-2",[4, 11, 19, 36, 41, 59],[6, 23, 27, 39, 52, 55],[1, 10, 28, 31, 43, 57]],
  [57,"IMG_6373","A43B-7184806C97CEA68CC7-8",[6, 17, 24, 29, 33, 52],[5, 6, 9, 11, 17, 24],[1, 11, 19, 23, 26, 60]],
  [58,"IMG_6372","A43B-E697C06247B60595AF-0",[10, 11, 15, 43, 50, 57],[3, 7, 21, 26, 45, 60],[2, 28, 30, 31, 34, 57]],
  [59,"IMG_6372","A43B-1C05F067382386F801-1",[4, 12, 28, 46, 53, 60],[8, 22, 25, 44, 48, 56],[11, 19, 23, 35, 53, 58]],
  [60,"IMG_6372","A43B-1C86006722AEBDBEED-7",[7, 15, 18, 27, 34, 49],[5, 19, 23, 29, 44, 53],[11, 14, 24, 35, 41, 53]],
  [61,"IMG_6372","A43B-E04B206D0F4D47F680-2",[7, 19, 21, 35, 43, 56],[5, 28, 31, 34, 44, 48],[6, 10, 17, 24, 45, 57]],
  [62,"IMG_6371","A43B-F645106021F3529BDE-6",[2, 19, 29, 36, 46, 53],[9, 13, 26, 38, 50, 58],[1, 11, 23, 27, 32, 54]],
  [63,"IMG_6371","A43B-98DCC066AA68ED4332-7",[1, 4, 16, 30, 54, 60],[2, 6, 18, 26, 52, 59],[1, 25, 33, 39, 51, 58]],
  [64,"IMG_6371","A43B-3995506C53C397E6D6-5",[1, 31, 35, 37, 40, 53],[4, 16, 20, 22, 49, 54],[22, 26, 40, 52, 55, 56]],
  [65,"IMG_6371","A43B-D79FA06F475390D59C-8",[3, 10, 19, 32, 36, 58],[4, 26, 29, 43, 51, 56],[2, 14, 18, 31, 37, 55]],
  [66,"IMG_6370","A43B-41ADB06289B27D9485-7",[12, 14, 37, 42, 43, 59],[5, 9, 32, 35, 45, 53],[4, 10, 25, 43, 51, 57]],
  [67,"IMG_6370","A43B-87C6E064E1325788AB-3",[2, 3, 26, 33, 40, 55],[8, 23, 30, 44, 46, 59],[7, 23, 25, 42, 45, 57]],
  [68,"IMG_6370","A43B-E108006F65B36702FE-9",[10, 16, 27, 33, 35, 52],[4, 8, 15, 26, 29, 47],[3, 13, 19, 22, 25, 43]],
  [69,"IMG_6370","A43B-A1C6D06D357DD25413-0",[10, 16, 26, 29, 31, 34],[8, 19, 26, 38, 48, 58],[2, 4, 27, 32, 44, 46]],
  [70,"IMG_6369","A43B-35C8406553CF18676A-5",[6, 17, 21, 35, 43, 57],[3, 9, 20, 25, 56, 60],[1, 16, 20, 33, 47, 56]],
  [71,"IMG_6369","A43B-D279106D7A369FBFC3-1",[2, 9, 34, 35, 41, 58],[13, 14, 20, 47, 48, 52],[1, 16, 30, 54, 56, 57]],
  [72,"IMG_6368","A43B-8A56206A66A128439E-4",[7, 15, 16, 34, 43, 52],[6, 15, 29, 33, 42, 51],[3, 10, 20, 29, 35, 53]],
  [73,"IMG_6368","A43B-C4A0106AF60330AD48-8",[7, 9, 13, 19, 20, 21],[1, 2, 3, 8, 10, 25],[6, 9, 10, 12, 20, 21]],
  [74,"EXTRA_74","A440-061E94725F2D32D478-8",[2, 12, 19, 34, 46, 57],[7, 14, 23, 36, 48, 59],[9, 16, 29, 38, 47, 60]]
];

  const ALL_GAMES = [];
  const GAME_KEY_COUNT = new Map();
  const FREQ = new Array(61).fill(0);

  const state = {
    tab: "home",
    theme: "light",
    officialResult: null,
    simResult: null,
    customGames: [],
    addScope: "pool",
    division: Object.assign({}, DEFAULT_DIVISION),
    notifOpts: Object.assign({}, DEFAULT_NOTIF_OPTS),
    filter: "all",
    search: "",
    manualMode: "official",
    swRegistration: null,
    notifTimer: null,
    autoPollTimer: null,
    isFetching: false,
    nextPollAt: 0,
    lastCheckAt: null,
    pollAttempts: 0,
    quoteIdx: 0
  };

  function getPoolCounts() {
    let customPool = 0;
    let customIndividual = 0;
    state.customGames.forEach(function (cg) {
      if (cg.scope === "individual") customIndividual++;
      else customPool++;
    });
    const officialTickets = RAW_TICKETS.length;
    const officialGames = officialTickets * 3;
    return {
      officialTickets: officialTickets,
      officialGames: officialGames,
      customPoolGames: customPool,
      customIndividualGames: customIndividual,
      totalPoolGames: officialGames + customPool,
      totalGames: officialGames + customPool + customIndividual
    };
  }

  function rebuildGamesIndex() {
    ALL_GAMES.length = 0;
    GAME_KEY_COUNT.clear();
    FREQ.fill(0);

    RAW_TICKETS.forEach(function (t) {
      const ticketNum = t[0];
      const photo = t[1];
      const code = t[2];
      const labels = ["A", "B", "C"];
      for (let i = 0; i < 3; i++) {
        const nums = t[3 + i];
        const key = nums.join("-");
        GAME_KEY_COUNT.set(key, (GAME_KEY_COUNT.get(key) || 0) + 1);
        nums.forEach(function (n) { FREQ[n] += 1; });
        ALL_GAMES.push({
          id: ticketNum + "-" + labels[i],
          ticketNum: ticketNum,
          photo: photo,
          code: code,
          label: labels[i],
          nums: nums,
          key: key,
          scope: "pool",
          isCustom: false,
          title: ""
        });
      }
    });

    let poolIdx = 0;
    let indivIdx = 0;
    state.customGames.forEach(function (cg) {
      const isIndiv = cg.scope === "individual";
      if (isIndiv) indivIdx++;
      else poolIdx++;
      const nums = cg.nums.slice().sort(function (a, b) { return a - b; });
      const key = nums.join("-");
      GAME_KEY_COUNT.set(key, (GAME_KEY_COUNT.get(key) || 0) + 1);
      nums.forEach(function (n) { FREQ[n] += 1; });
      ALL_GAMES.push({
        id: cg.id,
        customId: cg.id,
        ticketNum: isIndiv ? 200000 + indivIdx : 100000 + poolIdx,
        photo: "LOCAL",
        code: "",
        label: isIndiv ? "I" + indivIdx : "E" + poolIdx,
        nums: nums,
        key: key,
        scope: isIndiv ? "individual" : "pool",
        isCustom: true,
        title: cg.title || (isIndiv ? ("Individual " + pad2(indivIdx)) : ("Extra Bolão " + pad2(poolIdx)))
      });
    });

    ALL_GAMES.forEach(function (g) {
      g.isDup = (GAME_KEY_COUNT.get(g.key) || 0) > 1;
    });
  }

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  function fmtTimeBR(dateObj) {
    return pad2(dateObj.getHours()) + ":" + pad2(dateObj.getMinutes()) + ":" + pad2(dateObj.getSeconds());
  }

  function fmtBRL(value) {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }

  function fmtCompactBRL(value) {
    if (value >= 1e9) return "R$ " + (value / 1e9).toFixed(2).replace(".", ",") + " bi";
    if (value >= 1e6) return "R$ " + (value / 1e6).toFixed(2).replace(".", ",") + " mi";
    return fmtBRL(value);
  }

  function safeGet(k) {
    try { return localStorage.getItem(k); } catch (e) { return null; }
  }

  function safeSet(k, v) {
    try { localStorage.setItem(k, v); } catch (e) {}
  }

  function safeRemove(k) {
    try { localStorage.removeItem(k); } catch (e) {}
  }

  function injectCanvasAppleTouchIcon() {
    try {
      const c = document.createElement("canvas");
      c.width = 180;
      c.height = 180;
      const ctx = c.getContext("2d");
      const bg = ctx.createLinearGradient(0, 0, 180, 180);
      bg.addColorStop(0, "#10b981");
      bg.addColorStop(0.55, "#059669");
      bg.addColorStop(1, "#064e3b");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 180, 180);

      const glow = ctx.createRadialGradient(48, 36, 8, 90, 90, 120);
      glow.addColorStop(0, "rgba(167, 243, 208, 0.34)");
      glow.addColorStop(1, "rgba(167, 243, 208, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 180, 180);

      ctx.save();
      ctx.translate(90, 90);
      const scale = 180 / 512 * 1.12;
      ctx.scale(scale, scale);
      const petal = new Path2D("M0 -17 C-46 -39 -75 -83 -53 -117 C-35 -145 0 -129 0 -105 C0 -129 35 -145 53 -117 C75 -83 46 -39 0 -17 Z");
      ctx.fillStyle = "#ffffff";
      [45, 135, 225, 315].forEach(function (deg) {
        ctx.save();
        ctx.rotate(deg * Math.PI / 180);
        ctx.fill(petal);
        ctx.restore();
      });
      const gold = ctx.createRadialGradient(-7, -7, 3, 0, 0, 26);
      gold.addColorStop(0, "#fef9c3");
      gold.addColorStop(0.5, "#fbbf24");
      gold.addColorStop(1, "#d97706");
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const link = document.createElement("link");
      link.rel = "apple-touch-icon";
      link.href = c.toDataURL("image/png");
      document.head.appendChild(link);
    } catch (e) {}
  }

  function loadPersistedState() {
    const savedTheme = safeGet(STORAGE_KEYS.theme);
    state.theme = (savedTheme === "light" || savedTheme === "dark") ? savedTheme : "light";

    const savedRes = safeGet(STORAGE_KEYS.result);
    if (savedRes) {
      try {
        const parsed = JSON.parse(savedRes);
        if (parsed && Array.isArray(parsed.nums) && parsed.nums.length === 6) {
          state.officialResult = parsed;
        }
      } catch (e) {}
    }

    const savedDiv = safeGet(STORAGE_KEYS.division);
    if (savedDiv) {
      try {
        const d = JSON.parse(savedDiv);
        if (d) {
          state.division = {
            participants: Math.max(1, Math.min(9999, parseInt(d.participants, 10) || 70)),
            nationalWinners: Math.max(1, Math.min(50, parseInt(d.nationalWinners, 10) || 1)),
            prizeTotal: Math.max(1000000, Number(d.prizeTotal) || 1000000000),
            customQuotas: Math.max(1, Math.min(100, parseInt(d.customQuotas, 10) || 4))
          };
        }
      } catch (e) {}
    }

    const savedOpts = safeGet(STORAGE_KEYS.notifOpts);
    if (savedOpts) {
      try {
        state.notifOpts = Object.assign({}, DEFAULT_NOTIF_OPTS, JSON.parse(savedOpts));
      } catch (e) {}
    }

    const savedCustom = safeGet(STORAGE_KEYS.customGames);
    if (savedCustom) {
      try {
        const list = JSON.parse(savedCustom);
        if (Array.isArray(list)) {
          state.customGames = list.filter(function (item) {
            if (!item || !Array.isArray(item.nums) || item.nums.length !== 6) return false;
            const clean = item.nums.map(function (x) { return parseInt(x, 10); });
            const uniq = new Set(clean);
            return uniq.size === 6 && clean.every(function (n) { return n >= 1 && n <= 60; });
          }).map(function (item, idx) {
            return {
              id: typeof item.id === "string" && item.id ? item.id : ("custom-loaded-" + idx),
              scope: item.scope === "individual" ? "individual" : "pool",
              title: typeof item.title === "string" ? item.title.trim().slice(0, 32) : "",
              nums: item.nums.map(function (x) { return parseInt(x, 10); }).sort(function (a, b) { return a - b; }),
              createdAt: typeof item.createdAt === "string" ? item.createdAt : ""
            };
          });
        }
      } catch (e) {
        state.customGames = [];
      }
    }
  }

  function saveCustomGames() {
    safeSet(STORAGE_KEYS.customGames, JSON.stringify(state.customGames));
  }

  function saveDivision() {
    safeSet(STORAGE_KEYS.division, JSON.stringify(state.division));
  }

  function saveNotifOpts() {
    safeSet(STORAGE_KEYS.notifOpts, JSON.stringify(state.notifOpts));
  }

  function getActiveDraw() {
    if (state.simResult) return { nums: state.simResult.nums, source: "Simulação", isSim: true };
    if (state.officialResult) return { nums: state.officialResult.nums, source: state.officialResult.source || "Oficial", isSim: false };
    return null;
  }

  function parseDrawNumbers(raw) {
    const matches = String(raw || "").match(/\d+/g) || [];
    const seen = new Set();
    const valid = [];
    for (let i = 0; i < matches.length; i++) {
      const n = parseInt(matches[i], 10);
      if (n >= 1 && n <= 60 && !seen.has(n)) {
        seen.add(n);
        valid.push(n);
        if (valid.length === 6) break;
      }
    }
    return valid.sort(function (a, b) { return a - b; });
  }

  function parseSearchNumbers(raw) {
    const matches = String(raw || "").match(/\d+/g) || [];
    const seen = new Set();
    const valid = [];
    matches.forEach(function (m) {
      const n = parseInt(m, 10);
      if (n >= 1 && n <= 60 && !seen.has(n)) {
        seen.add(n);
        valid.push(n);
      }
    });
    return valid;
  }

  function countHits(gameNums, drawNums) {
    if (!drawNums || drawNums.length !== 6) return 0;
    const set = new Set(drawNums);
    let hits = 0;
    for (let i = 0; i < gameNums.length; i++) {
      if (set.has(gameNums[i])) hits++;
    }
    return hits;
  }

  function playChime() {
    if (!state.notifOpts.sound) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      [523.25, 659.25, 783.99, 1046.5].forEach(function (freq, i) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.09;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.1, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.28);
      });
    } catch (e) {}
  }

  function vibrateDevice(pattern) {
    if (!state.notifOpts.vibrate) return;
    try {
      if (navigator.vibrate) navigator.vibrate(pattern || [110, 50, 120]);
    } catch (e) {}
  }

  function showToast(title, message, tone) {
    const root = document.getElementById("toast-root");
    if (!root) return;
    const el = document.createElement("div");
    el.className = "toast" + (tone ? " " + tone : "");
    el.innerHTML = '<span class="toast-dot"></span><div class="toast-content"><strong></strong><span></span></div>';
    el.querySelector("strong").textContent = title;
    el.querySelector("span:last-child").textContent = message;
    root.appendChild(el);
    if (window.gsap) {
      window.gsap.fromTo(el, { y: -16, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.3, ease: "power3.out" });
      setTimeout(function () {
        window.gsap.to(el, { y: -12, opacity: 0, duration: 0.24, ease: "power2.in", onComplete: function () { el.remove(); } });
      }, 3600);
    } else {
      setTimeout(function () { el.remove(); }, 3800);
    }
  }

  function applyTheme(theme) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.theme);
    safeSet(STORAGE_KEYS.theme, state.theme);
    const meta = document.getElementById("meta-theme-color");
    if (meta) meta.setAttribute("content", state.theme === "dark" ? "#06100d" : "#f3f7f5");
    const statusBar = document.getElementById("meta-status-bar");
    if (statusBar) statusBar.setAttribute("content", state.theme === "dark" ? "black-translucent" : "default");
    document.querySelectorAll("[data-theme-choice]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-theme-choice") === state.theme);
    });
    renderHeatmap();
  }

  function createCoinSVG() {
    return '<svg class="fx-coin" viewBox="0 0 28 28" fill="none">' +
      '<circle cx="14" cy="14" r="12.5" fill="#fbbf24" stroke="#fef08a" stroke-width="1.6"/>' +
      '<circle cx="14" cy="14" r="9.2" stroke="#92400e" stroke-opacity="0.6" stroke-width="1.1"/>' +
      '<path d="M14 8.4V19.6" stroke="#78350f" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M16.5 11.2C16 9.9 11.7 9.9 11.6 12C11.5 14 16.6 14.2 16.4 16.3C16.2 18.2 11.8 18.2 11.3 16.8" stroke="#78350f" stroke-width="1.6" stroke-linecap="round"/>' +
      '</svg>';
  }

  function createCloverSVG() {
    return '<svg class="fx-clover" viewBox="0 0 28 28" fill="none">' +
      '<circle cx="10.2" cy="10.2" r="4.6" fill="#34d399"/>' +
      '<circle cx="17.8" cy="10.2" r="4.6" fill="#10b981"/>' +
      '<circle cx="10.2" cy="17.8" r="4.6" fill="#10b981"/>' +
      '<circle cx="17.8" cy="17.8" r="4.6" fill="#34d399"/>' +
      '<path d="M14 15.5Q16 22 12.5 25" stroke="#059669" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>';
  }

  function createStarSVG() {
    return '<svg class="fx-star" viewBox="0 0 24 24" fill="none">' +
      '<path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4Z" fill="#fbbf24"/>' +
      '</svg>';
  }

  function triggerLuckBurst(intensity) {
    const layer = document.getElementById("fx-layer");
    if (!layer) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const total = intensity === "high" ? 34 : 18;
    const vw = window.innerWidth || 390;
    const vh = window.innerHeight || 844;

    for (let i = 0; i < total; i++) {
      const fromRight = i % 2 === 1;
      const mod = i % 3;
      const el = document.createElement("div");
      el.className = "fx-particle";
      el.innerHTML = mod === 0 ? createCoinSVG() : (mod === 1 ? createCloverSVG() : createStarSVG());
      layer.appendChild(el);

      const startX = fromRight ? vw + 12 : -36;
      const startY = vh - 14 - Math.random() * 48;
      const spreadX = (fromRight ? -1 : 1) * (vw * (0.20 + Math.random() * 0.56));
      const peakY = -(vh * (0.36 + Math.random() * 0.42));
      const fallY = peakY + (vh * (0.22 + Math.random() * 0.25));
      const startRot = (fromRight ? -1 : 1) * (15 + Math.random() * 45);
      const endRot = startRot + (fromRight ? -1 : 1) * (160 + Math.random() * 220);
      const scale = 0.78 + Math.random() * 0.48;
      const delay = Math.random() * (intensity === "high" ? 0.5 : 0.32);
      const dur = 1.35 + Math.random() * 0.65;

      if (window.gsap) {
        window.gsap.set(el, { x: startX, y: startY, rotation: startRot, scale: scale * 0.65, opacity: 0 });
        const tl = window.gsap.timeline({ delay: delay, onComplete: function () { el.remove(); } });
        tl.to(el, { opacity: 0.98, scale: scale, duration: 0.16, ease: "power1.out" }, 0);
        tl.to(el, { x: startX + spreadX, duration: dur, ease: "power2.out" }, 0);
        tl.to(el, { y: startY + peakY, duration: dur * 0.5, ease: "power3.out" }, 0);
        tl.to(el, { y: startY + fallY, duration: dur * 0.5, ease: "power2.in" }, dur * 0.5);
        tl.to(el, { rotation: endRot, duration: dur, ease: "none" }, 0);
        tl.to(el, { opacity: 0, duration: 0.34, ease: "power1.in" }, dur - 0.34);
      } else if (el.animate) {
        const anim = el.animate([
          { transform: "translate(" + startX + "px," + startY + "px) rotate(" + startRot + "deg) scale(" + (scale * 0.65) + ")", opacity: 0 },
          { transform: "translate(" + (startX + spreadX * 0.6) + "px," + (startY + peakY) + "px) rotate(" + ((startRot + endRot) / 2) + "deg) scale(" + scale + ")", opacity: 0.96, offset: 0.5 },
          { transform: "translate(" + (startX + spreadX) + "px," + (startY + fallY) + "px) rotate(" + endRot + "deg) scale(" + scale + ")", opacity: 0 }
        ], { duration: dur * 1000, delay: delay * 1000, easing: "ease-out", fill: "forwards" });
        anim.onfinish = function () { el.remove(); };
      } else {
        el.remove();
      }
    }
  }

  function moveNavIndicator(tab) {
    const idxMap = { home: 0, games: 1, prizes: 2, settings: 3 };
    const idx = idxMap[tab] || 0;
    const ind = document.getElementById("nav-indicator");
    if (!ind) return;
    if (window.gsap) {
      window.gsap.to(ind, { xPercent: idx * 100, duration: 0.3, ease: "power3.out" });
    } else {
      ind.style.transform = "translateX(" + (idx * 100) + "%)";
    }
  }

  function switchTab(tab) {
    if (!["home", "games", "prizes", "settings"].includes(tab)) return;
    state.tab = tab;
    document.querySelectorAll(".view").forEach(function (v) {
      v.classList.toggle("active", v.getAttribute("data-view") === tab);
    });
    document.querySelectorAll(".nav-item").forEach(function (b) {
      const isActive = b.getAttribute("data-nav") === tab;
      b.classList.toggle("active", isActive);
      if (isActive) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
    moveNavIndicator(tab);
    window.scrollTo({ top: 0, behavior: "auto" });
    const activeView = document.querySelector(".view.active");
    if (activeView && window.gsap) {
      window.gsap.fromTo(activeView, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.26, ease: "power3.out", clearProps: "transform" });
    }
    if (tab === "games") renderGames();
    if (tab === "prizes") renderPrizes();
    if (tab === "settings") renderNotificationStatus();
  }

  function cycleQuote() {
    const el = document.getElementById("hero-quote");
    if (!el) return;
    el.classList.add("swap");
    setTimeout(function () {
      state.quoteIdx = (state.quoteIdx + 1) % FUNNY_QUOTES.length;
      el.textContent = FUNNY_QUOTES[state.quoteIdx];
      el.classList.remove("swap");
    }, 200);
  }

  function isAutoPollActive() {
    return Date.now() >= DRAW_TIME && !state.officialResult;
  }

  function updateAutoPollUI() {
    const active = isAutoPollActive();
    const homeCard = document.getElementById("home-auto-poll");
    const homeTitle = document.getElementById("home-poll-title");
    const homeMeta = document.getElementById("home-poll-meta");
    const gamesBar = document.getElementById("games-auto-poll");
    const gamesText = document.getElementById("games-poll-text");

    if (homeCard) homeCard.classList.toggle("hidden", !active);
    if (gamesBar) gamesBar.classList.toggle("hidden", !active);
    if (!active) return;

    const secsLeft = state.nextPollAt ? Math.max(0, Math.ceil((state.nextPollAt - Date.now()) / 1000)) : 0;
    let statusLine = "";
    if (state.isFetching) {
      statusLine = "Consultando API da Caixa agora...";
    } else if (state.lastCheckAt) {
      statusLine = "Última busca: " + state.lastCheckAt + " · próxima em " + secsLeft + "s";
    } else {
      statusLine = "Verificando automaticamente a cada 30s";
    }

    if (homeTitle) {
      homeTitle.textContent = state.isFetching ? "Verificando resultado..." : "Aguardando resultado oficial";
    }
    if (homeMeta) homeMeta.textContent = statusLine;
    if (gamesText) gamesText.textContent = statusLine;
  }

  function stopAutoPoll() {
    if (state.autoPollTimer) {
      clearInterval(state.autoPollTimer);
      state.autoPollTimer = null;
    }
    state.nextPollAt = 0;
    updateAutoPollUI();
  }

  function startAutoPoll() {
    if (state.officialResult) {
      stopAutoPoll();
      return;
    }
    if (state.autoPollTimer) return;
    state.nextPollAt = Date.now() + AUTO_POLL_INTERVAL_MS;
    fetchOfficialResult({ silent: true });
    state.autoPollTimer = setInterval(function () {
      if (state.officialResult) {
        stopAutoPoll();
        return;
      }
      if (Date.now() < DRAW_TIME) return;
      state.nextPollAt = Date.now() + AUTO_POLL_INTERVAL_MS;
      fetchOfficialResult({ silent: true });
    }, AUTO_POLL_INTERVAL_MS);
    updateAutoPollUI();
  }

  function evaluateAutoPollSchedule() {
    if (state.officialResult) {
      if (state.autoPollTimer) stopAutoPoll();
      return;
    }
    if (Date.now() >= DRAW_TIME) {
      if (!state.autoPollTimer) startAutoPoll();
      else updateAutoPollUI();
    } else if (state.autoPollTimer) {
      stopAutoPoll();
    }
  }

  function updateCountdown() {
    const diff = DRAW_TIME - Date.now();
    const dEl = document.getElementById("cd-days");
    const hEl = document.getElementById("cd-hours");
    const mEl = document.getElementById("cd-mins");
    const sEl = document.getElementById("cd-secs");
    if (!dEl) return;
    if (diff <= 0) {
      dEl.textContent = "00";
      hEl.textContent = "00";
      mEl.textContent = "00";
      sEl.textContent = "00";
      evaluateAutoPollSchedule();
      updateAutoPollUI();
      return;
    }
    const totalSec = Math.floor(diff / 1000);
    dEl.textContent = pad2(Math.floor(totalSec / 86400));
    hEl.textContent = pad2(Math.floor((totalSec % 86400) / 3600));
    mEl.textContent = pad2(Math.floor((totalSec % 3600) / 60));
    sEl.textContent = pad2(totalSec % 60);
  }

  function computeDrawStats(draw, scopeFilter) {
    if (!draw) return { bestHit: 0, quadras: 0, quinas: 0, senas: 0, totalPrizes: 0, withHits: 0 };
    let bestHit = 0, quadras = 0, quinas = 0, senas = 0, withHits = 0;
    ALL_GAMES.forEach(function (g) {
      if (scopeFilter && g.scope !== scopeFilter) return;
      const h = countHits(g.nums, draw.nums);
      if (h > bestHit) bestHit = h;
      if (h >= 1) withHits++;
      if (h === 4) quadras++;
      else if (h === 5) quinas++;
      else if (h === 6) senas++;
    });
    return { bestHit: bestHit, quadras: quadras, quinas: quinas, senas: senas, totalPrizes: quadras + quinas + senas, withHits: withHits };
  }

  function animateMoney(el, targetValue) {
    if (!el) return;
    if (!window.gsap) {
      el.textContent = fmtBRL(targetValue);
      return;
    }
    const current = Number(el.getAttribute("data-num") || targetValue);
    el.setAttribute("data-num", String(targetValue));
    const proxy = { v: current };
    window.gsap.to(proxy, {
      v: targetValue,
      duration: 0.4,
      ease: "power3.out",
      onUpdate: function () { el.textContent = fmtBRL(proxy.v); },
      onComplete: function () { el.textContent = fmtBRL(targetValue); }
    });
  }

  function getDivisionMath() {
    const poolPrize = state.division.prizeTotal / state.division.nationalWinners;
    const perQuota = poolPrize / state.division.participants;
    return {
      poolPrize: poolPrize,
      per1: perQuota,
      per2: perQuota * 2,
      per3: perQuota * 3,
      perCustom: perQuota * state.division.customQuotas
    };
  }

  function renderDrawnBallsInto(container, draw) {
    if (!container) return;
    container.innerHTML = "";
    for (let i = 0; i < 6; i++) {
      const b = document.createElement("div");
      if (draw) {
        b.className = "ball revealed" + (draw.isSim ? " is-sim" : "");
        b.textContent = pad2(draw.nums[i]);
      } else {
        b.className = "ball";
        b.textContent = "?";
      }
      container.appendChild(b);
    }
  }

  function renderHome() {
    const draw = getActiveDraw();
    const counts = getPoolCounts();
    document.getElementById("sim-banner").classList.toggle("hidden", !state.simResult);
    document.getElementById("home-kpi-tickets").textContent = String(counts.officialTickets);
    document.getElementById("home-kpi-games").textContent = String(counts.totalGames);
    document.getElementById("home-kpi-participants").textContent = String(state.division.participants);

    const pill = document.getElementById("draw-status-pill");
    const statusText = document.getElementById("draw-status-text");
    const miniWrap = document.getElementById("home-drawn-mini");
    const miniLabel = document.getElementById("home-drawn-mini-lbl");
    const miniBalls = document.getElementById("home-drawn-balls");

    pill.classList.remove("sim", "live");

    if (draw && draw.isSim) {
      pill.classList.add("sim");
      statusText.textContent = "Simulação ativa · Concurso 3100";
      miniWrap.classList.remove("hidden");
      miniLabel.textContent = "Dezenas simuladas";
      renderDrawnBallsInto(miniBalls, draw);
    } else if (draw) {
      statusText.textContent = "Resultado oficial · Concurso 3100";
      miniWrap.classList.remove("hidden");
      miniLabel.textContent = "Dezenas sorteadas · " + draw.source;
      renderDrawnBallsInto(miniBalls, draw);
    } else if (Date.now() >= DRAW_TIME) {
      pill.classList.add("live");
      statusText.textContent = "Buscando resultado · Concurso 3100";
      miniWrap.classList.add("hidden");
    } else {
      statusText.textContent = "Concurso 3100 · 01 jan 2027 · 11h";
      miniWrap.classList.add("hidden");
    }

    updateAutoPollUI();
  }

  function renderGames() {
    const draw = getActiveDraw();
    const queryNums = parseSearchNumbers(state.search);
    const list = document.getElementById("games-list");
    const empty = document.getElementById("games-empty");
    const counter = document.getElementById("games-counter");
    const summaryBar = document.getElementById("games-summary-bar");
    const clearBtn = document.getElementById("btn-clear-search");
    const counts = getPoolCounts();
    const statsScope = (state.filter === "pool" || state.filter === "individual") ? state.filter : null;
    const st = computeDrawStats(draw, statsScope);

    renderDrawnBallsInto(document.getElementById("games-drawn-balls"), draw);
    const badge = document.getElementById("games-draw-badge");
    badge.className = "mini-badge";
    if (draw) {
      badge.textContent = draw.isSim ? "Simulação" : draw.source;
      badge.classList.add(draw.isSim ? "warn" : "ok");
    } else if (isAutoPollActive()) {
      badge.textContent = "Buscando...";
      badge.classList.add("warn");
    } else {
      badge.textContent = "Aguardando";
    }

    document.getElementById("games-best-hit").textContent = draw ? (st.bestHit + "/6") : "—";
    document.getElementById("games-prize-count").textContent = draw ? String(st.totalPrizes) : "0";
    document.getElementById("games-total-count").textContent = String(ALL_GAMES.length);

    clearBtn.classList.toggle("hidden", !state.search.trim());
    updateAutoPollUI();

    let filtered = ALL_GAMES.map(function (g) {
      return { game: g, hits: draw ? countHits(g.nums, draw.nums) : 0 };
    });

    if (queryNums.length > 0) {
      filtered = filtered.filter(function (item) {
        return queryNums.every(function (n) { return item.game.nums.includes(n); });
      });
    }

    if (state.filter === "pool") filtered = filtered.filter(function (item) { return item.game.scope === "pool"; });
    else if (state.filter === "individual") filtered = filtered.filter(function (item) { return item.game.scope === "individual"; });
    else if (state.filter === "hits") filtered = filtered.filter(function (item) { return draw && item.hits >= 1; });
    else if (state.filter === "3plus") filtered = filtered.filter(function (item) { return draw && item.hits >= 3; });
    else if (state.filter === "4plus") filtered = filtered.filter(function (item) { return draw && item.hits >= 4; });
    else if (state.filter === "dup") filtered = filtered.filter(function (item) { return item.game.isDup; });

    if (draw) {
      filtered.sort(function (a, b) {
        if (b.hits !== a.hits) return b.hits - a.hits;
        if (a.game.ticketNum !== b.game.ticketNum) return a.game.ticketNum - b.game.ticketNum;
        return a.game.label.localeCompare(b.game.label);
      });
    }

    const extraParts = [];
    if (counts.customPoolGames > 0) extraParts.push("+" + counts.customPoolGames + " extra bolão");
    if (counts.customIndividualGames > 0) extraParts.push("+" + counts.customIndividualGames + " indiv.");
    counter.textContent = filtered.length + " de " + counts.totalGames + " jogos · " + counts.officialTickets + " bilhetes" + (extraParts.length ? " · " + extraParts.join(" · ") : "");

    if (queryNums.length > 0 || draw || state.filter === "individual" || counts.customPoolGames > 0) {
      const parts = [];
      if (state.filter === "pool") parts.push("Escopo: Bolão (" + counts.totalPoolGames + ")");
      else if (state.filter === "individual") parts.push("Escopo: Individual (" + counts.customIndividualGames + ")");
      if (queryNums.length > 0) parts.push("Filtro: " + queryNums.map(pad2).join(", "));
      if (draw) parts.push("Quadras: " + st.quadras + " · Quinas: " + st.quinas + " · Senas: " + st.senas);
      if (parts.length > 0) {
        summaryBar.textContent = parts.join(" · ");
        summaryBar.classList.remove("hidden");
      } else {
        summaryBar.classList.add("hidden");
      }
    } else {
      summaryBar.classList.add("hidden");
    }

    list.innerHTML = "";
    if (filtered.length === 0) {
      const emptyTitle = document.getElementById("games-empty-title");
      const emptyDesc = document.getElementById("games-empty-desc");
      const emptyAdd = document.getElementById("btn-empty-add");
      if (state.filter === "individual" && counts.customIndividualGames === 0 && queryNums.length === 0) {
        if (emptyTitle) emptyTitle.textContent = "Nenhum jogo individual salvo";
        if (emptyDesc) emptyDesc.textContent = "Adicione um jogo só seu para conferir separado do bolão.";
        if (emptyAdd) emptyAdd.classList.remove("hidden");
      } else {
        if (emptyTitle) emptyTitle.textContent = "Nenhum jogo encontrado";
        if (emptyDesc) emptyDesc.textContent = "Ajuste as dezenas digitadas ou limpe o filtro ativo.";
        if (emptyAdd) emptyAdd.classList.add("hidden");
      }
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");

    const drawSet = draw ? new Set(draw.nums) : null;
    const searchSet = new Set(queryNums);
    const frag = document.createDocumentFragment();

    filtered.forEach(function (item) {
      const g = item.game;
      const hits = item.hits;
      const card = document.createElement("article");
      let cls = "game-card";
      if (g.isCustom && g.scope === "individual") cls += " is-individual";
      else if (g.isCustom) cls += " is-custom-pool";
      if (hits === 4) cls += " tier-quadra";
      else if (hits >= 5) cls += " tier-sena";
      card.className = cls;

      const top = document.createElement("div");
      top.className = "game-card-top";
      const title = document.createElement("span");
      title.className = "game-title";
      title.textContent = g.isCustom ? g.title : ("Bilhete " + pad2(g.ticketNum) + " · Jogo " + g.label);
      top.appendChild(title);

      const badges = document.createElement("div");
      badges.className = "game-badges";
      if (g.isCustom) {
        const sc = document.createElement("span");
        sc.className = "badge-scope " + (g.scope === "individual" ? "individual" : "pool");
        sc.textContent = g.scope === "individual" ? "Individual" : "Extra · Bolão";
        badges.appendChild(sc);
      }
      if (g.isDup) {
        const dup = document.createElement("span");
        dup.className = "badge-dup";
        dup.textContent = "Repetido";
        badges.appendChild(dup);
      }
      if (draw) {
        const hb = document.createElement("span");
        if (hits === 6) { hb.className = "badge-hit major"; hb.textContent = "SENA"; }
        else if (hits === 5) { hb.className = "badge-hit major"; hb.textContent = "QUINA"; }
        else if (hits === 4) { hb.className = "badge-hit prize"; hb.textContent = "QUADRA"; }
        else if (hits >= 1) { hb.className = "badge-hit has"; hb.textContent = hits + (hits === 1 ? " acerto" : " acertos"); }
        else { hb.className = "badge-hit"; hb.textContent = "0 acertos"; }
        badges.appendChild(hb);
      }
      if (g.isCustom) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn-del-game";
        delBtn.setAttribute("aria-label", "Excluir jogo");
        delBtn.title = "Excluir jogo";
        delBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>';
        delBtn.addEventListener("click", function () { deleteCustomGame(g.customId); });
        badges.appendChild(delBtn);
      }
      top.appendChild(badges);
      card.appendChild(top);

      const row = document.createElement("div");
      row.className = "game-numbers";
      g.nums.forEach(function (n) {
        const cell = document.createElement("span");
        cell.className = "g-num" + (((drawSet && drawSet.has(n)) || (!drawSet && searchSet.has(n))) ? " hit" : "");
        cell.textContent = pad2(n);
        row.appendChild(cell);
      });
      card.appendChild(row);
      frag.appendChild(card);
    });

    list.appendChild(frag);
  }

  function renderHeatmap() {
    const grid = document.getElementById("heatmap-grid");
    if (!grid) return;
    let maxF = 0, minF = Infinity, topNum = 1, botNum = 1;
    for (let i = 1; i <= 60; i++) {
      if (FREQ[i] > maxF) { maxF = FREQ[i]; topNum = i; }
      if (FREQ[i] < minF) { minF = FREQ[i]; botNum = i; }
    }
    document.getElementById("stat-top-num").textContent = pad2(topNum) + " · " + maxF + "×";
    document.getElementById("stat-bot-num").textContent = pad2(botNum) + " · " + minF + "×";

    const isLight = state.theme === "light";
    grid.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (let n = 1; n <= 60; n++) {
      const f = FREQ[n];
      const ratio = maxF === minF ? 0.5 : (f - minF) / (maxF - minF);
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "hm-cell";
      if (isLight) {
        const alpha = 0.06 + ratio * 0.84;
        cell.style.backgroundColor = "rgba(4, 120, 87, " + alpha.toFixed(2) + ")";
        cell.style.color = ratio > 0.82 ? "#ffffff" : "#062a1f";
      } else {
        const alpha = 0.08 + ratio * 0.62;
        cell.style.backgroundColor = "rgba(16, 185, 129, " + alpha.toFixed(2) + ")";
        cell.style.color = ratio > 0.56 ? "#ffffff" : "var(--text)";
      }
      cell.innerHTML = '<span class="hm-num">' + pad2(n) + '</span><span class="hm-cnt">' + f + '</span>';
      cell.addEventListener("click", (function (num) {
        return function () {
          state.search = pad2(num);
          state.filter = "all";
          document.getElementById("games-search").value = state.search;
          document.querySelectorAll(".filter-chip").forEach(function (c) {
            c.classList.toggle("active", c.getAttribute("data-filter") === "all");
          });
          switchTab("games");
        };
      })(n));
      frag.appendChild(cell);
    }
    grid.appendChild(frag);
  }

  function renderPrizes() {
    const math = getDivisionMath();
    const p = state.division.participants;
    const w = state.division.nationalWinners;

    document.getElementById("prizes-subtitle").textContent =
      "Divisão editável · " + p + (p === 1 ? " participante" : " participantes") + (w > 1 ? " · " + w + " ganhadores no Brasil" : " · ganhador único");

    animateMoney(document.getElementById("pay-val-1"), math.per1);
    animateMoney(document.getElementById("pay-val-2"), math.per2);
    animateMoney(document.getElementById("pay-val-3"), math.per3);

    document.getElementById("share-pct-1").textContent = (100 / p).toFixed(2).replace(".", ",") + "% da fatia do bolão";
    document.getElementById("share-pct-2").textContent = (200 / p).toFixed(2).replace(".", ",") + "% da fatia do bolão";
    document.getElementById("share-pct-3").textContent = (300 / p).toFixed(2).replace(".", ",") + "% da fatia do bolão";

    document.getElementById("prize-bolao-share").textContent = "Nossa fatia: " + fmtCompactBRL(math.poolPrize);
    document.getElementById("input-participants").value = String(p);
    document.getElementById("input-winners").value = String(w);
    document.getElementById("input-prize").value = String(state.division.prizeTotal);
    document.getElementById("input-custom-quotas").value = String(state.division.customQuotas);
    document.getElementById("custom-quota-result").textContent = fmtBRL(math.perCustom);
    document.getElementById("home-kpi-participants").textContent = String(p);

    document.querySelectorAll(".preset-chip").forEach(function (btn) {
      btn.classList.toggle("active", Number(btn.getAttribute("data-prize")) === state.division.prizeTotal);
    });

    renderHeatmap();
  }

  function buildShareText() {
    const draw = getActiveDraw();
    const math = getDivisionMath();
    const counts = getPoolCounts();
    const poolCost = fmtBRL(counts.totalPoolGames * 6);
    const poolExtraNote = counts.customPoolGames > 0 ? (" (+" + counts.customPoolGames + " extra)") : "";
    const lines = [
      "Mega da Virada 2026 · Concurso " + CONCURSO,
      "Bolão: " + counts.officialTickets + " bilhetes · " + counts.totalPoolGames + " jogos" + poolExtraNote + " (" + poolCost + ")"
    ];
    if (draw) {
      const st = computeDrawStats(draw, "pool");
      lines.push((draw.isSim ? "Simulação: " : "Dezenas sorteadas: ") + draw.nums.map(pad2).join(" - "));
      lines.push("Melhor acerto no bolão: " + st.bestHit + "/6 · Sena: " + st.senas + " · Quina: " + st.quinas + " · Quadra: " + st.quadras);
    } else {
      lines.push("Sorteio: 01/01/2027 às 11:00 (Brasília)");
    }
    lines.push("");
    lines.push("Estimativa (" + fmtCompactBRL(state.division.prizeTotal) + " ÷ " + state.division.nationalWinners + " ganh. ÷ " + state.division.participants + " pessoas):");
    lines.push("1 jogo: " + fmtBRL(math.per1));
    lines.push("2 jogos: " + fmtBRL(math.per2));
    lines.push("3 jogos: " + fmtBRL(math.per3));
    return lines.join("\n");
  }

  function shareSummary() {
    const text = buildShareText();
    if (navigator.share) {
      navigator.share({ title: "Bolão Mega da Virada 3100", text: text }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast("Resumo copiado", "Cole direto no grupo do WhatsApp.");
      }).catch(function () {
        showToast("Resumo pronto", text, "warn");
      });
      return;
    }
    showToast("Resumo pronto", "Copie o texto manualmente neste navegador.", "warn");
  }

  async function fetchOfficialResult(options) {
    const silent = Boolean(options && options.silent);
    if (state.isFetching) return false;
    state.isFetching = true;
    state.pollAttempts += 1;

    const buttons = [
      document.getElementById("btn-games-fetch"),
      document.getElementById("btn-settings-fetch"),
      document.getElementById("btn-home-poll-now")
    ].filter(Boolean);

    if (!silent) {
      buttons.forEach(function (b) { b.disabled = true; });
      showToast("Consultando...", "Buscando concurso " + CONCURSO + " na API oficial.");
    }
    updateAutoPollUI();

    const endpoints = [
      "https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena/" + CONCURSO,
      "https://loteriascaixa-api.herokuapp.com/api/megasena/" + CONCURSO
    ];
    let found = null;
    for (let i = 0; i < endpoints.length; i++) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(function () { ctrl.abort(); }, 6500);
        const res = await fetch(endpoints[i], { cache: "no-store", signal: ctrl.signal });
        clearTimeout(timer);
        if (!res.ok) continue;
        const data = await res.json();
        const apiNum = Number((data && (data.numero || data.concurso)) || 0);
        if (apiNum && apiNum !== CONCURSO) continue;
        const rawNums = (data && (data.listaDezenas || data.dezenas)) || [];
        if (Array.isArray(rawNums) && rawNums.length === 6) {
          const parsed = rawNums.map(function (x) { return parseInt(x, 10); }).sort(function (a, b) { return a - b; });
          const unique = new Set(parsed);
          if (unique.size === 6 && parsed.every(function (n) { return n >= 1 && n <= 60; })) {
            found = { nums: parsed, source: "API Caixa", fetchedAt: new Date().toISOString() };
            break;
          }
        }
      } catch (e) {}
    }

    state.isFetching = false;
    state.lastCheckAt = fmtTimeBR(new Date());
    if (!found && isAutoPollActive()) {
      state.nextPollAt = Date.now() + AUTO_POLL_INTERVAL_MS;
    }
    buttons.forEach(function (b) { b.disabled = false; });

    if (found) {
      state.simResult = null;
      state.officialResult = found;
      safeSet(STORAGE_KEYS.result, JSON.stringify(found));
      stopAutoPoll();
      renderAll();
      const st = computeDrawStats(found);
      const summary = found.nums.map(pad2).join(" - ") + " · Melhor: " + st.bestHit + "/6";
      showToast("Concurso 3100 atualizado!", summary);
      playChime();
      vibrateDevice([140, 60, 140]);
      if (state.notifOpts.now) {
        deliverSystemNotification("Resultado oficial · Concurso 3100", summary);
      }
      if (st.totalPrizes > 0) triggerLuckBurst("high");
      return true;
    }

    updateAutoPollUI();
    if (!silent) {
      showToast(
        Date.now() < DRAW_TIME ? "Concurso ainda não sorteado" : "Resultado ainda não publicado",
        Date.now() < DRAW_TIME
          ? "A busca automática iniciará às 11h de 01/01/2027."
          : "Seguiremos verificando automaticamente a cada 30s.",
        "warn"
      );
    }
    return false;
  }

  function openSheet(id) {
    const backdrop = document.getElementById("modal-backdrop");
    backdrop.classList.remove("hidden");
    backdrop.querySelectorAll(".sheet").forEach(function (s) {
      s.classList.toggle("hidden", s.id !== id);
    });
    const sheet = document.getElementById(id);
    if (sheet && window.gsap) {
      window.gsap.fromTo(sheet, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.28, ease: "power3.out" });
    }
  }

  function closeModals() {
    document.getElementById("modal-backdrop").classList.add("hidden");
    document.querySelectorAll(".sheet").forEach(function (s) { s.classList.add("hidden"); });
  }

  function updateManualPreview() {
    const nums = parseDrawNumbers(document.getElementById("manual-input").value);
    const wrap = document.getElementById("manual-preview");
    wrap.innerHTML = "";
    nums.forEach(function (n) {
      const chip = document.createElement("span");
      chip.className = "preview-chip";
      chip.textContent = pad2(n);
      wrap.appendChild(chip);
    });
  }

  function openManualModal(mode) {
    state.manualMode = mode;
    const isSim = mode === "sim";
    document.getElementById("sheet-manual-title").textContent = isSim ? "Simular sorteio" : "Inserir resultado oficial";
    document.getElementById("sheet-manual-desc").textContent = isSim
      ? "Teste 6 dezenas ou gere um sorteio aleatório sem alterar o resultado oficial."
      : "Cole ou digite as 6 dezenas sorteadas (01 a 60). O app extrai os números automaticamente.";
    document.getElementById("btn-manual-random").classList.toggle("hidden", !isSim);
    document.getElementById("manual-input").value = isSim && state.simResult
      ? state.simResult.nums.map(pad2).join(" ")
      : (!isSim && state.officialResult ? state.officialResult.nums.map(pad2).join(" ") : "");
    updateManualPreview();
    openSheet("sheet-manual");
  }

  function syncAddScopeButtons() {
    document.querySelectorAll("[data-add-scope]").forEach(function (btn) {
      const active = btn.getAttribute("data-add-scope") === state.addScope;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-checked", String(active));
    });
  }

  function updateAddGamePreview() {
    const input = document.getElementById("add-game-input");
    const wrap = document.getElementById("add-game-preview");
    if (!input || !wrap) return;
    const nums = parseDrawNumbers(input.value);
    wrap.innerHTML = "";
    nums.forEach(function (n) {
      const chip = document.createElement("span");
      chip.className = "preview-chip";
      chip.textContent = pad2(n);
      wrap.appendChild(chip);
    });
  }

  function openAddGameModal(defaultScope) {
    state.addScope = defaultScope === "individual" ? "individual" : "pool";
    syncAddScopeButtons();
    const labelEl = document.getElementById("add-game-label");
    const inputEl = document.getElementById("add-game-input");
    const noteEl = document.getElementById("add-game-saved-note");
    if (labelEl) labelEl.value = "";
    if (inputEl) inputEl.value = "";
    updateAddGamePreview();
    if (noteEl) {
      const counts = getPoolCounts();
      const totalExtras = counts.customPoolGames + counts.customIndividualGames;
      if (totalExtras > 0) {
        noteEl.textContent = "Salvos neste aparelho: " + counts.customPoolGames + " no bolão · " + counts.customIndividualGames + " individual(is).";
        noteEl.classList.remove("hidden");
      } else {
        noteEl.classList.add("hidden");
      }
    }
    openSheet("sheet-add-game");
  }

  function saveCustomGame() {
    const inputEl = document.getElementById("add-game-input");
    const labelEl = document.getElementById("add-game-label");
    const nums = parseDrawNumbers(inputEl ? inputEl.value : "");
    if (nums.length !== 6) {
      showToast("Faltam dezenas", "Informe exatamente 6 números diferentes entre 01 e 60.", "error");
      return;
    }
    const key = nums.join("-");
    const alreadyExists = ALL_GAMES.some(function (g) { return g.key === key; });
    const title = labelEl ? labelEl.value.trim().slice(0, 32) : "";
    const newItem = {
      id: "cg-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
      scope: state.addScope === "individual" ? "individual" : "pool",
      title: title,
      nums: nums,
      createdAt: new Date().toISOString()
    };
    state.customGames.push(newItem);
    saveCustomGames();
    rebuildGamesIndex();
    closeModals();
    state.filter = newItem.scope === "individual" ? "individual" : "all";
    document.querySelectorAll(".filter-chip").forEach(function (c) {
      c.classList.toggle("active", c.getAttribute("data-filter") === state.filter);
    });
    renderAll();
    if (state.tab !== "games") switchTab("games");
    const labelTxt = newItem.scope === "individual" ? "Jogo individual salvo" : "Jogo adicionado ao bolão";
    const extraWarn = alreadyExists ? " (dezenas repetidas de outro jogo)" : "";
    showToast(labelTxt, nums.map(pad2).join(" - ") + extraWarn);
  }

  function deleteCustomGame(customId) {
    const prevLen = state.customGames.length;
    state.customGames = state.customGames.filter(function (cg) { return cg.id !== customId; });
    if (state.customGames.length === prevLen) return;
    saveCustomGames();
    rebuildGamesIndex();
    renderAll();
    showToast("Jogo removido", "Lista e estatísticas atualizadas neste aparelho.");
  }

  function applyManualNumbers() {
    const nums = parseDrawNumbers(document.getElementById("manual-input").value);
    if (nums.length !== 6) {
      showToast("Faltam dezenas", "Informe exatamente 6 números diferentes entre 01 e 60.", "error");
      return;
    }
    if (state.manualMode === "sim") {
      state.simResult = { nums: nums };
      closeModals();
      renderAll();
      const st = computeDrawStats(getActiveDraw());
      showToast("Simulação aplicada", "Melhor: " + st.bestHit + "/6 · Quadras: " + st.quadras + " · Quinas: " + st.quinas + " · Senas: " + st.senas);
      if (st.totalPrizes > 0) triggerLuckBurst("high");
    } else {
      state.simResult = null;
      state.officialResult = { nums: nums, source: "Manual", fetchedAt: new Date().toISOString() };
      safeSet(STORAGE_KEYS.result, JSON.stringify(state.officialResult));
      stopAutoPoll();
      closeModals();
      renderAll();
      const st = computeDrawStats(getActiveDraw());
      showToast("Resultado oficial salvo", nums.map(pad2).join(" - ") + " · Melhor: " + st.bestHit + "/6");
      playChime();
      vibrateDevice([140, 60, 140]);
      if (st.totalPrizes > 0) triggerLuckBurst("high");
    }
  }

  function getNotificationEnv() {
    const ua = navigator.userAgent || "";
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isSamsung = /SamsungBrowser/i.test(ua);
    const isChrome = /Chrome|CriOS/i.test(ua) && !/Edg/i.test(ua);
    const isInApp = /Instagram|FBAN|FBAV|WhatsApp|Line\/|GSA\/|GitHub/i.test(ua);
    const isStandalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
    const isSecure = Boolean(window.isSecureContext);
    const hasNotification = typeof window !== "undefined" && "Notification" in window && typeof window.Notification === "function";
    const hasSW = "serviceWorker" in navigator;
    const permission = hasNotification ? window.Notification.permission : "unsupported";
    return { isIOS, isAndroid, isSamsung, isChrome, isInApp, isStandalone, isSecure, hasNotification, hasSW, permission };
  }

  function syncNotifSwitches() {
    document.querySelectorAll("[data-notif-opt]").forEach(function (btn) {
      const k = btn.getAttribute("data-notif-opt");
      const on = Boolean(state.notifOpts[k]);
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-checked", String(on));
    });
  }

  function renderNotificationStatus() {
    syncNotifSwitches();
    const env = getNotificationEnv();
    const badge = document.getElementById("notif-badge");
    const pills = document.getElementById("notif-diag-pills");
    const box = document.getElementById("notif-diagnosis");
    const btnEnable = document.getElementById("btn-enable-notif");
    const btnLabel = document.getElementById("btn-enable-notif-label");
    const iosBtn = document.getElementById("btn-ios-guide");
    const androidBtn = document.getElementById("btn-android-guide");
    if (!badge || !box) return;

    const osName = env.isIOS ? "iPhone / iOS" : (env.isAndroid ? "Android" : "Desktop");
    const browserName = env.isInApp ? "App interno" : (env.isSamsung ? "Samsung Internet" : (env.isChrome ? "Chrome" : (env.isIOS ? "Safari" : "Navegador")));
    const modeName = env.isStandalone ? "PWA instalado" : "Navegador";
    const swName = env.hasSW ? (state.swRegistration ? "SW ativo" : "SW disponível") : "Sem SW";
    pills.innerHTML =
      '<span class="mini-badge">' + osName + '</span>' +
      '<span class="mini-badge">' + browserName + '</span>' +
      '<span class="mini-badge">' + modeName + '</span>' +
      '<span class="mini-badge">' + swName + '</span>';

    iosBtn.classList.toggle("hidden", !env.isIOS);
    androidBtn.classList.toggle("hidden", !env.isAndroid);

    if (!env.isSecure) {
      badge.className = "mini-badge err";
      badge.textContent = "Requer HTTPS";
      box.innerHTML = "<strong>Endereço sem HTTPS</strong>No Android e no iPhone, notificações só funcionam no link seguro (https://) do GitHub Pages. Enquanto isso, use os alarmes nativos (.ics) abaixo.";
      btnEnable.disabled = true;
      btnLabel.textContent = "Indisponível sem HTTPS";
      return;
    }

    if (env.isInApp) {
      badge.className = "mini-badge warn";
      badge.textContent = "App interno";
      box.innerHTML = "<strong>Aberto dentro de outro app</strong>Navegadores internos (WhatsApp, Instagram, GitHub) bloqueiam notificações tanto no Android quanto no iPhone. Abra no Chrome ou Safari.";
      btnEnable.disabled = false;
      btnLabel.textContent = "Tentar ativar mesmo assim";
      return;
    }

    if (!env.hasNotification && env.isIOS && !env.isStandalone) {
      badge.className = "mini-badge warn";
      badge.textContent = "Instale no iPhone";
      box.innerHTML = "<strong>Safari no iPhone (iOS 16.4+)</strong>A Apple só libera notificações quando o site é adicionado à Tela de Início. Para alarmes offline garantidos, salve também o arquivo <strong>.ics</strong>.";
      btnEnable.disabled = false;
      btnLabel.textContent = "Ver passo a passo no iPhone";
      return;
    }

    if (!env.hasNotification) {
      badge.className = "mini-badge err";
      badge.textContent = "Não suportado";
      box.innerHTML = "<strong>API indisponível neste navegador</strong>Use o botão abaixo para salvar os 3 alarmes nativos no Calendário do celular (.ics), compatível com Android e iPhone.";
      btnEnable.disabled = true;
      btnLabel.textContent = "Alerta indisponível aqui";
      return;
    }

    btnEnable.disabled = false;
    if (env.permission === "granted") {
      badge.className = "mini-badge ok";
      badge.textContent = "Ativado";
      box.innerHTML = env.isAndroid
        ? "<strong>Android pronto via Service Worker</strong>Envio configurado com <code>showNotification()</code> + vibração (compatível com Chrome, Edge e Samsung Internet)."
        : "<strong>Permissão concedida</strong>Notificações liberadas neste aparelho. Toque em Testar notificação agora para confirmar.";
      btnLabel.textContent = "Alertas já ativados";
    } else if (env.permission === "denied") {
      badge.className = "mini-badge err";
      badge.textContent = "Bloqueado";
      box.innerHTML = env.isAndroid
        ? "<strong>Permissão bloqueada no Android</strong>Toque no cadeado/ajustes ao lado do endereço no Chrome → Permissões → Notificações → Permitir."
        : "<strong>Permissão negada no sistema</strong>Libere as notificações deste site nas configurações do navegador ou do aparelho.";
      btnLabel.textContent = "Permissão bloqueada";
    } else {
      badge.className = "mini-badge";
      badge.textContent = "Pronto";
      box.innerHTML = env.isAndroid
        ? "<strong>Android detectado</strong>Toque em Ativar alertas no aparelho. O envio usa Service Worker para funcionar corretamente no Chrome e Samsung Internet."
        : "<strong>Compatível com notificações</strong>Toque em Ativar alertas no aparelho e confirme a permissão do sistema.";
      btnLabel.textContent = "Ativar alertas no aparelho";
    }
  }

  async function deliverSystemNotification(title, body) {
    playChime();
    vibrateDevice([140, 60, 140]);
    const env = getNotificationEnv();
    if (!env.hasNotification || env.permission !== "granted") return false;
    const opts = {
      body: body,
      icon: "./icon.svg",
      badge: "./icon.svg",
      tag: "mega-3100-alert",
      renotify: true,
      vibrate: state.notifOpts.vibrate ? [140, 60, 140] : undefined,
      data: { url: "./" }
    };
    if (env.hasSW) {
      try {
        const reg = state.swRegistration || (ENABLE_SW ? await navigator.serviceWorker.ready : null);
        if (reg && typeof reg.showNotification === "function") {
          await reg.showNotification(title, opts);
          return true;
        }
      } catch (e) {}
    }
    try {
      new window.Notification(title, { body: body, tag: "mega-3100-alert" });
      return true;
    } catch (e) {
      return false;
    }
  }

  async function handleEnableNotifications() {
    const env = getNotificationEnv();
    if (env.isIOS && !env.isStandalone && !env.hasNotification) {
      openSheet("sheet-ios");
      return;
    }
    if (!env.hasNotification) {
      showToast("Use o Calendário (.ics)", "Este navegador não expõe alertas web.", "warn");
      return;
    }
    try {
      const result = await window.Notification.requestPermission();
      safeSet(STORAGE_KEYS.notifPref, result);
      renderNotificationStatus();
      if (result === "granted") {
        const delivered = await deliverSystemNotification("Bolão 3100 ativo", "Alertas liberados. Sorteio 01/01/2027 às 11:00.");
        showToast("Alertas ativados", delivered ? "Notificação enviada ao sistema." : "Permissão concedida neste aparelho.");
        checkForegroundAlerts();
      } else {
        showToast("Permissão não concedida", "Use o arquivo .ics para alarmes offline no celular.", "warn");
      }
    } catch (e) {
      showToast("Falha ao pedir permissão", "Use os alarmes no Calendário (.ics).", "error");
    }
  }

  async function handleTestNotification() {
    const env = getNotificationEnv();
    if (env.hasNotification && env.permission === "granted") {
      const ok = await deliverSystemNotification("Teste · Bolão 3100", "Alertas funcionando perfeitamente!");
      showToast("Teste enviado", ok ? "Confira a bandeja ou Central de Notificações." : "Alerta exibido dentro do app.", ok ? "" : "warn");
      return;
    }
    if (env.hasNotification && env.permission === "default") {
      await handleEnableNotifications();
      return;
    }
    playChime();
    vibrateDevice([120, 50, 120]);
    if (env.isIOS && !env.isStandalone) {
      showToast("Instale no iPhone", "No Safari, adicione à Tela de Início para liberar alertas nativos.", "warn");
      openSheet("sheet-ios");
      return;
    }
    if (env.isAndroid && env.permission === "denied") {
      openSheet("sheet-android");
      return;
    }
    showToast("Alerta interno exibido", "Seu navegador bloqueia banners aqui. Recomendamos os alarmes (.ics).", "warn");
  }

  function checkForegroundAlerts() {
    const env = getNotificationEnv();
    if (!env.hasNotification || env.permission !== "granted") return;
    const diff = DRAW_TIME - Date.now();
    let fired = {};
    try { fired = JSON.parse(safeGet(STORAGE_KEYS.firedAlerts) || "{}"); } catch (e) {}

    const counts = getPoolCounts();
    const milestones = [
      { key: "h5", enabled: state.notifOpts.h5, max: 5 * 3600 * 1000, min: 4 * 3600 * 1000, title: "Faltam 5 horas!", body: "Mega da Virada 3100 começa às 11:00." },
      { key: "h1", enabled: state.notifOpts.h1, max: 3600 * 1000, min: 300000, title: "Falta 1 hora!", body: "Abre os " + counts.totalPoolGames + " jogos do bolão e prepara o café." },
      { key: "now", enabled: state.notifOpts.now, max: 0, min: -600000, title: "Hora do sorteio!", body: "Concurso 3100 às 11:00. Buscando o resultado automaticamente!" }
    ];
    milestones.forEach(function (m) {
      if (m.enabled && !fired[m.key] && diff <= m.max && diff > m.min) {
        fired[m.key] = true;
        safeSet(STORAGE_KEYS.firedAlerts, JSON.stringify(fired));
        deliverSystemNotification(m.title, m.body);
      }
    });
  }

  function scheduleForegroundAlerts() {
    if (state.notifTimer) clearInterval(state.notifTimer);
    checkForegroundAlerts();
    state.notifTimer = setInterval(checkForegroundAlerts, 30000);
  }

  function buildICSContent() {
    const counts = getPoolCounts();
    const events = [
      { uid: "mega3100-5h@vininao11", start: "20270101T090000Z", end: "20270101T091500Z", summary: "Mega da Virada 3100 - faltam 5 horas", desc: "Contagem regressiva para o sorteio do bolao (" + counts.officialTickets + " bilhetes, " + counts.totalPoolGames + " jogos)." },
      { uid: "mega3100-1h@vininao11", start: "20270101T130000Z", end: "20270101T131500Z", summary: "Mega da Virada 3100 - falta 1 hora", desc: "O sorteio oficial ocorre as 11:00 (horario de Brasilia)." },
      { uid: "mega3100-now@vininao11", start: "20270101T140000Z", end: "20270101T143000Z", summary: "Sorteio Mega da Virada 3100 (Bolao)", desc: "Abra o app Bolao 3100 para conferir os " + counts.totalPoolGames + " jogos e a divisao por " + state.division.participants + " participantes." }
    ];
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Bolao3100//MegaDaVirada//PT",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH"
    ];
    events.forEach(function (ev) {
      lines.push("BEGIN:VEVENT");
      lines.push("UID:" + ev.uid);
      lines.push("DTSTAMP:20261224T080000Z");
      lines.push("DTSTART:" + ev.start);
      lines.push("DTEND:" + ev.end);
      lines.push("SUMMARY:" + ev.summary);
      lines.push("DESCRIPTION:" + ev.desc);
      lines.push("BEGIN:VALARM");
      lines.push("TRIGGER:-PT0M");
      lines.push("ACTION:DISPLAY");
      lines.push("DESCRIPTION:" + ev.summary);
      lines.push("END:VALARM");
      lines.push("END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }

  function downloadICS() {
    try {
      const blob = new Blob([buildICSContent()], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "mega-da-virada-3100-lembretes.ics";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        a.remove();
        URL.revokeObjectURL(url);
      }, 400);
      showToast("Calendário pronto", "Abra o arquivo para salvar os 3 alarmes (Android e iPhone).");
    } catch (e) {
      showToast("Erro ao gerar .ics", "Tente novamente direto no Chrome ou Safari.", "error");
    }
  }

  function registerServiceWorker() {
    if (!ENABLE_SW || !("serviceWorker" in navigator) || !window.isSecureContext) return;
    navigator.serviceWorker.register("./sw.js").then(function (reg) {
      state.swRegistration = reg;
      renderNotificationStatus();
    }).catch(function () {});
  }

  function renderAll() {
    renderHome();
    if (state.tab === "games") renderGames();
    if (state.tab === "prizes") renderPrizes();
    if (state.tab === "settings") renderNotificationStatus();
  }

  function bindEvents() {
    document.querySelectorAll("[data-nav]").forEach(function (btn) {
      btn.addEventListener("click", function () { switchTab(btn.getAttribute("data-nav")); });
    });

    document.getElementById("btn-quote-cycle").addEventListener("click", cycleQuote);
    document.getElementById("btn-theme-toggle").addEventListener("click", function () {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });
    document.querySelectorAll("[data-theme-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () { applyTheme(btn.getAttribute("data-theme-choice")); });
    });

    document.getElementById("btn-share-header").addEventListener("click", shareSummary);
    document.getElementById("btn-share-prizes").addEventListener("click", shareSummary);

    document.getElementById("btn-games-fetch").addEventListener("click", function () { fetchOfficialResult({ silent: false }); });
    document.getElementById("btn-settings-fetch").addEventListener("click", function () { fetchOfficialResult({ silent: false }); });
    document.getElementById("btn-home-poll-now").addEventListener("click", function () { fetchOfficialResult({ silent: false }); });
    document.getElementById("btn-games-add").addEventListener("click", function () {
      openAddGameModal(state.filter === "individual" ? "individual" : "pool");
    });
    document.getElementById("btn-empty-add").addEventListener("click", function () { openAddGameModal("individual"); });
    document.getElementById("btn-settings-add-game").addEventListener("click", function () { openAddGameModal("pool"); });
    document.querySelectorAll("[data-add-scope]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.addScope = btn.getAttribute("data-add-scope") === "individual" ? "individual" : "pool";
        syncAddScopeButtons();
      });
    });
    document.getElementById("add-game-input").addEventListener("input", updateAddGamePreview);
    document.getElementById("btn-add-game-random").addEventListener("click", function () {
      const pool = new Set();
      while (pool.size < 6) pool.add(1 + Math.floor(Math.random() * 60));
      document.getElementById("add-game-input").value = Array.from(pool).sort(function (a, b) { return a - b; }).map(pad2).join(" - ");
      updateAddGamePreview();
    });
    document.getElementById("btn-add-game-save").addEventListener("click", saveCustomGame);
    document.getElementById("btn-games-manual").addEventListener("click", function () { openManualModal("official"); });
    document.getElementById("btn-settings-manual").addEventListener("click", function () { openManualModal("official"); });
    document.getElementById("btn-settings-sim").addEventListener("click", function () { openManualModal("sim"); });
    document.getElementById("btn-games-sim").addEventListener("click", function () { openManualModal("sim"); });
    document.getElementById("btn-settings-ics").addEventListener("click", downloadICS);
    document.getElementById("btn-download-ics").addEventListener("click", downloadICS);
    document.getElementById("btn-ios-ics").addEventListener("click", downloadICS);
    document.getElementById("btn-android-ics").addEventListener("click", downloadICS);
    document.getElementById("btn-ios-guide").addEventListener("click", function () { openSheet("sheet-ios"); });
    document.getElementById("btn-android-guide").addEventListener("click", function () { openSheet("sheet-android"); });

    document.getElementById("btn-exit-sim").addEventListener("click", function () {
      state.simResult = null;
      renderAll();
      showToast("Simulação encerrada", "Voltando ao estado oficial do concurso 3100.");
    });

    document.getElementById("btn-clear-result").addEventListener("click", function () {
      state.officialResult = null;
      state.simResult = null;
      safeRemove(STORAGE_KEYS.result);
      renderAll();
      evaluateAutoPollSchedule();
      showToast(
        "Resultado limpo",
        Date.now() >= DRAW_TIME
          ? "Busca automática retomada para o concurso 3100."
          : "O painel voltou a aguardar o sorteio oficial."
      );
    });

    document.getElementById("games-search").addEventListener("input", function (e) {
      state.search = e.target.value;
      renderGames();
    });
    document.getElementById("btn-clear-search").addEventListener("click", function () {
      state.search = "";
      document.getElementById("games-search").value = "";
      renderGames();
    });
    document.getElementById("btn-reset-filters").addEventListener("click", function () {
      state.search = "";
      state.filter = "all";
      document.getElementById("games-search").value = "";
      document.querySelectorAll(".filter-chip").forEach(function (c) {
        c.classList.toggle("active", c.getAttribute("data-filter") === "all");
      });
      renderGames();
    });
    document.querySelectorAll(".filter-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.filter = chip.getAttribute("data-filter");
        document.querySelectorAll(".filter-chip").forEach(function (c) { c.classList.remove("active"); });
        chip.classList.add("active");
        renderGames();
      });
    });

    document.querySelectorAll("[data-step]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-step");
        const delta = parseInt(btn.getAttribute("data-delta"), 10);
        if (key === "participants") state.division.participants = Math.max(1, Math.min(9999, state.division.participants + delta));
        else if (key === "winners") state.division.nationalWinners = Math.max(1, Math.min(50, state.division.nationalWinners + delta));
        saveDivision();
        renderPrizes();
      });
    });

    document.getElementById("input-participants").addEventListener("input", function (e) {
      const v = parseInt(e.target.value, 10);
      if (v >= 1 && v <= 9999) {
        state.division.participants = v;
        saveDivision();
        renderPrizes();
      }
    });
    document.getElementById("input-winners").addEventListener("input", function (e) {
      const v = parseInt(e.target.value, 10);
      if (v >= 1 && v <= 50) {
        state.division.nationalWinners = v;
        saveDivision();
        renderPrizes();
      }
    });
    document.getElementById("input-prize").addEventListener("input", function (e) {
      const v = Number(e.target.value);
      if (v >= 1000000 && Number.isFinite(v)) {
        state.division.prizeTotal = v;
        saveDivision();
        renderPrizes();
      }
    });
    document.querySelectorAll(".preset-chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.division.prizeTotal = Number(chip.getAttribute("data-prize"));
        saveDivision();
        renderPrizes();
      });
    });
    document.getElementById("input-custom-quotas").addEventListener("input", function (e) {
      const v = parseInt(e.target.value, 10);
      if (v >= 1 && v <= 100) {
        state.division.customQuotas = v;
        saveDivision();
        document.getElementById("custom-quota-result").textContent = fmtBRL(getDivisionMath().perCustom);
      }
    });
    document.getElementById("btn-reset-division").addEventListener("click", function () {
      state.division = Object.assign({}, DEFAULT_DIVISION);
      saveDivision();
      renderPrizes();
      showToast("Divisão restaurada", "Padrão de 70 participantes e R$ 1 bi.");
    });

    document.getElementById("btn-enable-notif").addEventListener("click", handleEnableNotifications);
    document.getElementById("btn-test-notif").addEventListener("click", handleTestNotification);
    document.querySelectorAll("[data-notif-opt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const k = btn.getAttribute("data-notif-opt");
        state.notifOpts[k] = !state.notifOpts[k];
        saveNotifOpts();
        syncNotifSwitches();
      });
    });

    document.getElementById("manual-input").addEventListener("input", updateManualPreview);
    document.getElementById("btn-manual-apply").addEventListener("click", applyManualNumbers);
    document.getElementById("btn-manual-random").addEventListener("click", function () {
      const pool = new Set();
      while (pool.size < 6) pool.add(1 + Math.floor(Math.random() * 60));
      document.getElementById("manual-input").value = Array.from(pool).sort(function (a, b) { return a - b; }).map(pad2).join(" - ");
      updateManualPreview();
    });

    document.querySelectorAll("[data-close-modal]").forEach(function (b) {
      b.addEventListener("click", closeModals);
    });
    document.getElementById("modal-backdrop").addEventListener("click", function (e) {
      if (e.target.id === "modal-backdrop") closeModals();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModals();
    });

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && isAutoPollActive()) {
        fetchOfficialResult({ silent: true });
      }
    });
    window.addEventListener("online", function () {
      if (isAutoPollActive()) {
        fetchOfficialResult({ silent: true });
      }
    });
  }

  function animateEntrance() {
    if (!window.gsap) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.gsap.fromTo(".cd-unit", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, stagger: 0.05, ease: "power3.out", clearProps: "transform" });
  }

  function init() {
    injectCanvasAppleTouchIcon();
    loadPersistedState();
    rebuildGamesIndex();
    applyTheme(state.theme);
    bindEvents();
    updateCountdown();
    setInterval(updateCountdown, 1000);
    setInterval(function () {
      if (state.tab === "home") cycleQuote();
    }, 6500);
    renderHome();
    renderPrizes();
    renderNotificationStatus();
    moveNavIndicator("home");
    registerServiceWorker();
    scheduleForegroundAlerts();
    evaluateAutoPollSchedule();
    animateEntrance();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
