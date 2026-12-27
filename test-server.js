// 線上測試版的假伺服器：只在這個瀏覽器裡跑，紀錄存在 localStorage，不連任何正式伺服器
(function () {
  var URL_ = "https://workshop-test.invalid/intake";
  var FACTS = "wstest-server:facts";
  var DOWN = "wstest-server:down";
  var EMAIL = "wstest@example.com";
  var CODE = "WSTEST23";
  var COHORT = "WS20270103";
  var real = window.fetch.bind(window);
  function facts() {
    try { return JSON.parse(localStorage.getItem(FACTS)) || []; } catch (e) { return []; }
  }
  function now() {
    return new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 19) + "+08:00";
  }
  function me() {
    return {
      generatedAt: now(), total: 0, position: null, students: 0,
      breakdown: { mainline: 0, participation: 0, practice: 0, commission: 0, weekly: 0, exam: 0, manual: 0 },
      helpful: 0, questions: [], answers: [], senior: null, history: [], posts: [], comments: [],
      showcase: [], marks: [], rejects: [], courseProgress: [],
      enrolment: { resident: "prospect", cohort: COHORT, cohorts: [{ cohort: COHORT, role: "student" }] },
    };
  }
  function handle(b) {
    if (String(b.code || "").trim().toUpperCase() !== CODE || (b.email && String(b.email).trim().toLowerCase() !== EMAIL))
      return { ok: false, permanent: true, auth: true, reason: "測試版只能用測試帳號的個人代碼登入" };
    if (b.action === "login")
      return { ok: true, email: EMAIL, nickname: "測試新手", role: "student", cohort: COHORT, resident: "prospect",
        cohorts: [{ cohort: COHORT, role: "student" }], facts: b.restore ? facts() : undefined };
    if (b.action === "me") return { ok: true, me: me() };
    if (b.action === "facts") {
      var saved = facts();
      var results = (b.facts || []).map(function (f) {
        var dup = saved.some(function (s) { return s.id === f.id; });
        if (!dup) saved.push(f);
        return { id: f.id, status: dup ? "duplicate" : "written" };
      });
      localStorage.setItem(FACTS, JSON.stringify(saved));
      return { ok: true, results: results };
    }
    return { ok: false, permanent: true, reason: "測試版沒有開這個功能" };
  }
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : input.url || String(input);
    if (url.indexOf(URL_) !== 0) return real(input, init);
    return new Promise(function (resolve, reject) {
      setTimeout(function () {
        if (localStorage.getItem(DOWN)) return reject(new TypeError("Failed to fetch"));
        var out = init && init.method === "POST"
          ? handle(JSON.parse(init.body))
          : { ok: true, snapshot: Object.assign({ generatedAt: now() }, {"students": 0, "leaderboard": [], "open": [], "board": [], "seniors": [], "cohort": {"code": "2026S2", "name": "2026 第二屆", "startAt": "2026-11-02T00:00:00+08:00", "freezeAt": "2027-01-03T23:59:59+08:00"}, "posts": [], "intros": [], "schedule": [{"kind": "consult", "title": "直播團體諮詢 1", "topic": "基礎建構期：帶你的真實案例來問", "startAt": "2026-11-18T20:00:00+08:00", "endAt": "2026-11-18T21:30:00+08:00"}, {"kind": "consult", "title": "直播團體諮詢 2", "topic": "數據優化期：帶你的真實案例來問", "startAt": "2026-12-09T20:00:00+08:00", "endAt": "2026-12-09T21:30:00+08:00"}, {"kind": "consult", "title": "直播團體諮詢 3", "topic": "AI 加速與結業", "startAt": "2026-12-23T20:00:00+08:00", "endAt": "2026-12-23T21:30:00+08:00"}, {"kind": "workshop", "title": "台北實體工作坊", "topic": "用自己的產品做完兩批廣告素材", "startAt": "2027-01-03T13:30:00+08:00", "endAt": "2027-01-03T17:30:00+08:00"}]}) };
        resolve(new Response(JSON.stringify(out), { headers: { "Content-Type": "application/json" } }));
      }, 400);
    });
  };
})();
