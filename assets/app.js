// 本地关键词规则：与 scripts/parse_requirements.py 保持一致。
const KEYWORDS = {
  qa: ["答疑", "提问", "解题", "题目", "不会做", "课后疑问"],
  assessment: ["学情", "测评", "薄弱", "总结", "掌握情况", "学习情况", "错题"],
  enrollment: ["招生", "报名", "课程", "班型", "价格", "咨询课程", "顾问"],
  support: ["客服", "售后", "退换", "投诉", "常见问题", "规则", "门店咨询"],
};

const SCENES = {
  qa: {
    name: "智能答疑",
    scenario: "学生课后遇到题目，需要即时获得解题思路，而不是直接拿到答案。",
    tools: ["知识库检索", "题库匹配", "公式与步骤拆解"],
    prototype: "对话式答疑卡片：分步提示，引导学生自己推导。",
    demo: "我先判断这道题对应的知识点，再给你分步提示；你先说说卡在哪一步？"
  },
  assessment: {
    name: "学情测评",
    scenario: "定期汇总学生一段时间内的掌握情况，指出薄弱点和练习方向。",
    tools: ["错题记录汇总", "知识点归类", "阶段性报告生成"],
    prototype: "学情报告卡片：掌握情况、薄弱知识点与练习建议。",
    demo: "我把近期练习记录归类后，会给出掌握较好的部分、反复出错的知识点和下一阶段建议。"
  },
  enrollment: {
    name: "招生咨询",
    scenario: "家长咨询课程、班型、价格和报名流程，先获得准确一致的答复。",
    tools: ["课程资料检索", "常见问题答复", "线索记录与转交"],
    prototype: "咨询对话卡片：课程要点答复，线索转交顾问。",
    demo: "我可以先介绍课程安排和班型；需要确认名额或优惠时，会记录下来转给顾问跟进。"
  },
  support: {
    name: "客户客服",
    scenario: "常见问题先由系统自动答复，复杂或投诉类诉求再转人工。",
    tools: ["规则知识库", "工单记录", "人工转接"],
    prototype: "客服对话卡片：常见问题自动答复，复杂诉求转人工。",
    demo: "常见问题我按标准口径答复；涉及退款、投诉等特殊情况，我会记录诉求并转接人工。"
  }
};

const UNKNOWN = {
  name: "待人工访谈",
  scenario: "需求描述不够明确，先安排客户访谈，再判断具体场景。",
  tools: [],
  prototype: "先补全访谈记录，再确定原型方向。",
  demo: "目前信息不足，建议先和客户做一次访谈，把使用场景和目标确认清楚。"
};

const DEMO_TEXT = {
  qa: "学生课后有疑问找不到老师，希望有个随时能提问、给出解题思路的答疑入口",
  assessment: "家长经常来问孩子最近学得怎么样，能不能自动总结学习情况和薄弱点",
  enrollment: "招生季家长集中咨询课程安排、班型、价格和报名流程，人工接待忙不过来",
  support: "门店客服每天重复回答营业时间、退换货、活动规则等常见问题，想先由系统自动回复"
};

function classify(text) {
  const scores = {};
  const matched = {};
  for (const scene of Object.keys(KEYWORDS)) {
    const hits = KEYWORDS[scene].filter((w) => text.includes(w));
    if (hits.length) {
      scores[scene] = hits.length;
      matched[scene] = hits;
    }
  }
  const scenes = Object.keys(scores);
  if (!scenes.length) return { scene: "unknown", matched: [] };
  const best = scenes.sort((a, b) => scores[b] - scores[a])[0];
  return { scene: best, matched: matched[best] };
}

const $ = (id) => document.getElementById(id);
let current = UNKNOWN;

function render() {
  const text = $("requirement").value.trim();
  const { scene, matched } = classify(text);
  current = scene === "unknown" ? UNKNOWN : SCENES[scene];

  $("sceneTag").textContent = scene === "unknown" ? "待识别" : "已识别";
  $("sceneName").textContent = current.name;
  $("matched").textContent = matched.length ? "命中关键词：" + matched.join("、") : "未命中关键词，需进一步访谈。";

  $("planTitle").textContent = current.name;
  $("planScenario").textContent = current.scenario;
  $("planTools").innerHTML = current.tools.map((t) => `<span>${t}</span>`).join("");
  $("planPrototype").textContent = current.prototype;
  $("chatBot").textContent = current.demo;
}

function sendMessage() {
  const input = $("chatInput");
  const text = input.value.trim();
  if (!text) return;
  const chat = $("chat");
  const user = document.createElement("div");
  user.className = "msg user";
  user.style.alignSelf = "flex-end";
  user.style.background = "var(--blue-soft)";
  user.textContent = text;
  chat.insertBefore(user, $("chatInput").closest(".input-row"));
  const bot = document.createElement("div");
  bot.className = "msg bot";
  bot.textContent = current.demo;
  chat.insertBefore(bot, $("chatInput").closest(".input-row"));
  input.value = "";
}

$("requirement").addEventListener("input", render);
$("chatSend").addEventListener("click", sendMessage);
$("chatInput").addEventListener("keydown", (e) => { if (e.key === "Enter") sendMessage(); });

document.querySelectorAll(".chips button").forEach((btn) => {
  btn.addEventListener("click", () => {
    $("requirement").value = DEMO_TEXT[btn.dataset.demo];
    render();
  });
});

$("requirement").value = DEMO_TEXT.assessment;
render();
