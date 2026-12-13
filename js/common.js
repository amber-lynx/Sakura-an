(function () {
  const isRoomPage = window.location.pathname.includes("/rooms/");
  const rootPrefix = isRoomPage ? "../" : "./";
  const roomsPrefix = isRoomPage ? "./" : "rooms/";

  const ROOMS = [
    { key: "spring", name: "春の間", file: "spring.html" },
    { key: "moon", name: "月影の間", file: "moon.html" },
    { key: "midori", name: "翠の間", file: "midori.html" },
    { key: "yoiyami", name: "宵闇の間", file: "yoiyami.html" },
    { key: "sakura", name: "桜灯の間", file: "sakura.html" }
  ];

  const SPECIAL_ROOM = {
    key: "kioku",
    name: "記憶の間",
    file: "kioku.html"
  };

  // 閲覧済み部屋の記録（記憶の間を除く5部屋）
  function getVisitedRooms() {
    try {
      return JSON.parse(localStorage.getItem("sakura_visited_rooms") || "[]");
    } catch (e) {
      return [];
    }
  }

  function markCurrentRoomVisited() {
    const path = window.location.pathname;
    const found = ROOMS.find((r) => path.endsWith("/" + r.file) || path.endsWith(r.file));
    if (!found) return;

    const visited = getVisitedRooms();
    if (!visited.includes(found.key)) {
      visited.push(found.key);
      localStorage.setItem("sakura_visited_rooms", JSON.stringify(visited));
    }
  }

  // 「記憶の間」解放判定（5部屋すべて閲覧、または手動解放フラグ）
  function isSpecialRoomUnlocked() {
    if (localStorage.getItem("sakura_kioku_unlocked") === "true") {
      return true;
    }
    const visited = getVisitedRooms();
    return ROOMS.every((r) => visited.includes(r.key));
  }

  window.unlockSpecialRoom = function () {
    localStorage.setItem("sakura_kioku_unlocked", "true");
    renderMenu();
    if (typeof window.refreshReservationRooms === "function") {
      window.refreshReservationRooms();
    }
  };

  markCurrentRoomVisited();

  // ヘッダー＆左スライドメニューを描画
  function renderMenu() {
    const unlocked = isSpecialRoomUnlocked();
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

    const roomListHtml = ROOMS.map(
      (r) => `<li><a href="${roomsPrefix}${r.file}">${r.name}</a></li>`
    ).join("");

    const specialRoomHtml = unlocked
      ? `<li class="special-unlocked"><a href="${roomsPrefix}${SPECIAL_ROOM.file}">${SPECIAL_ROOM.name}</a></li>`
      : `<li class="menu-locked" title="すべての客室を巡ると何かが変わるかもしれません"><span>記憶の間（非公開）</span></li>`;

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
    isSpecialRoomUnlocked
  };

  document.addEventListener("DOMContentLoaded", renderMenu);
})();
