(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const set = (id, text, cls) => {
    const el = $(id);
    if (!el) return;
    el.textContent = text;
    if (cls) el.className = cls;
  };

  /* ---------- 时钟 ---------- */
  const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
  const tick = () => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    set("clock-time", `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`);
    set("clock-date", `${now.getFullYear()} 年 ${now.getMonth() + 1} 月 ${now.getDate()} 日 · 星期${weekdays[now.getDay()]}`);
  };
  tick();
  setInterval(tick, 1000);
  $("year").textContent = String(new Date().getFullYear());

  /* ---------- 基础信息 ---------- */
  set("i-host", location.host);
  set("i-proto", location.protocol.replace(":", "").toUpperCase());
  try {
    set("i-tz", Intl.DateTimeFormat().resolvedOptions().timeZone || "未知");
  } catch {
    set("i-tz", "未知");
  }
  set("i-online", navigator.onLine ? "是" : "否", navigator.onLine ? "ok" : "no");
  const paintViewport = () => set("i-viewport", `${window.innerWidth} × ${window.innerHeight}`);
  paintViewport();
  window.addEventListener("resize", paintViewport);
  set("i-dpr", String(window.devicePixelRatio || 1));
  set("i-lang", navigator.language || "未知");
  set("i-secure", window.isSecureContext ? "是" : "否", window.isSecureContext ? "ok" : "warn");
  set("i-cookie", navigator.cookieEnabled ? "可用" : "禁用", navigator.cookieEnabled ? "ok" : "warn");

  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) {
      set("i-webgl", "不可用", "warn");
      set("i-gpu", "—");
    } else {
      set("i-webgl", "可用", "ok");
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      set("i-gpu", String(renderer).replace(/^ANGLE \((.*)\)$/, "$1").slice(0, 42));
    }
  } catch {
    set("i-webgl", "被拦截", "warn");
    set("i-gpu", "—");
  }

  window.addEventListener("online", () => set("i-online", "是", "ok"));
  window.addEventListener("offline", () => set("i-online", "否", "no"));

  /* ---------- 延迟探测：同源请求一个随机资源，量 RTT ---------- */
  const ping = async () => {
    const t0 = performance.now();
    try {
      const res = await fetch(`${location.pathname}?ping=${Date.now()}`, { cache: "no-store" });
      await res.arrayBuffer();
      const ms = Math.round(performance.now() - t0);
      set("i-ping", `${ms} ms`, ms < 300 ? "ok" : ms < 800 ? "warn" : "no");
    } catch {
      set("i-ping", "失败", "no");
    }
  };
  ping();

  /* ---------- Toast ---------- */
  let toastTimer;
  const toast = (msg) => {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  };

  /* ---------- 按钮 ---------- */
  let count = 0;
  $("btn-count").addEventListener("click", () => {
    count += 1;
    $("count").textContent = String(count);
    if (count === 10) toast("你点了 10 次，手速不错。");
  });

  $("btn-copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast("已复制：" + location.href);
    } catch {
      toast("复制失败，地址是 " + location.href);
    }
  });

  /* ---------- 烟花 ---------- */
  const canvas = $("fx");
  const ctx = canvas.getContext("2d");
  const particles = [];
  const palette = ["#6ea8ff", "#b388ff", "#4ff0c8", "#ffcf6e", "#ff7a90"];

  const resize = () => {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  const burst = (x, y) => {
    for (let i = 0; i < 90; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 6;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        life: 1,
        decay: 0.012 + Math.random() * 0.018,
        color: palette[(Math.random() * palette.length) | 0],
        size: 1.5 + Math.random() * 2,
      });
    }
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  };

  let running = false;
  const frame = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.globalCompositeOperation = "lighter";
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + 0.05;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    if (particles.length) requestAnimationFrame(frame);
    else running = false;
  };

  $("btn-burst").addEventListener("click", (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    burst(x, y);
    burst(innerWidth * (0.25 + Math.random() * 0.5), innerHeight * (0.25 + Math.random() * 0.3));
  });

  /* 页面加载完的小彩蛋 */
  window.addEventListener("load", () => {
    setTimeout(() => burst(innerWidth / 2, innerHeight * 0.32), 450);
  });
})();
