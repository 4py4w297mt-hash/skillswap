/* 换技所 SkillSwap — 纯前端原型
 * 产品闭环：发布「我能教 / 我想学」→ 双向匹配 → 发起交换 → 确认 → 完成评价 → 积累信用与技能豆
 * 数据保存在浏览器 localStorage，方便零配置体验；「我的」页面可一键重置。
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'skillswap.state.v1';

  var app = document.getElementById('app');
  var modalRoot = document.getElementById('modal-root');
  var toastRoot = document.getElementById('toast-root');

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  };
  var uid = function () { return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };

  var CAT_COLORS = {
    '音乐': '#F97316', '编程': '#0E7C66', '摄影': '#2F6FEB', '语言': '#8B5CF6',
    '设计': '#E0547A', '运动': '#16A34A', '生活': '#B45309', '职场': '#0E7490'
  };
  var CATS = Object.keys(CAT_COLORS);
  var MODES = ['线上视频', '语音', '线下见面', '文字答疑'];
  var LEVELS = ['入门', '进阶', '达人'];
  var PLANS = ['单次体验 · 1 小时', '系列课 · 4 次 × 1 小时'];
  var SCHEDULES = ['本周六 15:00', '本周日 10:30', '下周三 19:30', '下周六 14:00', '下周二 20:00'];

  /* ---------------- seed data ---------------- */

  function seed() {
    var now = Date.now();
    return {
      me: {
        name: '小林', city: '上海', avatar: '🌱', grad: 'linear-gradient(135deg,#8FE3C3,#0E7C66)',
        bio: '应届产品岗 · 想用手里的技能换点新东西',
        beans: 6, credit: 92, done: 3,
        teach: [
          { name: 'Python', cat: '编程', level: '进阶', mode: '线上视频' },
          { name: 'Excel 数据处理', cat: '职场', level: '进阶', mode: '线上视频' }
        ],
        learn: ['吉他', '摄影', '英语口语', '日语'],
        reviews: [
          { by: '小满', stars: 5, text: '小林讲 Python 特别有条理，课后还把练习文件发给我了。', skill: 'Python' }
        ]
      },
      users: [
        {
          id: 'aze', name: '阿泽', city: '上海', avatar: '🎸', grad: 'linear-gradient(135deg,#FFB86B,#FF6A3D)',
          tagline: '乐队吉他手 · 周末在 livehouse 演出',
          credit: 98, done: 12, rate: 100,
          teach: [
            { name: '吉他', cat: '音乐', level: '进阶', mode: '线下见面' },
            { name: '编曲入门', cat: '音乐', level: '入门', mode: '线上视频' }
          ],
          learn: ['Python', '数据分析'],
          reviews: [
            { by: '阿哲', stars: 5, text: '零基础第一节课就弹下了一整段，讲得特别有耐心。', skill: '吉他' },
            { by: 'Momo', stars: 5, text: '会用你喜欢的歌来教，完全不会枯燥。', skill: '吉他' }
          ]
        },
        {
          id: 'lizi', name: '林间栗子', city: '上海', avatar: '📷', grad: 'linear-gradient(135deg,#8FB8FF,#2F6FEB)',
          tagline: '自由摄影师 · 拍人像也拍街头',
          credit: 95, done: 9, rate: 96,
          teach: [
            { name: '摄影', cat: '摄影', level: '进阶', mode: '线下见面' },
            { name: '人像修图', cat: '设计', level: '进阶', mode: '线上视频' }
          ],
          learn: ['Excel 数据处理', '吉他'],
          reviews: [
            { by: '小满', stars: 5, text: '从构图到调色讲得很系统，第二次外拍就会出片了。', skill: '摄影' },
            { by: 'Nora', stars: 4, text: '很实用的课，如果能多留点课后练习就更好了。', skill: '人像修图' }
          ]
        },
        {
          id: 'momo', name: 'Momo', city: '杭州', avatar: '🐍', grad: 'linear-gradient(135deg,#C4A7FF,#7C4DFF)',
          tagline: '数据分析师 · 教你把 Python 用起来',
          credit: 97, done: 15, rate: 98,
          teach: [
            { name: 'Python', cat: '编程', level: '达人', mode: '线上视频' },
            { name: '数据分析', cat: '职场', level: '进阶', mode: '线上视频' }
          ],
          learn: ['Excel 数据处理', '日语'],
          reviews: [
            { by: 'Kevin', stars: 5, text: '把 SQL + Pandas 串起来讲，第二天就能拿来做报表。', skill: '数据分析' },
            { by: '小满', stars: 5, text: '节奏刚好，作业也很有针对性。', skill: 'Python' }
          ]
        },
        {
          id: 'vicky', name: 'Vicky', city: '深圳', avatar: '🌍', grad: 'linear-gradient(135deg,#6FD8D0,#0E7490)',
          tagline: '外企市场经理 · 英语口语陪练',
          credit: 94, done: 7, rate: 97,
          teach: [
            { name: '英语口语', cat: '语言', level: '达人', mode: '线上视频' },
            { name: '雅思写作', cat: '语言', level: '进阶', mode: '线上视频' }
          ],
          learn: ['Python', '插画'],
          reviews: [
            { by: '老周', stars: 5, text: '全程英文对话，被“逼”着说，但收获真的很大。', skill: '英语口语' }
          ]
        },
        {
          id: 'xiaoman', name: '小满', city: '上海', avatar: '🎨', grad: 'linear-gradient(135deg,#FFA6C1,#E0547A)',
          tagline: '插画师 · Procreate 手绘',
          credit: 91, done: 5, rate: 100,
          teach: [
            { name: '插画', cat: '设计', level: '进阶', mode: '线上视频' },
            { name: '水彩', cat: '设计', level: '入门', mode: '线下见面' }
          ],
          learn: ['吉他', 'Python'],
          reviews: [
            { by: '阿茶', stars: 5, text: '示范很直观，跟着画一节课就完成了第一张板绘。', skill: '插画' }
          ]
        },
        {
          id: 'laozhou', name: '老周', city: '北京', avatar: '☕', grad: 'linear-gradient(135deg,#D7A86E,#8B5A2B)',
          tagline: '前咖啡师 · 手冲和拉花都教',
          credit: 96, done: 11, rate: 99,
          teach: [
            { name: '咖啡拉花', cat: '生活', level: '达人', mode: '线下见面' },
            { name: '手冲咖啡', cat: '生活', level: '进阶', mode: '线下见面' }
          ],
          learn: ['视频剪辑', '英语口语'],
          reviews: [
            { by: 'Vicky', stars: 5, text: '手把手带出一个像样的爱心拉花，太有成就感了。', skill: '咖啡拉花' }
          ]
        },
        {
          id: 'kevin', name: 'Kevin', city: '上海', avatar: '📊', grad: 'linear-gradient(135deg,#7FC8FF,#0E7490)',
          tagline: '咨询顾问 · Excel / PPT 效率流',
          credit: 90, done: 6, rate: 95,
          teach: [
            { name: 'Excel', cat: '职场', level: '达人', mode: '线上视频' },
            { name: 'PPT 提案', cat: '职场', level: '进阶', mode: '线上视频' }
          ],
          learn: ['摄影', '英语口语'],
          reviews: [
            { by: 'Momo', stars: 5, text: '几个函数技巧直接把我每周的报表时间砍了一半。', skill: 'Excel' }
          ]
        },
        {
          id: 'acha', name: '阿茶', city: '广州', avatar: '🍵', grad: 'linear-gradient(135deg,#9ADBA5,#16A34A)',
          tagline: '日语 N1 · 在日本生活过 5 年',
          credit: 93, done: 8, rate: 97,
          teach: [
            { name: '日语', cat: '语言', level: '达人', mode: '线上视频' },
            { name: '日语会话', cat: '语言', level: '进阶', mode: '语音' }
          ],
          learn: ['插画', '手冲咖啡'],
          reviews: [
            { by: 'Momo', stars: 5, text: '会结合日剧片段讲语法，五十音两天就记住了。', skill: '日语' }
          ]
        },
        {
          id: 'shanye', name: '山野', city: '成都', avatar: '⛰️', grad: 'linear-gradient(135deg,#A8D672,#3F7D20)',
          tagline: '户外向导 · 徒步和野营',
          credit: 88, done: 4, rate: 100,
          teach: [
            { name: '徒步入门', cat: '运动', level: '进阶', mode: '线下见面' },
            { name: '城市夜跑', cat: '运动', level: '入门', mode: '线下见面' }
          ],
          learn: ['摄影', '吉他'],
          reviews: [
            { by: '阿哲', stars: 5, text: '第一次徒步就走完了 15 公里，装备清单给得特别细。', skill: '徒步入门' }
          ]
        },
        {
          id: 'nora', name: 'Nora', city: '上海', avatar: '🎬', grad: 'linear-gradient(135deg,#FF9A8B,#D94F3D)',
          tagline: '短视频编导 · 剪映 / PR 都教',
          credit: 92, done: 6, rate: 98,
          teach: [
            { name: '视频剪辑', cat: '设计', level: '进阶', mode: '线上视频' },
            { name: '短视频运营', cat: '职场', level: '进阶', mode: '线上视频' }
          ],
          learn: ['Python', '英语口语'],
          reviews: [
            { by: '老周', stars: 5, text: '从粗剪到卡点一条龙，回去就剪出了第一条 vlog。', skill: '视频剪辑' }
          ]
        }
      ],
      swaps: [
        {
          id: 'seed-in', userId: 'aze', direction: 'in',
          myTeach: 'Python', theirTeach: '吉他', mode: '线下见面', plan: '单次体验 · 1 小时',
          note: '你好！看到你想学吉他，我正好想从零开始学 Python，周末在徐汇可以线下碰面。',
          status: 'pending', createdAt: now - 40 * 60000, schedule: '', myReview: null
        },
        {
          id: 'seed-ing', userId: 'lizi', direction: 'out',
          myTeach: 'Excel 数据处理', theirTeach: '摄影', mode: '线下见面', plan: '系列课 · 4 次 × 1 小时',
          note: '想学人像和街拍，我可以用 Excel 数据处理来换！',
          status: 'accepted', createdAt: now - 26 * 3600 * 1000, schedule: '本周六 15:00', myReview: null
        },
        {
          id: 'seed-done', userId: 'xiaoman', direction: 'out',
          myTeach: 'Python', theirTeach: '插画', mode: '线上视频', plan: '单次体验 · 1 小时',
          note: '一直想画头像，零基础求带。',
          status: 'done', createdAt: now - 6 * 24 * 3600 * 1000, schedule: '上周日 20:00',
          myReview: { stars: 5, text: '小满讲得很细，一节课就画出了第一张头像！', tags: ['讲得清楚', '很有耐心'], at: now - 5 * 24 * 3600 * 1000 }
        }
      ]
    };
  }

  /* ---------------- state ---------------- */

  function load() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && s.me && Array.isArray(s.users) && Array.isArray(s.swaps)) return s;
      }
    } catch (e) { /* 存储不可用时退回演示数据 */ }
    return seed();
  }

  function save() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  var state = load();
  var ui = { query: '', cat: '全部', swapTab: 'all' };

  /* ---------------- matching ---------------- */

  function normSkill(s) { return String(s || '').toLowerCase().replace(/[\s·\-_]/g, ''); }

  function skillScore(a, b) {
    var x = normSkill(a), y = normSkill(b);
    if (!x || !y) return 0;
    if (x === y) return 1;
    if (x.indexOf(y) !== -1 || y.indexOf(x) !== -1) return 0.82;
    return 0;
  }

  function bestSkill(mineList, theirNames) {
    var best = null;
    for (var i = 0; i < mineList.length; i++) {
      var mineName = typeof mineList[i] === 'string' ? mineList[i] : mineList[i].name;
      for (var j = 0; j < theirNames.length; j++) {
        var sc = skillScore(mineName, theirNames[j]);
        if (sc > 0 && (!best || sc > best.score)) best = { mine: mineName, theirs: theirNames[j], score: sc };
      }
    }
    return best;
  }

  // 匹配度 = 我想学×TA能教 + TA想学×我能教 + 信用 + 同城
  function computeMatch(u, me) {
    me = me || state.me;
    var iLearn = bestSkill(me.learn, u.teach.map(function (t) { return t.name; }));
    var theyLearn = bestSkill(u.learn, me.teach.map(function (t) { return t.name; }));
    if (!iLearn && !theyLearn) return { score: 0, iLearn: null, theyLearn: null, double: false };

    var score = 0;
    if (iLearn) score += iLearn.score >= 1 ? 55 : 45;
    if (theyLearn) score += theyLearn.score >= 1 ? 30 : 24;
    score += Math.round(u.credit / 20) + (u.city === me.city ? 2 : 0);

    if (iLearn && theyLearn) score = Math.max(score, 85);
    else if (iLearn) score = Math.max(score, 58);
    else score = Math.max(score, 40);

    return { score: Math.min(99, score), iLearn: iLearn, theyLearn: theyLearn, double: !!(iLearn && theyLearn) };
  }

  /* ---------------- small view helpers ---------------- */

  function stars(n) {
    var k = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
    return new Array(k + 1).join('★') + new Array(5 - k + 1).join('☆');
  }

  function timeAgo(ts) {
    var mins = Math.floor((Date.now() - ts) / 60000);
    if (mins < 1) return '刚刚';
    if (mins < 60) return mins + ' 分钟前';
    var hours = Math.floor(mins / 60);
    if (hours < 24) return hours + ' 小时前';
    return Math.floor(hours / 24) + ' 天前';
  }

  function catChip(cat) {
    var c = CAT_COLORS[cat] || '#7b857f';
    return '<span class="chip chip-cat" style="background:' + c + '1a;color:' + c + '">' + esc(cat) + '</span>';
  }
  function chipTeach(name) { return '<span class="chip chip-teach">' + esc(name) + '</span>'; }
  function chipLearn(name) { return '<span class="chip chip-learn">' + esc(name) + '</span>'; }

  function ring(score) {
    var r = 22, c = 2 * Math.PI * r, off = c * (1 - score / 100);
    return '<div class="ring" title="匹配度 ' + score + '%">' +
      '<svg viewBox="0 0 56 56" width="58" height="58" aria-hidden="true">' +
      '<circle cx="28" cy="28" r="' + r + '" class="ring-bg"></circle>' +
      '<circle cx="28" cy="28" r="' + r + '" class="ring-fg" style="stroke-dasharray:' + c.toFixed(1) + ';stroke-dashoffset:' + off.toFixed(1) + '"></circle>' +
      '</svg><span class="ring-num">' + score + '<i>%</i></span></div>';
  }

  function reviewHtml(r) {
    return '<div class="review">' +
      '<div class="review-head"><b>' + esc(r.by) + '</b><span class="stars">' + stars(r.stars) + '</span>' +
      (r.skill ? '<span class="chip chip-teach">' + esc(r.skill) + '</span>' : '') + '</div>' +
      '<p>' + esc(r.text) + '</p></div>';
  }

  var ICON = {
    spark: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9z"/></svg>',
    compass: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2.1 5.4-5.4 2.1 2.1-5.4z"/></svg>',
    swap: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h15l-3.5-3.5"/><path d="M20 16H5l3.5 3.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0115 0"/></svg>'
  };

  /* ---------------- chrome: topbar / tabbar ---------------- */

  function topbar(route) {
    var active = route.name === 'u' ? 'explore' : route.name;
    var nav = [['match', '发现匹配'], ['explore', '交换广场'], ['swaps', '我的交换'], ['me', '我的']];
    return '<header class="topbar" id="topbar"><div class="topbar-in">' +
      '<a class="brand" href="#/match"><span class="brand-mark">换</span><span class="brand-name">换技所<small>SkillSwap</small></span></a>' +
      '<nav class="nav-links">' + nav.map(function (n) {
        return '<a href="#/' + n[0] + '" class="' + (active === n[0] ? 'is-active' : '') + '">' + n[1] + '</a>';
      }).join('') + '</nav>' +
      '<div class="topbar-right">' +
      '<span class="bean-pill" title="技能豆：教 1 小时 +1，学 1 小时 −1">🫘 <b>' + state.me.beans + '</b> 技能豆</span>' +
      '<a href="#/me" aria-label="我的" class="avatar avatar-sm" style="background:' + state.me.grad + '">' + state.me.avatar + '</a>' +
      '</div></div></header>';
  }

  function tabbar(route) {
    var active = route.name === 'u' ? 'explore' : route.name;
    var items = [['match', '发现', ICON.spark], ['explore', '广场', ICON.compass], ['swaps', '交换', ICON.swap], ['me', '我的', ICON.user]];
    return '<nav class="tabbar">' + items.map(function (it) {
      return '<a href="#/' + it[0] + '" class="' + (active === it[0] ? 'is-active' : '') + '">' + it[2] + '<span>' + it[1] + '</span></a>';
    }).join('') + '</nav>';
  }

  /* ---------------- view: match ---------------- */

  function heroTicket(top) {
    if (!top) return '';
    var u = top.u, m = top.m;
    var his = (m.iLearn && m.iLearn.theirs) || u.teach[0].name;
    var mine = (m.theyLearn && m.theyLearn.mine) || state.me.teach[0].name;
    return '<div class="ticket" aria-hidden="true">' +
      '<div class="ticket-head"><span>🔁 双向匹配</span><b>' + m.score + '%</b></div>' +
      '<div class="ticket-flow">' +
      '<div class="tf-person"><span class="avatar avatar-sm" style="background:' + state.me.grad + '">' + state.me.avatar + '</span>' +
      '<div><b>你</b><small>能教 ' + esc(mine) + '</small></div></div>' +
      '<div class="tf-arrows"><span>→</span><span>←</span></div>' +
      '<div class="tf-person"><span class="avatar avatar-sm" style="background:' + u.grad + '">' + u.avatar + '</span>' +
      '<div><b>' + esc(u.name) + '</b><small>能教 ' + esc(his) + '</small></div></div>' +
      '</div>' +
      '<p class="ticket-cap">你教 ' + esc(u.name) + ' ' + esc(mine) + '，' + esc(u.name) + ' 教你 ' + esc(his) + ' —— 各 1 小时，不花一分钱。</p>' +
      '</div>';
  }

  function matchCard(x) {
    var u = x.u, m = x.m;
    var reasons = [];
    if (m.iLearn) reasons.push('<span class="reason learn">你想学「' + esc(m.iLearn.mine) + '」· ' + esc(u.name) + ' 能教</span>');
    if (m.theyLearn) reasons.push('<span class="reason teach">' + esc(u.name) + ' 想学「' + esc(m.theyLearn.mine) + '」· 你正好能教</span>');
    return '<article class="card match-card">' +
      '<div class="match-top">' +
      '<a href="#/u/' + u.id + '" class="avatar avatar-lg" style="background:' + u.grad + '">' + u.avatar + '</a>' +
      '<div class="match-id">' +
      '<div class="name-row"><a class="name" href="#/u/' + u.id + '">' + esc(u.name) + '</a>' +
      (m.double ? '<span class="badge badge-both">双向匹配</span>' : '<span class="badge badge-muted">单向匹配</span>') + '</div>' +
      '<div class="meta">📍 ' + esc(u.city) + ' · 信用 ' + u.credit + ' · 已完成 ' + u.done + ' 次互换 · 好评率 ' + u.rate + '%</div>' +
      '</div>' + ring(m.score) + '</div>' +
      '<div class="reasons">' + reasons.join('') + '</div>' +
      '<div class="skill-lines">' +
      '<div class="row"><span class="k">TA 能教</span>' + u.teach.map(function (t) { return chipTeach(t.name); }).join('') + '</div>' +
      '<div class="row"><span class="k">TA 想学</span>' + u.learn.map(function (s) { return chipLearn(s); }).join('') + '</div>' +
      '</div>' +
      '<div class="card-actions">' +
      '<button type="button" class="btn btn-primary btn-sm" data-action="open-swap" data-user="' + u.id + '">发起交换</button>' +
      '<a class="btn btn-ghost btn-sm" href="#/u/' + u.id + '">看主页</a>' +
      '</div></article>';
  }

  function viewMatch() {
    var me = state.me;
    var ranked = state.users
      .map(function (u) { return { u: u, m: computeMatch(u) }; })
      .filter(function (x) { return x.m.score > 0; })
      .sort(function (a, b) { return b.m.score - a.m.score; });

    var doubles = ranked.filter(function (x) { return x.m.double; }).length;
    var totalSkills = state.users.reduce(function (n, u) { return n + u.teach.length; }, 0);
    var totalSwaps = state.users.reduce(function (n, u) { return n + u.done; }, 0) + me.done;
    var ready = me.teach.length > 0 && me.learn.length > 0;

    return '<section class="hero">' +
      '<div class="hero-copy">' +
      '<span class="eyebrow">🔁 技能互换 · 1 小时换 1 小时</span>' +
      '<h1>用你会教的，<em>换你想学的</em></h1>' +
      '<p>报班太贵、自学难坚持？把你擅长的教给别人，顺便把想学的换回来。换技所帮你找到「你教 TA、TA 教你」的双向匹配。</p>' +
      '<div class="hero-actions">' +
      '<a class="btn btn-primary" href="#/me">发布我的技能</a>' +
      '<a class="btn btn-ghost" href="#/explore">逛逛交换广场</a>' +
      '</div>' +
      '<div class="hero-stats">' +
      '<div><b>' + state.users.length + '</b><span>位技能伙伴</span></div>' +
      '<div><b>' + totalSkills + '</b><span>项可教技能</span></div>' +
      '<div><b>' + totalSwaps + '</b><span>次技能互换</span></div>' +
      '<div><b>' + doubles + '</b><span>个双向匹配</span></div>' +
      '</div></div>' +
      heroTicket(ranked[0]) +
      '</section>' +

      '<section class="card strip">' +
      '<div class="strip-id"><span class="avatar avatar-lg" style="background:' + me.grad + '">' + me.avatar + '</span>' +
      '<div><b>' + esc(me.name) + '</b><small>📍 ' + esc(me.city) + ' · 信用 ' + me.credit + '</small></div></div>' +
      '<div class="strip-skills">' +
      '<div class="strip-line"><span class="k">我能教</span>' + (me.teach.map(function (t) { return chipTeach(t.name); }).join('') || '<span class="muted">还没填写</span>') + '</div>' +
      '<div class="strip-line"><span class="k">我想学</span>' + (me.learn.map(chipLearn).join('') || '<span class="muted">还没填写</span>') + '</div>' +
      '</div>' +
      '<a class="btn btn-ghost btn-sm" href="#/me">编辑</a>' +
      '</section>' +

      '<div class="section-head"><h2>为你匹配到 ' + ranked.length + ' 位伙伴</h2><p>按匹配度排序 · 双向匹配 = 你教 TA 的，正是 TA 想学的</p></div>' +
      (ready ? '' : '<div class="card empty" style="margin-bottom:14px"><b>先把你的技能发出来</b>填上「我能教」和「我想学」，匹配会更准。<br><a class="btn btn-primary btn-sm" href="#/me">去填写</a></div>') +
      '<div class="match-grid">' + (ranked.map(matchCard).join('') || '<div class="card empty"><b>暂时没有匹配</b><br>去「我的」换几个想学的技能试试。</div>') + '</div>';
  }

  /* ---------------- view: explore ---------------- */

  function userCard(u) {
    var m = computeMatch(u);
    return '<a class="card user-card" href="#/u/' + u.id + '">' +
      '<div class="user-card-top">' +
      '<span class="avatar avatar-lg" style="background:' + u.grad + '">' + u.avatar + '</span>' +
      '<div style="flex:1;min-width:0"><b>' + esc(u.name) + '</b><small>📍 ' + esc(u.city) + ' · 信用 ' + u.credit + '</small></div>' +
      (m.score ? '<span class="badge badge-both">匹配 ' + m.score + '%</span>' : '') +
      '</div>' +
      '<p class="tagline">' + esc(u.tagline) + '</p>' +
      '<div class="chips-row">' + u.teach.map(function (t) { return chipTeach(t.name); }).join('') + '</div>' +
      '<div class="chips-row">' + u.learn.map(function (s) {
        return '<span class="chip" style="background:#f4f1ea;color:var(--muted)">想学 ' + esc(s) + '</span>';
      }).join('') + '</div>' +
      '</a>';
  }

  function viewExplore() {
    return '<div class="section-head" style="margin-top:6px"><h2>交换广场</h2><p>看看大家都在教什么、想学什么</p></div>' +
      '<div class="card toolbar">' +
      '<input id="explore-search" class="input" type="search" placeholder="搜索技能或昵称，比如：吉他、Python、摄影" value="' + esc(ui.query) + '" />' +
      '<div class="chips-row">' + ['全部'].concat(CATS).map(function (c) {
        return '<button type="button" class="chip chip-btn ' + (ui.cat === c ? 'is-active' : '') + '" data-action="filter" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('') + '</div></div>' +
      '<p class="result-count" id="explore-count"></p>' +
      '<div class="user-grid" id="explore-grid"></div>';
  }

  function renderExploreGrid() {
    var grid = document.getElementById('explore-grid');
    if (!grid) return;
    var q = ui.query.trim().toLowerCase();
    var list = state.users.filter(function (u) {
      var hay = [u.name, u.city, u.tagline].concat(u.teach.map(function (t) { return t.name; })).concat(u.learn).join(' ').toLowerCase();
      var okQ = !q || hay.indexOf(q) !== -1;
      var okCat = ui.cat === '全部' || u.teach.some(function (t) { return t.cat === ui.cat; });
      return okQ && okCat;
    });
    var count = document.getElementById('explore-count');
    if (count) {
      count.textContent = '共 ' + list.length + ' 位伙伴' +
        (ui.cat !== '全部' ? ' · 分类：' + ui.cat : '') +
        (q ? ' · 搜索：' + ui.query.trim() : '');
    }
    grid.innerHTML = list.length
      ? list.map(userCard).join('')
      : '<div class="card empty" style="grid-column:1/-1"><b>没有找到相关伙伴</b>换个关键词，或者把这条需求写进「我想学」，等平台来匹配。</div>';
  }

  /* ---------------- view: user profile ---------------- */

  function viewUser(id) {
    var u = state.users.filter(function (x) { return x.id === id; })[0];
    if (!u) {
      return '<div class="card empty"><b>没有找到这位伙伴</b><a class="btn btn-primary btn-sm" href="#/explore">回到交换广场</a></div>';
    }
    var m = computeMatch(u);
    var reasons = '';
    if (m.iLearn) reasons += '<span class="reason learn">你想学「' + esc(m.iLearn.mine) + '」· ' + esc(u.name) + ' 能教</span>';
    if (m.theyLearn) reasons += '<span class="reason teach">' + esc(u.name) + ' 想学「' + esc(m.theyLearn.mine) + '」· 你正好能教</span>';

    return '<a class="back-link" href="#/explore">← 返回交换广场</a>' +
      '<section class="card profile-hero">' +
      '<span class="avatar avatar-xl" style="background:' + u.grad + '">' + u.avatar + '</span>' +
      '<div class="profile-main">' +
      '<h2>' + esc(u.name) + (m.double ? ' <span class="badge badge-both">双向匹配</span>' : '') + '</h2>' +
      '<p class="tagline">' + esc(u.tagline) + '</p>' +
      '<div class="meta" style="margin-top:6px">📍 ' + esc(u.city) + ' · 信用 ' + u.credit + ' · 已完成 ' + u.done + ' 次互换 · 好评率 ' + u.rate + '%</div>' +
      '<div class="hero-actions"><button type="button" class="btn btn-primary" data-action="open-swap" data-user="' + u.id + '">发起交换</button></div>' +
      '</div>' + (m.score ? ring(m.score) : '') + '</section>' +
      (reasons ? '<div class="reasons" style="margin-top:14px">' + reasons + '</div>' : '') +
      '<div class="two-col" style="margin-top:18px">' +
      '<section class="card"><h3>TA 能教</h3><div class="skill-cards">' +
      u.teach.map(function (t) {
        return '<div class="skill-card"><b>' + esc(t.name) + '</b>' + catChip(t.cat) +
          '<span class="lv">' + esc(t.level) + '</span><span class="mode">· ' + esc(t.mode) + '</span></div>';
      }).join('') +
      '</div></section>' +
      '<section class="card"><h3>TA 想学</h3><div class="chips-row">' +
      u.learn.map(chipLearn).join('') +
      '</div></section></div>' +
      '<section class="card" style="margin-top:18px"><h3>过往评价 <small>' + u.reviews.length + ' 条</small></h3>' +
      '<div class="review-list">' + (u.reviews.map(reviewHtml).join('') || '<p class="muted">还没有评价。</p>') + '</div></section>';
  }

  /* ---------------- view: swaps ---------------- */

  function swapCard(s) {
    var u = state.users.filter(function (x) { return x.id === s.userId; })[0];
    if (!u) return '';
    var isIn = s.direction === 'in';
    var statusMap = {
      pending: isIn ? '<span class="badge badge-both">等你确认</span>' : '<span class="badge badge-wait">等待对方确认</span>',
      accepted: '<span class="badge badge-ok">进行中</span>',
      done: '<span class="badge badge-ok">已完成</span>',
      declined: '<span class="badge badge-muted">已婉拒</span>'
    };

    var actions = '';
    if (s.status === 'pending' && isIn) {
      actions = '<button type="button" class="btn btn-primary btn-sm" data-action="accept-swap" data-id="' + s.id + '">接受交换</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-action="decline-swap" data-id="' + s.id + '">婉拒</button>';
    } else if (s.status === 'accepted') {
      actions = '<button type="button" class="btn btn-primary btn-sm" data-action="review-swap" data-id="' + s.id + '">完成并评价</button>';
    } else if (s.status === 'done' && s.myReview) {
      actions = '<span class="stars" aria-label="' + s.myReview.stars + ' 星">' + stars(s.myReview.stars) + '</span>' +
        '<span class="muted" style="font-size:12.5px">我的评价：' + esc(s.myReview.text) + '</span>';
    }

    return '<article class="card swap-card">' +
      '<div class="swap-head">' +
      '<a href="#/u/' + u.id + '" class="avatar avatar-sm" style="background:' + u.grad + '">' + u.avatar + '</a>' +
      '<a href="#/u/' + u.id + '" class="who">' + esc(u.name) + '</a>' +
      '<span class="badge badge-muted">' + (isIn ? 'TA 发起' : '我发起') + '</span>' + (statusMap[s.status] || '') +
      '<span class="when">' + timeAgo(s.createdAt) + '</span>' +
      '</div>' +
      '<div class="exchange">' +
      '<div class="ex-block"><span class="k">你教 TA</span><b>' + esc(s.myTeach) + '</b><small>' + esc(s.plan) + ' · ' + esc(s.mode) + '</small></div>' +
      '<div class="ex-arrow">⇄</div>' +
      '<div class="ex-block"><span class="k">TA 教你</span><b>' + esc(s.theirTeach) + '</b><small>' + esc(s.plan) + ' · ' + esc(s.mode) + '</small></div>' +
      '</div>' +
      (s.note ? '<p class="swap-note">“' + esc(s.note) + '”</p>' : '') +
      (s.schedule ? '<p class="swap-schedule">📅 已约定 <span>' + esc(s.schedule) + ' · ' + esc(s.mode) + '</span></p>' : '') +
      (actions ? '<div class="card-actions">' + actions + '</div>' : '') +
      '</article>';
  }

  function viewSwaps() {
    var counts = { all: state.swaps.length, pending: 0, accepted: 0, done: 0 };
    state.swaps.forEach(function (s) { if (counts[s.status] != null) counts[s.status] += 1; });
    var tabs = [['all', '全部'], ['pending', '待确认'], ['accepted', '进行中'], ['done', '已完成']];
    var list = state.swaps
      .filter(function (s) { return ui.swapTab === 'all' || s.status === ui.swapTab; })
      .slice()
      .sort(function (a, b) { return b.createdAt - a.createdAt; });

    return '<div class="section-head" style="margin-top:6px"><h2>我的交换</h2><p>发起、确认、完成一次技能互换</p></div>' +
      '<div class="tabs">' + tabs.map(function (t) {
        var n = counts[t[0]] || 0;
        return '<button type="button" data-action="swap-tab" data-tab="' + t[0] + '" class="' + (ui.swapTab === t[0] ? 'is-active' : '') + '">' +
          t[1] + (n ? ' · ' + n : '') + '</button>';
      }).join('') + '</div>' +
      '<div class="swap-list">' + (list.map(swapCard).join('') ||
        '<div class="card empty"><b>这里还没有交换</b>去发现匹配，发起你的第一次技能交换吧。<br><a class="btn btn-primary btn-sm" href="#/match">去匹配</a></div>') +
      '</div>';
  }

  /* ---------------- view: me ---------------- */

  function viewMe() {
    var me = state.me;
    return '<div class="section-head" style="margin-top:6px"><h2>我的</h2><p>管理技能画像，发布「我能教」和「我想学」</p></div>' +
      '<section class="card profile-hero">' +
      '<span class="avatar avatar-xl" style="background:' + me.grad + '">' + me.avatar + '</span>' +
      '<div class="profile-main">' +
      '<h2>' + esc(me.name) + ' <small class="muted" style="font-weight:600;font-size:13px">📍 ' + esc(me.city) + '</small></h2>' +
      '<p class="tagline">' + esc(me.bio) + '</p>' +
      '<div class="stats-row">' +
      '<div class="stat"><b>' + me.credit + '</b><span>信用分</span></div>' +
      '<div class="stat"><b>' + me.beans + ' 🫘</b><span>技能豆 · 时间银行</span></div>' +
      '<div class="stat"><b>' + me.done + '</b><span>完成互换</span></div>' +
      '</div>' +
      '<p class="muted" style="font-size:12px;margin-top:10px">技能豆规则：教 1 小时 +1，学 1 小时 −1。双向互换净额为 0，豆子用于单向请教。</p>' +
      '</div></section>' +

      '<div class="two-col" style="margin-top:18px">' +
      '<section class="card"><h3>我能教 <small>别人会拿 TA 的技能来换</small></h3>' +
      '<div class="skill-list">' +
      (me.teach.map(function (t, i) {
        return '<div class="skill-row"><div class="skill-main"><b>' + esc(t.name) + '</b>' + catChip(t.cat) +
          '<span class="lv">' + esc(t.level) + '</span><span class="mode">· ' + esc(t.mode) + '</span></div>' +
          '<button type="button" class="icon-btn" data-action="del-teach" data-i="' + i + '" aria-label="删除 ' + esc(t.name) + '">×</button></div>';
      }).join('') || '<p class="muted" style="font-size:13px">还没有，添加一项你最擅长的技能吧。</p>') +
      '</div>' +
      '<form id="teach-form" class="inline-form">' +
      '<input class="input" name="name" placeholder="技能名，如：吉他" maxlength="20" required />' +
      '<select class="input select" name="cat" aria-label="分类">' + CATS.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select>' +
      '<select class="input select" name="level" aria-label="水平">' + LEVELS.map(function (l) { return '<option>' + l + '</option>'; }).join('') + '</select>' +
      '<select class="input select" name="mode" aria-label="形式">' + MODES.map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select>' +
      '<button type="submit" class="btn btn-primary btn-sm">＋ 添加到「我能教」</button>' +
      '</form></section>' +

      '<section class="card"><h3>我想学 <small>写得越具体，匹配越准</small></h3>' +
      '<div class="chips-row">' +
      (me.learn.map(function (s, i) {
        return '<span class="chip chip-learn learn-chip">' + esc(s) +
          '<button type="button" data-action="del-learn" data-i="' + i + '" aria-label="删除 ' + esc(s) + '">×</button></span>';
      }).join('') || '<p class="muted" style="font-size:13px">还没有想学的技能。</p>') +
      '</div>' +
      '<form id="learn-form" class="inline-form">' +
      '<input class="input" name="name" placeholder="想学什么？如：摄影" maxlength="20" required />' +
      '<button type="submit" class="btn btn-primary btn-sm">＋ 添加</button>' +
      '</form></section>' +
      '</div>' +

      '<section class="card" style="margin-top:18px"><h3>我收到的评价 <small>' + me.reviews.length + ' 条</small></h3>' +
      '<div class="review-list">' + (me.reviews.map(reviewHtml).join('') || '<p class="muted">完成一次交换后，对方会给你写评价。</p>') + '</div></section>' +

      '<p class="reset-line"><button type="button" class="btn btn-ghost btn-sm" data-action="reset">重置演示数据</button>' +
      '<span>纯前端原型：操作保存在当前浏览器（localStorage），刷新不丢。</span></p>';
  }

  /* ---------------- modals ---------------- */

  function closeModal() { modalRoot.innerHTML = ''; }

  function openSwapModal(userId) {
    var u = state.users.filter(function (x) { return x.id === userId; })[0];
    if (!u) return;
    if (!state.me.teach.length) {
      toast('先在「我的」里添加一项你能教的技能');
      location.hash = '#/me';
      return;
    }
    var m = computeMatch(u);
    var defMine = state.me.teach[0].name;
    if (m.theyLearn) {
      var hit = state.me.teach.filter(function (t) { return normSkill(t.name) === normSkill(m.theyLearn.mine); })[0];
      if (hit) defMine = hit.name;
    }
    var defTheirs = m.iLearn ? m.iLearn.theirs : u.teach[0].name;
    var defMode = MODES.indexOf(u.teach[0].mode) !== -1 ? u.teach[0].mode : MODES[0];

    modalRoot.innerHTML = '<div class="modal-overlay"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="swap-title">' +
      '<div class="modal-head"><h3 id="swap-title">向 ' + esc(u.name) + ' 发起交换</h3>' +
      '<button type="button" class="icon-btn" data-action="close-modal" aria-label="关闭">×</button></div>' +
      '<form id="swap-form" class="form" data-user="' + u.id + '">' +
      '<div class="swap-pair">' +
      '<div class="field"><label for="sf-mine">你教 TA</label><select id="sf-mine" name="myTeach" class="input select">' +
      state.me.teach.map(function (t) {
        return '<option value="' + esc(t.name) + '"' + (t.name === defMine ? ' selected' : '') + '>' + esc(t.name) + '</option>';
      }).join('') + '</select></div>' +
      '<div class="swap-arrow">⇄</div>' +
      '<div class="field"><label for="sf-theirs">TA 教你</label><select id="sf-theirs" name="theirTeach" class="input select">' +
      u.teach.map(function (t) {
        return '<option value="' + esc(t.name) + '"' + (t.name === defTheirs ? ' selected' : '') + '>' + esc(t.name) + ' · ' + esc(t.level) + '</option>';
      }).join('') + '</select></div>' +
      '</div>' +
      '<div class="field"><label>上课形式</label><div class="choice-row" data-group="mode">' +
      MODES.map(function (x) { return '<button type="button" class="choice' + (x === defMode ? ' is-active' : '') + '" data-choice>' + x + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="field"><label>节奏</label><div class="choice-row" data-group="plan">' +
      PLANS.map(function (x, i) { return '<button type="button" class="choice' + (i === 0 ? ' is-active' : '') + '" data-choice>' + x + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="field"><label for="sf-note">留言（可选）</label>' +
      '<textarea id="sf-note" name="note" class="input textarea" maxlength="120" placeholder="说说你的基础，以及大概什么时间方便"></textarea></div>' +
      '<button type="submit" class="btn btn-primary btn-block">发送交换邀请</button>' +
      '<p class="hint">对方接受后，约定时间会出现在「我的交换」里。演示模式下，对方会在 2 秒内自动确认。</p>' +
      '</form></div></div>';
  }

  function pickSchedule() {
    return SCHEDULES[Math.floor(Math.random() * SCHEDULES.length)];
  }

  function submitSwap(form) {
    var fd = new FormData(form);
    var userId = form.getAttribute('data-user');
    var u = state.users.filter(function (x) { return x.id === userId; })[0];
    if (!u) return;
    var modeBtn = form.querySelector('.choice-row[data-group="mode"] .choice.is-active');
    var planBtn = form.querySelector('.choice-row[data-group="plan"] .choice.is-active');
    var swap = {
      id: uid(), userId: userId, direction: 'out',
      myTeach: String(fd.get('myTeach') || ''), theirTeach: String(fd.get('theirTeach') || ''),
      mode: modeBtn ? modeBtn.textContent.trim() : MODES[0],
      plan: planBtn ? planBtn.textContent.trim() : PLANS[0],
      note: String(fd.get('note') || '').trim(),
      status: 'pending', createdAt: Date.now(), schedule: '', myReview: null
    };
    state.swaps.unshift(swap);
    save();
    closeModal();
    render();
    toast('已向 ' + u.name + ' 发送交换邀请');

    window.setTimeout(function () {
      var cur = state.swaps.filter(function (x) { return x.id === swap.id; })[0];
      if (cur && cur.status === 'pending') {
        cur.status = 'accepted';
        cur.schedule = pickSchedule();
        save();
        toast(u.name + ' 接受了你的交换 🎉');
        if (parseHash().name === 'swaps') render();
      }
    }, 2000);
  }

  function acceptSwap(id) {
    var s = state.swaps.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    s.status = 'accepted';
    s.schedule = pickSchedule();
    save();
    render();
    toast('已接受 · 约定时间：' + s.schedule);
  }

  function declineSwap(id) {
    var s = state.swaps.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    s.status = 'declined';
    save();
    render();
    toast('已婉拒这次交换');
  }

  function openReviewModal(swapId) {
    var s = state.swaps.filter(function (x) { return x.id === swapId; })[0];
    if (!s) return;
    var u = state.users.filter(function (x) { return x.id === s.userId; })[0];
    if (!u) return;
    var tags = ['讲得清楚', '很有耐心', '准备充分', '氛围轻松', '收获很大'];
    modalRoot.innerHTML = '<div class="modal-overlay"><div class="modal" role="dialog" aria-modal="true">' +
      '<div class="modal-head"><h3>完成交换 · 评价 ' + esc(u.name) + '</h3>' +
      '<button type="button" class="icon-btn" data-action="close-modal" aria-label="关闭">×</button></div>' +
      '<form id="review-form" class="form" data-swap="' + s.id + '">' +
      '<input type="hidden" name="stars" value="5" />' +
      '<div class="field"><label>' + esc(u.name) + ' 教你「' + esc(s.theirTeach) + '」怎么样？</label>' +
      '<div class="star-row">' + [1, 2, 3, 4, 5].map(function (n) {
        return '<button type="button" data-star="' + n + '" class="is-on" aria-label="' + n + ' 星">★</button>';
      }).join('') + '</div></div>' +
      '<div class="field"><label>贴上标签（可多选）</label><div class="choice-row" data-group="tags" data-multi>' +
      tags.map(function (t) { return '<button type="button" class="choice" data-choice>' + t + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="field"><label for="rv-text">说点什么</label>' +
      '<textarea id="rv-text" name="text" class="input textarea" maxlength="120" placeholder="写下真实感受，帮别人做参考"></textarea></div>' +
      '<button type="submit" class="btn btn-primary btn-block">提交评价，完成这次交换</button>' +
      '</form></div></div>';
  }

  function submitReview(form) {
    var swapId = form.getAttribute('data-swap');
    var s = state.swaps.filter(function (x) { return x.id === swapId; })[0];
    if (!s) return;
    var u = state.users.filter(function (x) { return x.id === s.userId; })[0];
    var fd = new FormData(form);
    var rating = Number(fd.get('stars')) || 5;
    var picked = $$('.choice.is-active', form).map(function (b) { return b.textContent.trim(); });
    var text = String(fd.get('text') || '').trim() || '很棒的交换体验！';
    var me = state.me;

    s.status = 'done';
    s.myReview = { stars: rating, text: text, tags: picked, at: Date.now() };
    me.beans += 1;
    me.credit += 1;
    me.done += 1;
    me.reviews.unshift({
      by: u.name, stars: 5, skill: s.myTeach,
      text: me.name + ' 很会讲「' + s.myTeach + '」，一节课就上手了！'
    });

    save();
    closeModal();
    render();
    toast('交换完成 · 信用 +1 · 技能豆 +1 🫘');
  }

  /* ---------------- my skills ---------------- */

  function addTeach(form) {
    var fd = new FormData(form);
    var name = String(fd.get('name') || '').trim();
    if (!name) return;
    var dup = state.me.teach.some(function (t) { return normSkill(t.name) === normSkill(name); });
    if (dup) { toast('「' + name + '」已经在「我能教」里了'); return; }
    state.me.teach.push({ name: name, cat: String(fd.get('cat')), level: String(fd.get('level')), mode: String(fd.get('mode')) });
    save();
    render();
    toast('已添加：我能教「' + name + '」');
  }

  function addLearn(form) {
    var fd = new FormData(form);
    var name = String(fd.get('name') || '').trim();
    if (!name) return;
    var dup = state.me.learn.some(function (s) { return normSkill(s) === normSkill(name); });
    if (dup) { toast('「' + name + '」已经在「我想学」里了'); return; }
    state.me.learn.push(name);
    save();
    render();
    toast('已添加：我想学「' + name + '」');
  }

  /* ---------------- toast ---------------- */

  function toast(msg) {
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    toastRoot.appendChild(el);
    window.setTimeout(function () {
      el.classList.add('out');
      window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300);
    }, 2400);
  }

  /* ---------------- router & render ---------------- */

  function parseHash() {
    var raw = (location.hash || '#/match').replace(/^#\/?/, '');
    var parts = raw.split('/');
    return { name: parts[0] || 'match', param: parts[1] ? decodeURIComponent(parts[1]) : null };
  }

  function render(scrollTop) {
    var route = parseHash();
    var html;
    if (route.name === 'explore') html = viewExplore();
    else if (route.name === 'swaps') html = viewSwaps();
    else if (route.name === 'me') html = viewMe();
    else if (route.name === 'u') html = viewUser(route.param);
    else html = viewMatch();

    app.innerHTML = topbar(route) + '<main class="page">' + html + '</main>' + tabbar(route);

    if (route.name === 'explore') renderExploreGrid();
    if (scrollTop) window.scrollTo(0, 0);
    syncTopbar();
  }

  function syncTopbar() {
    var tb = document.getElementById('topbar');
    if (tb) tb.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  /* ---------------- events ---------------- */

  document.addEventListener('click', function (e) {
    var t = e.target instanceof Element ? e.target : e.target && e.target.parentElement;
    if (!t) return;

    if (t.classList && t.classList.contains('modal-overlay')) { closeModal(); return; }

    var choice = t.closest('[data-choice]');
    if (choice) {
      var group = choice.parentElement;
      if (group.hasAttribute('data-multi')) {
        choice.classList.toggle('is-active');
      } else {
        $$('.choice', group).forEach(function (b) { b.classList.remove('is-active'); });
        choice.classList.add('is-active');
      }
      return;
    }

    var star = t.closest('[data-star]');
    if (star) {
      var row = star.parentElement;
      var val = Number(star.getAttribute('data-star'));
      $$('button', row).forEach(function (b) {
        b.classList.toggle('is-on', Number(b.getAttribute('data-star')) <= val);
      });
      var input = star.closest('form').querySelector('input[name="stars"]');
      if (input) input.value = String(val);
      return;
    }

    var el = t.closest('[data-action]');
    if (!el) return;
    var action = el.getAttribute('data-action');

    if (action === 'close-modal') { closeModal(); return; }
    if (action === 'open-swap') { openSwapModal(el.getAttribute('data-user')); return; }
    if (action === 'swap-tab') { ui.swapTab = el.getAttribute('data-tab'); render(); return; }
    if (action === 'filter') { ui.cat = el.getAttribute('data-cat'); render(); return; }
    if (action === 'accept-swap') { acceptSwap(el.getAttribute('data-id')); return; }
    if (action === 'decline-swap') { declineSwap(el.getAttribute('data-id')); return; }
    if (action === 'review-swap') { openReviewModal(el.getAttribute('data-id')); return; }
    if (action === 'del-teach') { state.me.teach.splice(Number(el.getAttribute('data-i')), 1); save(); render(); toast('已移除'); return; }
    if (action === 'del-learn') { state.me.learn.splice(Number(el.getAttribute('data-i')), 1); save(); render(); toast('已移除'); return; }
    if (action === 'reset') {
      state = seed();
      save();
      ui = { query: '', cat: '全部', swapTab: 'all' };
      render();
      toast('已重置演示数据');
      return;
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (form.id === 'swap-form') { e.preventDefault(); submitSwap(form); }
    else if (form.id === 'review-form') { e.preventDefault(); submitReview(form); }
    else if (form.id === 'teach-form') { e.preventDefault(); addTeach(form); }
    else if (form.id === 'learn-form') { e.preventDefault(); addLearn(form); }
  });

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'explore-search') {
      ui.query = e.target.value;
      renderExploreGrid();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  window.addEventListener('hashchange', function () { closeModal(); render(true); });
  window.addEventListener('scroll', syncTopbar, { passive: true });

  /* ---------------- boot ---------------- */

  if (!location.hash) {
    try { history.replaceState(null, '', '#/match'); } catch (err) { /* ignore */ }
  }
  render(true);
})();
