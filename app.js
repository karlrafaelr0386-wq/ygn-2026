(() => {
  "use strict";

  const BASE_DIMENSIONS = [
    { key: "relationship", label: "关系性", weight: "25%" },
    { key: "plot", label: "剧情结构", weight: "20%" },
    { key: "characterArc", label: "角色塑造", weight: "20%" },
    { key: "atmosphere", label: "氛围演出", weight: "15%" },
    { key: "character", label: "人物设定", weight: "10%" },
    { key: "artWriting", label: "画风 / 文笔", weight: "10%" }
  ];

  const RADAR_SHORT_LABELS = {
    relationship: "关系性",
    plot: "剧情",
    characterArc: "塑造",
    atmosphere: "氛围",
    character: "人设",
    artWriting: "画风"
  };

  const XP_DIMENSIONS = [
    { key: "distortion", label: "扭曲度 / 重力", weight: "60%", cls: "xp-fill-distortion" },
    { key: "sweetness", label: "糖度", weight: "20%", cls: "xp-fill-sweetness" },
    { key: "pacing", label: "情感节奏", weight: "20%", cls: "xp-fill-pacing" }
  ];

  /* 九档 YGN 评分分段体系 */
  const SCORE_TIERS = [
    {
      id: "goat",
      label: "YGN GOAT",
      shortLabel: "GOAT",
      range: "104 – 110 分",
      en: "GREATEST OF ALL TIME · 104+",
      seal: "YGN GOAT",
      match: (s) => s >= 104
    },
    {
      id: "transcendent",
      label: "YGN 殿堂超格",
      shortLabel: "殿堂超格",
      range: "100 – 104 分",
      en: "HALL OF FAME · 100–104",
      seal: "YGN HALL OF FAME",
      match: (s) => s > 100 && s < 104
    },
    {
      id: "elite",
      label: "YGN 至臻甄选",
      shortLabel: "至臻甄选",
      range: "96 – 100 分",
      en: "CROWN SELECTION · 96–100",
      seal: "YGN CROWN PICK",
      match: (s) => s >= 96 && s <= 100
    },
    {
      id: "great",
      label: "YGN 强烈推荐",
      shortLabel: "强烈推荐",
      range: "90 – 96 分",
      en: "HIGHLY RECOMMENDED · 90+",
      seal: "YGN SCORE",
      match: (s) => s >= 90 && s < 96
    },
    {
      id: "good",
      label: "深印余韵",
      shortLabel: "深印余韵",
      range: "80 – 90 分",
      en: "MEMORABLE · 80–90",
      seal: "YGN SCORE",
      match: (s) => s >= 80 && s < 90
    },
    {
      id: "solid",
      label: "佳作留档",
      shortLabel: "佳作留档",
      range: "70 – 80 分",
      en: "NOTABLE · 70–80",
      seal: "YGN SCORE",
      match: (s) => s >= 70 && s < 80
    },
    {
      id: "pass",
      label: "及格一阅",
      shortLabel: "及格一阅",
      range: "60 – 70 分",
      en: "DECENT · 60–70",
      seal: "YGN SCORE",
      match: (s) => s >= 60 && s < 70
    },
    {
      id: "mixed",
      label: "瑕瑜互见",
      shortLabel: "瑕瑜互见",
      range: "40 – 60 分",
      en: "MIXED · 40–60",
      seal: "YGN SCORE",
      match: (s) => s >= 40 && s < 60
    },
    {
      id: "low",
      label: "劝退预警",
      shortLabel: "劝退预警",
      range: "40 分以下",
      en: "CAUTION · <40",
      seal: "YGN SCORE",
      match: (s) => s < 40
    }
  ];

  const SECTION_EN_MAP = {
    all: "COMPLETE ARCHIVE",
    manga: "MANGA COLLECTION",
    novel: "LIGHT NOVEL COLLECTION",
    anime: "ANIME COLLECTION",
    community: "COMMUNITY RECOMMENDATIONS · LIVE"
  };

  const SECTION_NAME_MAP = {
    manga: "漫画区",
    novel: "小说区",
    anime: "动漫区",
    community: "访客安利"
  };

  const SECTION_SHORT_MAP = {
    manga: "漫画",
    novel: "小说",
    anime: "动漫",
    other: "游戏·其他"
  };

  const REC_CATEGORIES = [
    { id: "manga", label: "漫画", en: "MANGA" },
    { id: "novel", label: "小说", en: "NOVEL" },
    { id: "anime", label: "动画", en: "ANIME" },
    { id: "other", label: "游戏·其他", en: "ARCHIVE" }
  ];

  const REC_CATEGORY_MAP = {
    manga: { label: "漫画", en: "MANGA" },
    novel: { label: "小说", en: "NOVEL" },
    anime: { label: "动画", en: "ANIME" },
    other: { label: "游戏·其他", en: "ARCHIVE" }
  };

  const PAGE_SIZE_OPTIONS = [5, 10, 15, 20, 30, "all"];
  const PAGE_SIZE_STORAGE_KEY = "ygn_2026_page_size";

  const state = {
    data: null,
    activeSection: "all",
    activeTier: "all",
    activeTag: "all",
    searchQuery: "",
    sortBy: "order",
    viewMode: "editorial",
    currentPage: 1,
    pageSize: 10
  };

  const recState = {
    items: [],
    loaded: false,
    loading: false,
    error: "",
    composerOpen: false,
    userToggledComposer: false,
    activeCategory: "all",
    activeTag: "all",
    sortBy: "latest",
    currentPage: 1,
    pageSize: 10,
    uploadedCoverData: "",
    uploadedCoverInfo: "",
    lastSubmitAt: 0,
    likedIds: new Set(),
    likingIds: new Set()
  };

  const LIKED_RECS_STORAGE_KEY = "ygn_2026_liked_recs";
  const ACTIVITY_LAST_SEEN_KEY = "ygn_2026_activity_last_seen";

  const activityState = {
    items: [],
    loaded: false,
    loading: false,
    error: "",
    open: false,
    filter: "all",
    unreadCount: 0,
    lastSeenAt: 0,
    toastTimer: null,
    latestToastItem: null
  };

  const REVIEW_COLLAPSED_HEIGHT = 316;
  const REVIEW_OVERFLOW_TOLERANCE = 68;

  const COMMENT_CONFIG = {
    supabaseUrl: "https://iawrmoeryzwcxskctuig.supabase.co",
    publishableKey: "sb_publishable_Rmd95h6XsH0zWwEmcNg7ag_IaMzA77o",
    guestbookThreadKey: "site:guestbook",
    nicknameStorageKey: "ygn_2026_comment_nickname",
    curatorSessionKey: "ygn_2026_curator_passcode",
    curatorName: "Yoroizuka",
    curatorAvatar: "./assets/avatar-yoroizuka.jpg",
    maxNameLen: 32,
    maxBodyLen: 1000,
    submitCooldownMs: 3000
  };

  let revealObserver = null;
  let reviewResizeTimer = null;

  const commentState = {
    client: null,
    counts: new Map(),
    threads: new Map(),
    loadedThreads: new Set(),
    loadingThreads: new Set(),
    threadErrors: new Map(),
    replyTargets: new Map(),
    lastSubmitAt: 0,
    curatorPasscode: "",
    curatorVerified: false,
    realtimeChannel: null,
    realtimeStatus: "connecting"
  };

  function escapeHtml(text) {
    return String(text ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatScore(num) {
    return Number(num || 0).toFixed(2);
  }

  function formatSignedScore(num) {
    const n = Number(num || 0);
    return n < 0 ? n.toFixed(2) : `+${n.toFixed(2)}`;
  }

  function getScoreTierObj(finalTotal) {
    const score = Number(finalTotal || 0);
    return SCORE_TIERS.find((t) => t.match(score)) || SCORE_TIERS[SCORE_TIERS.length - 1];
  }

  function getCustomTags(item) {
    return Array.isArray(item.tags) ? item.tags.filter(Boolean) : [];
  }

  function renderCustomTagsHtml(tags, compact = false) {
    if (!tags.length) return "";
    return tags
      .map((tag) => {
        const lower = String(tag).toLowerCase();
        const extraCls = lower === "bg" ? "is-bg" : lower === "gl" ? "is-gl" : "";
        return `<span class="custom-tag-pill ${extraCls} ${compact ? "is-compact" : ""}">${escapeHtml(tag)}</span>`;
      })
      .join("");
  }

  function renderSectionPillHtml(item) {
    const ids = Array.isArray(item.sectionIds) && item.sectionIds.length ? item.sectionIds : [item.sectionId];
    if (ids.length > 1) {
      const label = ids.map((id) => SECTION_SHORT_MAP[id] || id).join(" · ");
      return `<span class="section-pill is-dual" title="已同时阅读漫画与小说版本">${escapeHtml(label)}</span>`;
    }
    return `<span class="section-pill">${escapeHtml(item.sectionName)}</span>`;
  }

  /* ------------------------------------------------------------------------
     根据作品评分自动提炼风味印签（不侵入原始数据）
     ------------------------------------------------------------------------ */
  function deriveFlavorTags(item) {
    if (item.noDimensions) return [];
    const tags = [];
    const finalTotal = Number(item.finalTotal || 0);
    const xpTotal = Number(item.xpTotal || 0);
    const isXpBias = Boolean(item.xpBiasMode);
    const distortion = Number(item.xp?.distortion || 0);
    const sweetness = Number(item.xp?.sweetness || 0);
    const pacing = Number(item.xp?.pacing || 0);
    const art = Number(item.scores?.artWriting || 0);
    const atm = Number(item.scores?.atmosphere || 0);

    if (finalTotal >= 104) {
      tags.push({ text: "YGN GOAT", cls: "is-goat" });
    } else if (finalTotal > 100) {
      tags.push({ text: "超格殿堂", cls: "is-gold" });
    } else if (finalTotal >= 96) {
      tags.push({ text: "至臻甄选", cls: "is-elite" });
    }

    if (xpTotal < 0) {
      tags.push({ text: "负分雷区", cls: "is-negative" });
    } else if (isXpBias) {
      if (distortion >= 75) {
        tags.push({ text: "私心偏爱", cls: "is-gold" });
      }
    } else if (distortion >= 90) {
      tags.push({ text: "极端重力", cls: "is-gravity" });
    } else if (distortion >= 65) {
      tags.push({ text: "高张力胃痛", cls: "is-gravity" });
    } else if (distortion <= 20 && sweetness >= 85) {
      tags.push({ text: "零胃痛清甜", cls: "is-sweet" });
    }

    if (xpTotal >= 0) {
      if (!isXpBias && sweetness >= 80 && distortion >= 70) {
        tags.push({ text: "刀里藏糖", cls: "is-sweet" });
      } else if (sweetness >= 95) {
        tags.push({ text: "满糖暴击", cls: "is-sweet" });
      } else if (sweetness >= 85) {
        tags.push({ text: "高糖心动", cls: "is-sweet" });
      } else if (!isXpBias && distortion >= 70 && sweetness <= 30) {
        tags.push({ text: "暗黑致郁", cls: "is-gravity" });
      }
    }

    if (atm >= 100) {
      tags.push({ text: "满分氛围演出", cls: "is-gold" });
    } else if (art >= 94 && atm >= 92) {
      tags.push({ text: "顶级视觉空气感", cls: "" });
    } else if (pacing >= 95) {
      tags.push({ text: "绝佳叙事节奏", cls: "" });
    } else if (pacing >= 85) {
      tags.push({ text: "细腻情感节奏", cls: "" });
    }

    return tags.slice(0, 3);
  }

  /* ------------------------------------------------------------------------
     纯 SVG 六维水彩渐变雷达图（含顶点分值注记与柔光层）
     ------------------------------------------------------------------------ */
  function getFirstDimMeta(item) {
    if (item.firstDimMode === "score") {
      return {
        isStar: true,
        shortLabel: item.firstDimLabel || "特例",
        note: "* 第一维星号特例：本作不适用「关系性」与「日常感」，此处星号分值单纯用于综合打分计入 25% 权重。"
      };
    }
    if (item.dailyMode || item.firstDimMode === "daily") {
      return {
        isStar: true,
        shortLabel: item.firstDimLabel || "日常感",
        note: "* 第一维星号特例：原「关系性（25%）」维度替换为「日常感*」（非恋爱向作品亦可能单纯作为打分占位项使用）。"
      };
    }
    return { isStar: false, shortLabel: "关系性", note: "" };
  }

  function buildRadarSvg(scores, tierId, uid, firstDimMeta = null) {
    const cx = 148;
    const cy = 132;
    const maxR = 72;
    const levels = [0.25, 0.5, 0.75, 1];
    const count = BASE_DIMENSIONS.length;
    const gradId = `radarGrad-${uid}`;

    const getPoint = (index, ratio) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
      return {
        x: cx + Math.cos(angle) * maxR * ratio,
        y: cy + Math.sin(angle) * maxR * ratio
      };
    };

    let stopA = "rgba(118, 186, 212, 0.42)";
    let stopB = "rgba(212, 136, 153, 0.24)";
    let strokeColor = "#4289a1";
    let gridTint = "74, 143, 166";

    if (tierId === "goat") {
      stopA = "rgba(232, 182, 92, 0.48)";
      stopB = "rgba(142, 114, 214, 0.34)";
      strokeColor = "#8a5a18";
      gridTint = "174, 126, 62";
    } else if (tierId === "transcendent") {
      stopA = "rgba(218, 178, 102, 0.46)";
      stopB = "rgba(236, 176, 188, 0.28)";
      strokeColor = "#9e742e";
      gridTint = "180, 141, 76";
    } else if (tierId === "elite") {
      stopA = "rgba(188, 130, 172, 0.36)";
      stopB = "rgba(110, 178, 206, 0.34)";
      strokeColor = "#8d5879";
      gridTint = "146, 108, 148";
    }

    const gridPolygons = levels
      .map((ratio) => {
        const pts = BASE_DIMENSIONS.map((_, i) => {
          const p = getPoint(i, ratio);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        }).join(" ");
        return `<polygon points="${pts}" fill="${ratio === 1 ? "rgba(255,255,255,0.5)" : "none"}" stroke="rgba(${gridTint}, ${ratio === 1 ? "0.28" : "0.14"})" stroke-width="${ratio === 1 ? "1.1" : "0.8"}" />`;
      })
      .join("");

    const axisLines = BASE_DIMENSIONS.map((_, i) => {
      const p = getPoint(i, 1);
      return `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="rgba(${gridTint}, 0.16)" stroke-width="0.85" />`;
    }).join("");

    const dataPts = BASE_DIMENSIONS.map((dim, i) => {
      const raw = Math.max(0, Math.min(100, Number(scores[dim.key] || 0)));
      const p = getPoint(i, raw / 100);
      return { ...p, value: raw };
    });

    const dataPointsAttr = dataPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

    const dots = dataPts
      .map(
        (p) =>
          `<circle class="radar-dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.2" fill="#ffffff" stroke="${strokeColor}" stroke-width="1.75" />`
      )
      .join("");

    const labels = BASE_DIMENSIONS.map((dim, i) => {
      const p = getPoint(i, 1.24);
      const isStarFirst = Boolean(firstDimMeta && firstDimMeta.isStar) && dim.key === "relationship";
      const shortLabel = isStarFirst ? `${firstDimMeta.shortLabel}*` : (RADAR_SHORT_LABELS[dim.key] || dim.label);
      const val = Math.round(Number(scores[dim.key] || 0));
      const valDisplay = isStarFirst ? `${val}*` : String(val);
      let anchor = "middle";
      if (p.x < cx - 18) anchor = "end";
      else if (p.x > cx + 18) anchor = "start";
      const dyOffset = i === 0 ? -5 : i === 3 ? 11 : 4;
      return `
        <text x="${p.x.toFixed(1)}" y="${(p.y + dyOffset).toFixed(1)}" text-anchor="${anchor}" fill="#465a6e" font-size="11.5" font-family="Noto Serif SC, serif">
          ${escapeHtml(shortLabel)} <tspan fill="${strokeColor}" font-family="Cormorant Garamond, serif" font-weight="700" font-size="13">${escapeHtml(valDisplay)}</tspan>
        </text>
      `;
    }).join("");

    return `
      <svg class="radar-svg" viewBox="0 0 296 264" role="img" aria-label="六维基础评分雷达图">
        <defs>
          <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${stopA}" />
            <stop offset="100%" stop-color="${stopB}" />
          </linearGradient>
        </defs>
        ${gridPolygons}
        ${axisLines}
        <polygon class="radar-area" points="${dataPointsAttr}" fill="url(#${gradId})" stroke="${strokeColor}" stroke-width="1.9" stroke-linejoin="round" />
        ${dots}
        ${labels}
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     数据扁平化与筛选排序
     ------------------------------------------------------------------------ */
  function getAllItems() {
    const list = [];
    let globalOrder = 1;
    for (const sec of state.data.sections || []) {
      for (const item of sec.items || []) {
        const tierObj = getScoreTierObj(item.finalTotal);
        const sectionIds =
          Array.isArray(item.categories) && item.categories.length
            ? item.categories
            : [sec.id];
        const sectionName = sectionIds
          .map((id) => SECTION_NAME_MAP[id] || sec.name)
          .join(" · ");
        list.push({
          ...item,
          sectionId: sec.id,
          sectionIds,
          sectionName,
          globalOrder: globalOrder++,
          tierObj,
          customTags: getCustomTags(item)
        });
      }
    }
    return list;
  }

  function getSectionItems() {
    const all = getAllItems();
    return state.activeSection === "all"
      ? all
      : all.filter((item) => item.sectionIds.includes(state.activeSection));
  }

  function getFilteredSortedItems() {
    let list = getSectionItems();

    if (state.activeTier !== "all") {
      list = list.filter((item) => item.tierObj.id === state.activeTier);
    }

    if (state.activeTag !== "all") {
      list = list.filter((item) => item.customTags.includes(state.activeTag));
    }

    const q = state.searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((item) => {
        const hay = [
          item.title,
          item.originalTitle,
          item.author,
          item.lead,
          item.sectionName,
          item.tierObj.label,
          ...item.customTags
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      });
    }

    const copy = [...list];
    switch (state.sortBy) {
      case "finalDesc":
        copy.sort((a, b) => b.finalTotal - a.finalTotal || a.globalOrder - b.globalOrder);
        break;
      case "baseDesc":
        copy.sort((a, b) => (b.noDimensions ? b.finalTotal : b.baseTotal) - (a.noDimensions ? a.finalTotal : a.baseTotal) || b.finalTotal - a.finalTotal);
        break;
      case "distortionDesc":
        copy.sort((a, b) => (b.xp?.distortion || 0) - (a.xp?.distortion || 0) || b.finalTotal - a.finalTotal);
        break;
      case "sweetnessDesc":
        copy.sort((a, b) => (b.xp?.sweetness || 0) - (a.xp?.sweetness || 0) || b.finalTotal - a.finalTotal);
        break;
      case "order":
      default:
        copy.sort((a, b) => a.globalOrder - b.globalOrder);
        break;
    }
    return copy;
  }

  /* ------------------------------------------------------------------------
     渲染 Hero 四格展板、Top 3 荣誉展柜、八档图鉴与分区 Tabs
     ------------------------------------------------------------------------ */
  function renderHeroMetrics() {
    const all = getAllItems();
    const totalCount = all.length;
    const topScore = totalCount ? Math.max(...all.map((i) => i.finalTotal)) : 0;
    const avgScore = totalCount
      ? all.reduce((sum, i) => sum + Number(i.finalTotal || 0), 0) / totalCount
      : 0;
    const crownCount = all.filter((i) => Number(i.finalTotal) >= 96).length;

    const el = document.getElementById("heroMetrics");
    el.innerHTML = `
      <div class="metric-cell">
        <span class="metric-value">${totalCount}</span>
        <span class="metric-label">已收录作品</span>
        <span class="metric-en">ARCHIVED</span>
      </div>
      <div class="metric-cell is-gold">
        <span class="metric-value">${totalCount ? formatScore(topScore) : "—"}</span>
        <span class="metric-label">年度最高分</span>
        <span class="metric-en">PEAK SCORE</span>
      </div>
      <div class="metric-cell">
        <span class="metric-value">${totalCount ? formatScore(avgScore) : "—"}</span>
        <span class="metric-label">收录均分</span>
        <span class="metric-en">AVERAGE</span>
      </div>
      <div class="metric-cell is-sakura">
        <span class="metric-value">${crownCount}</span>
        <span class="metric-label">96+ 至臻殿堂</span>
        <span class="metric-en">CROWN PICKS</span>
      </div>
    `;
  }

  function renderHeroSpotlight() {
    const spotlightEl = document.getElementById("heroSpotlight");
    if (!spotlightEl) return;
    const all = getAllItems();
    if (!all.length) {
      spotlightEl.innerHTML = "";
      return;
    }

    const topThree = [...all]
      .sort((a, b) => b.finalTotal - a.finalTotal || b.baseTotal - a.baseTotal)
      .slice(0, 3);

    const medals = [
      { rank: "01", badge: "年度榜首", cls: "is-first" },
      { rank: "02", badge: "榜眼甄选", cls: "is-second" },
      { rank: "03", badge: "探花佳作", cls: "is-third" }
    ];

    spotlightEl.innerHTML = `
      <div class="spotlight-head">
        <span class="spotlight-rule" aria-hidden="true"></span>
        <span class="spotlight-label">2026 年度口碑前排 · TOP SPOTLIGHT</span>
        <span class="spotlight-rule" aria-hidden="true"></span>
      </div>
      <div class="spotlight-grid">
        ${topThree
          .map((item, i) => {
            const medal = medals[i] || medals[2];
            const tier = item.tierObj;
            return `
              <button
                class="spotlight-card tier-${tier.id} ${medal.cls}"
                type="button"
                data-jump-order="${item.globalOrder}"
                title="点击直达《${escapeHtml(item.title)}》完整评鉴"
              >
                <span class="spotlight-rank-num">${medal.rank}</span>
                <span class="spotlight-thumb-wrap">
                  <img src="${escapeHtml(item.cover)}" alt="${escapeHtml(item.title)} 封面" loading="lazy" />
                </span>
                <span class="spotlight-body">
                  <span class="spotlight-meta-top">
                    <span class="spotlight-medal">${medal.badge}</span>
                    ${renderCustomTagsHtml(item.customTags, true)}
                  </span>
                  <span class="spotlight-title">${escapeHtml(item.title)}</span>
                  <span class="spotlight-sub">
                    <span class="spotlight-tier-dot tier-dot-${tier.id}"></span>
                    <span>${escapeHtml(tier.shortLabel)}</span>
                    <span class="spotlight-author">· ${escapeHtml(item.author)}</span>
                  </span>
                </span>
                <span class="spotlight-score-col">
                  <span class="spotlight-score">${formatScore(item.finalTotal)}</span>
                  <span class="spotlight-score-unit">YGN</span>
                </span>
              </button>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderTierLegend() {
    const el = document.getElementById("tierLegendGrid");
    if (!el) return;
    el.innerHTML = SCORE_TIERS.map(
      (t) => `
        <div class="tier-legend-item tier-${t.id}">
          <span class="tier-legend-dot tier-dot-${t.id}"></span>
          <span class="tier-legend-name">${escapeHtml(t.label)}</span>
          <span class="tier-legend-range">${escapeHtml(t.range)}</span>
        </div>
      `
    ).join("");
  }

  function renderSectionTabs() {
    const all = getAllItems();
    const tabsEl = document.getElementById("sectionTabs");

    const tabs = [
      { id: "all", name: "全部作品", count: all.length },
      ...(state.data.sections || []).map((s) => ({
        id: s.id,
        name: s.name,
        count: all.filter((item) => item.sectionIds.includes(s.id)).length
      })),
      { id: "community", name: "访客安利", count: recState.items.length, isCommunity: true }
    ];

    tabsEl.innerHTML = tabs
      .map(
        (t) => `
          <button
            class="tab-btn ${t.isCommunity ? "is-community-tab" : ""} ${state.activeSection === t.id ? "is-active" : ""}"
            type="button"
            role="tab"
            aria-selected="${state.activeSection === t.id}"
            data-section="${escapeHtml(t.id)}"
          >
            <span>${escapeHtml(t.name)}</span>
            <span class="tab-count" ${t.isCommunity ? 'id="communityTabCount"' : ""}>${t.count}</span>
          </button>
        `
      )
      .join("");
  }

  function updateCommunityBadges() {
    const count = recState.items.length;
    const tabBadge = document.getElementById("communityTabCount");
    if (tabBadge) tabBadge.textContent = String(count);

    const heroBadge = document.getElementById("heroCommunityCount");
    if (heroBadge) {
      if (count > 0) {
        heroBadge.textContent = `${count} 部`;
        heroBadge.hidden = false;
      } else {
        heroBadge.textContent = "";
        heroBadge.hidden = true;
      }
    }
  }

  function renderTierFilterBar() {
    const barEl = document.getElementById("tierFilterBar");
    if (!barEl) return;
    const secItems = getSectionItems();
    if (!secItems.length) {
      barEl.innerHTML = "";
      barEl.hidden = true;
      return;
    }
    barEl.hidden = false;

    const tierCounts = new Map();
    const tagCounts = new Map();
    for (const item of secItems) {
      tierCounts.set(item.tierObj.id, (tierCounts.get(item.tierObj.id) || 0) + 1);
      for (const tag of item.customTags) {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      }
    }

    const tierPills = SCORE_TIERS.filter((t) => tierCounts.get(t.id) > 0)
      .map((t) => {
        const count = tierCounts.get(t.id);
        const active = state.activeTier === t.id;
        return `
          <button
            class="filter-pill tier-${t.id} ${active ? "is-active" : ""}"
            type="button"
            data-tier-filter="${t.id}"
          >
            <span class="filter-dot tier-dot-${t.id}"></span>
            <span>${escapeHtml(t.range.replace(" 分", ""))} ${escapeHtml(t.shortLabel)}</span>
            <span class="filter-count">${count}</span>
          </button>
        `;
      })
      .join("");

    const tagPills = Array.from(tagCounts.entries())
      .map(([tag, count]) => {
        const active = state.activeTag === tag;
        return `
          <button
            class="filter-pill is-tag-pill ${tag.toLowerCase() === "bg" ? "is-bg-filter" : tag.toLowerCase() === "gl" ? "is-gl-filter" : ""} ${active ? "is-active" : ""}"
            type="button"
            data-tag-filter="${escapeHtml(tag)}"
          >
            <span>标签 · ${escapeHtml(tag)}</span>
            <span class="filter-count">${count}</span>
          </button>
        `;
      })
      .join("");

    const hasActiveFilter =
      state.activeTier !== "all" || state.activeTag !== "all" || state.searchQuery.trim() !== "";

    barEl.innerHTML = `
      <div class="tier-filter-scroll">
        <button
          class="filter-pill is-all ${state.activeTier === "all" && state.activeTag === "all" ? "is-active" : ""}"
          type="button"
          data-tier-filter="all"
        >
          <span>全部段位</span>
          <span class="filter-count">${secItems.length}</span>
        </button>
        ${tierPills}
        ${tagPills ? `<span class="filter-divider" aria-hidden="true"></span>${tagPills}` : ""}
        ${
          hasActiveFilter
            ? `<button class="filter-reset-btn" type="button" data-reset-filters>重置筛选</button>`
            : ""
        }
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     渲染单张画册跨页作品卡（Magazine Spread Layout）
     ------------------------------------------------------------------------ */
  function formatReviewParagraphs(reviewText) {
    const blocks = String(reviewText || "")
      .split(/\n\s*\n/)
      .map((b) => b.trim())
      .filter(Boolean);

    const htmlParts = [];
    for (const block of blocks) {
      const lines = block
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      let i = 0;
      while (i < lines.length) {
        const line = lines[i];

        if (/^第[一二三四五六七八九十百]+乐章[——\-—：:].+$/.test(line)) {
          htmlParts.push(`<h3 class="review-movement-title">${escapeHtml(line)}</h3>`);
          i++;
          continue;
        }

        if (/^「[\s\S]+」$/.test(line)) {
          const quoteGroup = [];
          while (i < lines.length && /^「[\s\S]+」$/.test(lines[i])) {
            quoteGroup.push(lines[i]);
            i++;
          }
          if (quoteGroup.length === 1) {
            htmlParts.push(`<p class="review-quote-line">${escapeHtml(quoteGroup[0])}</p>`);
          } else {
            htmlParts.push(
              `<div class="review-quote-block">${quoteGroup
                .map((q) => `<p class="review-quote-item">${escapeHtml(q)}</p>`)
                .join("")}</div>`
            );
          }
          continue;
        }

        const isShortLineBreak = lines.length > 1;
        const cls = isShortLineBreak ? ' class="review-verse-line"' : "";
        htmlParts.push(`<p${cls}>${escapeHtml(line)}</p>`);
        i++;
      }
    }

    return htmlParts.join("");
  }

  function parseReviewMovements(reviewText) {
    const raw = String(reviewText || "").trim();
    if (!raw) return null;
    const lines = raw.split(/\r?\n/);
    const headingRe = /^第[一二三四五六七八九十百]+乐章[——\-—：:].+$/;
    const movements = [];
    const introLines = [];
    let current = null;

    for (const line of lines) {
      const trimmed = line.trim();
      if (headingRe.test(trimmed)) {
        if (current) movements.push(current);
        current = { title: trimmed, lines: [] };
      } else if (current) {
        current.lines.push(line);
      } else {
        introLines.push(line);
      }
    }
    if (current) movements.push(current);
    if (movements.length < 2) return null;

    const romans = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
    return {
      introHtml: introLines.join("\n").trim() ? formatReviewParagraphs(introLines.join("\n")) : "",
      movements: movements.map((m, idx) => ({
        num: romans[idx] || String(idx + 1).padStart(2, "0"),
        title: m.title,
        bodyHtml: formatReviewParagraphs(m.lines.join("\n"))
      }))
    };
  }

  function renderEditorialCard(item, idx, isFirstOnPage = idx === 0) {
    const no = String(idx + 1).padStart(2, "0");
    const tier = item.tierObj;
    const isGoat = tier.id === "goat";
    const isTranscendent = tier.id === "transcendent" || isGoat;
    const isElite = tier.id === "elite";
    const firstDimMeta = getFirstDimMeta(item);
    const isXpBias = Boolean(item.xpBiasMode);
    const isDistorted = !isXpBias && Number(item.xp?.distortion || 0) >= 85;
    const flavors = deriveFlavorTags(item);

    const reviewCharCount = String(item.review || "").replace(/\s+/g, "").length;
    const reviewBodyId = `review-body-${item.globalOrder}`;
    const movementData = parseReviewMovements(item.review);
    const paragraphs = movementData ? "" : formatReviewParagraphs(item.review);

    const baseBarsHtml = BASE_DIMENSIONS.map((dim) => {
      const val = Math.max(0, Math.min(100, Number(item.scores?.[dim.key] ?? 0)));
      const isStarFirst = firstDimMeta.isStar && dim.key === "relationship";
      const dimLabelHtml = isStarFirst
        ? `${escapeHtml(firstDimMeta.shortLabel)}<sup class="daily-star">*</sup>`
        : escapeHtml(dim.label);
      const dimValHtml = isStarFirst ? `${val}<span class="daily-star-inline">*</span>` : String(val);
      return `
        <div class="dim-row">
          <div class="dim-row-meta">
            <span>${dimLabelHtml}<span class="dim-weight">${dim.weight}</span></span>
            <span class="dim-row-val">${dimValHtml}</span>
          </div>
          <div class="dim-track">
            <div class="dim-fill" style="width: ${val}%"></div>
          </div>
        </div>
      `;
    }).join("");

    const isNoDim = Boolean(item.noDimensions);
    const xpTotalNum = Number(item.xpTotal || 0);
    const isNegXp = !isNoDim && xpTotalNum < 0;

    const xpBarsHtml = isNoDim ? "" : XP_DIMENSIONS.map((dim) => {
      const rawVal = Number(item.xp?.[dim.key] ?? 0);
      const isNegVal = rawVal < 0;
      const barPct = Math.min(100, Math.abs(rawVal));
      const isBiasFirst = isXpBias && dim.key === "distortion";
      const dimLabelHtml = isBiasFirst
        ? `偏好<sup class="daily-star">*</sup>`
        : escapeHtml(dim.label);
      const dimValHtml = isBiasFirst
        ? `${rawVal}<span class="daily-star-inline">*</span>`
        : String(rawVal);
      const fillCls = isNegVal ? "xp-fill-negative" : isBiasFirst ? "xp-fill-bias" : dim.cls;
      return `
        <div class="dim-row">
          <div class="dim-row-meta">
            <span>${dimLabelHtml}<span class="dim-weight">${dim.weight}</span></span>
            <span class="dim-row-val ${isNegVal ? "is-negative" : ""}">${dimValHtml}</span>
          </div>
          <div class="xp-track">
            <div class="xp-fill ${fillCls}" style="width: ${barPct}%"></div>
          </div>
        </div>
      `;
    }).join("");

    const flavorHtml = flavors.length
      ? `<div class="flavor-tags">${flavors
          .map((f) => `<span class="flavor-tag ${f.cls}">${escapeHtml(f.text)}</span>`)
          .join("")}</div>`
      : "";

    const spoilerHtml = item.spoilerNote
      ? `
        <div class="spoiler-block">
          <button class="spoiler-trigger" type="button" aria-expanded="false">
            <span class="spoiler-tag">剧透附言 · 含关键剧情展开，点击拆封</span>
            <span class="spoiler-state">展开</span>
          </button>
          <div class="spoiler-content" hidden>
            <p>${escapeHtml(item.spoilerNote)}</p>
          </div>
        </div>
      `
      : "";

    const artStampHtml = item.artStamp
      ? `
        <span class="art-stamp-combo ${item.artStampMascot ? "has-mascot" : ""}" aria-label="${escapeHtml(item.artStamp)}">
          ${
            item.artStampMascot
              ? `<img class="art-stamp-mascot" src="${escapeHtml(item.artStampMascot)}" alt="" aria-hidden="true" loading="lazy" />`
              : ""
          }
          <span class="art-stamp-bubble-wrap">
            ${
              item.artStampMascot
                ? `<svg class="art-stamp-tail" viewBox="0 0 22 18" fill="none" aria-hidden="true"><path d="M21 2 L2 14 L21 15 Z" fill="#133368" /></svg>`
                : ""
            }
            <span class="art-stamp-thunder">
              <svg class="art-stamp-bolt is-left" viewBox="0 0 24 28" fill="none" aria-hidden="true">
                <path d="M14.5 1.5L3.5 15.2H11.6L8.8 26.5L20.5 12.2H12.4L14.5 1.5Z" fill="url(#boltGrad-${item.globalOrder})" stroke="#ffffff" stroke-width="1" stroke-linejoin="round" />
                <defs>
                  <linearGradient id="boltGrad-${item.globalOrder}" x1="4" y1="2" x2="20" y2="26" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#9cf2ff" />
                    <stop offset="52%" stop-color="#2ea8f5" />
                    <stop offset="100%" stop-color="#4e59d9" />
                  </linearGradient>
                </defs>
              </svg>
              <span class="art-stamp-text" data-text="${escapeHtml(item.artStamp)}">${escapeHtml(item.artStamp)}</span>
              <svg class="art-stamp-bolt is-right" viewBox="0 0 20 24" fill="none" aria-hidden="true">
                <path d="M12.2 1.5L3.2 13H9.8L7.6 22.5L16.8 10.6H10.2L12.2 1.5Z" fill="#7ce6ff" stroke="#ffffff" stroke-width="0.85" stroke-linejoin="round" />
              </svg>
              <svg class="art-stamp-arc" viewBox="0 0 240 16" preserveAspectRatio="none" fill="none" aria-hidden="true">
                <path d="M2 11 L36 6 L48 12 L92 4 L112 11 L156 5 L178 12 L238 4" stroke="rgba(68, 190, 255, 0.85)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          </span>
        </span>
      `
      : "";

    const catalogStamp = isGoat
      ? "YGN GOAT · 104+"
      : isTranscendent
      ? "HALL OF FAME · 100+"
      : isElite
      ? `CROWN PICK · NO.${no}`
      : `ARCHIVE · NO.${no}`;

    return `
      <article
        class="work-card tier-${tier.id} ${isFirstOnPage ? "is-visible" : "reveal-pending"} ${isGoat ? "is-goat" : ""} ${isTranscendent ? "is-transcendent" : ""} ${isElite ? "is-elite" : ""} ${isDistorted ? "is-distorted" : ""}"
        data-work-order="${item.globalOrder}"
      >
        <div class="card-top-ribbon" aria-hidden="true"></div>
        <span class="card-frame-corner tl" aria-hidden="true"></span>
        <span class="card-frame-corner tr" aria-hidden="true"></span>
        <span class="card-frame-corner bl" aria-hidden="true"></span>
        <span class="card-frame-corner br" aria-hidden="true"></span>

        <!-- 上层跨页主体：左悬浮封面印章 | 右纯净长评 -->
        <div class="card-spread-main">
          <aside class="work-poster-col">
            <div class="cover-stage">
              <img class="cover-ambient" src="${escapeHtml(item.cover)}" alt="" aria-hidden="true" loading="lazy" />
              <div class="cover-mat">
                <div class="cover-shell" data-tilt-card data-cover="${escapeHtml(item.cover)}" data-caption="${escapeHtml(item.title)} — ${escapeHtml(item.author)}">
                  <img src="${escapeHtml(item.cover)}" alt="${escapeHtml(item.title)} 封面" loading="lazy" />
                  <span class="cover-sheen" aria-hidden="true"></span>
                  <span class="cover-index-badge">No. ${no}</span>
                  ${isGoat ? `<span class="cover-crown-tag is-goat-crown">YGN GOAT</span>` : isTranscendent ? `<span class="cover-crown-tag">100+ 殿堂</span>` : ""}
                  <span class="cover-zoom-hint">点击赏析大图</span>
                </div>
              </div>
            </div>

            <div class="score-seal">
              <div class="score-seal-brand">
                <span class="ygn-pill">${tier.seal}</span>
                <span class="ygn-curator-mini">by Yoroizuka</span>
              </div>
              <div class="score-seal-top">
                <div class="score-final-wrap">
                  <span class="score-final">${formatScore(item.finalTotal)}</span>
                  <span class="score-unit">分</span>
                </div>
                <span class="score-tier">${escapeHtml(tier.label)}</span>
              </div>
              <div class="score-range-note">${escapeHtml(tier.range)}段位</div>
              <div class="score-breakdown">
                ${
                  isNoDim
                    ? `
                <div class="score-break-item is-special-direct">
                  <span>特别评定</span>
                  <strong>无六维直评</strong>
                </div>
                    `
                    : `
                <div class="score-break-item">
                  <span>基础综合分</span>
                  <strong>${formatScore(item.baseTotal)}</strong>
                </div>
                <div class="score-break-item is-xp ${isNegXp ? "is-negative" : ""}">
                  <span>个人 XP 加成</span>
                  <strong>${formatSignedScore(item.xpTotal)}</strong>
                </div>
                    `
                }
              </div>
            </div>
          </aside>

          <div class="work-editorial">
            <div class="work-meta-row">
              <div class="work-meta-left">
                ${renderSectionPillHtml(item)}
                ${renderCustomTagsHtml(item.customTags)}
                <span class="author-tag">作者 · ${escapeHtml(item.author)}</span>
              </div>
              <span class="work-catalog-stamp">${catalogStamp}</span>
            </div>

            <div class="work-title-row">
              <h2 class="work-title">${escapeHtml(item.title)}</h2>
              ${artStampHtml}
            </div>
            ${item.originalTitle ? `<p class="work-original-title">${escapeHtml(item.originalTitle)}</p>` : ""}

            <blockquote class="work-lead">${escapeHtml(item.lead)}</blockquote>
            ${
              item.curatorMotto
                ? `<div class="curator-motto"><span class="curator-motto-tag">YGN 评分基准</span><span class="curator-motto-text">${escapeHtml(item.curatorMotto)}</span></div>`
                : ""
            }

            ${
              movementData
                ? `
            <div class="work-review has-movements">
              ${movementData.introHtml ? `<div class="movement-intro">${movementData.introHtml}</div>` : ""}
              <div class="movement-list">
                ${movementData.movements
                  .map((m, mIdx) => {
                    const panelId = `movement-panel-${item.globalOrder}-${mIdx}`;
                    return `
                      <div class="movement-item" data-movement-item data-movement-step="${mIdx + 1}">
                        <button
                          class="movement-trigger"
                          type="button"
                          aria-expanded="false"
                          aria-controls="${panelId}"
                        >
                          <span class="movement-num">${escapeHtml(m.num)}</span>
                          <span class="movement-heading">${escapeHtml(m.title)}</span>
                          <span class="movement-action">
                            <span class="movement-state">展开</span>
                            <span class="movement-chevron" aria-hidden="true"></span>
                          </span>
                        </button>
                        <div class="movement-panel" id="${panelId}" hidden>
                          <div class="movement-panel-inner">
                            ${m.bodyHtml}
                          </div>
                        </div>
                      </div>
                    `;
                  })
                  .join("")}
              </div>
            </div>
                `
                : `
            <div class="work-review" data-review-collapsible>
              <div class="work-review-body" id="${reviewBodyId}">
                ${paragraphs}
              </div>
              <div class="review-toggle-row" hidden>
                <button
                  class="review-toggle-btn"
                  type="button"
                  aria-expanded="false"
                  aria-controls="${reviewBodyId}"
                >
                  <span class="review-toggle-label">展开完整评语</span>
                  <span class="review-toggle-meta">约 ${reviewCharCount} 字</span>
                  <span class="review-toggle-chevron" aria-hidden="true"></span>
                </button>
              </div>
            </div>
                `
            }

            ${spoilerHtml}
          </div>
        </div>

        <!-- 下层跨页数据展板：六维基础剖析 + 个人 XP 倾向 -->
        ${
          isNoDim
            ? `
        <div class="card-analytics-strip is-no-dim">
          <div class="no-dimensions-panel">
            <span class="no-dim-badge">非娱乐向特别评定</span>
            <p class="no-dim-text">${escapeHtml(item.noDimensionsNote || "本作不属于常规娱乐向消费品，不作六维基础拆解与个人 XP 加成计算，由 Yoroizuka 直接授予最终评定分。")}</p>
          </div>
        </div>
            `
            : `
        <div class="card-analytics-strip">
          <div class="analytics-panel">
            <div class="analytics-head">
              <h3 class="analytics-title">六维基础评分剖析</h3>
              <span class="analytics-sub">${formatScore(item.baseTotal)} / 100</span>
            </div>
            <div class="base-analytics-body">
              <div class="radar-wrap">
                ${buildRadarSvg(item.scores || {}, tier.id, item.globalOrder, firstDimMeta)}
              </div>
              <div class="base-bars">
                ${baseBarsHtml}
              </div>
            </div>
            ${firstDimMeta.isStar ? `<p class="daily-mode-note">${escapeHtml(firstDimMeta.note)}</p>` : ""}
          </div>

          <div class="analytics-panel is-xp-panel">
            <div class="analytics-head">
              <h3 class="analytics-title">个人 XP 审美倾向</h3>
              <span class="analytics-sub ${isNegXp ? "is-negative" : ""}">${formatSignedScore(item.xpTotal)}</span>
            </div>
            <div class="xp-bars">
              ${xpBarsHtml}
            </div>
            ${flavorHtml}
            ${isXpBias ? `<p class="daily-mode-note">* 个人偏爱特例：原「扭曲度 / 重力（60%）」替换为「偏好*」计分。</p>` : ""}
          </div>
        </div>
            `
        }
        <!-- 作品独立实时评论区（免登录 Supabase 实时同步） -->
        <div
          class="work-comments-block"
          id="work-comments-${item.globalOrder}"
          data-comment-thread="${escapeHtml(getWorkThreadKey(item.title))}"
          data-work-title="${escapeHtml(item.title)}"
        >
          <button
            class="comments-trigger"
            type="button"
            aria-expanded="false"
            aria-controls="work-comments-panel-${item.globalOrder}"
          >
            <span class="comments-trigger-left">
              <svg class="comments-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M3.2 4.6C3.2 3.7 3.9 3 4.8 3H15.2C16.1 3 16.8 3.7 16.8 4.6V12.6C16.8 13.5 16.1 14.2 15.2 14.2H9.2L5.2 17.1V14.2H4.8C3.9 14.2 3.2 13.5 3.2 12.6V4.6Z" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" />
                <line x1="6.4" y1="7.2" x2="13.6" y2="7.2" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" />
                <line x1="6.4" y1="10.2" x2="11.4" y2="10.2" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" />
              </svg>
              <span class="comments-trigger-title">作品评论区 · 聊聊《${escapeHtml(item.title)}》</span>
              <span class="comments-live-count" ${(commentState.counts.get(getWorkThreadKey(item.title)) || 0) > 0 ? "" : "hidden"}>${(commentState.counts.get(getWorkThreadKey(item.title)) || 0) > 0 ? `${commentState.counts.get(getWorkThreadKey(item.title))} 条评论` : ""}</span>
            </span>
            <span class="comments-trigger-right">
              <span class="comments-sync-pill">免登录实时评论</span>
              <span class="comments-state">展开评论</span>
              <span class="comments-chevron" aria-hidden="true"></span>
            </span>
          </button>
          <div class="comments-panel" id="work-comments-panel-${item.globalOrder}" hidden>
            <div class="comments-panel-bar">
              <span class="comments-panel-tip">无需登录账号，填个昵称就能实时发表评论与楼中楼回复</span>
              <div class="comments-panel-actions">
                <button class="comments-mini-btn" type="button" data-refresh-comment>刷新评论</button>
                <button class="comments-mini-btn is-curator-mini" type="button" data-open-curator-modal>${commentState.curatorVerified ? "主编已认证" : "主编认证"}</button>
              </div>
            </div>
            <div class="ygn-comments-mount" data-comment-thread="${escapeHtml(getWorkThreadKey(item.title))}"></div>
          </div>
        </div>
      </article>
    `;
  }

  /* ------------------------------------------------------------------------
     渲染目录榜单行（Index View，支持点击直达画册长评）
     ------------------------------------------------------------------------ */
  function renderIndexRow(item, idx) {
    const no = String(idx + 1).padStart(2, "0");
    const tier = item.tierObj;
    const isGoat = tier.id === "goat";
    const isTranscendent = tier.id === "transcendent" || isGoat;
    const isElite = tier.id === "elite";
    const isNoDim = Boolean(item.noDimensions);
    const firstDimMeta = getFirstDimMeta(item);
    const isXpBias = Boolean(item.xpBiasMode);
    const distortion = Number(item.xp?.distortion ?? 0);
    const sweetness = Number(item.xp?.sweetness ?? 0);
    const scorePct = Math.min(100, (Number(item.finalTotal || 0) / 110) * 100).toFixed(1);
    const firstDimPill = firstDimMeta.isStar
      ? `${firstDimMeta.shortLabel}* ${item.scores?.relationship ?? 0}*`
      : `关系性 ${item.scores?.relationship ?? 0}`;
    const xpFirstPill = isXpBias
      ? `偏好* ${distortion}*`
      : `扭曲度 ${distortion}`;
    const indexMiniMetricsHtml = isNoDim
      ? `<span class="index-mini-pill">非娱乐向直评 · 无六维拆解</span>`
      : `
            <span class="index-mini-pill">${escapeHtml(firstDimPill)}</span>
            <span class="index-mini-pill">${escapeHtml(xpFirstPill)}</span>
            <span class="index-mini-pill">糖度 ${sweetness}</span>
      `;
    const indexSubScoresHtml = isNoDim
      ? `特别评定 · 独立文学直给`
      : `基础 ${formatScore(item.baseTotal)} · XP ${formatSignedScore(item.xpTotal)}`;

    return `
      <article class="index-row tier-${tier.id} ${isGoat ? "is-goat" : ""} ${isTranscendent ? "is-transcendent" : ""} ${isElite ? "is-elite" : ""}" data-jump-order="${item.globalOrder}">
        <div class="index-rank">${no}</div>
        <img
          class="index-thumb"
          src="${escapeHtml(item.cover)}"
          alt="${escapeHtml(item.title)} 封面"
          data-cover="${escapeHtml(item.cover)}"
          data-caption="${escapeHtml(item.title)} — ${escapeHtml(item.author)}"
          loading="lazy"
        />
        <div class="index-info">
          <div class="index-title-line">
            ${renderSectionPillHtml(item)}
            ${renderCustomTagsHtml(item.customTags, true)}
            <h3 class="index-title">${escapeHtml(item.title)}</h3>
            ${item.artStamp ? `<span class="index-art-stamp">${escapeHtml(item.artStamp)}</span>` : ""}
            <span class="index-author">${escapeHtml(item.author)}</span>
          </div>
          <p class="index-lead">${escapeHtml(item.lead)}</p>
          <div class="index-mini-metrics">
            <span class="index-tier-pill tier-${tier.id}">
              <span class="tier-dot-inline tier-dot-${tier.id}"></span>
              ${escapeHtml(tier.label)}
            </span>
            ${indexMiniMetricsHtml}
            <span class="index-jump-hint">点击展开完整评鉴 →</span>
          </div>
        </div>
        <div class="index-scores">
          <span class="index-ygn-tag">${tier.seal}</span>
          <div class="index-final">${formatScore(item.finalTotal)}</div>
          <div class="index-score-bar"><span style="width: ${scorePct}%"></span></div>
          <div class="index-sub-scores">${indexSubScoresHtml}</div>
        </div>
      </article>
    `;
  }

  /* ------------------------------------------------------------------------
     渲染侧滑速览目录抽屉
     ------------------------------------------------------------------------ */
  function renderTocList(items) {
    const listEl = document.getElementById("tocList");
    if (!listEl) return;
    const all = items && items.length ? items : getAllItems();
    if (!all.length) {
      listEl.innerHTML = `<p class="toc-empty">暂无匹配收录作品</p>`;
      return;
    }
    listEl.innerHTML = all
      .map((item, idx) => {
        const no = String(idx + 1).padStart(2, "0");
        const tier = item.tierObj;
        return `
          <button class="toc-item tier-${tier.id}" type="button" data-jump-order="${item.globalOrder}">
            <span class="toc-item-no">${no}</span>
            <span class="toc-item-info">
              <span class="toc-item-title-row">
                <span class="toc-item-title">${escapeHtml(item.title)}</span>
                ${renderCustomTagsHtml(item.customTags, true)}
              </span>
              <span class="toc-item-meta">
                <span class="tier-dot-inline tier-dot-${tier.id}"></span>
                <span>${escapeHtml(tier.shortLabel)} · ${escapeHtml(item.author)}</span>
              </span>
            </span>
            <span class="toc-item-score">${formatScore(item.finalTotal)}</span>
          </button>
        `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     空状态留白画卷（区分空分区与空筛选结果）
     ------------------------------------------------------------------------ */
  function renderEmptyState(sectionName, isFilterEmpty = false) {
    if (isFilterEmpty) {
      return `
        <div class="empty-state">
          <h3 class="empty-state-title">没有找到符合当前筛选条件的作品</h3>
          <p class="empty-state-desc">试着切换其他评分段位或清空搜索关键词再看看吧。</p>
          <button class="empty-reset-btn" type="button" data-reset-filters>显示全部作品</button>
        </div>
      `;
    }
    return `
      <div class="empty-state">
        <svg class="empty-state-svg" viewBox="0 0 220 90" fill="none" aria-hidden="true">
          <path d="M10 38 C70 50, 148 52, 210 32" stroke="rgba(74, 118, 142, 0.24)" stroke-width="0.9" />
          <path d="M18 52 C82 62, 152 60, 204 46" stroke="rgba(196, 134, 148, 0.22)" stroke-width="0.8" />
          <g transform="translate(86, 18)">
            <path d="M16 20 C22 10, 32 7, 42 10 C35 14, 30 19, 26 26 C21 29, 12 31, 4 29 C10 26, 13 24, 16 20 Z" fill="rgba(132, 192, 214, 0.36)" stroke="#4A8FA6" stroke-width="1.15" stroke-linejoin="round" />
            <path d="M18 18 C11 10, 4 5, 0 2 C5 10, 9 16, 14 21" fill="rgba(168, 214, 228, 0.44)" stroke="#4A8FA6" stroke-width="1.05" stroke-linecap="round" />
          </g>
          <path d="M46 28 C49 24, 54 25, 55 29 C51 31, 48 31, 46 28 Z" fill="rgba(232, 160, 176, 0.52)" />
          <path d="M158 60 C161 56, 166 57, 167 61 C163 63, 160 63, 158 60 Z" fill="rgba(232, 160, 176, 0.46)" />
          <line x1="24" y1="78" x2="196" y2="78" stroke="rgba(74, 143, 166, 0.24)" stroke-width="1" stroke-dasharray="3 4" />
        </svg>
        <h3 class="empty-state-title">${escapeHtml(sectionName)} · 静候落樱与收录</h3>
        <p class="empty-state-desc">这一页的画纸尚且留白，待下一部令人心动的作品缓缓落笔。</p>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     长评语智能折叠
     ------------------------------------------------------------------------ */
  function setupReviewCollapsibles() {
    const reviews = document.querySelectorAll(".work-review[data-review-collapsible]");
    reviews.forEach((reviewEl) => {
      const bodyEl = reviewEl.querySelector(".work-review-body");
      const toggleRow = reviewEl.querySelector(".review-toggle-row");
      const toggleBtn = reviewEl.querySelector(".review-toggle-btn");
      const labelEl = reviewEl.querySelector(".review-toggle-label");
      if (!bodyEl || !toggleRow || !toggleBtn) return;

      const wasExpanded = reviewEl.classList.contains("is-expanded");

      const prevTransition = bodyEl.style.transition;
      bodyEl.style.transition = "none";
      bodyEl.style.maxHeight = "none";
      const fullHeight = bodyEl.scrollHeight;

      if (fullHeight <= REVIEW_COLLAPSED_HEIGHT + REVIEW_OVERFLOW_TOLERANCE) {
        reviewEl.classList.remove("is-collapsible", "is-collapsed", "is-expanded");
        toggleRow.hidden = true;
        toggleBtn.setAttribute("aria-expanded", "false");
        bodyEl.style.maxHeight = "";
      } else {
        reviewEl.classList.add("is-collapsible");
        toggleRow.hidden = false;
        if (wasExpanded) {
          reviewEl.classList.remove("is-collapsed");
          reviewEl.classList.add("is-expanded");
          toggleBtn.setAttribute("aria-expanded", "true");
          if (labelEl) labelEl.textContent = "收起评语";
          bodyEl.style.maxHeight = "none";
        } else {
          reviewEl.classList.add("is-collapsed");
          reviewEl.classList.remove("is-expanded");
          toggleBtn.setAttribute("aria-expanded", "false");
          if (labelEl) labelEl.textContent = "展开完整评语";
          bodyEl.style.maxHeight = `${REVIEW_COLLAPSED_HEIGHT}px`;
        }
      }

      void bodyEl.offsetHeight;
      bodyEl.style.transition = prevTransition;
    });
  }

  function toggleReviewCollapse(toggleBtn) {
    const reviewEl = toggleBtn.closest(".work-review");
    const bodyEl = reviewEl?.querySelector(".work-review-body");
    const labelEl = toggleBtn.querySelector(".review-toggle-label");
    if (!reviewEl || !bodyEl) return;

    const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!isExpanded) {
      const targetHeight = bodyEl.scrollHeight;
      reviewEl.classList.remove("is-collapsed");
      reviewEl.classList.add("is-expanded");
      toggleBtn.setAttribute("aria-expanded", "true");
      if (labelEl) labelEl.textContent = "收起评语";

      if (reducedMotion) {
        bodyEl.style.maxHeight = "none";
        return;
      }

      bodyEl.style.maxHeight = `${targetHeight}px`;
      let settled = false;
      const finishExpand = () => {
        if (settled) return;
        settled = true;
        if (reviewEl.classList.contains("is-expanded")) {
          bodyEl.style.maxHeight = "none";
        }
      };
      bodyEl.addEventListener("transitionend", finishExpand, { once: true });
      setTimeout(finishExpand, 460);
    } else {
      const cardEl = reviewEl.closest(".work-card");
      if (reducedMotion) {
        reviewEl.classList.remove("is-expanded");
        reviewEl.classList.add("is-collapsed");
        toggleBtn.setAttribute("aria-expanded", "false");
        if (labelEl) labelEl.textContent = "展开完整评语";
        bodyEl.style.maxHeight = `${REVIEW_COLLAPSED_HEIGHT}px`;
      } else {
        bodyEl.style.maxHeight = `${bodyEl.scrollHeight}px`;
        void bodyEl.offsetHeight;
        reviewEl.classList.remove("is-expanded");
        reviewEl.classList.add("is-collapsed");
        toggleBtn.setAttribute("aria-expanded", "false");
        if (labelEl) labelEl.textContent = "展开完整评语";
        bodyEl.style.maxHeight = `${REVIEW_COLLAPSED_HEIGHT}px`;
      }

      if (cardEl) {
        const rect = cardEl.getBoundingClientRect();
        if (rect.top < 78) {
          const targetTop = Math.max(0, window.scrollY + rect.top - 92);
          window.scrollTo({ top: targetTop, behavior: reducedMotion ? "auto" : "smooth" });
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     封面微妙 3D 视差倾斜 + 玻璃扫光（仅桌面精细指针启用）
     ------------------------------------------------------------------------ */
  function attachCoverTilt() {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    const shells = document.querySelectorAll(".cover-shell[data-tilt-card]");
    shells.forEach((shell) => {
      const sheen = shell.querySelector(".cover-sheen");
      shell.addEventListener("pointermove", (e) => {
        const rect = shell.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 7.5;
        const ry = (px - 0.5) * 7.5;
        shell.style.transform = `perspective(760px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(2px)`;
        if (sheen) {
          sheen.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
          sheen.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        }
      });

      shell.addEventListener("pointerleave", () => {
        shell.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     滚动浮现观察器（Scroll Reveal）
     ------------------------------------------------------------------------ */
  function attachRevealObserver() {
    if (revealObserver) {
      revealObserver.disconnect();
    }
    const cards = document.querySelectorAll(".work-card.reveal-pending");
    if (!cards.length) return;

    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cards.forEach((c) => {
        c.classList.remove("reveal-pending");
        c.classList.add("is-visible");
      });
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("reveal-pending");
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px -16px 0px" }
    );

    cards.forEach((c) => revealObserver.observe(c));
  }

  /* ------------------------------------------------------------------------
     分页计算与精装分页控件（支持每页 5 / 10 / 15 / 20 / 30 / 全部）
     ------------------------------------------------------------------------ */
  function loadSavedPageSize() {
    try {
      const saved = localStorage.getItem(PAGE_SIZE_STORAGE_KEY);
      if (saved === "all") {
        state.pageSize = "all";
        recState.pageSize = "all";
      } else {
        const num = Number(saved);
        if (PAGE_SIZE_OPTIONS.includes(num)) {
          state.pageSize = num;
          recState.pageSize = num;
        }
      }
    } catch (_) {}
  }

  function savePageSize(val) {
    try {
      localStorage.setItem(PAGE_SIZE_STORAGE_KEY, String(val));
    } catch (_) {}
  }

  function paginateList(items, pageSize, currentPage) {
    const totalItems = items.length;
    if (pageSize === "all" || !Number(pageSize) || Number(pageSize) <= 0) {
      return {
        pageItems: items,
        totalItems,
        totalPages: 1,
        safePage: 1,
        startIdx: 0,
        endIdx: totalItems
      };
    }
    const perPage = Number(pageSize);
    const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
    const safePage = Math.max(1, Math.min(totalPages, Number(currentPage) || 1));
    const startIdx = (safePage - 1) * perPage;
    const endIdx = Math.min(totalItems, startIdx + perPage);
    return {
      pageItems: items.slice(startIdx, endIdx),
      totalItems,
      totalPages,
      safePage,
      startIdx,
      endIdx
    };
  }

  function buildPageNumbers(safePage, totalPages) {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = [1];
    const left = Math.max(2, safePage - 1);
    const right = Math.min(totalPages - 1, safePage + 1);
    if (left > 2) pages.push("ellipsis");
    for (let p = left; p <= right; p++) pages.push(p);
    if (right < totalPages - 1) pages.push("ellipsis");
    pages.push(totalPages);
    return pages;
  }

  function renderPageSizeSelectHtml(currentSize, scope = "works") {
    const opts = PAGE_SIZE_OPTIONS.map((opt) => {
      const val = String(opt);
      const label = opt === "all" ? "全部显示" : `${opt} 部`;
      const selected = String(currentSize) === val ? "selected" : "";
      return `<option value="${val}" ${selected}>${label}</option>`;
    }).join("");

    return `
      <label class="page-size-wrap" title="选择每页显示的作品数量">
        <span class="page-size-label">每页</span>
        <select class="page-size-select" data-page-size-select="${scope}" aria-label="每页显示数量">
          ${opts}
        </select>
      </label>
    `;
  }

  function renderMiniPagerHtml(meta, scope = "works") {
    if (meta.totalPages <= 1) return "";
    return `
      <div class="stage-pager-mini" role="navigation" aria-label="快速翻页">
        <button
          class="mini-page-btn"
          type="button"
          data-goto-page="${meta.safePage - 1}"
          data-page-scope="${scope}"
          ${meta.safePage <= 1 ? "disabled" : ""}
          aria-label="上一页"
        >‹</button>
        <span class="mini-page-indicator">${meta.safePage} / ${meta.totalPages}</span>
        <button
          class="mini-page-btn"
          type="button"
          data-goto-page="${meta.safePage + 1}"
          data-page-scope="${scope}"
          ${meta.safePage >= meta.totalPages ? "disabled" : ""}
          aria-label="下一页"
        >›</button>
      </div>
    `;
  }

  function renderPaginationBarHtml(meta, pageSize, scope = "works") {
    if (meta.totalItems <= 5 && meta.totalPages <= 1) return "";
    const tokens = buildPageNumbers(meta.safePage, meta.totalPages);
    const rangeText =
      meta.totalItems > 0
        ? `第 ${meta.startIdx + 1}–${meta.endIdx} 部 · 共 ${meta.totalItems} 部`
        : "共 0 部";

    const buttonsHtml =
      meta.totalPages > 1
        ? `
      <div class="pagination-pages" role="navigation" aria-label="页码导航">
        <button
          class="page-btn is-nav"
          type="button"
          data-goto-page="${meta.safePage - 1}"
          data-page-scope="${scope}"
          ${meta.safePage <= 1 ? "disabled" : ""}
        >上一页</button>
        ${tokens
          .map((tok) =>
            tok === "ellipsis"
              ? `<span class="page-ellipsis" aria-hidden="true">…</span>`
              : `<button
                  class="page-btn ${tok === meta.safePage ? "is-active" : ""}"
                  type="button"
                  data-goto-page="${tok}"
                  data-page-scope="${scope}"
                  ${tok === meta.safePage ? 'aria-current="page"' : ""}
                >${tok}</button>`
          )
          .join("")}
        <button
          class="page-btn is-nav"
          type="button"
          data-goto-page="${meta.safePage + 1}"
          data-page-scope="${scope}"
          ${meta.safePage >= meta.totalPages ? "disabled" : ""}
        >下一页</button>
      </div>
        `
        : "";

    return `
      <div class="pagination-bar" data-pagination-scope="${scope}">
        <span class="pagination-summary">
          <strong>第 ${meta.safePage} / ${meta.totalPages} 页</strong>
          <span class="pagination-range">${rangeText}</span>
        </span>
        ${buttonsHtml}
        <div class="pagination-size-box">
          ${renderPageSizeSelectHtml(pageSize, scope)}
        </div>
      </div>
    `;
  }

  function handlePageChange(scope, targetPage, shouldScroll = true) {
    const pageNum = Math.max(1, Number(targetPage) || 1);
    if (scope === "community") {
      recState.currentPage = pageNum;
      renderCommunityStageMeta();
      renderCommunityListOnly();
    } else {
      state.currentPage = pageNum;
      renderWorks();
    }
    if (shouldScroll) {
      requestAnimationFrame(() => {
        const anchor = document.getElementById("stageMeta") || document.querySelector(".main-stage");
        anchor?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  function handlePageSizeChange(scope, rawVal) {
    const nextVal = rawVal === "all" ? "all" : Number(rawVal) || 10;
    state.pageSize = nextVal;
    recState.pageSize = nextVal;
    savePageSize(nextVal);
    if (scope === "community") {
      recState.currentPage = 1;
      renderCommunityStageMeta();
      renderCommunityListOnly();
    } else {
      state.currentPage = 1;
      renderWorks();
    }
  }

  /* ------------------------------------------------------------------------
     通用定位直达（Spotlight / 目录榜单 / 速览抽屉 / 实时动态共用，自动切换至所在页）
     ------------------------------------------------------------------------ */
  function jumpToWork(globalOrder, opts = {}) {
    closeTocDrawer();
    closeActivityPopover();
    const orderNum = Number(globalOrder);
    let currentItems = state.activeSection === "community" ? [] : getFilteredSortedItems();
    let targetIdx = currentItems.findIndex((i) => i.globalOrder === orderNum);

    if (targetIdx < 0) {
      state.activeSection = "all";
      state.activeTier = "all";
      state.activeTag = "all";
      state.searchQuery = "";
      const searchInput = document.getElementById("searchInput");
      const searchClear = document.getElementById("searchClear");
      if (searchInput) searchInput.value = "";
      if (searchClear) searchClear.hidden = true;
      renderSectionTabs();
      currentItems = getFilteredSortedItems();
      targetIdx = currentItems.findIndex((i) => i.globalOrder === orderNum);
    }

    if (targetIdx >= 0 && state.pageSize !== "all") {
      state.currentPage = Math.floor(targetIdx / Number(state.pageSize)) + 1;
    } else {
      state.currentPage = 1;
    }

    if (state.viewMode !== "editorial") {
      setViewMode("editorial");
    } else {
      renderWorks();
    }

    requestAnimationFrame(() => {
      const targetCard = document.querySelector(`.work-card[data-work-order="${orderNum}"]`);
      if (targetCard) {
        targetCard.classList.remove("reveal-pending");
        targetCard.classList.add("is-visible", "is-highlighted");
        if (opts.openComments) {
          const trigger = targetCard.querySelector(".comments-trigger");
          if (trigger && trigger.getAttribute("aria-expanded") !== "true") {
            trigger.click();
          }
          const block = targetCard.querySelector(".work-comments-block");
          (block || targetCard).scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        setTimeout(() => targetCard.classList.remove("is-highlighted"), 1600);
      }
    });
  }

  function resetAllFilters() {
    if (state.activeSection === "community") {
      recState.activeCategory = "all";
      recState.activeTag = "all";
      recState.currentPage = 1;
      state.searchQuery = "";
      const searchInput = document.getElementById("searchInput");
      const searchClear = document.getElementById("searchClear");
      if (searchInput) searchInput.value = "";
      if (searchClear) searchClear.hidden = true;
      renderCommunityStageMeta();
      renderCommunityFilterBar();
      renderCommunityListOnly();
      return;
    }
    state.activeTier = "all";
    state.activeTag = "all";
    state.currentPage = 1;
    state.searchQuery = "";
    const searchInput = document.getElementById("searchInput");
    const searchClear = document.getElementById("searchClear");
    if (searchInput) searchInput.value = "";
    if (searchClear) searchClear.hidden = true;
    renderWorks();
  }

  /* ------------------------------------------------------------------------
     主渲染入口
     ------------------------------------------------------------------------ */
  function renderWorks() {
    const dockEl = document.querySelector(".control-dock");
    if (dockEl) {
      dockEl.classList.toggle("is-community-mode", state.activeSection === "community");
    }

    if (state.activeSection === "community") {
      renderCommunityStage();
      return;
    }

    const secItems = getSectionItems();
    const items = getFilteredSortedItems();
    const pageMeta = paginateList(items, state.pageSize, state.currentPage);
    state.currentPage = pageMeta.safePage;

    const container = document.getElementById("worksContainer");
    const stageMeta = document.getElementById("stageMeta");

    const currentSectionName =
      state.activeSection === "all"
        ? "全部收录作品"
        : (state.data.sections || []).find((s) => s.id === state.activeSection)?.name || "作品列表";
    const sectionEn = SECTION_EN_MAP[state.activeSection] || "ARCHIVE";

    const isFiltered =
      state.activeTier !== "all" || state.activeTag !== "all" || state.searchQuery.trim() !== "";
    const countLabel =
      pageMeta.totalPages > 1
        ? `第 ${pageMeta.startIdx + 1}–${pageMeta.endIdx} 部 / 共 ${items.length} 部`
        : isFiltered
        ? `筛出 ${items.length} / ${secItems.length} 部作品`
        : `共收录 ${items.length} 部作品`;

    stageMeta.innerHTML = `
      <div class="stage-heading-wrap">
        <h2 class="stage-heading">${escapeHtml(currentSectionName)}</h2>
        <span class="stage-heading-en">${escapeHtml(sectionEn)}</span>
      </div>
      <div class="stage-meta-controls">
        <span class="stage-count">${countLabel}</span>
        ${renderMiniPagerHtml(pageMeta, "works")}
        ${items.length > 5 ? renderPageSizeSelectHtml(state.pageSize, "works") : ""}
      </div>
    `;

    renderTierFilterBar();
    renderTocList(items.length ? items : getAllItems());

    container.classList.toggle("is-index-view", state.viewMode === "index");
    container.classList.remove("is-community-view");

    if (items.length === 0) {
      container.innerHTML = renderEmptyState(currentSectionName, secItems.length > 0 && isFiltered);
      return;
    }

    const cardsHtml =
      state.viewMode === "index"
        ? pageMeta.pageItems.map((item, idx) => renderIndexRow(item, pageMeta.startIdx + idx)).join("")
        : pageMeta.pageItems
            .map((item, idx) => renderEditorialCard(item, pageMeta.startIdx + idx, idx === 0))
            .join("");

    container.innerHTML = cardsHtml + renderPaginationBarHtml(pageMeta, state.pageSize, "works");

    if (state.viewMode === "editorial") {
      setupReviewCollapsibles();
      attachRevealObserver();
      attachCoverTilt();
    }
  }

  /* ------------------------------------------------------------------------
     秒速五厘米：全屏轻盈樱花花瓣飘落粒子引擎
     ------------------------------------------------------------------------ */
  function initSakuraCanvas() {
    const canvas = document.getElementById("sakuraCanvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = null;
    const petals = [];
    const PETAL_COUNT = 22;

    const palette = [
      { fill: "rgba(248, 200, 214, ", stroke: "rgba(210, 134, 154, " },
      { fill: "rgba(255, 224, 232, ", stroke: "rgba(220, 154, 172, " },
      { fill: "rgba(242, 186, 204, ", stroke: "rgba(198, 122, 144, " }
    ];

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createPetal(scatterY) {
      const depth = 0.55 + Math.random() * 0.85;
      const tone = palette[Math.floor(Math.random() * palette.length)];
      return {
        x: Math.random() * (width + 200) - 100,
        y: scatterY ? Math.random() * height : -20 - Math.random() * 80,
        size: (6.4 + Math.random() * 5.4) * depth,
        vx: (0.24 + Math.random() * 0.36) * depth,
        vy: (0.40 + Math.random() * 0.44) * depth,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.012,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.012,
        swayAmp: 0.25 + Math.random() * 0.45,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.014 + Math.random() * 0.016,
        alpha: 0.46 + depth * 0.28,
        tone
      };
    }

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      const scaleY = 0.45 + 0.55 * Math.abs(Math.cos(p.flipPhase));
      ctx.scale(1, scaleY);

      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.72);
      ctx.bezierCurveTo(s * 0.62, -s * 0.68, s * 0.74, s * 0.14, s * 0.18, s * 0.72);
      ctx.lineTo(0, s * 0.48);
      ctx.lineTo(-s * 0.18, s * 0.72);
      ctx.bezierCurveTo(-s * 0.74, s * 0.14, -s * 0.62, -s * 0.68, 0, -s * 0.72);
      ctx.closePath();

      ctx.fillStyle = `${p.tone.fill}${p.alpha.toFixed(2)})`;
      ctx.strokeStyle = `${p.tone.stroke}${(p.alpha * 0.62).toFixed(2)})`;
      ctx.lineWidth = 0.65;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function step() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.swayPhase += p.swaySpeed;
        p.flipPhase += p.flipSpeed;
        p.angle += p.spin;
        p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;
        p.y += p.vy;

        if (p.y > height + 36 || p.x > width + 80) {
          petals[i] = createPetal(false);
          if (Math.random() < 0.35) {
            petals[i].x = -24;
            petals[i].y = Math.random() * height * 0.65;
          }
        }
        drawPetal(petals[i]);
      }
      rafId = window.requestAnimationFrame(step);
    }

    resize();
    for (let i = 0; i < PETAL_COUNT; i++) {
      petals.push(createPetal(true));
    }

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(step);
      }
    });

    rafId = window.requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------------
     交互控制：Lightbox、速览目录抽屉、顶部阅读进度光丝
     ------------------------------------------------------------------------ */
  function openLightbox(src, caption) {
    const lb = document.getElementById("lightbox");
    const img = document.getElementById("lightboxImg");
    const cap = document.getElementById("lightboxCaption");
    img.src = src;
    img.alt = caption || "封面预览";
    cap.textContent = caption || "";
    lb.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    const lb = document.getElementById("lightbox");
    lb.hidden = true;
    if (document.getElementById("tocDrawer")?.hidden) {
      document.body.style.overflow = "";
    }
  }

  function openTocDrawer() {
    const drawer = document.getElementById("tocDrawer");
    const fab = document.getElementById("tocToggle");
    if (!drawer) return;
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add("is-open"));
    if (fab) fab.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeTocDrawer() {
    const drawer = document.getElementById("tocDrawer");
    const fab = document.getElementById("tocToggle");
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove("is-open");
    if (fab) fab.setAttribute("aria-expanded", "false");
    setTimeout(() => {
      if (!drawer.classList.contains("is-open")) {
        drawer.hidden = true;
        if (document.getElementById("lightbox")?.hidden) {
          document.body.style.overflow = "";
        }
      }
    }, 240);
  }

  function setViewMode(mode) {
    state.viewMode = mode;
    document.querySelectorAll(".view-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.view === mode);
    });
    renderWorks();
  }

  function bindEvents() {
    // 卷首野榜免责声明小气泡
    const bubbleBtn = document.getElementById("disclaimerBubbleBtn");
    const bubbleCard = document.getElementById("disclaimerBubbleCard");
    const bubbleClose = document.getElementById("disclaimerBubbleClose");
    const setBubbleOpen = (open) => {
      if (!bubbleBtn || !bubbleCard) return;
      bubbleBtn.setAttribute("aria-expanded", String(open));
      bubbleCard.hidden = !open;
    };
    if (bubbleBtn && bubbleCard) {
      bubbleBtn.addEventListener("click", () => {
        const isOpen = bubbleBtn.getAttribute("aria-expanded") === "true";
        setBubbleOpen(!isOpen);
      });
    }
    if (bubbleClose) {
      bubbleClose.addEventListener("click", () => setBubbleOpen(false));
    }

    // 评分说明折叠
    const rubricToggle = document.getElementById("rubricToggle");
    const rubricPanel = document.getElementById("rubricPanel");
    rubricToggle.addEventListener("click", () => {
      const expanded = rubricToggle.getAttribute("aria-expanded") === "true";
      rubricToggle.setAttribute("aria-expanded", String(!expanded));
      rubricPanel.hidden = expanded;
    });

    // Hero Top 3 展柜直达
    document.getElementById("heroSpotlight")?.addEventListener("click", (e) => {
      const card = e.target.closest("[data-jump-order]");
      if (!card) return;
      jumpToWork(card.dataset.jumpOrder);
    });

    // 分区切换
    document.getElementById("sectionTabs").addEventListener("click", (e) => {
      const btn = e.target.closest(".tab-btn");
      if (!btn) return;
      state.activeSection = btn.dataset.section;
      state.activeTier = "all";
      state.activeTag = "all";
      state.currentPage = 1;
      if (state.activeSection !== "community" && window.location.hash === "#community") {
        try {
          history.replaceState(null, "", window.location.pathname + window.location.search);
        } catch (_) {}
      }
      renderSectionTabs();
      renderWorks();
    });

    // 搜索框实时筛选
    const searchInput = document.getElementById("searchInput");
    const searchClear = document.getElementById("searchClear");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        state.currentPage = 1;
        recState.currentPage = 1;
        if (searchClear) searchClear.hidden = !state.searchQuery.trim();
        if (state.activeSection === "community") {
          renderCommunityStageMeta();
          renderCommunityFilterBar();
          renderCommunityListOnly();
        } else {
          renderWorks();
        }
      });
    }
    if (searchClear) {
      searchClear.addEventListener("click", () => {
        state.searchQuery = "";
        state.currentPage = 1;
        recState.currentPage = 1;
        if (searchInput) {
          searchInput.value = "";
          searchInput.focus();
        }
        searchClear.hidden = true;
        if (state.activeSection === "community") {
          renderCommunityStageMeta();
          renderCommunityFilterBar();
          renderCommunityListOnly();
        } else {
          renderWorks();
        }
      });
    }

    // 段位、标签与访客安利筛选栏
    document.getElementById("tierFilterBar")?.addEventListener("click", (e) => {
      const resetBtn = e.target.closest("[data-reset-filters]");
      if (resetBtn) {
        resetAllFilters();
        return;
      }

      const recCatBtn = e.target.closest("[data-rec-cat-filter]");
      if (recCatBtn) {
        const val = recCatBtn.dataset.recCatFilter;
        if (val === "all") {
          recState.activeCategory = "all";
          recState.activeTag = "all";
        } else {
          recState.activeCategory = recState.activeCategory === val ? "all" : val;
        }
        recState.currentPage = 1;
        renderCommunityStageMeta();
        renderCommunityFilterBar();
        renderCommunityListOnly();
        return;
      }

      const recTagBtn = e.target.closest("[data-rec-tag-filter]");
      if (recTagBtn) {
        const val = recTagBtn.dataset.recTagFilter;
        recState.activeTag = recState.activeTag === val ? "all" : val;
        recState.currentPage = 1;
        renderCommunityStageMeta();
        renderCommunityFilterBar();
        renderCommunityListOnly();
        return;
      }

      const recSortBtn = e.target.closest("[data-rec-sort]");
      if (recSortBtn) {
        recState.sortBy = recSortBtn.dataset.recSort;
        recState.currentPage = 1;
        renderCommunityStageMeta();
        renderCommunityFilterBar();
        renderCommunityListOnly();
        return;
      }

      const tierBtn = e.target.closest("[data-tier-filter]");
      if (tierBtn) {
        const val = tierBtn.dataset.tierFilter;
        if (val === "all") {
          state.activeTier = "all";
          state.activeTag = "all";
        } else {
          state.activeTier = state.activeTier === val ? "all" : val;
        }
        state.currentPage = 1;
        renderWorks();
        return;
      }

      const tagBtn = e.target.closest("[data-tag-filter]");
      if (tagBtn) {
        const val = tagBtn.dataset.tagFilter;
        state.activeTag = state.activeTag === val ? "all" : val;
        state.currentPage = 1;
        renderWorks();
      }
    });

    // stageMeta 内快捷操作（分页、每页数量、访客安利墙投稿/刷新）
    document.getElementById("stageMeta")?.addEventListener("click", (e) => {
      const pageBtn = e.target.closest("[data-goto-page]");
      if (pageBtn && !pageBtn.disabled) {
        handlePageChange(pageBtn.dataset.pageScope || "works", pageBtn.dataset.gotoPage, false);
        return;
      }
      if (e.target.closest("[data-toggle-rec-composer]")) {
        recState.userToggledComposer = true;
        recState.composerOpen = !recState.composerOpen;
        syncCommunityComposerVisibility();
        return;
      }
      if (e.target.closest("[data-refresh-recs]")) {
        fetchRecommendations({ force: true });
      }
    });
    document.getElementById("stageMeta")?.addEventListener("change", (e) => {
      const sizeSel = e.target.closest("[data-page-size-select]");
      if (sizeSel) {
        handlePageSizeChange(sizeSel.dataset.pageSizeSelect || "works", sizeSel.value);
      }
    });

    // 排序切换
    document.getElementById("sortSelect").addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      state.currentPage = 1;
      renderWorks();
    });

    // 视图切换
    document.querySelector(".view-switch").addEventListener("click", (e) => {
      const btn = e.target.closest(".view-btn");
      if (!btn) return;
      setViewMode(btn.dataset.view);
    });

    // 作品区事件委托（含底部分页器与每页数量切换）
    document.getElementById("worksContainer").addEventListener("change", (e) => {
      const sizeSel = e.target.closest("[data-page-size-select]");
      if (sizeSel) {
        handlePageSizeChange(sizeSel.dataset.pageSizeSelect || "works", sizeSel.value);
      }
    });
    document.getElementById("worksContainer").addEventListener("click", (e) => {
      const pageBtn = e.target.closest("[data-goto-page]");
      if (pageBtn && !pageBtn.disabled) {
        handlePageChange(pageBtn.dataset.pageScope || "works", pageBtn.dataset.gotoPage, true);
        return;
      }

      const resetBtn = e.target.closest("[data-reset-filters]");
      if (resetBtn) {
        resetAllFilters();
        return;
      }

      const reviewToggleBtn = e.target.closest(".review-toggle-btn");
      if (reviewToggleBtn) {
        toggleReviewCollapse(reviewToggleBtn);
        return;
      }

      const movementBtn = e.target.closest(".movement-trigger");
      if (movementBtn) {
        const expanded = movementBtn.getAttribute("aria-expanded") === "true";
        const itemWrap = movementBtn.closest("[data-movement-item]");
        const panel = movementBtn.nextElementSibling;
        const stateLabel = movementBtn.querySelector(".movement-state");
        movementBtn.setAttribute("aria-expanded", String(!expanded));
        if (itemWrap) itemWrap.classList.toggle("is-open", !expanded);
        if (panel) panel.hidden = expanded;
        if (stateLabel) stateLabel.textContent = expanded ? "展开" : "收起";
        return;
      }

      const spoilerBtn = e.target.closest(".spoiler-trigger");
      if (spoilerBtn) {
        const expanded = spoilerBtn.getAttribute("aria-expanded") === "true";
        const content = spoilerBtn.nextElementSibling;
        const stateLabel = spoilerBtn.querySelector(".spoiler-state");
        spoilerBtn.setAttribute("aria-expanded", String(!expanded));
        if (content) content.hidden = expanded;
        if (stateLabel) stateLabel.textContent = expanded ? "展开" : "收起";
        return;
      }

      const commentToggleBtn = e.target.closest(".comments-trigger");
      if (commentToggleBtn) {
        const block = commentToggleBtn.closest(".work-comments-block");
        const panel = block?.querySelector(".comments-panel");
        const mount = block?.querySelector(".ygn-comments-mount");
        const stateLabel = commentToggleBtn.querySelector(".comments-state");
        const expanded = commentToggleBtn.getAttribute("aria-expanded") === "true";
        commentToggleBtn.setAttribute("aria-expanded", String(!expanded));
        if (block) block.classList.toggle("is-open", !expanded);
        if (panel) panel.hidden = expanded;
        if (stateLabel) stateLabel.textContent = expanded ? "展开评论" : "收起评论";
        if (!expanded && mount && block) {
          mountNativeCommentWidget(mount, block.dataset.commentThread, {
            placeholder: `聊聊你对《${block.dataset.workTitle || "这部作品"}》的感想、吐槽或补完…`
          });
        }
        return;
      }

      const refreshCommentBtn = e.target.closest("[data-refresh-comment]");
      if (refreshCommentBtn) {
        const block = refreshCommentBtn.closest(".work-comments-block");
        const threadKey = block?.dataset.commentThread;
        if (threadKey) {
          loadThreadComments(threadKey, { force: true });
        }
        return;
      }

      const curatorModalBtn = e.target.closest("[data-open-curator-modal]");
      if (curatorModalBtn) {
        openCuratorModal();
        return;
      }

      const openComposerInline = e.target.closest("[data-toggle-rec-composer]");
      if (openComposerInline) {
        recState.userToggledComposer = true;
        recState.composerOpen = !recState.composerOpen;
        syncCommunityComposerVisibility();
        return;
      }

      const retryRecsBtn = e.target.closest("[data-retry-recs]");
      if (retryRecsBtn) {
        fetchRecommendations({ force: true });
        return;
      }

      const likeBtn = e.target.closest("[data-rec-like-id]");
      if (likeBtn) {
        handleToggleRecLike(likeBtn, Number(likeBtn.dataset.recLikeId));
        return;
      }

      const featureBtn = e.target.closest("[data-rec-feature-id]");
      if (featureBtn) {
        const recId = Number(featureBtn.dataset.recFeatureId);
        const nextVal = featureBtn.dataset.recFeatured !== "true";
        handleToggleRecFeatured(featureBtn, recId, nextVal);
        return;
      }

      const deleteRecBtn = e.target.closest("[data-rec-delete-id]");
      if (deleteRecBtn) {
        const recId = Number(deleteRecBtn.dataset.recDeleteId);
        if (deleteRecBtn.dataset.confirmPending !== "true") {
          deleteRecBtn.dataset.confirmPending = "true";
          deleteRecBtn.textContent = "确认删除？";
          deleteRecBtn.classList.add("is-confirming");
          setTimeout(() => {
            if (deleteRecBtn.isConnected && deleteRecBtn.dataset.confirmPending === "true") {
              deleteRecBtn.dataset.confirmPending = "";
              deleteRecBtn.textContent = "删除";
              deleteRecBtn.classList.remove("is-confirming");
            }
          }, 4200);
          return;
        }
        handleDeleteRecommendation(deleteRecBtn, recId);
        return;
      }

      const coverEl = e.target.closest("[data-cover]");
      if (coverEl) {
        openLightbox(coverEl.dataset.cover, coverEl.dataset.caption);
        return;
      }

      const indexRow = e.target.closest(".index-row[data-jump-order]");
      if (indexRow) {
        jumpToWork(indexRow.dataset.jumpOrder);
      }
    });

    // 捕获外链封面图加载失败，平滑切回水彩书封
    document.getElementById("worksContainer").addEventListener(
      "error",
      (e) => {
        const img = e.target;
        if (img && img.classList && img.classList.contains("rec-cover-img")) {
          const shell = img.closest(".rec-cover-shell");
          const fallback = shell?.querySelector(".rec-bookplate");
          img.hidden = true;
          if (shell) shell.removeAttribute("data-cover");
          if (fallback) fallback.hidden = false;
        }
      },
      true
    );

    // 速览目录抽屉交互
    document.getElementById("tocToggle")?.addEventListener("click", () => {
      const drawer = document.getElementById("tocDrawer");
      if (drawer?.hidden) openTocDrawer();
      else closeTocDrawer();
    });
    document.getElementById("tocClose")?.addEventListener("click", closeTocDrawer);
    document.getElementById("tocBackdrop")?.addEventListener("click", closeTocDrawer);
    document.getElementById("tocList")?.addEventListener("click", (e) => {
      const itemBtn = e.target.closest("[data-jump-order]");
      if (!itemBtn) return;
      jumpToWork(itemBtn.dataset.jumpOrder);
    });

    // 页脚尾声原画点击 Lightbox
    document.querySelector(".site-footer")?.addEventListener("click", (e) => {
      const coverEl = e.target.closest("[data-cover]");
      if (coverEl) {
        openLightbox(coverEl.dataset.cover, coverEl.dataset.caption);
      }
    });

    // Lightbox 关闭
    document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
    document.getElementById("lightboxBackdrop").addEventListener("click", closeLightbox);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeLightbox();
        closeTocDrawer();
        closeCuratorModal();
        closeActivityPopover();
        setBubbleOpen(false);
      }
    });

    // 右下角实时动态消息气泡交互
    document.getElementById("activityFab")?.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleActivityPopover();
    });
    document.getElementById("activityCloseBtn")?.addEventListener("click", closeActivityPopover);
    document.getElementById("activityRefreshBtn")?.addEventListener("click", () => {
      fetchActivityFeed({ force: true });
    });
    document.getElementById("activityFilterTabs")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-activity-filter]");
      if (!btn) return;
      activityState.filter = btn.dataset.activityFilter;
      document.querySelectorAll(".activity-filter-btn").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.activityFilter === activityState.filter);
      });
      renderActivityList();
    });
    document.getElementById("activityList")?.addEventListener("click", (e) => {
      const retry = e.target.closest("[data-retry-activity]");
      if (retry) {
        fetchActivityFeed({ force: true });
        return;
      }
      const itemEl = e.target.closest("[data-activity-key]");
      if (!itemEl) return;
      const found = activityState.items.find((x) => x.key === itemEl.dataset.activityKey);
      if (found) navigateToActivityItem(found);
    });
    document.getElementById("activityToast")?.addEventListener("click", () => {
      const item = activityState.latestToastItem;
      hideActivityToast();
      if (item) navigateToActivityItem(item);
      else openActivityPopover();
    });
    document.addEventListener("click", (e) => {
      if (!activityState.open) return;
      const anchor = document.getElementById("activityAnchor");
      if (anchor && !anchor.contains(e.target)) {
        closeActivityPopover();
      }
    });

    // 窗口缩放时重新校准长评折叠阈值
    window.addEventListener("resize", () => {
      clearTimeout(reviewResizeTimer);
      reviewResizeTimer = setTimeout(() => {
        if (state.viewMode === "editorial") {
          setupReviewCollapsibles();
        }
      }, 160);
    });

    // 滚动监听：阅读进度光丝 + 晨昏天色微妙过渡 + 返回顶部显隐
    const backBtn = document.getElementById("backToTop");
    const progressEl = document.getElementById("scrollProgress");
    const rootStyle = document.documentElement.style;
    const onScroll = () => {
      const scrollY = window.scrollY;
      if (backBtn) {
        backBtn.classList.toggle("is-shown", scrollY > 420);
      }
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docH > 0 ? Math.min(1, Math.max(0, scrollY / docH)) : 0;
      if (progressEl) {
        progressEl.style.width = `${(ratio * 100).toFixed(2)}%`;
      }
      rootStyle.setProperty("--scroll-dusk", ratio.toFixed(3));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (backBtn) {
      backBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // 卷首快捷直达访客安利墙
    document.getElementById("heroCommunityJump")?.addEventListener("click", () => {
      openCommunityTab({ scroll: true });
    });

    // 全站留言板快捷直达、刷新与主编认证弹窗
    const scrollToGuestbook = () => {
      const gb = document.getElementById("guestbook");
      if (!gb) return;
      ensureGuestbookMounted();
      gb.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    document.getElementById("heroGuestbookJump")?.addEventListener("click", scrollToGuestbook);
    document.getElementById("guestbookFab")?.addEventListener("click", scrollToGuestbook);
    document.getElementById("guestbookRefreshBtn")?.addEventListener("click", () => {
      ensureGuestbookMounted();
      loadThreadComments(COMMENT_CONFIG.guestbookThreadKey, { force: true });
      fetchCommentCounts();
    });
    document.getElementById("curatorAuthBtn")?.addEventListener("click", openCuratorModal);
    document.getElementById("curatorModalClose")?.addEventListener("click", closeCuratorModal);
    document.getElementById("curatorModalBackdrop")?.addEventListener("click", closeCuratorModal);
    document.getElementById("curatorModalForm")?.addEventListener("submit", handleCuratorVerifySubmit);
    document.getElementById("curatorModalLogout")?.addEventListener("click", handleCuratorLogout);
  }

  /* ------------------------------------------------------------------------
     YGN 原生免登录实时评论系统（Supabase Postgres + RLS + Realtime WebSocket）
     支持：全站留言板 + 93 部作品独立评论区 + 楼中楼回复 + 主编认证徽章与一键删评
     ------------------------------------------------------------------------ */
  function getWorkThreadKey(title) {
    return `work:${String(title || "").trim()}`;
  }

  function getSavedNickname() {
    try {
      return localStorage.getItem(COMMENT_CONFIG.nicknameStorageKey) || "";
    } catch (_) {
      return "";
    }
  }

  function saveNickname(name) {
    try {
      localStorage.setItem(COMMENT_CONFIG.nicknameStorageKey, name);
    } catch (_) {}
  }

  function getAvatarPalette(name) {
    const palettes = [
      ["#6db3cc", "#4b89a2"],
      ["#d993a6", "#b86b82"],
      ["#938cc4", "#6e65a3"],
      ["#79b09a", "#528c75"],
      ["#d6a273", "#b47c4b"],
      ["#7a9fc9", "#5278a4"]
    ];
    let hash = 0;
    const str = String(name || "访客");
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    return palettes[hash % palettes.length];
  }

  function getAvatarInitial(name) {
    const clean = String(name || "客").trim();
    if (!clean) return "客";
    const first = Array.from(clean)[0];
    return /[a-z]/i.test(first) ? first.toUpperCase() : first;
  }

  function formatCommentTime(isoStr) {
    const date = new Date(isoStr);
    if (Number.isNaN(date.getTime())) return "";
    const now = Date.now();
    const diffSec = Math.floor((now - date.getTime()) / 1000);
    if (diffSec < 45) return "刚刚";
    if (diffSec < 3600) return `${Math.max(1, Math.floor(diffSec / 60))} 分钟前`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} 小时前`;
    const pad = (n) => String(n).padStart(2, "0");
    const y = date.getFullYear();
    const m = pad(date.getMonth() + 1);
    const d = pad(date.getDate());
    const hh = pad(date.getHours());
    const mm = pad(date.getMinutes());
    const curY = new Date().getFullYear();
    return y === curY ? `${m}-${d} ${hh}:${mm}` : `${y}-${m}-${d} ${hh}:${mm}`;
  }

  function formatFullTime(isoStr) {
    const date = new Date(isoStr);
    if (Number.isNaN(date.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  function getSupabaseClient() {
    if (commentState.client) return commentState.client;
    const sdk = window.supabase;
    if (!sdk || typeof sdk.createClient !== "function") {
      return null;
    }
    commentState.client = sdk.createClient(
      COMMENT_CONFIG.supabaseUrl,
      COMMENT_CONFIG.publishableKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false
        }
      }
    );
    return commentState.client;
  }

  function updateRealtimeBadge(status) {
    commentState.realtimeStatus = status;
    const el = document.getElementById("guestbookLiveBadge");
    if (!el) return;
    el.classList.remove("is-live", "is-warn");
    if (status === "live") {
      el.textContent = "实时已连接";
      el.classList.add("is-live");
    } else if (status === "offline") {
      el.textContent = "手动刷新模式";
      el.classList.add("is-warn");
    } else {
      el.textContent = "连接中…";
    }
  }

  function syncCuratorUiAcrossPage() {
    const authBtn = document.getElementById("curatorAuthBtn");
    if (authBtn) {
      authBtn.textContent = commentState.curatorVerified ? "YGN 主编模式" : "主编认证";
      authBtn.classList.toggle("is-verified", commentState.curatorVerified);
    }

    document.querySelectorAll("[data-open-curator-modal]").forEach((btn) => {
      btn.textContent = commentState.curatorVerified ? "主编已认证" : "主编认证";
      btn.classList.toggle("is-verified", commentState.curatorVerified);
    });

    document.querySelectorAll(".ygn-comments-mount[data-comment-mounted='true']").forEach((mountEl) => {
      const threadKey = mountEl.dataset.commentThread;
      updateComposerCuratorState(mountEl);
      if (threadKey && commentState.loadedThreads.has(threadKey)) {
        renderThreadCommentList(mountEl, threadKey);
      }
    });

    updateRecComposerIdentity();
    if (state.activeSection === "community") {
      renderCommunityListOnly();
    }
  }

  function updateComposerCuratorState(mountEl) {
    const authorWrap = mountEl.querySelector(".ygn-composer-identity");
    const submitBtn = mountEl.querySelector(".ygn-composer-submit");
    if (!authorWrap || !submitBtn) return;

    if (commentState.curatorVerified) {
      authorWrap.innerHTML = `
        <span class="ygn-curator-active-chip">
          <img class="ygn-curator-mini-avatar" src="${escapeHtml(COMMENT_CONFIG.curatorAvatar)}" alt="" />
          <strong>${escapeHtml(COMMENT_CONFIG.curatorName)}</strong>
          <span class="ygn-curator-badge">YGN 主编</span>
        </span>
      `;
      submitBtn.textContent = "以主编身份发送";
    } else {
      const existingInput = authorWrap.querySelector(".ygn-nickname-input");
      if (!existingInput) {
        authorWrap.innerHTML = `
          <label class="ygn-nickname-field">
            <span class="ygn-nickname-label">昵称</span>
            <input
              class="ygn-nickname-input"
              type="text"
              maxlength="${COMMENT_CONFIG.maxNameLen}"
              placeholder="填个昵称（免登录）"
              value="${escapeHtml(getSavedNickname())}"
              autocomplete="nickname"
            />
          </label>
        `;
      }
      submitBtn.textContent = "发送留言";
    }
  }

  function refreshAllCountBadges() {
    const gbCount = commentState.counts.get(COMMENT_CONFIG.guestbookThreadKey) || 0;
    const gbPill = document.getElementById("guestbookCountPill");
    if (gbPill) {
      gbPill.textContent = gbCount > 0 ? `${gbCount} 条留言` : "抢个沙发";
      gbPill.hidden = false;
    }

    document.querySelectorAll(".work-comments-block[data-comment-thread]").forEach((block) => {
      const tk = block.dataset.commentThread;
      const count = commentState.counts.get(tk) || 0;
      const countEl = block.querySelector(".comments-live-count");
      if (!countEl) return;
      if (count > 0) {
        countEl.textContent = `${count} 条评论`;
        countEl.hidden = false;
      } else {
        countEl.textContent = "";
        countEl.hidden = true;
      }
    });
  }

  async function fetchCommentCounts() {
    const client = getSupabaseClient();
    if (!client) return;
    try {
      const { data, error } = await client.rpc("get_ygn_comment_counts");
      if (error) throw error;
      commentState.counts.clear();
      if (Array.isArray(data)) {
        for (const row of data) {
          if (row && row.thread_key) {
            commentState.counts.set(row.thread_key, Number(row.comment_count || 0));
          }
        }
      }
      refreshAllCountBadges();
    } catch (err) {
      console.warn("获取评论计数失败：", err);
    }
  }

  function getThreadContainers(threadKey) {
    return Array.from(document.querySelectorAll(".ygn-comments-mount[data-comment-mounted='true']")).filter(
      (el) => el.dataset.commentThread === threadKey
    );
  }

  function mountNativeCommentWidget(mountEl, threadKey, opts = {}) {
    if (!mountEl || !threadKey) return;
    mountEl.dataset.commentThread = threadKey;

    if (mountEl.dataset.commentMounted !== "true") {
      mountEl.dataset.commentMounted = "true";
      const placeholder =
        opts.placeholder || "写点什么吧：安利新作、锐评打分，或者留下一句此刻的心情…";

      mountEl.innerHTML = `
        <form class="ygn-composer" novalidate>
          <div class="ygn-composer-top">
            <div class="ygn-composer-identity"></div>
            <span class="ygn-composer-shortcut">Ctrl + Enter 快速发送</span>
          </div>
          <div class="ygn-reply-banner" hidden>
            <span class="ygn-reply-banner-text"></span>
            <button class="ygn-reply-cancel" type="button">取消回复</button>
          </div>
          <textarea
            class="ygn-composer-textarea"
            rows="3"
            maxlength="${COMMENT_CONFIG.maxBodyLen}"
            placeholder="${escapeHtml(placeholder)}"
          ></textarea>
          <div class="ygn-composer-foot">
            <span class="ygn-composer-meta">
              <span class="ygn-char-count">0 / ${COMMENT_CONFIG.maxBodyLen}</span>
              <span class="ygn-composer-feedback" hidden></span>
            </span>
            <button class="ygn-composer-submit" type="submit">发送留言</button>
          </div>
        </form>
        <div class="ygn-comment-list" aria-live="polite"></div>
      `;

      updateComposerCuratorState(mountEl);
      bindCommentWidgetEvents(mountEl, threadKey);
    }

    if (commentState.loadedThreads.has(threadKey)) {
      renderThreadCommentList(mountEl, threadKey);
    } else {
      loadThreadComments(threadKey);
    }
  }

  function setComposerFeedback(mountEl, message, isError = false) {
    const fb = mountEl.querySelector(".ygn-composer-feedback");
    if (!fb) return;
    if (!message) {
      fb.hidden = true;
      fb.textContent = "";
      fb.classList.remove("is-error", "is-ok");
      return;
    }
    fb.textContent = message;
    fb.hidden = false;
    fb.classList.toggle("is-error", isError);
    fb.classList.toggle("is-ok", !isError);
  }

  function setReplyTarget(mountEl, threadKey, target) {
    const banner = mountEl.querySelector(".ygn-reply-banner");
    const bannerText = mountEl.querySelector(".ygn-reply-banner-text");
    const textarea = mountEl.querySelector(".ygn-composer-textarea");
    if (!target) {
      commentState.replyTargets.delete(threadKey);
      if (banner) banner.hidden = true;
      return;
    }
    commentState.replyTargets.set(threadKey, target);
    if (banner && bannerText) {
      bannerText.textContent = `正在回复 @${target.authorName}`;
      banner.hidden = false;
    }
    if (textarea) {
      if (target.mentionPrefix && !textarea.value.startsWith(target.mentionPrefix)) {
        textarea.value = `${target.mentionPrefix}${textarea.value}`;
        const counter = mountEl.querySelector(".ygn-char-count");
        if (counter) counter.textContent = `${textarea.value.length} / ${COMMENT_CONFIG.maxBodyLen}`;
      }
      textarea.focus();
    }
  }

  function bindCommentWidgetEvents(mountEl, threadKey) {
    const form = mountEl.querySelector(".ygn-composer");
    const textarea = mountEl.querySelector(".ygn-composer-textarea");
    const counter = mountEl.querySelector(".ygn-char-count");
    const cancelReplyBtn = mountEl.querySelector(".ygn-reply-cancel");
    const listEl = mountEl.querySelector(".ygn-comment-list");

    mountEl.addEventListener("input", (e) => {
      if (e.target.classList.contains("ygn-nickname-input")) {
        const val = e.target.value;
        saveNickname(val);
        document.querySelectorAll(".ygn-nickname-input").forEach((inp) => {
          if (inp !== e.target) inp.value = val;
        });
      }
    });

    if (textarea) {
      textarea.addEventListener("input", () => {
        if (counter) counter.textContent = `${textarea.value.length} / ${COMMENT_CONFIG.maxBodyLen}`;
        setComposerFeedback(mountEl, "");
      });
      textarea.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault();
          form?.requestSubmit();
        }
      });
    }

    cancelReplyBtn?.addEventListener("click", () => {
      setReplyTarget(mountEl, threadKey, null);
    });

    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      await handleCommentSubmit(mountEl, threadKey);
    });

    listEl?.addEventListener("click", async (e) => {
      const retryBtn = e.target.closest("[data-retry-thread]");
      if (retryBtn) {
        loadThreadComments(threadKey, { force: true });
        return;
      }

      const replyBtn = e.target.closest("[data-reply-root-id]");
      if (replyBtn) {
        const rootId = Number(replyBtn.dataset.replyRootId);
        const authorName = replyBtn.dataset.replyAuthor || "访客";
        const isNestedReply = replyBtn.dataset.replyNested === "true";
        setReplyTarget(mountEl, threadKey, {
          parentId: rootId,
          authorName,
          mentionPrefix: isNestedReply ? `回复 @${authorName}：` : ""
        });
        return;
      }

      const delBtn = e.target.closest("[data-delete-comment-id]");
      if (delBtn) {
        const commentId = Number(delBtn.dataset.deleteCommentId);
        if (delBtn.dataset.confirmPending !== "true") {
          delBtn.dataset.confirmPending = "true";
          delBtn.textContent = "确认删除？";
          delBtn.classList.add("is-confirming");
          setTimeout(() => {
            if (delBtn.isConnected && delBtn.dataset.confirmPending === "true") {
              delBtn.dataset.confirmPending = "";
              delBtn.textContent = "删除";
              delBtn.classList.remove("is-confirming");
            }
          }, 4200);
          return;
        }
        await handleDeleteComment(delBtn, threadKey, commentId);
      }
    });
  }

  async function loadThreadComments(threadKey, opts = {}) {
    const client = getSupabaseClient();
    const containers = getThreadContainers(threadKey);

    if (!client) {
      commentState.threadErrors.set(threadKey, "评论组件未能加载，请刷新页面重试。");
      containers.forEach((c) => renderThreadCommentList(c, threadKey));
      return;
    }

    if (commentState.loadingThreads.has(threadKey) && !opts.force) return;
    commentState.loadingThreads.add(threadKey);
    commentState.threadErrors.delete(threadKey);
    containers.forEach((c) => renderThreadCommentList(c, threadKey));

    try {
      const { data, error } = await client
        .from("ygn_comments")
        .select("id, thread_key, parent_id, author_name, body, is_curator, created_at")
        .eq("thread_key", threadKey)
        .order("created_at", { ascending: true });

      if (error) throw error;

      const rows = Array.isArray(data) ? data : [];
      commentState.threads.set(threadKey, rows);
      commentState.loadedThreads.add(threadKey);
      commentState.counts.set(threadKey, rows.length);
      refreshAllCountBadges();
    } catch (err) {
      console.error(`加载评论区 [${threadKey}] 失败：`, err);
      commentState.threadErrors.set(threadKey, "云端评论暂时连接不畅，请稍后点此重试。");
    } finally {
      commentState.loadingThreads.delete(threadKey);
      getThreadContainers(threadKey).forEach((c) => renderThreadCommentList(c, threadKey));
    }
  }

  function renderSingleCommentItem(row, rootId, isNested = false) {
    const isCurator = Boolean(row.is_curator);
    const displayName = isCurator ? COMMENT_CONFIG.curatorName : row.author_name;
    const [colA, colB] = getAvatarPalette(displayName);
    const avatarHtml = isCurator
      ? `<span class="ygn-c-avatar is-curator"><img src="${escapeHtml(COMMENT_CONFIG.curatorAvatar)}" alt="${escapeHtml(displayName)}" loading="lazy" /></span>`
      : `<span class="ygn-c-avatar" style="background: linear-gradient(135deg, ${colA}, ${colB});">${escapeHtml(getAvatarInitial(displayName))}</span>`;

    const deleteBtnHtml = commentState.curatorVerified
      ? `<button class="ygn-c-action-btn is-danger" type="button" data-delete-comment-id="${row.id}">删除</button>`
      : "";

    return `
      <div class="ygn-c-item ${isNested ? "is-reply" : ""} ${isCurator ? "is-curator-item" : ""}" data-comment-id="${row.id}">
        ${avatarHtml}
        <div class="ygn-c-main">
          <div class="ygn-c-head">
            <span class="ygn-c-author">${escapeHtml(displayName)}</span>
            ${isCurator ? `<span class="ygn-curator-badge">YGN 主编</span>` : ""}
            <time class="ygn-c-time" datetime="${escapeHtml(row.created_at)}" title="${escapeHtml(formatFullTime(row.created_at))}">${escapeHtml(formatCommentTime(row.created_at))}</time>
          </div>
          <div class="ygn-c-body">${escapeHtml(row.body)}</div>
          <div class="ygn-c-actions">
            <button
              class="ygn-c-action-btn"
              type="button"
              data-reply-root-id="${rootId}"
              data-reply-author="${escapeHtml(displayName)}"
              data-reply-nested="${isNested ? "true" : "false"}"
            >回复</button>
            ${deleteBtnHtml}
          </div>
        </div>
      </div>
    `;
  }

  function renderThreadCommentList(mountEl, threadKey) {
    const listEl = mountEl.querySelector(".ygn-comment-list");
    if (!listEl) return;

    if (commentState.loadingThreads.has(threadKey) && !commentState.loadedThreads.has(threadKey)) {
      listEl.innerHTML = `<div class="ygn-comments-placeholder">正在连接云端留言…</div>`;
      return;
    }

    const errMsg = commentState.threadErrors.get(threadKey);
    if (errMsg && !commentState.loadedThreads.has(threadKey)) {
      listEl.innerHTML = `
        <div class="ygn-comments-error">
          <span>${escapeHtml(errMsg)}</span>
          <button class="comments-mini-btn" type="button" data-retry-thread>重新连接</button>
        </div>
      `;
      return;
    }

    const rows = commentState.threads.get(threadKey) || [];
    if (!rows.length) {
      listEl.innerHTML = `
        <div class="ygn-comments-empty">
          还没有人留言，来写下第一条吧。
        </div>
      `;
      return;
    }

    const byId = new Map(rows.map((r) => [Number(r.id), r]));
    const roots = [];
    const repliesByRoot = new Map();

    for (const row of rows) {
      const pid = row.parent_id ? Number(row.parent_id) : null;
      if (pid && byId.has(pid)) {
        // Resolve to top-level ancestor for clean 2-level threading
        let rootId = pid;
        let guard = 0;
        while (byId.has(rootId) && byId.get(rootId).parent_id && guard < 8) {
          rootId = Number(byId.get(rootId).parent_id);
          guard++;
        }
        if (!repliesByRoot.has(rootId)) repliesByRoot.set(rootId, []);
        repliesByRoot.get(rootId).push(row);
      } else {
        roots.push(row);
      }
    }

    // Top-level newest first; replies oldest first
    roots.sort((a, b) => new Date(b.created_at) - new Date(a.created_at) || Number(b.id) - Number(a.id));

    listEl.innerHTML = roots
      .map((root) => {
        const rootId = Number(root.id);
        const children = (repliesByRoot.get(rootId) || []).sort(
          (a, b) => new Date(a.created_at) - new Date(b.created_at) || Number(a.id) - Number(b.id)
        );
        const repliesHtml = children.length
          ? `<div class="ygn-c-replies">${children
              .map((child) => renderSingleCommentItem(child, rootId, true))
              .join("")}</div>`
          : "";
        return `
          <div class="ygn-c-thread">
            ${renderSingleCommentItem(root, rootId, false)}
            ${repliesHtml}
          </div>
        `;
      })
      .join("");
  }

  function mergeInsertedComment(row) {
    if (!row || !row.thread_key) return;
    const tk = row.thread_key;
    const rowId = Number(row.id);

    if (commentState.loadedThreads.has(tk)) {
      const list = commentState.threads.get(tk) || [];
      if (!list.some((item) => Number(item.id) === rowId)) {
        list.push(row);
        commentState.threads.set(tk, list);
        commentState.counts.set(tk, list.length);
        refreshAllCountBadges();
        getThreadContainers(tk).forEach((c) => renderThreadCommentList(c, tk));
      }
    } else {
      commentState.counts.set(tk, (commentState.counts.get(tk) || 0) + 1);
      refreshAllCountBadges();
    }
  }

  function mergeDeletedComment(oldRow) {
    if (!oldRow) return;
    const targetId = Number(oldRow.id);
    let affectedThread = oldRow.thread_key || null;

    if (!affectedThread) {
      for (const [tk, list] of commentState.threads.entries()) {
        if (list.some((item) => Number(item.id) === targetId)) {
          affectedThread = tk;
          break;
        }
      }
    }

    if (affectedThread && commentState.loadedThreads.has(affectedThread)) {
      const list = commentState.threads.get(affectedThread) || [];
      const next = list.filter(
        (item) => Number(item.id) !== targetId && Number(item.parent_id) !== targetId
      );
      if (next.length !== list.length) {
        commentState.threads.set(affectedThread, next);
        commentState.counts.set(affectedThread, next.length);
        refreshAllCountBadges();
        getThreadContainers(affectedThread).forEach((c) => renderThreadCommentList(c, affectedThread));
      }
    }
    fetchCommentCounts();
  }

  async function handleCommentSubmit(mountEl, threadKey) {
    const client = getSupabaseClient();
    const textarea = mountEl.querySelector(".ygn-composer-textarea");
    const submitBtn = mountEl.querySelector(".ygn-composer-submit");
    const counter = mountEl.querySelector(".ygn-char-count");
    if (!client || !textarea || !submitBtn) {
      setComposerFeedback(mountEl, "云端服务尚未就绪，请稍后再试。", true);
      return;
    }

    const body = textarea.value.trim();
    if (!body) {
      setComposerFeedback(mountEl, "请先写点内容再发送哦。", true);
      textarea.focus();
      return;
    }
    if (body.length > COMMENT_CONFIG.maxBodyLen) {
      setComposerFeedback(mountEl, `单条留言最多 ${COMMENT_CONFIG.maxBodyLen} 字。`, true);
      return;
    }

    let authorName = COMMENT_CONFIG.curatorName;
    if (!commentState.curatorVerified) {
      const nameInput = mountEl.querySelector(".ygn-nickname-input");
      authorName = (nameInput?.value || "").trim();
      if (!authorName) {
        setComposerFeedback(mountEl, "请先填一个昵称（不用登录）。", true);
        nameInput?.focus();
        return;
      }
      if (authorName.length > COMMENT_CONFIG.maxNameLen) {
        setComposerFeedback(mountEl, `昵称最多 ${COMMENT_CONFIG.maxNameLen} 个字。`, true);
        return;
      }
      saveNickname(authorName);
    }

    const now = Date.now();
    if (now - commentState.lastSubmitAt < COMMENT_CONFIG.submitCooldownMs) {
      setComposerFeedback(mountEl, "发得太快啦，请稍等两秒再发。", true);
      return;
    }

    const replyTarget = commentState.replyTargets.get(threadKey) || null;
    const parentId = replyTarget ? Number(replyTarget.parentId) : null;

    const prevText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "发送中…";
    setComposerFeedback(mountEl, "");

    try {
      let insertedRow = null;
      if (commentState.curatorVerified) {
        const { data, error } = await client.rpc("post_curator_comment", {
          p_thread_key: threadKey,
          p_parent_id: parentId,
          p_body: body,
          p_passcode: commentState.curatorPasscode
        });
        if (error) throw error;
        insertedRow = data;
      } else {
        const { data, error } = await client
          .from("ygn_comments")
          .insert({
            thread_key: threadKey,
            parent_id: parentId,
            author_name: authorName,
            body,
            is_curator: false
          })
          .select("id, thread_key, parent_id, author_name, body, is_curator, created_at")
          .single();
        if (error) throw error;
        insertedRow = data;
      }

      commentState.lastSubmitAt = Date.now();
      textarea.value = "";
      if (counter) counter.textContent = `0 / ${COMMENT_CONFIG.maxBodyLen}`;
      setReplyTarget(mountEl, threadKey, null);
      if (insertedRow) {
        mergeInsertedComment(insertedRow);
        pushRealtimeActivity("comment", insertedRow, { showToast: false });
      } else {
        await loadThreadComments(threadKey, { force: true });
      }
      setComposerFeedback(mountEl, "已实时发布！", false);
      setTimeout(() => setComposerFeedback(mountEl, ""), 2400);
    } catch (err) {
      console.error("发送留言失败：", err);
      const rawMsg = String(err?.message || "");
      if (rawMsg.includes("invalid_passcode")) {
        clearCuratorSession();
        setComposerFeedback(mountEl, "主编暗号已失效，请重新验证。", true);
      } else {
        setComposerFeedback(mountEl, "发送失败，请检查网络后重试。", true);
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = commentState.curatorVerified ? "以主编身份发送" : prevText;
    }
  }

  async function handleDeleteComment(btnEl, threadKey, commentId) {
    const client = getSupabaseClient();
    if (!client || !commentState.curatorVerified) return;
    btnEl.disabled = true;
    btnEl.textContent = "删除中…";

    try {
      const { error } = await client.rpc("delete_ygn_comment", {
        p_comment_id: commentId,
        p_passcode: commentState.curatorPasscode
      });
      if (error) throw error;
      mergeDeletedComment({ id: commentId, thread_key: threadKey });
      removeActivityByDeletedComment({ id: commentId });
    } catch (err) {
      console.error("删除留言失败：", err);
      btnEl.disabled = false;
      btnEl.dataset.confirmPending = "";
      btnEl.textContent = "删除失败";
      btnEl.classList.remove("is-confirming");
    }
  }

  /* ------------------------------------------------------------------------
     主编身份验证弹窗（仅在当前标签页 sessionStorage 暂存）
     ------------------------------------------------------------------------ */
  function openCuratorModal() {
    const modal = document.getElementById("curatorModal");
    const input = document.getElementById("curatorPasscodeInput");
    const status = document.getElementById("curatorModalStatus");
    const submitBtn = document.getElementById("curatorModalSubmit");
    const logoutBtn = document.getElementById("curatorModalLogout");
    const desc = document.getElementById("curatorModalDesc");
    if (!modal) return;

    if (status) {
      status.hidden = true;
      status.textContent = "";
      status.classList.remove("is-error", "is-ok");
    }

    if (commentState.curatorVerified) {
      if (desc) {
        desc.textContent =
          "当前已处于「YGN 主编 · Yoroizuka」认证状态：发言将附带主编专属头像与徽章，并可直接删除任意评论。";
      }
      if (input) input.hidden = true;
      if (submitBtn) submitBtn.hidden = true;
      if (logoutBtn) logoutBtn.hidden = false;
    } else {
      if (desc) {
        desc.textContent =
          "输入主编管理暗号后，将点亮「YGN 主编 · Yoroizuka」专属头像与徽章，并在全站评论区解锁一键删评权限（仅当前标签页有效，关闭即清除）。";
      }
      if (input) {
        input.hidden = false;
        input.value = "";
      }
      if (submitBtn) {
        submitBtn.hidden = false;
        submitBtn.disabled = false;
        submitBtn.textContent = "验证并开启主编模式";
      }
      if (logoutBtn) logoutBtn.hidden = true;
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (!commentState.curatorVerified) {
      requestAnimationFrame(() => input?.focus());
    }
  }

  function closeCuratorModal() {
    const modal = document.getElementById("curatorModal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (
      document.getElementById("lightbox")?.hidden &&
      document.getElementById("tocDrawer")?.hidden
    ) {
      document.body.style.overflow = "";
    }
  }

  function clearCuratorSession() {
    commentState.curatorVerified = false;
    commentState.curatorPasscode = "";
    try {
      sessionStorage.removeItem(COMMENT_CONFIG.curatorSessionKey);
    } catch (_) {}
    syncCuratorUiAcrossPage();
  }

  function handleCuratorLogout() {
    clearCuratorSession();
    closeCuratorModal();
  }

  async function handleCuratorVerifySubmit(e) {
    e.preventDefault();
    const client = getSupabaseClient();
    const input = document.getElementById("curatorPasscodeInput");
    const status = document.getElementById("curatorModalStatus");
    const submitBtn = document.getElementById("curatorModalSubmit");
    const passcode = (input?.value || "").trim();

    if (!client || !status || !submitBtn) return;
    if (!passcode) {
      status.textContent = "请输入主编管理暗号。";
      status.classList.add("is-error");
      status.classList.remove("is-ok");
      status.hidden = false;
      input?.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "正在校验…";
    status.hidden = true;

    try {
      const { data, error } = await client.rpc("verify_curator_passcode", {
        p_passcode: passcode
      });
      if (error) throw error;

      if (data === true) {
        commentState.curatorPasscode = passcode;
        commentState.curatorVerified = true;
        try {
          sessionStorage.setItem(COMMENT_CONFIG.curatorSessionKey, passcode);
        } catch (_) {}
        syncCuratorUiAcrossPage();
        closeCuratorModal();
      } else {
        status.textContent = "暗号不正确，请再检查一下。";
        status.classList.add("is-error");
        status.classList.remove("is-ok");
        status.hidden = false;
        input?.select();
      }
    } catch (err) {
      console.error("校验主编暗号失败：", err);
      status.textContent = "连接验证服务失败，请稍后重试。";
      status.classList.add("is-error");
      status.classList.remove("is-ok");
      status.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "验证并开启主编模式";
    }
  }

  async function restoreCuratorSessionIfAny() {
    let saved = "";
    try {
      saved = sessionStorage.getItem(COMMENT_CONFIG.curatorSessionKey) || "";
    } catch (_) {
      saved = "";
    }
    if (!saved) return;

    const client = getSupabaseClient();
    if (!client) return;
    try {
      const { data, error } = await client.rpc("verify_curator_passcode", {
        p_passcode: saved
      });
      if (!error && data === true) {
        commentState.curatorPasscode = saved;
        commentState.curatorVerified = true;
        syncCuratorUiAcrossPage();
      } else {
        clearCuratorSession();
      }
    } catch (_) {}
  }

  function subscribeCommentsRealtime() {
    const client = getSupabaseClient();
    if (!client || commentState.realtimeChannel) return;

    updateRealtimeBadge("connecting");
    commentState.realtimeChannel = client
      .channel("ygn-live-sync")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "ygn_comments" },
        (payload) => {
          if (payload?.new) {
            mergeInsertedComment(payload.new);
            pushRealtimeActivity("comment", payload.new, { showToast: true });
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "ygn_comments" },
        (payload) => {
          if (payload?.old) {
            mergeDeletedComment(payload.old);
            removeActivityByDeletedComment(payload.old);
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "ygn_recommendations" },
        (payload) => {
          if (payload?.new) {
            mergeUpsertedRecommendation(payload.new);
            pushRealtimeActivity("rec", payload.new, { showToast: true });
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "ygn_recommendations" },
        (payload) => {
          if (payload?.new) mergeUpsertedRecommendation(payload.new, { isUpdate: true });
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "ygn_recommendations" },
        (payload) => {
          if (payload?.old) {
            mergeDeletedRecommendation(payload.old);
            removeActivityByDeletedRec(payload.old);
          }
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          updateRealtimeBadge("live");
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          updateRealtimeBadge("offline");
        }
      });
  }

  function ensureGuestbookMounted() {
    const mount = document.getElementById("guestbookMount");
    if (!mount) return;
    mountNativeCommentWidget(mount, COMMENT_CONFIG.guestbookThreadKey, {
      placeholder: "写点什么吧：安利新作、吐槽打分、或者聊聊触动你的作品…"
    });
  }

  /* ------------------------------------------------------------------------
     访客实时安利墙（独立分栏：免登录添加作品、本地封面压缩、+1同推、主编置顶/删帖）
     ------------------------------------------------------------------------ */
  function loadLikedRecIds() {
    try {
      const raw = localStorage.getItem(LIKED_RECS_STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      recState.likedIds = new Set(Array.isArray(arr) ? arr.map(Number).filter(Boolean) : []);
    } catch (_) {
      recState.likedIds = new Set();
    }
  }

  function saveLikedRecIds() {
    try {
      localStorage.setItem(LIKED_RECS_STORAGE_KEY, JSON.stringify(Array.from(recState.likedIds)));
    } catch (_) {}
  }

  function openCommunityTab(opts = {}) {
    state.activeSection = "community";
    renderSectionTabs();
    renderWorks();
    if (opts.openComposer) {
      recState.userToggledComposer = true;
      recState.composerOpen = true;
      syncCommunityComposerVisibility();
    }
    if (opts.scroll) {
      requestAnimationFrame(() => {
        const target = document.getElementById("stageMeta") || document.querySelector(".main-stage");
        target?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  async function fetchRecommendations(opts = {}) {
    const client = getSupabaseClient();
    if (!client) {
      recState.error = "云端组件尚未就绪，请刷新页面重试。";
      if (state.activeSection === "community") renderCommunityListOnly();
      return;
    }
    if (recState.loading && !opts.force) return;
    recState.loading = true;
    recState.error = "";
    if (state.activeSection === "community" && !recState.loaded) {
      renderCommunityListOnly();
    }

    try {
      const { data, error } = await client
        .from("ygn_recommendations")
        .select(
          "id, title, category, tag, author, tagline, reason, cover_data, rating, recommender_name, is_curator, is_featured, likes_count, created_at"
        )
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) throw error;
      recState.items = Array.isArray(data) ? data : [];
      recState.loaded = true;
      if (!recState.userToggledComposer && recState.items.length === 0) {
        recState.composerOpen = true;
      }
      updateCommunityBadges();
    } catch (err) {
      console.error("加载访客安利墙失败：", err);
      recState.error = "连接云端安利墙暂时不畅，请稍后重试。";
    } finally {
      recState.loading = false;
      if (state.activeSection === "community") {
        renderCommunityStageMeta();
        renderCommunityFilterBar();
        syncCommunityComposerVisibility();
        renderCommunityListOnly();
      }
    }
  }

  function mergeUpsertedRecommendation(row, opts = {}) {
    if (!row || !row.id) return;
    const idNum = Number(row.id);
    const idx = recState.items.findIndex((item) => Number(item.id) === idNum);
    const prev = idx >= 0 ? recState.items[idx] : null;
    if (idx >= 0) {
      recState.items[idx] = { ...prev, ...row };
    } else {
      recState.items.unshift(row);
    }
    recState.loaded = true;
    updateCommunityBadges();

    if (state.activeSection !== "community") return;

    // 若只是 likes_count 变化且当前排序不依赖赞数，原地更新数字以保留展开的评论区
    const onlyLikesChanged =
      opts.isUpdate &&
      prev &&
      prev.is_featured === row.is_featured &&
      prev.title === row.title &&
      recState.sortBy !== "likes";

    if (onlyLikesChanged) {
      const countSpan = document.querySelector(`.rec-card[data-rec-id="${idNum}"] .rec-like-count`);
      if (countSpan) countSpan.textContent = String(Number(row.likes_count || 0));
      return;
    }

    renderCommunityStageMeta();
    renderCommunityFilterBar();
    renderCommunityListOnly();
  }

  function mergeDeletedRecommendation(oldRow) {
    if (!oldRow || !oldRow.id) return;
    const idNum = Number(oldRow.id);
    const next = recState.items.filter((item) => Number(item.id) !== idNum);
    if (next.length !== recState.items.length) {
      recState.items = next;
      updateCommunityBadges();
      if (state.activeSection === "community") {
        renderCommunityStageMeta();
        renderCommunityFilterBar();
        renderCommunityListOnly();
      }
    }
  }

  function getFilteredSortedRecommendations() {
    let list = [...recState.items];
    if (recState.activeCategory !== "all") {
      list = list.filter((r) => r.category === recState.activeCategory);
    }
    if (recState.activeTag !== "all") {
      list = list.filter((r) => r.tag === recState.activeTag);
    }
    const q = state.searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((r) => {
        const catInfo = REC_CATEGORY_MAP[r.category];
        const hay = [
          r.title,
          r.author,
          r.tagline,
          r.reason,
          r.recommender_name,
          r.tag,
          catInfo?.label
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      });
    }

    list.sort((a, b) => {
      if (recState.sortBy === "likes") {
        return (
          Number(b.likes_count || 0) - Number(a.likes_count || 0) ||
          Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured)) ||
          new Date(b.created_at) - new Date(a.created_at)
        );
      }
      if (recState.sortBy === "rating") {
        const ra = a.rating == null ? -1 : Number(a.rating);
        const rb = b.rating == null ? -1 : Number(b.rating);
        return rb - ra || Number(b.likes_count || 0) - Number(a.likes_count || 0);
      }
      return (
        Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured)) ||
        new Date(b.created_at) - new Date(a.created_at) ||
        Number(b.id) - Number(a.id)
      );
    });

    return list;
  }

  function renderCommunityStageMeta() {
    const stageMeta = document.getElementById("stageMeta");
    if (!stageMeta) return;
    const total = recState.items.length;
    const filtered = getFilteredSortedRecommendations().length;
    const isFiltered =
      recState.activeCategory !== "all" || recState.activeTag !== "all" || state.searchQuery.trim() !== "";
    const countLabel = isFiltered ? `筛出 ${filtered} / ${total} 部安利` : `已汇集 ${total} 部访客推荐`;

    stageMeta.innerHTML = `
      <div class="stage-heading-wrap">
        <h2 class="stage-heading">访客安利墙 · 大家喜欢的作品</h2>
        <span class="stage-heading-en">${SECTION_EN_MAP.community}</span>
      </div>
      <div class="community-stage-actions">
        <span class="stage-count">${countLabel}</span>
        <button class="community-meta-btn" type="button" data-refresh-recs>刷新榜单</button>
        <button class="community-meta-btn is-primary" type="button" data-toggle-rec-composer>
          ${recState.composerOpen ? "收起投稿框" : "+ 我要安利一部作品"}
        </button>
      </div>
    `;
  }

  function renderCommunityFilterBar() {
    const barEl = document.getElementById("tierFilterBar");
    if (!barEl) return;
    barEl.hidden = false;

    const catCounts = new Map();
    const tagCounts = new Map();
    for (const r of recState.items) {
      catCounts.set(r.category, (catCounts.get(r.category) || 0) + 1);
      if (r.tag) tagCounts.set(r.tag, (tagCounts.get(r.tag) || 0) + 1);
    }

    const catPills = REC_CATEGORIES.map((c) => {
      const cnt = catCounts.get(c.id) || 0;
      const active = recState.activeCategory === c.id;
      return `
        <button class="filter-pill ${active ? "is-active" : ""}" type="button" data-rec-cat-filter="${c.id}">
          <span>${c.label}</span>
          <span class="filter-count">${cnt}</span>
        </button>
      `;
    }).join("");

    const tagPills = ["GL", "BG"]
      .filter((t) => (tagCounts.get(t) || 0) > 0 || recState.activeTag === t)
      .map((t) => {
        const active = recState.activeTag === t;
        return `
          <button
            class="filter-pill is-tag-pill ${t === "BG" ? "is-bg-filter" : "is-gl-filter"} ${active ? "is-active" : ""}"
            type="button"
            data-rec-tag-filter="${t}"
          >
            <span>标签 · ${t}</span>
            <span class="filter-count">${tagCounts.get(t) || 0}</span>
          </button>
        `;
      })
      .join("");

    const sortOptions = [
      { id: "latest", label: "置顶与最新" },
      { id: "likes", label: "最多同推" },
      { id: "rating", label: "推荐分优先" }
    ];
    const sortPills = sortOptions
      .map(
        (s) => `
          <button class="filter-pill is-rec-sort ${recState.sortBy === s.id ? "is-active" : ""}" type="button" data-rec-sort="${s.id}">
            <span>${s.label}</span>
          </button>
        `
      )
      .join("");

    const hasActiveFilter =
      recState.activeCategory !== "all" || recState.activeTag !== "all" || state.searchQuery.trim() !== "";

    barEl.innerHTML = `
      <div class="tier-filter-scroll">
        <button
          class="filter-pill is-all ${recState.activeCategory === "all" && recState.activeTag === "all" ? "is-active" : ""}"
          type="button"
          data-rec-cat-filter="all"
        >
          <span>全部安利</span>
          <span class="filter-count">${recState.items.length}</span>
        </button>
        ${catPills}
        ${tagPills ? `<span class="filter-divider" aria-hidden="true"></span>${tagPills}` : ""}
        <span class="filter-divider" aria-hidden="true"></span>
        ${sortPills}
        ${
          hasActiveFilter
            ? `<button class="filter-reset-btn" type="button" data-reset-filters>重置筛选</button>`
            : ""
        }
      </div>
    `;
  }

  function renderCommunityStage() {
    const container = document.getElementById("worksContainer");
    if (!container) return;

    if (!recState.loaded && !recState.loading) {
      fetchRecommendations();
    }
    if (!recState.userToggledComposer && recState.loaded && recState.items.length === 0) {
      recState.composerOpen = true;
    }

    renderCommunityStageMeta();
    renderCommunityFilterBar();
    renderTocList(getAllItems());

    container.classList.remove("is-index-view");
    container.classList.add("is-community-view");

    // 避免重复挂载投稿表单导致用户草稿丢失
    if (!container.querySelector("#communityStage")) {
      container.innerHTML = `
        <div class="community-stage" id="communityStage">
          <div class="community-intro-banner">
            <div class="community-intro-copy">
              <span class="community-intro-eyebrow">OPEN CURATION · 实时共创分栏</span>
              <p class="community-intro-text">
                这里是专门留给来访同好的安利展台——无需登录账号，随时添加你心头最爱的漫画、轻小说、动画或游戏，写下安利理由，也可以给喜欢的推荐点一个「+1 同推」或展开评论区交流。
              </p>
            </div>
            <button class="community-intro-cta" type="button" data-toggle-rec-composer>
              ${recState.composerOpen ? "收起投稿表单" : "立刻安利一部作品"}
            </button>
          </div>

          <div class="rec-composer-wrap" id="recComposerWrap" ${recState.composerOpen ? "" : "hidden"}>
            <form class="rec-composer-card" id="recComposerForm" novalidate>
              <div class="rec-form-head">
                <div>
                  <span class="rec-form-eyebrow">SUBMIT A PICK · 免登录实时发布</span>
                  <h3 class="rec-form-title">向大家安利你喜欢的作品</h3>
                </div>
                <button class="rec-form-close" type="button" data-toggle-rec-composer aria-label="收起表单">收起</button>
              </div>

              <div class="rec-form-grid">
                <label class="rec-field is-span-2">
                  <span class="rec-field-label">作品名称 <em>*</em></span>
                  <input class="rec-input" id="recTitleInput" type="text" maxlength="80" placeholder="例如：安达与岛村 / 魔法少女小圆 / 终将成为你" required />
                </label>

                <div class="rec-field">
                  <span class="rec-field-label">作品分类 <em>*</em></span>
                  <div class="rec-radio-group" role="radiogroup" aria-label="作品分类">
                    <label class="rec-radio-pill"><input type="radio" name="recCategory" value="manga" checked /><span>漫画</span></label>
                    <label class="rec-radio-pill"><input type="radio" name="recCategory" value="novel" /><span>小说</span></label>
                    <label class="rec-radio-pill"><input type="radio" name="recCategory" value="anime" /><span>动画</span></label>
                    <label class="rec-radio-pill"><input type="radio" name="recCategory" value="other" /><span>游戏·其他</span></label>
                  </div>
                </div>

                <div class="rec-field">
                  <span class="rec-field-label">取向标签</span>
                  <div class="rec-radio-group" role="radiogroup" aria-label="取向标签">
                    <label class="rec-radio-pill is-gl"><input type="radio" name="recTag" value="GL" checked /><span>GL</span></label>
                    <label class="rec-radio-pill is-bg"><input type="radio" name="recTag" value="BG" /><span>BG</span></label>
                    <label class="rec-radio-pill"><input type="radio" name="recTag" value="" /><span>无标签</span></label>
                  </div>
                </div>

                <label class="rec-field">
                  <span class="rec-field-label">作者 / 制作方（选填）</span>
                  <input class="rec-input" id="recAuthorInput" type="text" maxlength="60" placeholder="例如：入间人间 / 京都动画" />
                </label>

                <label class="rec-field">
                  <span class="rec-field-label">你的推荐分（选填 · 0–110）</span>
                  <input class="rec-input" id="recRatingInput" type="number" min="0" max="110" step="0.5" placeholder="留空则显示「强烈安利」" />
                </label>

                <label class="rec-field is-span-2">
                  <span class="rec-field-label">一句话安利标语（选填）</span>
                  <input class="rec-input" id="recTaglineInput" type="text" maxlength="80" placeholder="一句最戳你的台词或看点总结，会作为卡片金句展示" />
                </label>

                <div class="rec-field is-span-2">
                  <span class="rec-field-label">封面图（选填 · 支持本地自动压缩上传或贴链接，留空自动生成水彩书封）</span>
                  <div class="rec-cover-picker">
                    <label class="rec-upload-btn">
                      <input type="file" id="recCoverFileInput" accept="image/jpeg,image/png,image/webp,image/gif" hidden />
                      <span>上传本地封面图</span>
                    </label>
                    <input class="rec-input rec-cover-url-input" id="recCoverUrlInput" type="url" maxlength="400" placeholder="或直接粘贴 https:// 图片链接…" />
                  </div>
                  <div class="rec-cover-preview-bar" id="recCoverPreviewBar" hidden>
                    <img class="rec-cover-preview-thumb" id="recCoverPreviewImg" src="" alt="封面预览" />
                    <div class="rec-cover-preview-meta">
                      <span id="recCoverPreviewInfo">已就绪</span>
                      <button class="rec-cover-clear-btn" id="recCoverClearBtn" type="button">移除封面</button>
                    </div>
                  </div>
                </div>

                <label class="rec-field is-span-2">
                  <span class="rec-field-label">推荐理由 / 安利正文 <em>*</em></span>
                  <textarea class="rec-textarea" id="recReasonInput" rows="4" maxlength="1200" placeholder="说说为什么喜欢这部作品吧：最打动你的桥段、角色关系、画风氛围，或者适合什么口味的同好入坑…" required></textarea>
                  <span class="rec-char-hint" id="recReasonCount">0 / 1200</span>
                </label>
              </div>

              <div class="rec-form-foot">
                <div class="rec-composer-identity" id="recComposerIdentity"></div>
                <div class="rec-form-submit-group">
                  <span class="rec-form-feedback" id="recFormFeedback" hidden></span>
                  <button class="rec-submit-btn" id="recSubmitBtn" type="submit">发布安利到榜单</button>
                </div>
              </div>
            </form>
          </div>

          <div class="rec-cards-list" id="recCardsList" aria-live="polite"></div>
        </div>
      `;

      bindCommunityComposerEvents();
    }

    updateRecComposerIdentity();
    syncCommunityComposerVisibility();
    renderCommunityListOnly();
  }

  function syncCommunityComposerVisibility() {
    const wrap = document.getElementById("recComposerWrap");
    if (wrap) wrap.hidden = !recState.composerOpen;
    document.querySelectorAll("[data-toggle-rec-composer]").forEach((btn) => {
      if (btn.classList.contains("rec-form-close")) return;
      if (btn.classList.contains("community-intro-cta")) {
        btn.textContent = recState.composerOpen ? "收起投稿表单" : "立刻安利一部作品";
      } else {
        btn.textContent = recState.composerOpen ? "收起投稿框" : "+ 我要安利一部作品";
      }
    });
  }

  function updateRecComposerIdentity() {
    const wrap = document.getElementById("recComposerIdentity");
    const submitBtn = document.getElementById("recSubmitBtn");
    if (!wrap) return;

    if (commentState.curatorVerified) {
      wrap.innerHTML = `
        <span class="ygn-curator-active-chip">
          <img class="ygn-curator-mini-avatar" src="${escapeHtml(COMMENT_CONFIG.curatorAvatar)}" alt="" />
          <strong>${escapeHtml(COMMENT_CONFIG.curatorName)}</strong>
          <span class="ygn-curator-badge">YGN 主编</span>
        </span>
        <label class="rec-curator-pin-check">
          <input type="checkbox" id="recCuratorFeatureCheck" checked />
          <span>同时加盖主编置顶金印</span>
        </label>
      `;
      if (submitBtn) submitBtn.textContent = "以主编身份发布";
    } else {
      const existing = wrap.querySelector(".ygn-nickname-input");
      if (!existing) {
        wrap.innerHTML = `
          <label class="ygn-nickname-field">
            <span class="ygn-nickname-label">你的昵称</span>
            <input
              class="ygn-nickname-input"
              id="recNicknameInput"
              type="text"
              maxlength="${COMMENT_CONFIG.maxNameLen}"
              placeholder="填个昵称（免登录）"
              value="${escapeHtml(getSavedNickname())}"
              autocomplete="nickname"
            />
          </label>
        `;
      }
      if (submitBtn) submitBtn.textContent = "发布安利到榜单";
    }
  }

  function setRecFormFeedback(msg, isError = false) {
    const el = document.getElementById("recFormFeedback");
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
      el.classList.remove("is-error", "is-ok");
      return;
    }
    el.textContent = msg;
    el.hidden = false;
    el.classList.toggle("is-error", isError);
    el.classList.toggle("is-ok", !isError);
  }

  function compressImageFileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("请选择常见图片格式（JPG / PNG / WebP）。"));
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const maxW = 280;
          const maxH = 420;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          const scale = Math.min(1, maxW / w, maxH / h);
          w = Math.max(1, Math.round(w * scale));
          h = Math.max(1, Math.round(h * scale));

          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);

          const candidates = [
            ["image/webp", 0.8],
            ["image/webp", 0.66],
            ["image/webp", 0.52],
            ["image/jpeg", 0.78],
            ["image/jpeg", 0.62],
            ["image/jpeg", 0.48]
          ];
          let chosen = "";
          for (const [mime, q] of candidates) {
            const out = canvas.toDataURL(mime, q);
            if (
              (out.startsWith("data:image/webp;base64,") || out.startsWith("data:image/jpeg;base64,")) &&
              out.length <= 90000
            ) {
              chosen = out;
              break;
            }
          }
          URL.revokeObjectURL(objectUrl);
          if (!chosen) {
            reject(new Error("图片压缩后仍偏大，请换一张小一点的图片或改填图片链接。"));
            return;
          }
          const kb = Math.max(1, Math.round((chosen.length * 3) / 4 / 1024));
          resolve({ dataUrl: chosen, info: `本地图片已自动压缩 · 约 ${kb} KB` });
        } catch (err) {
          URL.revokeObjectURL(objectUrl);
          reject(err);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("无法解析该图片文件，请换一张试试。"));
      };
      img.src = objectUrl;
    });
  }

  function clearRecCoverPreview() {
    recState.uploadedCoverData = "";
    recState.uploadedCoverInfo = "";
    const fileInput = document.getElementById("recCoverFileInput");
    const urlInput = document.getElementById("recCoverUrlInput");
    const previewBar = document.getElementById("recCoverPreviewBar");
    const previewImg = document.getElementById("recCoverPreviewImg");
    if (fileInput) fileInput.value = "";
    if (urlInput) urlInput.value = "";
    if (previewImg) previewImg.src = "";
    if (previewBar) previewBar.hidden = true;
  }

  function bindCommunityComposerEvents() {
    const form = document.getElementById("recComposerForm");
    const reasonInput = document.getElementById("recReasonInput");
    const reasonCount = document.getElementById("recReasonCount");
    const fileInput = document.getElementById("recCoverFileInput");
    const urlInput = document.getElementById("recCoverUrlInput");
    const previewBar = document.getElementById("recCoverPreviewBar");
    const previewImg = document.getElementById("recCoverPreviewImg");
    const previewInfo = document.getElementById("recCoverPreviewInfo");
    const clearBtn = document.getElementById("recCoverClearBtn");

    form?.addEventListener("input", (e) => {
      if (e.target.classList.contains("ygn-nickname-input")) {
        const val = e.target.value;
        saveNickname(val);
        document.querySelectorAll(".ygn-nickname-input").forEach((inp) => {
          if (inp !== e.target) inp.value = val;
        });
      }
      setRecFormFeedback("");
    });

    reasonInput?.addEventListener("input", () => {
      if (reasonCount) reasonCount.textContent = `${reasonInput.value.length} / 1200`;
    });

    fileInput?.addEventListener("change", async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      setRecFormFeedback("正在压缩封面图…", false);
      try {
        const { dataUrl, info } = await compressImageFileToDataUrl(file);
        recState.uploadedCoverData = dataUrl;
        recState.uploadedCoverInfo = info;
        if (urlInput) urlInput.value = "";
        if (previewImg) previewImg.src = dataUrl;
        if (previewInfo) previewInfo.textContent = info;
        if (previewBar) previewBar.hidden = false;
        setRecFormFeedback("");
      } catch (err) {
        setRecFormFeedback(err.message || "封面处理失败，请换一张图片。", true);
      }
    });

    urlInput?.addEventListener("change", () => {
      const val = urlInput.value.trim();
      if (!val) {
        if (!recState.uploadedCoverData && previewBar) previewBar.hidden = true;
        return;
      }
      if (!/^https:\/\/.+/i.test(val)) {
        setRecFormFeedback("封面链接仅支持 https:// 开头的安全图片地址。", true);
        return;
      }
      recState.uploadedCoverData = "";
      recState.uploadedCoverInfo = "";
      if (fileInput) fileInput.value = "";
      if (previewImg) previewImg.src = val;
      if (previewInfo) previewInfo.textContent = "外链封面预览";
      if (previewBar) previewBar.hidden = false;
    });

    clearBtn?.addEventListener("click", clearRecCoverPreview);

    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      await handleRecommendationSubmit();
    });
  }

  async function handleRecommendationSubmit() {
    const client = getSupabaseClient();
    const titleEl = document.getElementById("recTitleInput");
    const authorEl = document.getElementById("recAuthorInput");
    const ratingEl = document.getElementById("recRatingInput");
    const taglineEl = document.getElementById("recTaglineInput");
    const urlEl = document.getElementById("recCoverUrlInput");
    const reasonEl = document.getElementById("recReasonInput");
    const submitBtn = document.getElementById("recSubmitBtn");
    const reasonCount = document.getElementById("recReasonCount");

    if (!client || !titleEl || !reasonEl || !submitBtn) {
      setRecFormFeedback("云端服务尚未就绪，请稍后再试。", true);
      return;
    }

    const title = titleEl.value.trim();
    const category = document.querySelector('input[name="recCategory"]:checked')?.value || "manga";
    const tagRaw = document.querySelector('input[name="recTag"]:checked')?.value || "";
    const tag = tagRaw === "GL" || tagRaw === "BG" ? tagRaw : null;
    const author = (authorEl?.value || "").trim();
    const tagline = (taglineEl?.value || "").trim();
    const reason = reasonEl.value.trim();

    if (!title) {
      setRecFormFeedback("请先填写你想安利的作品名称。", true);
      titleEl.focus();
      return;
    }
    if (!reason) {
      setRecFormFeedback("请写几句推荐理由，让大家知道这部作品的魅力！", true);
      reasonEl.focus();
      return;
    }

    let rating = null;
    const ratingStr = (ratingEl?.value || "").trim();
    if (ratingStr !== "") {
      const parsed = Number(ratingStr);
      if (Number.isNaN(parsed) || parsed < 0 || parsed > 110) {
        setRecFormFeedback("推荐分需在 0 到 110 之间，也可以留空不填。", true);
        ratingEl.focus();
        return;
      }
      rating = Math.round(parsed * 100) / 100;
    }

    let coverData = recState.uploadedCoverData || null;
    const urlVal = (urlEl?.value || "").trim();
    if (!coverData && urlVal) {
      if (!/^https:\/\/.+/i.test(urlVal)) {
        setRecFormFeedback("封面链接仅支持 https:// 开头的图片地址。", true);
        urlEl.focus();
        return;
      }
      coverData = urlVal;
    }

    let recommenderName = COMMENT_CONFIG.curatorName;
    if (!commentState.curatorVerified) {
      const nickInput = document.getElementById("recNicknameInput");
      recommenderName = (nickInput?.value || "").trim();
      if (!recommenderName) {
        setRecFormFeedback("请先填一个昵称（无需登录）。", true);
        nickInput?.focus();
        return;
      }
      saveNickname(recommenderName);
    }

    const now = Date.now();
    if (now - recState.lastSubmitAt < 5000) {
      setRecFormFeedback("提交太频繁啦，请稍等几秒再继续安利。", true);
      return;
    }

    const prevText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "正在发布…";
    setRecFormFeedback("");

    try {
      let inserted = null;
      if (commentState.curatorVerified) {
        const isFeatured = Boolean(document.getElementById("recCuratorFeatureCheck")?.checked);
        const { data, error } = await client.rpc("post_curator_recommendation", {
          p_title: title,
          p_category: category,
          p_tag: tag,
          p_author: author,
          p_tagline: tagline,
          p_reason: reason,
          p_cover_data: coverData,
          p_rating: rating,
          p_is_featured: isFeatured,
          p_passcode: commentState.curatorPasscode
        });
        if (error) throw error;
        inserted = data;
      } else {
        const { data, error } = await client
          .from("ygn_recommendations")
          .insert({
            title,
            category,
            tag,
            author,
            tagline,
            reason,
            cover_data: coverData,
            rating,
            recommender_name: recommenderName,
            is_curator: false,
            is_featured: false,
            likes_count: 0
          })
          .select(
            "id, title, category, tag, author, tagline, reason, cover_data, rating, recommender_name, is_curator, is_featured, likes_count, created_at"
          )
          .single();
        if (error) throw error;
        inserted = data;
      }

      recState.lastSubmitAt = Date.now();
      titleEl.value = "";
      if (authorEl) authorEl.value = "";
      if (ratingEl) ratingEl.value = "";
      if (taglineEl) taglineEl.value = "";
      reasonEl.value = "";
      if (reasonCount) reasonCount.textContent = "0 / 1200";
      clearRecCoverPreview();

      if (inserted) {
        mergeUpsertedRecommendation(inserted);
        pushRealtimeActivity("rec", inserted, { showToast: false });
      } else {
        await fetchRecommendations({ force: true });
      }

      recState.userToggledComposer = true;
      recState.composerOpen = false;
      syncCommunityComposerVisibility();

      requestAnimationFrame(() => {
        if (inserted?.id) {
          const card = document.querySelector(`.rec-card[data-rec-id="${inserted.id}"]`);
          if (card) {
            card.classList.add("is-highlighted");
            card.scrollIntoView({ behavior: "smooth", block: "center" });
            setTimeout(() => card.classList.remove("is-highlighted"), 1800);
          }
        }
      });
    } catch (err) {
      console.error("发布访客推荐失败：", err);
      const rawMsg = String(err?.message || "");
      if (rawMsg.includes("invalid_passcode")) {
        clearCuratorSession();
        setRecFormFeedback("主编暗号已失效，请重新认证。", true);
      } else {
        setRecFormFeedback("发布失败，请检查网络或封面格式后重试。", true);
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = commentState.curatorVerified ? "以主编身份发布" : prevText;
    }
  }

  async function handleToggleRecLike(btnEl, recId) {
    const client = getSupabaseClient();
    if (!client || !recId || recState.likingIds.has(recId)) return;

    const alreadyLiked = recState.likedIds.has(recId);
    const delta = alreadyLiked ? -1 : 1;
    const item = recState.items.find((r) => Number(r.id) === recId);
    const prevLikes = Number(item?.likes_count || 0);
    const optimisticLikes = Math.max(0, prevLikes + delta);

    recState.likingIds.add(recId);
    if (alreadyLiked) recState.likedIds.delete(recId);
    else recState.likedIds.add(recId);
    saveLikedRecIds();

    if (item) item.likes_count = optimisticLikes;
    btnEl.classList.toggle("is-liked", !alreadyLiked);
    btnEl.setAttribute("aria-pressed", String(!alreadyLiked));
    const countSpan = btnEl.querySelector(".rec-like-count");
    if (countSpan) countSpan.textContent = String(optimisticLikes);

    try {
      const { data, error } = await client.rpc("like_ygn_recommendation", {
        p_rec_id: recId,
        p_delta: delta
      });
      if (error) throw error;
      if (typeof data === "number") {
        if (item) item.likes_count = data;
        if (countSpan) countSpan.textContent = String(data);
      }
    } catch (err) {
      console.error("同推点赞失败：", err);
      // Rollback optimistic update on failure
      if (alreadyLiked) recState.likedIds.add(recId);
      else recState.likedIds.delete(recId);
      saveLikedRecIds();
      if (item) item.likes_count = prevLikes;
      btnEl.classList.toggle("is-liked", alreadyLiked);
      btnEl.setAttribute("aria-pressed", String(alreadyLiked));
      if (countSpan) countSpan.textContent = String(prevLikes);
    } finally {
      recState.likingIds.delete(recId);
    }
  }

  async function handleToggleRecFeatured(btnEl, recId, nextFeatured) {
    const client = getSupabaseClient();
    if (!client || !commentState.curatorVerified) return;
    btnEl.disabled = true;
    try {
      const { error } = await client.rpc("toggle_ygn_rec_featured", {
        p_rec_id: recId,
        p_featured: nextFeatured,
        p_passcode: commentState.curatorPasscode
      });
      if (error) throw error;
      const item = recState.items.find((r) => Number(r.id) === recId);
      if (item) {
        item.is_featured = nextFeatured;
        renderCommunityListOnly();
      }
    } catch (err) {
      console.error("切换主编置顶失败：", err);
      btnEl.disabled = false;
    }
  }

  async function handleDeleteRecommendation(btnEl, recId) {
    const client = getSupabaseClient();
    if (!client || !commentState.curatorVerified) return;
    btnEl.disabled = true;
    btnEl.textContent = "删除中…";
    try {
      const { error } = await client.rpc("delete_ygn_recommendation", {
        p_rec_id: recId,
        p_passcode: commentState.curatorPasscode
      });
      if (error) throw error;
      mergeDeletedRecommendation({ id: recId });
      removeActivityByDeletedRec({ id: recId });
      fetchCommentCounts();
    } catch (err) {
      console.error("删除访客推荐失败：", err);
      btnEl.disabled = false;
      btnEl.dataset.confirmPending = "";
      btnEl.textContent = "删除失败";
      btnEl.classList.remove("is-confirming");
    }
  }

  function renderRecommendationBookplate(rec, hidden = false) {
    const catInfo = REC_CATEGORY_MAP[rec.category] || REC_CATEGORY_MAP.other;
    const toneCls =
      rec.tag === "GL"
        ? "is-tone-gl"
        : rec.tag === "BG"
        ? "is-tone-bg"
        : `is-tone-${rec.category || "other"}`;
    return `
      <div class="rec-bookplate ${toneCls}" ${hidden ? "hidden" : ""}>
        <span class="rec-bookplate-en">${escapeHtml(catInfo.en)}</span>
        <span class="rec-bookplate-title">${escapeHtml(rec.title)}</span>
        <span class="rec-bookplate-seal">${escapeHtml(rec.tag || catInfo.label)}</span>
      </div>
    `;
  }

  function renderRecommendationCard(rec, idx) {
    const no = String(idx + 1).padStart(2, "0");
    const catInfo = REC_CATEGORY_MAP[rec.category] || REC_CATEGORY_MAP.other;
    const hasCover = Boolean(rec.cover_data);
    const isCurator = Boolean(rec.is_curator);
    const isFeatured = Boolean(rec.is_featured);
    const liked = recState.likedIds.has(Number(rec.id));
    const displayName = isCurator ? COMMENT_CONFIG.curatorName : rec.recommender_name;
    const [colA, colB] = getAvatarPalette(displayName);
    const threadKey = `rec:${rec.id}`;
    const commentCount = commentState.counts.get(threadKey) || 0;

    const avatarHtml = isCurator
      ? `<span class="ygn-c-avatar is-curator"><img src="${escapeHtml(COMMENT_CONFIG.curatorAvatar)}" alt="${escapeHtml(displayName)}" loading="lazy" /></span>`
      : `<span class="ygn-c-avatar" style="background: linear-gradient(135deg, ${colA}, ${colB});">${escapeHtml(getAvatarInitial(displayName))}</span>`;

    const ratingHtml =
      rec.rating != null
        ? `<div class="rec-score-pill has-num"><span class="rec-score-val">${formatScore(rec.rating)}</span><span class="rec-score-unit">分 · 推荐自评</span></div>`
        : `<div class="rec-score-pill"><span class="rec-score-label">强烈安利 · 访客私藏</span></div>`;

    const curatorControlsHtml = commentState.curatorVerified
      ? `
        <div class="rec-curator-controls">
          <button
            class="comments-mini-btn ${isFeatured ? "is-curator-mini is-verified" : ""}"
            type="button"
            data-rec-feature-id="${rec.id}"
            data-rec-featured="${isFeatured ? "true" : "false"}"
          >${isFeatured ? "取消置顶" : "主编置顶"}</button>
          <button
            class="comments-mini-btn is-danger-mini"
            type="button"
            data-rec-delete-id="${rec.id}"
          >删除</button>
        </div>
      `
      : "";

    return `
      <article class="rec-card ${isFeatured ? "is-featured" : ""} ${isCurator ? "is-curator-rec" : ""}" data-rec-id="${rec.id}">
        <div class="rec-card-main">
          <aside class="rec-cover-col">
            <div
              class="rec-cover-shell ${hasCover ? "has-photo" : ""}"
              ${hasCover ? `data-cover="${escapeHtml(rec.cover_data)}" data-caption="${escapeHtml(rec.title)}${rec.author ? " — " + escapeHtml(rec.author) : ""}"` : ""}
            >
              ${
                hasCover
                  ? `<img class="rec-cover-img" src="${escapeHtml(rec.cover_data)}" alt="${escapeHtml(rec.title)} 封面" loading="lazy" />${renderRecommendationBookplate(rec, true)}`
                  : renderRecommendationBookplate(rec, false)
              }
              <span class="rec-index-badge">PICK ${no}</span>
            </div>
            ${ratingHtml}
          </aside>

          <div class="rec-body-col">
            <div class="rec-meta-row">
              <div class="rec-meta-left">
                <span class="section-pill">${escapeHtml(catInfo.label)}</span>
                ${rec.tag ? renderCustomTagsHtml([rec.tag]) : ""}
                ${isFeatured ? `<span class="rec-featured-pill">主编置顶 · YOROIZUKA 认可</span>` : ""}
                ${rec.author ? `<span class="author-tag">作者 · ${escapeHtml(rec.author)}</span>` : ""}
              </div>
              <time class="rec-time" datetime="${escapeHtml(rec.created_at)}" title="${escapeHtml(formatFullTime(rec.created_at))}">${escapeHtml(formatCommentTime(rec.created_at))}</time>
            </div>

            <h3 class="rec-title">${escapeHtml(rec.title)}</h3>
            ${rec.tagline ? `<blockquote class="rec-tagline">${escapeHtml(rec.tagline)}</blockquote>` : ""}
            <div class="rec-reason">${escapeHtml(rec.reason)}</div>

            <div class="rec-foot-bar">
              <div class="rec-recommender">
                ${avatarHtml}
                <div class="rec-recommender-meta">
                  <span class="rec-recommender-label">推荐人</span>
                  <span class="rec-recommender-name">
                    ${escapeHtml(displayName)}
                    ${isCurator ? `<span class="ygn-curator-badge">YGN 主编</span>` : ""}
                  </span>
                </div>
              </div>

              <div class="rec-foot-actions">
                ${curatorControlsHtml}
                <button
                  class="rec-like-btn ${liked ? "is-liked" : ""}"
                  type="button"
                  data-rec-like-id="${rec.id}"
                  aria-pressed="${liked ? "true" : "false"}"
                  title="${liked ? "取消同推" : "我也喜欢这部作品，+1 同推"}"
                >
                  <svg class="rec-like-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M10 16.5L8.7 15.3C4.4 11.4 1.8 9 1.8 6C1.8 3.6 3.7 1.8 6.1 1.8C7.5 1.8 8.9 2.5 10 3.6C11.1 2.5 12.5 1.8 13.9 1.8C16.3 1.8 18.2 3.6 18.2 6C18.2 9 15.6 11.4 11.3 15.3L10 16.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
                  </svg>
                  <span>+1 同推</span>
                  <span class="rec-like-count">${Number(rec.likes_count || 0)}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          class="work-comments-block is-rec-comments"
          id="rec-comments-${rec.id}"
          data-comment-thread="${threadKey}"
          data-work-title="${escapeHtml(rec.title)}"
        >
          <button
            class="comments-trigger"
            type="button"
            aria-expanded="false"
            aria-controls="rec-comments-panel-${rec.id}"
          >
            <span class="comments-trigger-left">
              <svg class="comments-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M3.2 4.6C3.2 3.7 3.9 3 4.8 3H15.2C16.1 3 16.8 3.7 16.8 4.6V12.6C16.8 13.5 16.1 14.2 15.2 14.2H9.2L5.2 17.1V14.2H4.8C3.9 14.2 3.2 13.5 3.2 12.6V4.6Z" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" />
                <line x1="6.4" y1="7.2" x2="13.6" y2="7.2" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" />
                <line x1="6.4" y1="10.2" x2="11.4" y2="10.2" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" />
              </svg>
              <span class="comments-trigger-title">聊聊这部安利 · 《${escapeHtml(rec.title)}》</span>
              <span class="comments-live-count" ${commentCount > 0 ? "" : "hidden"}>${commentCount > 0 ? `${commentCount} 条评论` : ""}</span>
            </span>
            <span class="comments-trigger-right">
              <span class="comments-sync-pill">免登录实时评论</span>
              <span class="comments-state">展开评论</span>
              <span class="comments-chevron" aria-hidden="true"></span>
            </span>
          </button>
          <div class="comments-panel" id="rec-comments-panel-${rec.id}" hidden>
            <div class="comments-panel-bar">
              <span class="comments-panel-tip">无需登录，填个昵称即可和同好讨论这部推荐</span>
              <div class="comments-panel-actions">
                <button class="comments-mini-btn" type="button" data-refresh-comment>刷新评论</button>
                <button class="comments-mini-btn is-curator-mini ${commentState.curatorVerified ? "is-verified" : ""}" type="button" data-open-curator-modal>${commentState.curatorVerified ? "主编已认证" : "主编认证"}</button>
              </div>
            </div>
            <div class="ygn-comments-mount" data-comment-thread="${threadKey}"></div>
          </div>
        </div>
      </article>
    `;
  }

  function renderCommunityListOnly() {
    const listEl = document.getElementById("recCardsList");
    if (!listEl) return;

    if (recState.loading && !recState.loaded) {
      listEl.innerHTML = `<div class="ygn-comments-placeholder">正在连接云端访客安利墙…</div>`;
      return;
    }

    if (recState.error && !recState.loaded) {
      listEl.innerHTML = `
        <div class="ygn-comments-error">
          <span>${escapeHtml(recState.error)}</span>
          <button class="comments-mini-btn" type="button" data-retry-recs>重新加载</button>
        </div>
      `;
      return;
    }

    const items = getFilteredSortedRecommendations();
    const pageMeta = paginateList(items, recState.pageSize, recState.currentPage);
    recState.currentPage = pageMeta.safePage;
    const isFiltered =
      recState.activeCategory !== "all" || recState.activeTag !== "all" || state.searchQuery.trim() !== "";

    if (!items.length) {
      if (isFiltered && recState.items.length > 0) {
        listEl.innerHTML = `
          <div class="empty-state">
            <h3 class="empty-state-title">没有找到符合当前筛选的访客推荐</h3>
            <p class="empty-state-desc">换个分类或清空搜索关键词再看看吧。</p>
            <button class="empty-reset-btn" type="button" data-reset-filters>显示全部安利</button>
          </div>
        `;
      } else {
        listEl.innerHTML = `
          <div class="empty-state">
            <h3 class="empty-state-title">访客安利墙 · 虚位以待</h3>
            <p class="empty-state-desc">还没有人推荐作品——就在上方表单填上你最爱的一部，成为第一位安利人吧。</p>
          </div>
        `;
      }
      return;
    }

    listEl.innerHTML =
      pageMeta.pageItems
        .map((rec, idx) => renderRecommendationCard(rec, pageMeta.startIdx + idx))
        .join("") + renderPaginationBarHtml(pageMeta, recState.pageSize, "community");
  }

  /* ------------------------------------------------------------------------
     右下角实时动态通知气泡（仅展示谁、何时、在何处发表评论或安利，支持点击直达）
     ------------------------------------------------------------------------ */
  function loadActivityLastSeen() {
    try {
      const raw = Number(localStorage.getItem(ACTIVITY_LAST_SEEN_KEY) || 0);
      activityState.lastSeenAt = Number.isFinite(raw) ? raw : 0;
    } catch (_) {
      activityState.lastSeenAt = 0;
    }
  }

  function markActivityAllRead() {
    const latestMs = activityState.items.length
      ? Math.max(Date.now(), new Date(activityState.items[0].createdAt).getTime() || Date.now())
      : Date.now();
    activityState.lastSeenAt = latestMs;
    activityState.unreadCount = 0;
    try {
      localStorage.setItem(ACTIVITY_LAST_SEEN_KEY, String(latestMs));
    } catch (_) {}
    updateActivityBadge();
  }

  function updateActivityBadge() {
    const badge = document.getElementById("activityBadge");
    if (!badge) return;
    if (activityState.unreadCount > 0) {
      badge.textContent = activityState.unreadCount > 9 ? "9+" : String(activityState.unreadCount);
      badge.hidden = false;
    } else {
      badge.textContent = "";
      badge.hidden = true;
    }
  }

  function normalizeActivityItem(kind, row) {
    if (!row || !row.id) return null;
    if (kind === "rec") {
      return {
        key: `rec:${row.id}`,
        kind: "rec",
        id: Number(row.id),
        actorName: row.is_curator ? COMMENT_CONFIG.curatorName : row.recommender_name || "访客",
        isCurator: Boolean(row.is_curator),
        recId: Number(row.id),
        recTitle: row.title || "未命名作品",
        recCategory: row.category || "other",
        createdAt: row.created_at || new Date().toISOString()
      };
    }
    return {
      key: `comment:${row.id}`,
      kind: "comment",
      id: Number(row.id),
      actorName: row.is_curator ? COMMENT_CONFIG.curatorName : row.author_name || "访客",
      isCurator: Boolean(row.is_curator),
      threadKey: row.thread_key || "",
      parentId: row.parent_id ? Number(row.parent_id) : null,
      createdAt: row.created_at || new Date().toISOString()
    };
  }

  function describeActivityPlace(item) {
    if (item.kind === "rec") {
      const catLabel = REC_CATEGORY_MAP[item.recCategory]?.label || "作品";
      return {
        badgeText: "新安利",
        badgeCls: "is-rec",
        plainSummary: `${item.actorName} 在访客安利墙推荐了${catLabel}《${item.recTitle}》`,
        htmlText: `在 <span class="act-target">访客安利墙</span> 推荐了${escapeHtml(catLabel)} <strong class="act-work">《${escapeHtml(item.recTitle)}》</strong>`
      };
    }

    const tk = item.threadKey || "";
    const verb = item.parentId ? "回复了评论" : "发表了评论";

    if (tk === COMMENT_CONFIG.guestbookThreadKey) {
      return {
        badgeText: "留言板",
        badgeCls: "is-guestbook",
        plainSummary: `${item.actorName} 在全站留言板${item.parentId ? "回复了一条留言" : "留下了新消息"}`,
        htmlText: `在 <span class="act-target">全站留言板</span> ${item.parentId ? "回复了一条留言" : "留下了新消息"}`
      };
    }

    if (tk.startsWith("work:")) {
      const title = tk.slice(5);
      return {
        badgeText: "作品评论",
        badgeCls: "is-comment",
        plainSummary: `${item.actorName} 在《${title}》下${verb}`,
        htmlText: `在 <strong class="act-work">《${escapeHtml(title)}》</strong> 底下${verb}`
      };
    }

    if (tk.startsWith("rec:")) {
      const recId = Number(tk.slice(4));
      const matchedRec =
        recState.items.find((r) => Number(r.id) === recId) ||
        activityState.items.find((a) => a.kind === "rec" && Number(a.recId) === recId);
      const recTitle = matchedRec?.title || matchedRec?.recTitle || "";
      const labelHtml = recTitle
        ? `访客安利 <strong class="act-work">《${escapeHtml(recTitle)}》</strong>`
        : `<span class="act-target">访客安利作品</span>`;
      return {
        badgeText: "安利评论",
        badgeCls: "is-comment",
        plainSummary: `${item.actorName} 在${recTitle ? `访客安利《${recTitle}》` : "访客安利"}下${verb}`,
        htmlText: `在 ${labelHtml} 底下${verb}`
      };
    }

    return {
      badgeText: "新评论",
      badgeCls: "is-comment",
      plainSummary: `${item.actorName} ${verb}`,
      htmlText: `${verb}`
    };
  }

  async function fetchActivityFeed(opts = {}) {
    const client = getSupabaseClient();
    if (!client) return;
    if (activityState.loading && !opts.force) return;
    activityState.loading = true;
    activityState.error = "";
    if (activityState.open && !activityState.loaded) {
      renderActivityList();
    }

    try {
      const [cRes, rRes] = await Promise.all([
        client
          .from("ygn_comments")
          .select("id, thread_key, parent_id, author_name, is_curator, created_at")
          .order("created_at", { ascending: false })
          .limit(24),
        client
          .from("ygn_recommendations")
          .select("id, title, category, recommender_name, is_curator, created_at")
          .order("created_at", { ascending: false })
          .limit(20)
      ]);
      if (cRes.error) throw cRes.error;
      if (rRes.error) throw rRes.error;

      const combined = [];
      for (const row of cRes.data || []) {
        const norm = normalizeActivityItem("comment", row);
        if (norm) combined.push(norm);
      }
      for (const row of rRes.data || []) {
        const norm = normalizeActivityItem("rec", row);
        if (norm) combined.push(norm);
      }
      combined.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      activityState.items = combined.slice(0, 32);
      activityState.loaded = true;

      if (activityState.open) {
        markActivityAllRead();
      } else {
        activityState.unreadCount = activityState.items.filter(
          (item) => (new Date(item.createdAt).getTime() || 0) > activityState.lastSeenAt
        ).length;
        updateActivityBadge();
      }
    } catch (err) {
      console.warn("获取实时动态通知失败：", err);
      activityState.error = "暂时连不上实时动态，请稍后重试。";
    } finally {
      activityState.loading = false;
      if (activityState.open) renderActivityList();
    }
  }

  function showActivityToast(item) {
    const toast = document.getElementById("activityToast");
    if (!toast || activityState.open) return;
    const desc = describeActivityPlace(item);
    activityState.latestToastItem = item;
    toast.innerHTML = `
      <span class="activity-toast-dot" aria-hidden="true"></span>
      <span class="activity-toast-text">${escapeHtml(desc.plainSummary)}</span>
    `;
    toast.hidden = false;
    requestAnimationFrame(() => toast.classList.add("is-shown"));
    clearTimeout(activityState.toastTimer);
    activityState.toastTimer = setTimeout(hideActivityToast, 4600);
  }

  function hideActivityToast() {
    const toast = document.getElementById("activityToast");
    if (!toast) return;
    clearTimeout(activityState.toastTimer);
    toast.classList.remove("is-shown");
    setTimeout(() => {
      if (!toast.classList.contains("is-shown")) {
        toast.hidden = true;
      }
    }, 240);
  }

  function pushRealtimeActivity(kind, row, opts = {}) {
    const item = normalizeActivityItem(kind, row);
    if (!item) return;
    if (activityState.items.some((x) => x.key === item.key)) return;

    activityState.items.unshift(item);
    if (activityState.items.length > 32) {
      activityState.items.length = 32;
    }
    activityState.loaded = true;

    if (activityState.open) {
      markActivityAllRead();
      renderActivityList();
    } else if (opts.showToast) {
      activityState.unreadCount += 1;
      updateActivityBadge();
      showActivityToast(item);
    }
  }

  function removeActivityByDeletedComment(oldRow) {
    if (!oldRow || !oldRow.id) return;
    const delId = Number(oldRow.id);
    const next = activityState.items.filter(
      (item) => !(item.kind === "comment" && (item.id === delId || item.parentId === delId))
    );
    if (next.length !== activityState.items.length) {
      activityState.items = next;
      if (activityState.open) renderActivityList();
    }
  }

  function removeActivityByDeletedRec(oldRow) {
    if (!oldRow || !oldRow.id) return;
    const recId = Number(oldRow.id);
    const tk = `rec:${recId}`;
    const next = activityState.items.filter(
      (item) =>
        !(item.kind === "rec" && item.recId === recId) &&
        !(item.kind === "comment" && item.threadKey === tk)
    );
    if (next.length !== activityState.items.length) {
      activityState.items = next;
      if (activityState.open) renderActivityList();
    }
  }

  function openActivityPopover() {
    const pop = document.getElementById("activityPopover");
    const fab = document.getElementById("activityFab");
    if (!pop || !fab) return;
    hideActivityToast();
    activityState.open = true;
    pop.hidden = false;
    fab.setAttribute("aria-expanded", "true");
    fab.classList.add("is-open");
    requestAnimationFrame(() => pop.classList.add("is-open"));
    markActivityAllRead();
    if (!activityState.loaded) {
      fetchActivityFeed();
    } else {
      renderActivityList();
    }
  }

  function closeActivityPopover() {
    const pop = document.getElementById("activityPopover");
    const fab = document.getElementById("activityFab");
    if (!pop || !activityState.open) return;
    activityState.open = false;
    pop.classList.remove("is-open");
    if (fab) {
      fab.setAttribute("aria-expanded", "false");
      fab.classList.remove("is-open");
    }
    setTimeout(() => {
      if (!activityState.open) pop.hidden = true;
    }, 200);
  }

  function toggleActivityPopover() {
    if (activityState.open) closeActivityPopover();
    else openActivityPopover();
  }

  function jumpToRecommendation(recId, opts = {}) {
    closeActivityPopover();
    closeTocDrawer();
    state.activeSection = "community";
    recState.activeCategory = "all";
    recState.activeTag = "all";
    state.searchQuery = "";
    const searchInput = document.getElementById("searchInput");
    const searchClear = document.getElementById("searchClear");
    if (searchInput) searchInput.value = "";
    if (searchClear) searchClear.hidden = true;

    const list = getFilteredSortedRecommendations();
    const targetIdx = list.findIndex((r) => Number(r.id) === Number(recId));
    if (targetIdx >= 0 && recState.pageSize !== "all") {
      recState.currentPage = Math.floor(targetIdx / Number(recState.pageSize)) + 1;
    } else {
      recState.currentPage = 1;
    }

    renderSectionTabs();
    renderWorks();

    requestAnimationFrame(() => {
      const card = document.querySelector(`.rec-card[data-rec-id="${recId}"]`);
      if (card) {
        card.classList.add("is-highlighted");
        if (opts.openComments) {
          const trigger = card.querySelector(".comments-trigger");
          if (trigger && trigger.getAttribute("aria-expanded") !== "true") {
            trigger.click();
          }
          const block = card.querySelector(".work-comments-block");
          (block || card).scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          card.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        setTimeout(() => card.classList.remove("is-highlighted"), 1800);
      } else {
        document.getElementById("stageMeta")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  function navigateToActivityItem(item) {
    closeActivityPopover();
    if (item.kind === "rec") {
      jumpToRecommendation(item.recId);
      return;
    }
    const tk = item.threadKey || "";
    if (tk === COMMENT_CONFIG.guestbookThreadKey) {
      ensureGuestbookMounted();
      document.getElementById("guestbook")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (tk.startsWith("work:")) {
      const title = tk.slice(5);
      const matched = getAllItems().find((w) => w.title === title);
      if (matched) {
        jumpToWork(matched.globalOrder, { openComments: true });
      }
      return;
    }
    if (tk.startsWith("rec:")) {
      const recId = Number(tk.slice(4));
      if (recId) jumpToRecommendation(recId, { openComments: true });
    }
  }

  function renderActivityList() {
    const listEl = document.getElementById("activityList");
    if (!listEl) return;

    if (activityState.loading && !activityState.loaded) {
      listEl.innerHTML = `<div class="activity-empty">正在拉取最新动态…</div>`;
      return;
    }
    if (activityState.error && !activityState.loaded) {
      listEl.innerHTML = `
        <div class="activity-empty">
          <p>${escapeHtml(activityState.error)}</p>
          <button class="comments-mini-btn" type="button" data-retry-activity>重新拉取</button>
        </div>
      `;
      return;
    }

    const filtered =
      activityState.filter === "all"
        ? activityState.items
        : activityState.items.filter((i) => i.kind === activityState.filter);

    if (!filtered.length) {
      const tip =
        activityState.filter === "rec"
          ? "暂时还没有新的访客安利记录，快去安利墙抢沙发吧。"
          : activityState.filter === "comment"
          ? "暂时还没有新的评论通知，等有人留言就会实时出现在这里。"
          : "风很安静，还没有新的评论或安利通知——有新动静会第一时间亮起红点提醒你。";
      listEl.innerHTML = `<div class="activity-empty">${tip}</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((item) => {
        const desc = describeActivityPlace(item);
        const [colA, colB] = getAvatarPalette(item.actorName);
        const avatarHtml = item.isCurator
          ? `<span class="act-avatar is-curator"><img src="${escapeHtml(COMMENT_CONFIG.curatorAvatar)}" alt="" /></span>`
          : `<span class="act-avatar" style="background: linear-gradient(135deg, ${colA}, ${colB});">${escapeHtml(getAvatarInitial(item.actorName))}</span>`;

        return `
          <button class="activity-item" type="button" data-activity-key="${escapeHtml(item.key)}">
            ${avatarHtml}
            <span class="activity-item-body">
              <span class="activity-item-line">
                <strong class="act-actor">${escapeHtml(item.actorName)}</strong>
                ${item.isCurator ? `<span class="act-curator-tag">主编</span>` : ""}
                <span class="act-sentence">${desc.htmlText}</span>
              </span>
              <span class="activity-item-meta">
                <span class="act-kind-pill ${desc.badgeCls}">${desc.badgeText}</span>
                <time class="act-time" datetime="${escapeHtml(item.createdAt)}" title="${escapeHtml(formatFullTime(item.createdAt))}">${escapeHtml(formatCommentTime(item.createdAt))}</time>
                <span class="act-jump">直达 →</span>
              </span>
            </span>
          </button>
        `;
      })
      .join("");
  }

  function initCommentSystem() {
    loadLikedRecIds();
    loadActivityLastSeen();
    const client = getSupabaseClient();
    if (!client) {
      updateRealtimeBadge("offline");
      return;
    }
    ensureGuestbookMounted();
    fetchCommentCounts();
    fetchRecommendations();
    fetchActivityFeed();
    restoreCuratorSessionIfAny();
    subscribeCommentsRealtime();
  }

  async function init() {
    if (window.YURI_ANNUAL_DATA) {
      state.data = window.YURI_ANNUAL_DATA;
    } else {
      try {
        const res = await fetch("./data.json");
        state.data = await res.json();
      } catch (err) {
        console.error("加载数据失败：", err);
        document.getElementById("worksContainer").innerHTML = renderEmptyState("数据加载异常");
        return;
      }
    }

    if (state.data?.meta?.title) {
      document.getElementById("siteTitle").textContent = state.data.meta.title;
      document.title = `${state.data.meta.title} | ${state.data.meta.curator || "Yoroizuka"}`;
    }
    if (state.data?.meta?.avatar) {
      const avatarEl = document.getElementById("curatorAvatar");
      if (avatarEl) avatarEl.src = state.data.meta.avatar;
    }
    if (state.data?.meta?.curator) {
      const nameEl = document.getElementById("curatorName");
      if (nameEl) nameEl.textContent = state.data.meta.curator;
    }
    if (state.data?.meta?.disclaimer) {
      const discEl = document.getElementById("curatorDisclaimer");
      if (discEl) discEl.textContent = state.data.meta.disclaimer;
    }

    loadSavedPageSize();
    bindEvents();
    renderHeroMetrics();
    renderHeroSpotlight();
    renderTierLegend();
    if (window.location.hash === "#community") {
      state.activeSection = "community";
    }
    renderSectionTabs();
    renderWorks();
    initCommentSystem();
    initSakuraCanvas();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (state.viewMode === "editorial") {
          setupReviewCollapsibles();
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
