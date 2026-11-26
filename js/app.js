/**
 * RachaMax Application Orchestrator & View Controllers
 */
class RachaApp {
  constructor() {
    this.currentTab = 'habits';
    this.init();
  }

  init() {
    // Suscribir al store para reactividad
    rachaStore.subscribe(() => {
      this.updateHeader();
      this.renderCurrentView();
    });

    this.updateHeader();
    this.renderCurrentView();
    this.initCountdown();
    this.initIcons();
  }

  initIcons() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  // Actualizar indicadores globales del encabezado
  updateHeader() {
    const { user } = rachaStore.state;
    document.getElementById('headerStreak').innerText = `${user.streak} DÍAS`;
    document.getElementById('headerLevel').innerText = user.level;
    document.getElementById('headerCoins').innerText = user.coins.toLocaleString();
    document.getElementById('headerGems').innerText = user.gems.toLocaleString();

    // Actualizar badges de escudos y cofres
    const shieldBadge = document.getElementById('shieldStatusBadge');
    if (shieldBadge) {
      if (user.streakProtected) {
        shieldBadge.innerHTML = `<span class="text-emerald-400 font-bold">🛡️ RACHA PROTEGIDA HOY</span>`;
      } else {
        shieldBadge.innerHTML = `| Escudos: <b class="text-purple-300 font-mono">${user.streakShields}</b>`;
      }
    }

    const chestCountText = document.getElementById('chestCountText');
    if (chestCountText) chestCountText.innerText = user.chestsAvailable;

    const rewardChestCount = document.getElementById('rewardChestCount');
    if (rewardChestCount) rewardChestCount.innerText = user.chestsAvailable;

    const chestCallout = document.getElementById('chestCallout');
    if (chestCallout) {
      chestCallout.style.display = user.chestsAvailable > 0 ? 'flex' : 'none';
    }
  }

