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

  function playUnlockSequence() {
    if (document.getElementById("kiokuSequenceOverlay")) return;

    const overlay = document.createElement("div");
    overlay.id = "kiokuSequenceOverlay";
    overlay.className = "kioku-sequence-overlay";
    overlay.innerHTML = `
      <div class="kioku-sequence-box">
        <p class="seq-line seq-1">散らばっていた記憶の輪郭が、ひとつに重なる――</p>
        <p class="seq-line seq-2">閉ざされていた扉が、静かに開かれました。</p>
        <p class="seq-line seq-3">―「記憶の間」への案内が解放されました ―</p>
      </div>
      <button type="button" class="seq-close-btn" id="seqCloseBtn">目を覚ます</button>
    `;
    document.body.appendChild(overlay);

    requestAnimationFrame(() => {
      overlay.classList.add("active");
    });

    const closeSequence = () => {
      overlay.classList.remove("active");
      setTimeout(() => {
        overlay.remove();
        window.dispatchEvent(new Event("kiokuSequenceFinished"));
      }, 700);
    };

    // 右下のボタンを押した時のみ閉じる（背景クリックでは閉じない）
    document.getElementById("seqCloseBtn")?.addEventListener("click", closeSequence);
  }

  window.collectMemoryFragment = function (roomKey) {
    const room = ROOMS.find((r) => r.key === roomKey);
    if (!room) return;

    const wasUnlocked = isSpecialRoomUnlocked();
    const collected = getCollectedFragments();

    if (!collected.includes(roomKey)) {
      collected.push(roomKey);
      localStorage.setItem("sakura_fragments", JSON.stringify(collected));
    }

    const nowUnlocked = isSpecialRoomUnlocked();
    if (!wasUnlocked && nowUnlocked) {
      localStorage.setItem("sakura_kioku_unlocked", "true");
      renderMenu();
      if (typeof window.refreshReservationRooms === "function") {
        window.refreshReservationRooms();
      }
      playUnlockSequence();
    }
  };

  window.resetMemoryPuzzle = function (options = {}) {
    const { reload = true } = options;
    try {
      localStorage.removeItem("sakura_fragments");
      localStorage.removeItem("sakura_kioku_unlocked");
      sessionStorage.removeItem("kioku_gate_passed");
    } catch (e) {
      // ストレージ制限時も処理は継続
    }

    document.querySelectorAll(".clue-word.collected").forEach((el) => {
      el.classList.remove("collected", "pulse");
    });

    const hiddenGateArea = document.getElementById("hiddenGateArea");
    if (hiddenGateArea) {
      hiddenGateArea.style.display = "none";
    }

    renderMenu();
    if (typeof window.refreshReservationRooms === "function") {
      window.refreshReservationRooms();
    }

    if (reload) {
      window.location.reload();
    }
  };

  function renderMenu() {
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
              <a href="${rootPrefix}index.html"><img src="${rootPrefix}images/Hplogo.jpg"
              alt=""
              style="width: 30px;
              height: 30px;
              border-radius: 50%;
              object-fit: cover;
              vertical-align: middle;
              margin-right: 8px;">静寂の宿 さくら庵</a>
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
            <li><a href="${rootPrefix}news.html">お知らせ</a></li>
            <li><a href="${rootPrefix}faq.html">よくあるご質問</a></li>
            <li><a href="${rootPrefix}contact.html">お問い合わせ</a></li>
            <li class="menu-category">― 各部屋のご案内 ―</li>
            ${roomListHtml}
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

  function initClueWords() {
    const collected = getCollectedFragments();
    document.querySelectorAll(".clue-word").forEach((el) => {
      const roomKey = el.dataset.room;
      if (collected.includes(roomKey)) {
        el.classList.add("collected");
      }
      el.addEventListener("click", () => {
        el.classList.add("collected", "pulse");
        setTimeout(() => el.classList.remove("pulse"), 600);
        window.collectMemoryFragment(roomKey);
      });
    });
  }

  window.SAKURA_CONFIG = {
    ROOMS,
    SPECIAL_ROOM,
    isSpecialRoomUnlocked,
    getCollectedFragments,
    resetMemoryPuzzle: window.resetMemoryPuzzle
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderMenu();
    initClueWords();
  });
})();
