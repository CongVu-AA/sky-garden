function assignStaticIcons() {
  const map = {
    "img-load-wreath": "load_wreath", "img-load-logo": "logo_kvtm", "img-load-jack": "load_jack", "img-load-monkey": "load_monkey",
    "img-avatar-frame": "hud_avatar_frame", "img-ico-coin": "ico_coin", "img-ico-clover": "ico_clover", "img-ico-star": "ico_zing_xu",
    "img-left-trophy": "left_trophy", "img-hud-potion": "hud_potion", "img-left-play": "left_play",
    "img-left-clover": "left_clover", "img-left-gear": "left_gear", "img-left-couple": "left_couple", "img-code-ticket": "ui_code_ticket",
    "img-hud-camera": "r_camera", "img-hud-chest": "r_chest", "img-pet-cat": "r_cat",
    "img-hud-shovel": "hud_shovel", "img-hud-net": "hud_net", "img-hud-heart": "hud_heart", "img-hud-book": "hud_book", "img-daily-quest": "hud_daily_quest", "img-expedition": "hud_expedition", "img-personal-skills": "hud_skill_bolt", "img-twilight-timer": "ico_timer_clock",
    "img-nav-kingdom": "r_oval_island", "img-nav-cloud": "r_oval_cloud", "img-nav-up": "r_oval_up", "img-nav-down": "r_oval_down", "img-nav-home": "nav_home",
    "img-oval-butterfly": "r_oval_butterfly", "img-map-mushroom": "map_mushroom", "img-nav-cauldron": "r_cauldron",
    "img-arena-plaque": "ui_arena_plaque", "img-npc-farmer": "npc_farmer",
    "img-cloud-bubble": "ui_cloud_bubble", "img-shop-pedestal": "ui_shop_pedestal",
    "img-tab-friends": "tico_friends", "img-tab-pots": "tico_pots", "img-tab-seeds": "tico_seeds", "img-tab-fert": "tico_fert",
    "img-tab-pets": "tico_bugs", "img-tab-gifts": "tico_gifts", "img-tab-decor": "tico_decor", "img-tab-crate": "tico_crate", "img-tab-undo": "tico_undo",
    "dock-tray-bg": "ui_dock_bar", "img-cursor-glove": "cursor_glove", "img-dock-min": "ui_btn_min", "img-dock-prev": "ui_btn_next", "img-dock-next": "ui_btn_next"
  };
  Object.entries(map).forEach(([elId, key]) => {
    const el = document.getElementById(elId);
    if (el && ASSET_DATA[key]) el.src = ASSET_DATA[key];
  });
  document.querySelectorAll(".tab-bg-normal").forEach(img => { img.src = ASSET_DATA.tab_bg_normal || ""; });
  document.querySelectorAll(".tab-bg-active").forEach(img => { img.src = ASSET_DATA.tab_bg_active || ""; });
}

window.onload = () => {
  fitStage();
  initGardens();
  initCareer();
  restoreProgress();
  assignStaticIcons();
  bindControls();
  SFX.muted=!STATE.autoCtrl.sound;BGM.setMuted(SFX.muted);const guide=document.getElementById("sister-bubble");if(guide)guide.style.display=STATE.autoCtrl.guide?"":"none";
  if(STATE.battle.active){const b=document.getElementById("btn-start-battle");if(b){b.disabled=true;b.textContent="Đang giao chiến...";}}
  updateHUD();

  const fill = document.getElementById("load-bar-fill"), pctEl = document.getElementById("load-bar-pct"), enterBtn = document.getElementById("btn-enter-game");
  const finishLoad = () => {
    fill.style.width = "100%"; pctEl.textContent = "100%"; enterBtn.classList.add("ready");
    requestAnimationFrame(gameLoop);
    setTimeout(() => document.getElementById("loading-screen").classList.add("hidden"), 1000);
  };
  if (!assetKeys.length) { finishLoad(); return; }
  assetKeys.forEach(k => {
    const im = new Image();
    im.onload = im.onerror = () => {
      assetsLoaded++;
      const pct = Math.min(100, Math.round((assetsLoaded / assetKeys.length) * 100));
      fill.style.width = pct + "%"; pctEl.textContent = pct + "%";
      if (assetsLoaded >= assetKeys.length) finishLoad();
    };
    im.src = ASSET_DATA[k]; IMAGES[k] = im;
  });
};