  // Cambio de pestañas principales (Dock Móvil)
  switchTab(tabId) {
    sound.playTap();
    this.currentTab = tabId;

    const tabs = ['habits', 'league', 'shop', 'rewards'];
    tabs.forEach(t => {
      const viewEl = document.getElementById(`view-${t}`);
      const btnEl = document.getElementById(`tabBtn-${t}`);
      
      if (t === tabId) {
        if (viewEl) viewEl.classList.remove('hidden');
        if (btnEl) {
          btnEl.classList.remove('text-slate-400');
          btnEl.classList.add('text-orange-400');
          const span = btnEl.querySelector('span');
          if (span) span.classList.add('font-bold');
        }
      } else {
        if (viewEl) viewEl.classList.add('hidden');
        if (btnEl) {
          btnEl.classList.remove('text-orange-400');
          btnEl.classList.add('text-slate-400');
          const span = btnEl.querySelector('span');
          if (span) span.classList.remove('font-bold');
        }
      }
    });

    this.renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  renderCurrentView() {
    switch (this.currentTab) {
      case 'habits':
        this.renderHabits();
        break;
      case 'league':
        this.renderLeague();
        break;
      case 'shop':
        this.renderShop();
        break;
      case 'rewards':
        this.renderRewardsView();
        break;
    }
    this.initIcons();
  }

  // ==================== VISTA: MISIONES & HÁBITOS ====================
  renderHabits() {
    const container = document.getElementById('habitsListContainer');
    if (!container) return;

    const { habits } = rachaStore.state;
    const completedCount = habits.filter(h => h.completedToday).length;
    const totalCount = habits.length;

    // Actualizar barra de progreso diario
    const ratioEl = document.getElementById('habitsCompletedRatio');
    if (ratioEl) ratioEl.innerText = `${completedCount} / ${totalCount} Completados`;

    const progressEl = document.getElementById('habitsProgressBar');
    if (progressEl) {
      const pct = Math.round((completedCount / totalCount) * 100);
      progressEl.style.width = `${pct}%`;
    }

    // Renderizar tarjetas de hábitos
    container.innerHTML = habits.map(habit => {
      const isDone = habit.completedToday;
      return `
        <div class="relative overflow-hidden bg-slate-900/80 border ${isDone ? 'border-emerald-500/40 bg-emerald-950/10' : 'border-slate-800 hover:border-slate-700'} rounded-2xl p-4 transition-all duration-200">
          <div class="flex items-center justify-between gap-3">
            
            <div class="flex items-center space-x-3 min-w-0">
              <div class="w-12 h-12 rounded-2xl ${isDone ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-200'} flex items-center justify-center text-2xl shrink-0">
                ${habit.icon}
              </div>
              <div class="min-w-0">
                <div class="flex items-center space-x-2">
                  <span class="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${isDone ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}">
                    ${habit.category}
                  </span>
                  <span class="text-xs text-orange-400 font-extrabold flex items-center space-x-0.5">
                    <span>🔥</span>
                    <span class="font-mono">${habit.streak}d</span>
                  </span>
                </div>
                <h4 class="font-bold text-sm text-white mt-1 truncate ${isDone ? 'line-through text-slate-400' : ''}">
                  ${habit.title}
                </h4>
                <div class="flex items-center space-x-2 mt-1 text-xs text-slate-400">
                  <span class="text-amber-300 font-mono">+${habit.baseCoins} 🪙</span>
                  <span>•</span>
                  <span class="text-indigo-300 font-mono">+${habit.baseXP} XP</span>
                  <span class="text-slate-600">•</span>
                  <span class="text-purple-400 text-[11px] font-semibold">🎲 Premio Variable</span>
                </div>
              </div>
            </div>

            <div class="shrink-0">
              ${isDone ? `
                <div class="px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center space-x-1">
                  <i data-lucide="check-circle-2" class="w-4 h-4"></i>
                  <span>Listo</span>
                </div>
              ` : `
                <button onclick="app.completeHabit('${habit.id}')" class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-black text-xs shadow-md shadow-orange-500/20 active:scale-95 transition flex items-center space-x-1.5">
                  <span>Reclamar</span>
                  <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                </button>
              `}
            </div>

          </div>
        </div>
      `;
    }).join('');
  }

  // Acción al completar un hábito (Mecánica de refuerzo intermitente)
  completeHabit(habitId) {
    sound.playTap();
    const result = rachaStore.completeHabit(habitId);
    if (!result) return;

    if (result.outcomeType === 'legendary') {
      sound.playJackpot();
      this.fireConfetti(true);
    } else if (result.outcomeType === 'critical' || result.outcomeType === 'double') {
      sound.playCoin();
      this.fireConfetti(false);
    } else {
      sound.playCoin();
    }

    this.showToast(
      result.outcomeType === 'legendary' ? '🎰' : (result.outcomeType === 'critical' ? '🔥' : '⚡'),
      `${result.outcomeMessage}: +${result.earnedCoins} Monedas, +${result.earnedXP} XP ${result.bonusGems ? `(+${result.bonusGems} Gemas 💎)` : ''}`
    );
  }

  // ==================== VISTA: LIGAS & CLANES ====================
  renderLeague() {
    const container = document.getElementById('leagueTableContainer');
    if (!container) return;

    const { league } = rachaStore.state;
    document.getElementById('leagueTitle').innerText = league.name;

    container.innerHTML = league.users.map(u => {
      const isTop3 = u.rank <= 3;
      const isRelegation = u.rank >= 8;
      const isUser = u.isUser;

      let rankColor = 'text-slate-400';
      if (u.rank === 1) rankColor = 'text-yellow-400 font-extrabold';
      if (u.rank === 2) rankColor = 'text-slate-300 font-extrabold';
      if (u.rank === 3) rankColor = 'text-amber-600 font-extrabold';

      return `
        <div class="flex items-center justify-between p-3.5 border-b border-slate-800/80 ${isUser ? 'bg-indigo-950/60 border-l-4 border-l-indigo-500' : (isTop3 ? 'bg-emerald-950/15' : (isRelegation ? 'bg-rose-950/20' : ''))}">
          
          <div class="flex items-center space-x-3 min-w-0">
            <span class="w-6 text-center text-sm font-mono ${rankColor}">${u.rank}</span>
            <span class="text-xl">${u.avatar}</span>
            <div class="min-w-0">
              <div class="flex items-center space-x-1.5">
                <span class="font-bold text-sm text-white truncate ${isUser ? 'text-indigo-300 font-black' : ''}">
                  ${u.name}
                </span>
                ${isUser ? `<span class="px-1.5 py-0.2 rounded bg-indigo-500 text-white text-[9px] font-black uppercase">TÚ</span>` : ''}
              </div>
              <span class="text-[11px] font-medium ${isTop3 ? 'text-emerald-400' : (isRelegation ? 'text-rose-400' : 'text-slate-400')}">
                ${u.status}
              </span>
            </div>
          </div>

          <div class="text-right shrink-0">
            <span class="font-mono font-bold text-sm text-amber-300">${u.score.toLocaleString()}</span>
            <span class="text-[10px] text-slate-400 block font-mono">pts</span>
          </div>

        </div>
      `;
    }).join('');
  }

  // ==================== VISTA: TIENDA & PASE DE TEMPORADA ====================
  renderShop() {
    const { seasonPass, user } = rachaStore.state;
    const tiersContainer = document.getElementById('seasonPassTiers');
    if (!tiersContainer) return;

    // Badge VIP
    const vipBadge = document.getElementById('vipStatusBadge');
    if (vipBadge) {
      if (user.vipPass) {
        vipBadge.innerHTML = `
          <div class="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-black text-xs flex items-center space-x-1">
            <span>👑</span>
            <span>PASE VIP ACTIVO</span>
          </div>
        `;
      } else {
        vipBadge.innerHTML = `
          <button onclick="app.buyVipPass()" class="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/30 flex items-center space-x-1.5 active:scale-95 transition">
            <span>👑</span>
            <span>Desbloquear VIP (300 💎)</span>
          </button>
        `;
      }
    }

    tiersContainer.innerHTML = seasonPass.tiers.map(t => {
      const isPastOrCurrent = t.tier <= seasonPass.currentTier;
      return `
        <div class="w-32 shrink-0 bg-slate-900/90 border ${isPastOrCurrent ? 'border-purple-500/50' : 'border-slate-800 opacity-60'} rounded-2xl p-3 flex flex-col justify-between text-center">
          <div>
            <div class="flex items-center justify-between text-[10px] font-mono mb-1">
              <span class="font-bold text-slate-400">NIVEL ${t.tier}</span>
              ${isPastOrCurrent ? `<span class="text-emerald-400 font-bold">✓</span>` : `<span class="text-slate-600">🔒</span>`}
            </div>

            <!-- Recompensa Gratuita -->
            <div class="bg-slate-800/80 p-2 rounded-xl mb-1.5 border border-slate-700/60">
              <span class="text-[9px] uppercase tracking-wider text-slate-400 block">Gratis</span>
              <span class="text-xs font-bold text-white block truncate">${t.freeReward}</span>
            </div>

            <!-- Recompensa VIP -->
            <div class="bg-amber-950/40 p-2 rounded-xl border border-amber-500/30 ${user.vipPass ? '' : 'relative'}">
              <span class="text-[9px] uppercase tracking-wider text-amber-400 block font-bold">👑 VIP</span>
              <span class="text-xs font-bold text-amber-300 block truncate">${t.vipReward}</span>
              ${!user.vipPass ? `<div class="absolute inset-0 bg-black/50 rounded-xl flex items-center justify-center text-xs">🔒</div>` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // ==================== VISTA: RECOMPENSAS & COFRES ====================
  renderRewardsView() {
    const { user } = rachaStore.state;
    const countEl = document.getElementById('rewardChestCount');
    if (countEl) countEl.innerText = user.chestsAvailable;
  }

  // ==================== MINIJUEGO: APERTURA DE COFRE ====================
  openChestModal() {
    sound.playTap();
    const modal = document.getElementById('chestModal');
    const closedStage = document.getElementById('chestStageClosed');
    const openedStage = document.getElementById('chestStageOpened');
    
    if (modal && closedStage && openedStage) {
      closedStage.classList.remove('hidden');
      openedStage.classList.add('hidden');
      modal.classList.remove('hidden');
    }
  }

  closeChestModal() {
    sound.playTap();
    const modal = document.getElementById('chestModal');
    if (modal) modal.classList.add('hidden');
  }

  triggerChestOpening() {
    const { user } = rachaStore.state;
    if (user.chestsAvailable <= 0) {
      this.showToast('⚠️', '¡No tienes más cofres! Completa hábitos para ganar más.');
      this.closeChestModal();
      return;
    }

    sound.playAlert();

    setTimeout(() => {
      const loot = rachaStore.openChest();
      if (!loot) return;

      sound.playJackpot();
      this.fireConfetti(true);

      const closedStage = document.getElementById('chestStageClosed');
      const openedStage = document.getElementById('chestStageOpened');
      
      document.getElementById('lootCoins').innerText = `+${loot.coinsReward} 🪙`;
      document.getElementById('lootGems').innerText = `+${loot.gemsReward} 💎`;
      
      const shieldRow = document.getElementById('lootShieldRow');
      if (shieldRow) {
        shieldRow.style.display = loot.winShield ? 'flex' : 'none';
      }

      if (closedStage) closedStage.classList.add('hidden');
      if (openedStage) openedStage.classList.remove('hidden');
    }, 350);
  }

  // Ruleta de tirada diaria sorpresa (Ratio variable instantáneo)
  spinSurpriseRoulette() {
    sound.playAlert();
    this.showToast('🎰', '¡Girando la Ruleta de Dopamina Diaria...');

    let ticks = 0;
    const interval = setInterval(() => {
      sound.playSpinTick(600 + ticks * 40);
      ticks++;
      if (ticks > 8) {
        clearInterval(interval);
        const coins = Math.floor(Math.random() * 80) + 40;
        const gems = Math.random() > 0.5 ? 10 : 5;
        rachaStore.state.user.coins += coins;
        rachaStore.state.user.gems += gems;
        rachaStore.save();
        
        sound.playCoin();
        this.fireConfetti(false);
        this.showToast('🎉', `¡Premio de la Ruleta: +${coins} 🪙 y +${gems} 💎!`);
      }
    }, 90);
  }

  // ==================== ACCIONES DE MONETIZACIÓN ====================
  buyGemPack(packId) {
    sound.playTap();
    const result = rachaStore.buyGemPack(packId);
    if (result) {
      sound.playCoin();
      this.fireConfetti(false);
      this.showToast('💎', `¡Transacción exitosa! +${result.gemsToAdd} Gemas agregadas a tu cuenta.`);
    }
  }

  openShopModal() {
    this.switchTab('shop');
  }

  buyShieldItem() {
    sound.playTap();
    if (rachaStore.buyShield()) {
      sound.playShieldActivate();
      this.fireConfetti(false);
      this.showToast('🛡️', '¡Escudo de Racha adquirido y activado! Tu racha está protegida.');
    } else {
      this.showToast('💎', 'Gemas insuficientes. Necesitas 60 Gemas.');
      this.switchTab('shop');
    }
  }

  activateShield() {
    this.buyShieldItem();
  }

  buyFreezeItem() {
    sound.playTap();
    if (rachaStore.activateFreeze()) {
      sound.playShieldActivate();
      this.showToast('❄️', '¡Racha congelada por 48 horas sin riesgo de perderla!');
    } else {
      this.showToast('💎', 'Gemas insuficientes. Necesitas 100 Gemas.');
      this.switchTab('shop');
    }
  }

  buyVipPass() {
    sound.playTap();
    if (rachaStore.buyVipPass()) {
      sound.playJackpot();
      this.fireConfetti(true);
      this.showToast('👑', '¡Pase VIP Desbloqueado! Todas las recompensas exclusivas activadas.');
    } else {
      this.showToast('💎', 'Necesitas 300 Gemas para el Pase VIP.');
      this.switchTab('shop');
    }
  }

  openBoostModal() {
    sound.playTap();
    const cost = 45;
    if (rachaStore.state.user.gems >= cost) {
      rachaStore.state.user.gems -= cost;
      rachaStore.state.user.boostActiveUntil = new Date(Date.now() + 2 * 3600 * 1000).toISOString();
      // Sumar de inmediato puntos a la liga
      const userLeague = rachaStore.state.league.users.find(u => u.isUser);
      if (userLeague) {
        userLeague.score += 80;
        rachaStore.resortLeague();
      }
      rachaStore.save();
      sound.playShieldActivate();
      this.fireConfetti(false);
      this.showToast('⚡', '¡Boost x2 Activado por 2 horas! +80 Pts de Liga sumados.');
    } else {
      this.showToast('💎', 'Gemas insuficientes para el Boost x2 (45 💎).');
      this.switchTab('shop');
    }
  }

  // ==================== MODAL CONDUCTUAL ====================
  openPsychologyModal() {
    sound.playTap();
    const modal = document.getElementById('psychologyModal');
    if (modal) modal.classList.remove('hidden');
  }

  closePsychologyModal() {
    sound.playTap();
    const modal = document.getElementById('psychologyModal');
    if (modal) modal.classList.add('hidden');
  }

  // ==================== UTILIDADES ====================
  toggleAudio() {
    const isEnabled = sound.toggle();
    const btn = document.getElementById('audioBtn');
    if (btn) {
      btn.innerHTML = `<i data-lucide="${isEnabled ? 'volume-2' : 'volume-x'}" class="w-4 h-4"></i>`;
      this.initIcons();
    }
    this.showToast(isEnabled ? '🔊' : '🔇', isEnabled ? 'Sonido activado' : 'Sonido silenciado');
  }

  initCountdown() {
    const update = () => {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);

      const diff = Math.max(0, endOfDay - now);
      const hours = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, '0');
      const minutes = String(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
      const seconds = String(Math.floor((diff % (1000 * 60)) / 1000)).padStart(2, '0');

      const clockEl = document.getElementById('countdownClock');
      if (clockEl) clockEl.innerText = `${hours}h ${minutes}m ${seconds}s`;

      const leagueEl = document.getElementById('leagueCountdown');
      if (leagueEl) leagueEl.innerText = `${hours}h ${minutes}m`;
    };

    update();
    setInterval(update, 1000);
  }

  fireConfetti(isSuper = false) {
    if (typeof confetti === 'function') {
      confetti({
        particleCount: isSuper ? 120 : 60,
        spread: isSuper ? 100 : 60,
        origin: { y: 0.65 }
      });
    }
  }

  showToast(icon, message) {
    const toast = document.getElementById('toastNotification');
    const toastIcon = document.getElementById('toastIcon');
    const toastMessage = document.getElementById('toastMessage');

    if (toast && toastIcon && toastMessage) {
      toastIcon.innerText = icon;
      toastMessage.innerText = message;

      toast.classList.remove('opacity-0', '-translate-y-4');
      toast.classList.add('opacity-100', 'translate-y-0');

      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => {
        toast.classList.remove('opacity-100', 'translate-y-0');
        toast.classList.add('opacity-0', '-translate-y-4');
      }, 3000);
    }
  }
}

// Inicializar la aplicación global
const app = new RachaApp();
