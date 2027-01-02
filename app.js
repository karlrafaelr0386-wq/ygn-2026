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
    anime: "ANIME COLLECTION"
  };

  const SECTION_NAME_MAP = {
    manga: "漫画区",
    novel: "小说区",
    anime: "动漫区"
  };

  const SECTION_SHORT_MAP = {
    manga: "漫画",
    novel: "小说",
    anime: "动漫"
  };

  const state = {
    data: null,
    activeSection: "all",
    activeTier: "all",
    activeTag: "all",
    searchQuery: "",
    sortBy: "order",
    viewMode: "editorial"
  };

  const REVIEW_COLLAPSED_HEIGHT = 316;
  const REVIEW_OVERFLOW_TOLERANCE = 68;

  const GISCUS_CONFIG = {
    originHost: "https://giscus.app",
    repo: "karlrafaelr0386-wq/ygn-2026",
    repoId: "R_kgDOWkObBQ",
    category: "General",
    categoryId: "DIC_kwDOWkObBc4DO-vn",
    theme: "noborder_light",
    lang: "zh-CN",
    liveSiteUrl: "https://karlrafaelr0386-wq.github.io/ygn-2026/",
    guestbookTerm: "YGN全站留言板｜2026年度茶话会"
  };

  let revealObserver = null;
  let reviewResizeTimer = null;
  let giscusMessageBound = false;
  let guestbookMounted = false;
  const giscusInstances = new Map();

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
      }))
    ];

    tabsEl.innerHTML = tabs
      .map(
        (t) => `
          <button
            class="tab-btn ${state.activeSection === t.id ? "is-active" : ""}"
            type="button"
            role="tab"
            aria-selected="${state.activeSection === t.id}"
            data-section="${escapeHtml(t.id)}"
          >
            <span>${escapeHtml(t.name)}</span>
            <span class="tab-count">${t.count}</span>
          </button>
        `
      )
      .join("");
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

  function renderEditorialCard(item, idx) {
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
        class="work-card tier-${tier.id} ${idx === 0 ? "is-visible" : "reveal-pending"} ${isGoat ? "is-goat" : ""} ${isTranscendent ? "is-transcendent" : ""} ${isElite ? "is-elite" : ""} ${isDistorted ? "is-distorted" : ""}"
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
        <!-- 作品独立实时评论区（点击按需加载 Giscus） -->
        <div
          class="work-comments-block"
          id="work-comments-${item.globalOrder}"
          data-comment-term="${escapeHtml(`YGN作品评鉴｜${item.title}`)}"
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
              <span class="comments-live-count" hidden></span>
            </span>
            <span class="comments-trigger-right">
              <span class="comments-sync-pill">GitHub 实时评论</span>
              <span class="comments-state">展开评论</span>
              <span class="comments-chevron" aria-hidden="true"></span>
            </span>
          </button>
          <div class="comments-panel" id="work-comments-panel-${item.globalOrder}" hidden>
            <div class="comments-panel-bar">
              <span class="comments-panel-tip">登录 GitHub 账号即可实时发表评论与回应</span>
              <div class="comments-panel-actions">
                <button class="comments-mini-btn" type="button" data-refresh-comment>刷新评论</button>
                <a class="comments-mini-btn is-link" data-discussion-link href="https://github.com/karlrafaelr0386-wq/ygn-2026/discussions" target="_blank" rel="noopener noreferrer">原帖 →</a>
              </div>
            </div>
            <div class="giscus-mount"></div>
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
     通用定位直达（Spotlight / 目录榜单 / 速览抽屉共用）
     ------------------------------------------------------------------------ */
  function jumpToWork(globalOrder) {
    closeTocDrawer();
    const orderNum = Number(globalOrder);
    const currentItems = getFilteredSortedItems();
    const isVisibleInCurrent = currentItems.some((i) => i.globalOrder === orderNum);

    if (!isVisibleInCurrent) {
      state.activeSection = "all";
      state.activeTier = "all";
      state.activeTag = "all";
      state.searchQuery = "";
      const searchInput = document.getElementById("searchInput");
      const searchClear = document.getElementById("searchClear");
      if (searchInput) searchInput.value = "";
      if (searchClear) searchClear.hidden = true;
      renderSectionTabs();
    }

    if (state.viewMode !== "editorial") {
      setViewMode("editorial");
    } else if (!isVisibleInCurrent) {
      renderWorks();
    }

    requestAnimationFrame(() => {
      const targetCard = document.querySelector(`.work-card[data-work-order="${orderNum}"]`);
      if (targetCard) {
        targetCard.classList.remove("reveal-pending");
        targetCard.classList.add("is-visible", "is-highlighted");
        targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => targetCard.classList.remove("is-highlighted"), 1600);
      }
    });
  }

  function resetAllFilters() {
    state.activeTier = "all";
    state.activeTag = "all";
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
    const secItems = getSectionItems();
    const items = getFilteredSortedItems();
    const container = document.getElementById("worksContainer");
    const stageMeta = document.getElementById("stageMeta");

    const currentSectionName =
      state.activeSection === "all"
        ? "全部收录作品"
        : (state.data.sections || []).find((s) => s.id === state.activeSection)?.name || "作品列表";
    const sectionEn = SECTION_EN_MAP[state.activeSection] || "ARCHIVE";

    const isFiltered =
      state.activeTier !== "all" || state.activeTag !== "all" || state.searchQuery.trim() !== "";
    const countLabel = isFiltered
      ? `筛出 ${items.length} / ${secItems.length} 部作品`
      : `共收录 ${items.length} 部作品`;

    stageMeta.innerHTML = `
      <div class="stage-heading-wrap">
        <h2 class="stage-heading">${escapeHtml(currentSectionName)}</h2>
        <span class="stage-heading-en">${escapeHtml(sectionEn)}</span>
      </div>
      <span class="stage-count">${countLabel}</span>
    `;

    renderTierFilterBar();
    renderTocList(items.length ? items : getAllItems());

    container.classList.toggle("is-index-view", state.viewMode === "index");

    if (items.length === 0) {
      container.innerHTML = renderEmptyState(currentSectionName, secItems.length > 0 && isFiltered);
      return;
    }

    container.innerHTML =
      state.viewMode === "index"
        ? items.map((item, idx) => renderIndexRow(item, idx)).join("")
        : items.map((item, idx) => renderEditorialCard(item, idx)).join("");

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
      renderSectionTabs();
      renderWorks();
    });

    // 搜索框实时筛选
    const searchInput = document.getElementById("searchInput");
    const searchClear = document.getElementById("searchClear");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        if (searchClear) searchClear.hidden = !state.searchQuery.trim();
        renderWorks();
      });
    }
    if (searchClear) {
      searchClear.addEventListener("click", () => {
        state.searchQuery = "";
        if (searchInput) {
          searchInput.value = "";
          searchInput.focus();
        }
        searchClear.hidden = true;
        renderWorks();
      });
    }

    // 段位与标签筛选栏
    document.getElementById("tierFilterBar")?.addEventListener("click", (e) => {
      const resetBtn = e.target.closest("[data-reset-filters]");
      if (resetBtn) {
        resetAllFilters();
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
        renderWorks();
        return;
      }

      const tagBtn = e.target.closest("[data-tag-filter]");
      if (tagBtn) {
        const val = tagBtn.dataset.tagFilter;
        state.activeTag = state.activeTag === val ? "all" : val;
        renderWorks();
      }
    });

    // 排序切换
    document.getElementById("sortSelect").addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      renderWorks();
    });

    // 视图切换
    document.querySelector(".view-switch").addEventListener("click", (e) => {
      const btn = e.target.closest(".view-btn");
      if (!btn) return;
      setViewMode(btn.dataset.view);
    });

    // 作品区事件委托
    document.getElementById("worksContainer").addEventListener("click", (e) => {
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
        const mount = block?.querySelector(".giscus-mount");
        const stateLabel = commentToggleBtn.querySelector(".comments-state");
        const expanded = commentToggleBtn.getAttribute("aria-expanded") === "true";
        commentToggleBtn.setAttribute("aria-expanded", String(!expanded));
        if (block) block.classList.toggle("is-open", !expanded);
        if (panel) panel.hidden = expanded;
        if (stateLabel) stateLabel.textContent = expanded ? "展开评论" : "收起评论";
        if (!expanded && mount && !mount.dataset.giscusMounted) {
          mountGiscusWidget(mount, {
            term: block.dataset.commentTerm,
            anchorId: block.id,
            countEl: block.querySelector(".comments-live-count"),
            linkEl: block.querySelector("[data-discussion-link]")
          });
        }
        return;
      }

      const refreshCommentBtn = e.target.closest("[data-refresh-comment]");
      if (refreshCommentBtn) {
        const block = refreshCommentBtn.closest(".work-comments-block");
        const mount = block?.querySelector(".giscus-mount");
        if (mount && block) {
          mountGiscusWidget(mount, {
            term: block.dataset.commentTerm,
            anchorId: block.id,
            countEl: block.querySelector(".comments-live-count"),
            linkEl: block.querySelector("[data-discussion-link]"),
            forceReload: true
          });
        }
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
        setBubbleOpen(false);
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

    // 滚动监听：阅读进度光丝 + 返回顶部显隐
    const backBtn = document.getElementById("backToTop");
    const progressEl = document.getElementById("scrollProgress");
    const onScroll = () => {
      const scrollY = window.scrollY;
      if (backBtn) {
        backBtn.classList.toggle("is-shown", scrollY > 420);
      }
      if (progressEl) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(100, Math.max(0, (scrollY / docH) * 100)) : 0;
        progressEl.style.width = `${pct.toFixed(2)}%`;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (backBtn) {
      backBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // 全站留言板快捷直达与刷新
    const scrollToGuestbook = () => {
      const gb = document.getElementById("guestbook");
      if (!gb) return;
      ensureGuestbookMounted();
      gb.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    document.getElementById("heroGuestbookJump")?.addEventListener("click", scrollToGuestbook);
    document.getElementById("guestbookFab")?.addEventListener("click", scrollToGuestbook);
    document.getElementById("guestbookRefreshBtn")?.addEventListener("click", () => {
      const mount = document.getElementById("guestbookMount");
      if (!mount) return;
      mountGiscusWidget(mount, {
        term: GISCUS_CONFIG.guestbookTerm,
        anchorId: "guestbook",
        countEl: document.getElementById("guestbookCountPill"),
        linkEl: document.getElementById("guestbookDiscussLink"),
        forceReload: true
      });
    });
  }

  /* ------------------------------------------------------------------------
     多实例 Giscus 线上实时评论系统（支持全站留言板 + 93 部作品独立评论区互不干扰）
     ------------------------------------------------------------------------ */
  function isOnlineHttpContext() {
    return window.location.protocol === "http:" || window.location.protocol === "https:";
  }

  function bootstrapGiscusSession() {
    if (!isOnlineHttpContext()) return "";
    let session = "";
    try {
      const url = new URL(window.location.href);
      const fromUrl = url.searchParams.get("giscus") || "";
      const saved = localStorage.getItem("giscus-session");
      if (fromUrl) {
        session = fromUrl;
        localStorage.setItem("giscus-session", JSON.stringify(fromUrl));
        url.searchParams.delete("giscus");
        window.history.replaceState(undefined, document.title, url.toString());
      } else if (saved) {
        session = JSON.parse(saved) || "";
      }
    } catch (err) {
      try {
        localStorage.removeItem("giscus-session");
      } catch (_) {}
    }
    return session;
  }

  function buildGiscusIframeUrl(term, anchorId, session) {
    const baseUrl = new URL(window.location.href);
    baseUrl.searchParams.delete("giscus");
    baseUrl.hash = "";
    const cleanUrl = baseUrl.toString();
    const originVal = anchorId ? `${cleanUrl}#${anchorId}` : cleanUrl;
    const descMeta = document.querySelector("meta[name='description']");

    const params = new URLSearchParams({
      origin: originVal,
      session: session || "",
      theme: GISCUS_CONFIG.theme,
      reactionsEnabled: "1",
      emitMetadata: "1",
      inputPosition: "top",
      repo: GISCUS_CONFIG.repo,
      repoId: GISCUS_CONFIG.repoId,
      category: GISCUS_CONFIG.category,
      categoryId: GISCUS_CONFIG.categoryId,
      strict: "1",
      description: descMeta ? descMeta.content : "",
      backLink: originVal,
      term
    });

    return `${GISCUS_CONFIG.originHost}/${GISCUS_CONFIG.lang}/widget?${params.toString()}`;
  }

  function bindGlobalGiscusMessageRouter() {
    if (giscusMessageBound) return;
    giscusMessageBound = true;

    window.addEventListener("message", (event) => {
      if (event.origin !== GISCUS_CONFIG.originHost) return;
      const data = event.data;
      if (typeof data !== "object" || !data || !data.giscus) return;

      let matched = null;
      for (const [frame, meta] of giscusInstances.entries()) {
        if (!document.body.contains(frame)) {
          giscusInstances.delete(frame);
          continue;
        }
        if (frame.contentWindow === event.source) {
          matched = { frame, meta };
          break;
        }
      }
      if (!matched) return;

      const g = data.giscus;
      if (g.resizeHeight) {
        matched.frame.style.height = `${Math.max(160, Number(g.resizeHeight))}px`;
      }

      if (g.discussion) {
        const total =
          Number(g.discussion.totalCommentCount || 0) +
          Number(g.discussion.totalReplyCount || 0);
        if (matched.meta.countEl) {
          matched.meta.countEl.textContent = total > 0 ? `${total} 条评论` : "抢沙发";
          matched.meta.countEl.hidden = false;
        }
        if (matched.meta.linkEl && g.discussion.url) {
          matched.meta.linkEl.href = g.discussion.url;
        }
      }

      if (g.signOut) {
        try {
          localStorage.removeItem("giscus-session");
        } catch (_) {}
        matched.frame.src = buildGiscusIframeUrl(matched.meta.term, matched.meta.anchorId, "");
      } else if (typeof g.error === "string") {
        if (
          g.error.includes("Bad credentials") ||
          g.error.includes("Invalid state value") ||
          g.error.includes("State has expired")
        ) {
          try {
            if (localStorage.getItem("giscus-session") !== null) {
              localStorage.removeItem("giscus-session");
              matched.frame.src = buildGiscusIframeUrl(matched.meta.term, matched.meta.anchorId, "");
            }
          } catch (_) {}
        }
      }
    });
  }

  function mountGiscusWidget(containerEl, opts) {
    if (!containerEl) return;
    if (containerEl.dataset.giscusMounted && !opts.forceReload) return;

    if (!isOnlineHttpContext()) {
      containerEl.dataset.giscusMounted = "local";
      containerEl.innerHTML = `
        <div class="giscus-local-notice">
          <div class="giscus-local-copy">
            <strong>本地预览模式 · 线上实时评论将在在线网址启用</strong>
            <p>评论系统基于 GitHub Discussions（Giscus）构建，需在在线网页域名下完成 GitHub 登录与实时同步。</p>
          </div>
          <a class="giscus-local-btn" href="${GISCUS_CONFIG.liveSiteUrl}${opts.anchorId ? "#" + encodeURIComponent(opts.anchorId) : ""}" target="_blank" rel="noopener noreferrer">
            前往在线版留言 →
          </a>
        </div>
      `;
      return;
    }

    bindGlobalGiscusMessageRouter();
    const session = bootstrapGiscusSession();

    // Remove previous instance if reloading
    const prevFrame = containerEl.querySelector("iframe.giscus-frame");
    if (prevFrame) {
      giscusInstances.delete(prevFrame);
    }

    containerEl.dataset.giscusMounted = "true";
    containerEl.innerHTML = `<div class="giscus-loading-hint">正在连接 GitHub 实时评论区…</div>`;

    const iframe = document.createElement("iframe");
    iframe.className = "giscus-frame is-loading";
    iframe.title = `评论区 · ${opts.term}`;
    iframe.scrolling = "no";
    iframe.allow = "clipboard-write";
    iframe.loading = "lazy";
    iframe.src = buildGiscusIframeUrl(opts.term, opts.anchorId, session);

    iframe.addEventListener("load", () => {
      iframe.classList.remove("is-loading");
      const hint = containerEl.querySelector(".giscus-loading-hint");
      if (hint) hint.remove();
    });

    giscusInstances.set(iframe, {
      term: opts.term,
      anchorId: opts.anchorId,
      countEl: opts.countEl || null,
      linkEl: opts.linkEl || null
    });

    containerEl.appendChild(iframe);
  }

  function ensureGuestbookMounted() {
    if (guestbookMounted) return;
    guestbookMounted = true;
    const mount = document.getElementById("guestbookMount");
    if (!mount) return;
    mountGiscusWidget(mount, {
      term: GISCUS_CONFIG.guestbookTerm,
      anchorId: "guestbook",
      countEl: document.getElementById("guestbookCountPill"),
      linkEl: document.getElementById("guestbookDiscussLink")
    });
  }

  function initGuestbookObserver() {
    bootstrapGiscusSession();
    const gbEl = document.getElementById("guestbook");
    if (!gbEl) return;

    if (window.location.hash === "#guestbook") {
      ensureGuestbookMounted();
      return;
    }

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            ensureGuestbookMounted();
            obs.disconnect();
          }
        },
        { rootMargin: "320px 0px" }
      );
      obs.observe(gbEl);
    } else {
      ensureGuestbookMounted();
    }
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

    bindEvents();
    renderHeroMetrics();
    renderHeroSpotlight();
    renderTierLegend();
    renderSectionTabs();
    renderWorks();
    initGuestbookObserver();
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
