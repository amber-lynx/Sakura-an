(function () {
  const isRoomPage = window.location.pathname.includes("/rooms/");
  const rootPrefix = isRoomPage ? "../" : "./";
  const roomsPrefix = isRoomPage ? "./" : "rooms/";

  const ROOMS = [
    { key: "spring", name: "春の間", file: "spring.html", word: "陽だまり" },
    { key: "moon", name: "月影の間", file: "moon.html", word: "水面" },
    { key: "midori", name: "翠の間", file: "midori.html", word: "葉擦れ" },
    { key: "yoiyami", name: "宵闇の間", file: "yoiyami.html", word: "灯火" },
    { key: "sakura", name: "桜灯の間", file: "sakura.html", word: "花びら" }
  ];

  const SPECIAL_ROOM = {
    key: "kioku",
    name: "記憶の間",
    file: "kioku.html"
  };

  function getCollectedFragments() {
    try {
      return JSON.parse(localStorage.getItem("sakura_fragments") || "[]");
    } catch (e) {
      return [];
    }
  }

  function isSpecialRoomUnlocked() {
    if (localStorage.getItem("sakura_kioku_unlocked") === "true") {
      return true;
    }
    const collected = getCollectedFragments();
    return ROOMS.every((r) => collected.includes(r.key));
  }

  function showToast(title, sub) {
    const existing = document.querySelector(".kioku-unlock-toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.className = "kioku-unlock-toast";
    toast.innerHTML = `
      <div class="kioku-toast-title">${title}</div>
      <div class="kioku-toast-sub">${sub}</div>
    `;
    document.body.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add("show"));
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 500);
    }, 3600);
  }

  // 特定のワードをクリックした時に呼ぶ関数
  window.collectMemoryFragment = function (roomKey, wordLabel = "") {
    const room = ROOMS.find((r) => r.key === roomKey);
    if (!room) return;

    const wasUnlocked = isSpecialRoomUnlocked();
    const collected = getCollectedFragments();

    if (!collected.includes(roomKey)) {
      collected.push(roomKey);
      localStorage.setItem("sakura_fragments", JSON.stringify(collected));

      const nowUnlocked = isSpecialRoomUnlocked();
      if (!wasUnlocked && nowUnlocked) {
        localStorage.setItem("sakura_kioku_unlocked", "true");
        showToast(
          "5つの記憶の断片が揃いました",
          "メニューと予約欄に「記憶の間」が現れました……"
        );
      } else {
        const label = wordLabel || room.word;
        showToast(
          `「${label}」の断片を拾いました（${collected.length}/${ROOMS.length}）`,
          "他の客室にも、何かが残されているかもしれません。"
        );
      }
    } else {
      showToast(
        `「${wordLabel || room.word}」はすでに確かめています（${collected.length}/${ROOMS.length}）`,
        "別の客室の言葉も探してみてください。"
      );
    }

    renderMenu();
    if (typeof window.refreshReservationRooms === "function") {
      window.refreshReservationRooms();
    }
    const kiokuCard = document.getElementById("kiokuCard");
    if (kiokuCard && isSpecialRoomUnlocked()) {
      kiokuCard.style.display = "";
    }
  };

  function renderMenu() {
    const unlocked = isSpecialRoomUnlocked();
    const collected = getCollectedFragments();
    const remaining = Math.max(0, ROOMS.length - collected.length);

    const headerTarget = document.getElementById("commonHeader");
    const menuTarget = document.getElementById("commonDrawer");

    if (headerTarget) {
      headerTarget.innerHTML = `
        <header class="site-header">
          <div class="header-left">
            <button type="button" class="hamburger-btn" id="hamburgerBtn" aria-label="メニューを開く">
              <span class="hamburger-icon">
                <span></span>
                <span></span>
                <span></span>
              </span>
              <span class="menu-text">メニュー</span>
            </button>
            <div class="logo">
              <a href="${rootPrefix}index.html">静寂の宿 さくら庵</a>
            </div>
          </div>
          <nav>
            <ul class="nav">
              <li><a href="${rootPrefix}index.html#rooms">客室</a></li>
              <li><a href="${rootPrefix}reservation.html">予約</a></li>
              <li><a href="${rootPrefix}index.html#access">アクセス</a></li>
            </ul>
          </nav>
        </header>
      `;
    }

    const roomListHtml = ROOMS.map((r) => {
      const foundMark = collected.includes(r.key) ? " ◆" : "";
      return `<li><a href="${roomsPrefix}${r.file}">${r.name}${foundMark}</a></li>`;
    }).join("");

    const specialRoomHtml = unlocked
      ? `<li class="special-unlocked"><a href="${roomsPrefix}${SPECIAL_ROOM.file}">✦ ${SPECIAL_ROOM.name}</a></li>`
      : `<li class="menu-locked" title="各部屋の言葉に隠された断片をすべて集めると……"><span>記憶の間（断片 ${collected.length}/${ROOMS.length}・あと${remaining}つ）</span></li>`;

    if (menuTarget) {
      menuTarget.innerHTML = `
        <nav class="nav-menu" id="navMenu">
          <div class="nav-menu-header">
            <span>静寂の宿 さくら庵</span>
            <button type="button" class="close-btn" id="closeMenuBtn" aria-label="メニューを閉じる">×</button>
          </div>
          <ul>
            <li><a href="${rootPrefix}index.html">トップページ</a></li>
            <li><a href="${rootPrefix}index.html#rooms">客室一覧</a></li>
            <li class="menu-category">― 各部屋のご案内 ―</li>
            ${roomListHtml}
            ${specialRoomHtml}
            <li><a href="${rootPrefix}reservation.html" class="menu-reserve-btn">ご宿泊予約</a></li>
          </ul>
        </nav>
        <div class="menu-overlay" id="menuOverlay"></div>
      `;

      const hamburgerBtn = document.getElementById("hamburgerBtn");
      const closeMenuBtn = document.getElementById("closeMenuBtn");
      const navMenu = document.getElementById("navMenu");
      const menuOverlay = document.getElementById("menuOverlay");

      const openMenu = () => {
        navMenu?.classList.add("active");
        menuOverlay?.classList.add("active");
      };
      const closeMenu = () => {
        navMenu?.classList.remove("active");
        menuOverlay?.classList.remove("active");
      };

      hamburgerBtn?.addEventListener("click", openMenu);
      closeMenuBtn?.addEventListener("click", closeMenu);
      menuOverlay?.addEventListener("click", closeMenu);
      navMenu?.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
    }
  }

  window.SAKURA_CONFIG = {
    ROOMS,
    SPECIAL_ROOM,
    isSpecialRoomUnlocked,
    getCollectedFragments
  };

  document.addEventListener("DOMContentLoaded", renderMenu);
})();
