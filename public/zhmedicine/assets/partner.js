/* Partner page: the six partnership types, their policies, and the application */
(function () {
  "use strict";
  var Z = window.ZH; if (!Z) return;
  var t = Z.t;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Policy text as published on zhmedicine.com.au/partner-application (scraped 2026-12-02)
  var P = {
    wholesale: {
      figs: [["100%", "Prepaid", "预付"], ["A$500+", "Free shipping", "免费配送"], ["At cost", "Freight below A$500", "低于 A$500 运费"]],
      en: [["Minimum order", "Minimum order amount and MOQ / carton quantity are set in your order form."], ["Wholesale discount", "Your approved discount applies only to approved products and confirmed orders."], ["Shipping", "Free standard Australian shipping on eligible orders of A$500+ (excl. GST, unless otherwise stated). Orders below A$500 are charged at cost. Additional freight may apply to remote or special-handling destinations."], ["Pricing", "Prices, discounts, MOQ and product availability are subject to change with notice."], ["Resale", "Products may only be resold through approved business channels."], ["Returns", "Change-of-mind returns are not accepted. Delivery shortages, errors or defects must be reported promptly after receipt."], ["Brand use", "Use of the Zhonghua or Herb Sense names, trademarks, logos or marketing materials requires prior written approval."]],
      zh: [["最低订单", "最低订单金额及最低起订量/每箱数量在订单中注明。"], ["批发折扣", "获批折扣仅适用于获批产品和已确认订单。"], ["配送", "符合条件且金额满 A$500 的澳洲标准订单可享免费配送（除非另有说明，不含 GST）。低于 A$500 的订单按实际成本收取运费；偏远或需特殊处理的地址可能产生额外费用。"], ["定价", "价格、折扣、最低起订量和库存情况可能在通知后调整。"], ["转售", "产品只能通过获批商业渠道进行转售。"], ["退货", "不接受因改变主意产生的退货。短缺、错发或瑕疵须在收货后及时报告。"], ["品牌使用", "使用仲华或 Herb Sense 的名称、商标、标识或营销材料须事先获得书面批准。"]]
    },
    display: {
      figs: [["A$0", "Upfront cost", "前期费用"], ["30%", "Commission", "合作伙伴佣金"], ["A$1,500", "Maximum kit liability", "陈列套装最高责任额"]],
      en: [["Display starter kit", "Display 12 products for one month. Lost items are compensated at the prices on the delivery note."], ["Commission", "30% on every sale made through your own QR code or referral link, calculated on the final amount paid (excluding shipping, taxes, refunds and cancellations) and settled monthly."], ["The kit", "No upfront display fee or security deposit. The kit remains Zhonghua's property unless agreed otherwise. Lost or damaged products (excluding normal wear) are charged at wholesale replacement cost, up to A$1,500."], ["Promotions", "Promotional prices may go down to 90% of the recommended retail price (a 10% discount). Larger discounts, clearance or long-term price cuts need written approval."]],
      zh: [["陈列入门套装", "陈列 12 件产品，为期 1 个月；如有遗失，按随附送货单所列价格赔偿。"], ["佣金", "通过专属二维码或推荐链接产生的成功销售可获 30% 佣金，按客户最终支付金额计算（不含运费、税费、退款及取消订单），按月结算。"], ["陈列套装", "无需预付陈列费用或保证金。除非另有约定，陈列套装仍归仲华国药所有。遗失或损坏的产品（正常损耗除外）按批发替换成本收费，最高 A$1,500。"], ["促销", "促销售价不得低于建议零售价的 90%（即最高 10% 折扣）。更大幅度折扣、清仓或长期降价须事先书面批准。"]]
    },
    retail: {
      figs: [["100%", "Prepaid", "预付"], ["A$500+", "Free shipping", "免费配送"], ["Approved", "Brand assets only", "仅限获批素材"]],
      en: [["Authorised status", "Applies only to the approved legal entity, location and sales channels, and is not transferable."], ["Opening order and MOQ", "Category-level MOQ, opening-order and carton requirements apply as shown in the approved price list or written offer."], ["Shipping", "Eligible Australian orders of A$500 or more ship free (standard). Orders below A$500 are charged freight at cost."], ["Retail pricing", "Follow current RRP, campaign and channel rules. Misleading or damaging discounting may lead to suspension."], ["Presentation", "Displays, signage, logos and descriptions follow the supplied brand guidelines."], ["Training", "Relevant staff complete the required product and compliance briefings."], ["Online sales", "Websites, social accounts and marketplace channels must be disclosed and approved."], ["Quality control", "Zhonghua may inspect displays, stock condition and public marketing."]],
      zh: [["授权资格", "仅适用于获批的法律实体、地点和销售渠道，不可转让。"], ["首次订单及起订量", "以获批价目表或书面报价所列的当前品类要求为准。"], ["配送", "符合条件且金额满 A$500 的澳洲境内订单可享标准免费配送；低于 A$500 的订单按实际成本收费。"], ["零售定价", "须遵守当前建议零售价、促销及渠道规则。误导性或损害品牌的折扣行为可能导致暂停合作。"], ["陈列", "产品陈列、标识、Logo 和描述须遵循所提供的品牌指南。"], ["培训", "相关员工须完成必要的产品和合规培训。"], ["线上销售", "网站、社交账号及平台渠道均须申报并获批。"], ["质量控制", "仲华可检查陈列、库存状况及公开营销内容。"]]
    },
    distributor: {
      figs: [["Written", "Territory schedule", "独立协议"], ["None", "Automatic exclusivity", "自动独家权"], ["Agreed", "Targets & reporting", "目标与报告"]],
      en: [["Separate schedule", "Territory, pricing, targets, term, reporting and any exclusivity are set out in a separately signed schedule."], ["No automatic exclusivity", "Choosing this category does not create territorial or customer exclusivity."], ["Targets", "Minimum purchases, active customer development, reporting and performance targets may apply."], ["Sub-distributors", "Appointing resellers, agents or sub-distributors needs prior written approval."], ["Pricing", "Distributor pricing is confidential and conditional on performance, payment and channel compliance."], ["Customer allocation", "Leads, customers and territories follow the written CRM and allocation policy."], ["Marketing", "Local campaigns, translations, sponsorships and events need prior approval."], ["Freight", "Shipping, warehousing and regional delivery are set in the distributor schedule or quotation."]],
      zh: [["独立协议", "区域、定价、目标、期限、报告及任何独家权利须在另行签署的协议中列明。"], ["不自动授予独家权", "选择此类型不会自动产生区域或客户独家权。"], ["目标", "可能适用最低采购、活跃客户开发、报告及业绩目标。"], ["次级经销商", "任命零售商、代理商或次级经销商须事先获得书面批准。"], ["定价", "经销价格属于保密信息，并以业绩、付款及渠道合规为条件。"], ["客户分配", "线索、客户和区域依照书面 CRM 及分配政策管理。"], ["营销", "当地活动、翻译、赞助和推广须事先获批。"], ["运费", "配送、仓储和区域物流安排以相关经销协议或报价为准。"]]
    },
    oem: {
      figs: [["Per project", "Written agreement", "项目协议"], ["MOQ", "& deposit may apply", "起订量及订金"], ["Agreed", "IP ownership", "知识产权"]],
      en: [["Project agreement", "Each project needs written specifications, MOQ, pricing, deposit, lead times, testing, packaging and compliance allocation."], ["MOQ and deposit", "Production MOQ and a non-refundable development or production deposit may apply."], ["Intellectual property", "Ownership and permitted use of formulas, artwork, packaging, trademarks and technical documents are agreed in writing."], ["Compliance", "Each party is responsible for the claims, registrations, labels and market obligations allocated to it."], ["Changes", "No specification, artwork or production change is binding unless confirmed in writing."], ["Tolerances", "Manufacturing tolerances, surplus materials, rejected artwork and change costs may be charged as agreed."], ["Freight", "Shipping is quoted separately unless expressly included in the project agreement."]],
      zh: [["项目协议", "每个项目均须书面约定规格、最低起订量、定价、订金、交期、测试、包装和合规责任。"], ["起订量及订金", "可能适用生产最低起订量及不可退还的开发或生产订金。"], ["知识产权", "配方、设计、包装、商标及技术文件的所有权和许可用途须书面约定。"], ["合规", "双方分别承担项目协议中分配给各自的声明、注册、标签及市场义务。"], ["变更", "任何规格、设计或生产变更须经书面确认后方可生效。"], ["公差", "生产公差、剩余材料、被拒设计和变更成本可按约定收费。"], ["运费", "除非项目协议明确包含，否则配送费用另行报价。"]]
    },
    education: {
      figs: [["Per event", "Written terms", "书面条款"], ["Approved", "Content & co-branding", "内容审批"], ["Consent", "Data protection", "数据保护"]],
      en: [["Scope", "Education, workshops, demonstrations, events, member programs or approved product introductions."], ["Written event terms", "Fees, revenue sharing, commissions, product supply, ticketing and responsibilities are confirmed for each project."], ["Content approval", "Course materials, speaker statements, co-branding and product claims need approval."], ["Professional boundaries", "Collaboration must not imply accreditation, qualification or clinical authority unless formally approved."], ["Event stock", "Samples, displays and supplied products stay subject to custody, stock control and return requirements."], ["Data protection", "Attendee, member and customer information is collected, used and shared lawfully, with consent."], ["Shipping", "Event and training freight is allocated in the event proposal or written confirmation."]],
      zh: [["合作范围", "可包括教育、工作坊、演示、活动、会员计划或获批产品介绍。"], ["书面活动条款", "每个项目的费用、收入分成、佣金、产品供应、票务及责任须事先确认。"], ["内容审批", "课程材料、讲者陈述、联合品牌及产品声明须经批准。"], ["专业边界", "除非正式批准，合作不得暗示认证、资质或临床授权。"], ["活动库存", "样品、陈列品及所供产品仍须遵守保管、库存控制及退还要求。"], ["数据保护", "参与者、会员及客户信息须在取得适当同意后依法收集、使用和共享。"], ["配送", "活动及培训物流费用以适用的活动提案或书面确认为准。"]]
    }
  };

  var radios = $$('input[name="ptype"]');
  var panel = $("[data-policy]");
  function shown(el) { var s = el && el.querySelector('[lang="' + (Z.lang() === "zh" ? "zh-Hans" : "en") + '"]'); return el ? (s || el).textContent.trim() : ""; }
  function current() { var r = radios.filter(function (x) { return x.checked; })[0]; return r ? r.value : null; }
  function renderPolicy() {
    var k = current();
    var lbl = k ? $('label[for="pt-' + k + '"] .pt-name') : null;
    $$("[data-chosen]").forEach(function (el) { el.textContent = lbl ? shown(lbl) : t("Not chosen yet", "尚未选择"); });
    var ph = $("[data-policy-h]"); if (ph) ph.textContent = k ? t("Terms for ", "适用条款：") + shown(lbl) : t("Commercial terms", "商业条款");
    if (!k) { panel.innerHTML = '<p class="pending">' + t("Choose a partnership type to see its commercial terms here.", "选择一种合作类型，此处将显示对应的商业条款。") + "</p>"; return; }
    var p = P[k], L = Z.lang();
    var html = '<div class="figs">' + p.figs.map(function (f) { return "<div><b>" + f[0] + "</b><span>" + (L === "zh" ? f[2] : f[1]) + "</span></div>"; }).join("") + "</div><dl>";
    p[L].forEach(function (r) { html += "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; });
    html += "</dl>";
    panel.innerHTML = html;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && panel.animate) {
      panel.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.7,.1,1)" });
    }
  }
  radios.forEach(function (r) { r.addEventListener("change", function () { renderPolicy(); history.replaceState(null, "", "#" + (r.value === "display" ? "herb-sense" : r.value)); }); });
  var h = location.hash.replace("#", ""); if (h === "herb-sense") h = "display";
  var pre = $("#pt-" + h); if (pre) pre.checked = true;
  window.addEventListener("hashchange", function () {
    var hh = location.hash.replace("#", ""); if (hh === "herb-sense") hh = "display";
    var r = $("#pt-" + hh); if (r && !r.checked) { r.checked = true; renderPolicy(); }
  });
  document.addEventListener("langchange", renderPolicy);
  renderPolicy();

  /* signature pad */
  var cv = $("#sig"), ctx = cv && cv.getContext("2d"), drawing = false, signed = false;
  function sizeCanvas() {
    if (!cv) return; var r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    var img = signed ? cv.toDataURL() : null;
    cv.width = r.width * d; cv.height = r.height * d; ctx.scale(d, d);
    ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#2a2423";
    if (img) { var im = new Image(); im.onload = function () { ctx.drawImage(im, 0, 0, r.width, r.height); }; im.src = img; }
  }
  if (cv) {
    sizeCanvas(); window.addEventListener("resize", sizeCanvas);
    var pos = function (e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", function (e) { drawing = true; cv.setPointerCapture(e.pointerId); var p = pos(e); ctx.beginPath(); ctx.moveTo(p[0], p[1]); });
    cv.addEventListener("pointermove", function (e) { if (!drawing) return; var p = pos(e); ctx.lineTo(p[0], p[1]); ctx.stroke(); signed = true; cv.classList.add("signed"); });
    ["pointerup", "pointercancel"].forEach(function (ev) { cv.addEventListener(ev, function () { drawing = false; }); });
    $("[data-sig-clear]").addEventListener("click", function () { ctx.clearRect(0, 0, cv.width, cv.height); signed = false; cv.classList.remove("signed"); });
  }
  var dateEl = $("#sign-date"); if (dateEl) { var nd = new Date(); dateEl.value = nd.getFullYear() + "-" + String(nd.getMonth() + 1).padStart(2, "0") + "-" + String(nd.getDate()).padStart(2, "0"); }

  /* submit: no backend on this static build, so the application goes out as an email and a printable copy */
  var form = $("[data-apply]");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = $("[data-form-msg]");
      if (!current()) { msg.textContent = t("Choose a partnership type at the top of the page first.", "请先在页面上方选择合作类型。"); $("#types").scrollIntoView({ behavior: "smooth" }); return; }
      if (!signed) { msg.textContent = t("Please sign in the signature box before sending.", "请在签名框内签名后再提交。"); cv.focus(); return; }
      var f = new FormData(form), lines = [];
      lines.push(t("Partnership type: ", "合作类型：") + shown($('label[for="pt-' + current() + '"] .pt-name')));
      $$("[data-field]", form).forEach(function (el) {
        var lab = $('label[for="' + el.id + '"]'); var v = el.value && el.value.trim(); if (v) lines.push((lab ? shown(lab).replace("*", "").trim() || lab.textContent.replace("*", "").trim() : el.name) + ": " + v);
      });
      var prods = f.getAll("products"); if (prods.length) lines.push(t("Products of interest: ", "感兴趣的产品：") + prods.join(", "));
      lines.push(t("Declarations accepted: all 5", "已确认全部 5 项声明"));
      lines.push(t("Signed electronically by ", "电子签署人：") + f.get("signatory") + ", " + f.get("signatory_position") + ", " + f.get("sign_date"));
      var body = t("Partner application from the website\n\n", "网站合作申请\n\n") + lines.join("\n") + t("\n\n(The signed PDF copy is attached.)", "\n\n（已附签名 PDF 副本。）");
      msg.textContent = t("Your email app will open with the application filled in. Use “Print / save PDF” to attach the signed copy.", "将打开邮件应用并自动填好申请内容。请用“打印 / 保存 PDF”保存签名副本并作为附件发送。");
      location.href = "mailto:sales@zhmedicine.com.au?subject=" + encodeURIComponent(t("Partner application: ", "合作申请：") + (f.get("legal_name") || "")) + "&body=" + encodeURIComponent(body);
    });
    $("[data-print]").addEventListener("click", function () { window.print(); });
  }
})();
