/**
 * RachaMax State & Behavioral Psychology Engine
 */
class RachaState {
  constructor() {
    this.STORAGE_KEY = 'rachamax_state_v1';
    this.subscribers = [];
    this.state = this.loadInitial();
    this.startLeagueSimulation();
  }

  loadInitial() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Error al cargar estado:", e);
    }

    return {
      user: {
        name: 'Alex R.',
        avatar: '⚡',
        level: 14,
        xp: 3420,
        xpNext: 4000,
        streak: 47, // 47 días acumulados (Alto costo hundido)
        streakProtected: false,
        streakShields: 1,
        coins: 1450,
        gems: 120, // 120 gemas (precio asimétrico deliberado)
        vipPass: false,
        chestsAvailable: 1,
        boostActiveUntil: null
      },
      habits: [
        {
          id: 'hab-1',
          title: 'Entrenamiento de Alta Intensidad (30m)',
          category: 'Físico',
          icon: '🏋️',
          completedToday: false,
          baseXP: 40,
          baseCoins: 30,
          streak: 47
        },
        {
          id: 'hab-2',
          title: 'Lectura Profunda (20 Páginas)',
          category: 'Mental',
          icon: '📖',
          completedToday: true,
          baseXP: 30,
          baseCoins: 20,
          streak: 47
        },
        {
          id: 'hab-3',
          title: 'Cero Azúcar Añadida & Dieta Limpia',
          category: 'Salud',
          icon: '🥗',
          completedToday: false,
          baseXP: 35,
          baseCoins: 25,
          streak: 47
        },
        {
          id: 'hab-4',
          title: 'Sesión de Código / Trabajo Enfoque 50m',
          category: 'Disciplina',
          icon: '💻',
          completedToday: false,
          baseXP: 45,
          baseCoins: 35,
          streak: 47
        }
      ],
      league: {
        name: 'Liga Diamante IV',
        tier: 'Diamante',
        seasonEndsInHours: 3,
        users: [
          { rank: 1, name: 'Valeria S.', score: 2190, isUser: false, avatar: '👑', status: 'Ascenso a Obsidiana' },
          { rank: 2, name: 'Marcos P.', score: 2040, isUser: false, avatar: '🥈', status: 'Ascenso a Obsidiana' },
          { rank: 3, name: 'Elena V.', score: 1895, isUser: false, avatar: '🥉', status: 'Ascenso a Obsidiana' },
          { rank: 4, name: 'Tú (Alex R.)', score: 1840, isUser: true, avatar: '⚡', status: 'Zona Segura (a 55 pts de Ascenso)' },
          { rank: 5, name: 'Carlos M. (Rival)', score: 1815, isUser: false, avatar: '🔥', status: 'Persiguiéndote de cerca' },
          { rank: 6, name: 'Daniela K.', score: 1720, isUser: false, avatar: '🎯', status: 'Zona Segura' },
          { rank: 7, name: 'Roberto G.', score: 1650, isUser: false, avatar: '🛡️', status: 'Al límite de descenso' },
          { rank: 8, name: 'Ignacio T.', score: 1420, isUser: false, avatar: '⚠️', status: 'ZONA DE DESCENSO' },
          { rank: 9, name: 'Camila L.', score: 1380, isUser: false, avatar: '⚠️', status: 'ZONA DE DESCENSO' },
          { rank: 10, name: 'Javier B.', score: 1100, isUser: false, avatar: '⚠️', status: 'ZONA DE DESCENSO' }
        ]
      },
      seasonPass: {
        currentTier: 6,
        tiers: [
          { tier: 1, freeReward: '50 Monedas', vipReward: '20 Gemas 💎', unlocked: true },
          { tier: 2, freeReward: 'Cofre Común', vipReward: 'Escudo de Racha 🛡️', unlocked: true },
          { tier: 3, freeReward: '100 Monedas', vipReward: 'Multiplicador x2 (2h)', unlocked: true },
          { tier: 4, freeReward: 'Emote Fuego 🔥', vipReward: '50 Gemas 💎', unlocked: true },
          { tier: 5, freeReward: 'Cofre Raro', vipReward: 'Insignia Diamante ✨', unlocked: true },
          { tier: 6, freeReward: '150 Monedas', vipReward: 'Cofre Legendario 🎁', unlocked: true },
          { tier: 7, freeReward: 'Icono Rayo ⚡', vipReward: '100 Gemas 💎', unlocked: false },
          { tier: 8, freeReward: 'Cofre Épico', vipReward: 'Título: "El Inquebrantable"', unlocked: false },
          { tier: 9, freeReward: '250 Monedas', vipReward: '200 Gemas 💎', unlocked: false },
          { tier: 10, freeReward: 'Cofre Maestro', vipReward: 'Avatar Fénix Dorado 🦅', unlocked: false }
        ]
      },
      stats: {
        totalCheckins: 188,
        shieldsUsed: 3,
        totalGemsInvested: 480,
        highestStreak: 47
      }
    };
  }

  save() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.error("Error al persistir:", e);
    }
    this.notify();
  }

  subscribe(fn) {
    this.subscribers.push(fn);
    return () => {
      this.subscribers = this.subscribers.filter(s => s !== fn);
    };
  }

  notify() {
    this.subscribers.forEach(fn => fn(this.state));
  }

  /**
   * Refuerzo Intermitente de Razón Variable (B.F. Skinner Engine)
   * Al completar un hábito nunca sabes con certeza qué obtendrás
   */
  completeHabit(habitId) {
    const habit = this.state.habits.find(h => h.id === habitId);
    if (!habit || habit.completedToday) return null;

    habit.completedToday = true;

    // Tirada de ratio variable
    const roll = Math.random() * 100;
    let multiplier = 1;
    let chestWon = false;
    let bonusGems = 0;
    let outcomeType = 'normal';
    let outcomeMessage = '¡Hábito Cumplido!';

    const hasBoost = this.state.user.boostActiveUntil && new Date(this.state.user.boostActiveUntil) > new Date();
    const boostMult = hasBoost ? 2 : 1;

    if (roll < 5) {
      // 5%: Súper Jackpot Legendario
      multiplier = 5 * boostMult;
      chestWon = true;
      bonusGems = 15;
      outcomeType = 'legendary';
      outcomeMessage = '¡¡GOLPE DE SUERTE LEGENDARIO x5!! 🎰💥';
    } else if (roll < 20) {
      // 15%: Multiplicador Crítico
      multiplier = 3 * boostMult;
      bonusGems = 5;
      outcomeType = 'critical';
      outcomeMessage = '¡RECOMPENSA CRÍTICA x3! 🔥';
    } else if (roll < 45) {
      // 25%: Multiplicador Doble
      multiplier = 2 * boostMult;
      outcomeType = 'double';
      outcomeMessage = '¡MULTIPLICADOR DOBLE x2! ⚡';
    } else {
      // 55%: Recompensa Normal
      multiplier = 1 * boostMult;
      outcomeType = 'normal';
      outcomeMessage = '¡Hábito Registrado!';
    }

    const earnedXP = habit.baseXP * multiplier;
    const earnedCoins = habit.baseCoins * multiplier;

    this.state.user.xp += earnedXP;
    this.state.user.coins += earnedCoins;
    this.state.user.gems += bonusGems;
    if (chestWon) this.state.user.chestsAvailable += 1;

    // Aumentar puntos en Liga para subir en la tabla
    const userInLeague = this.state.league.users.find(u => u.isUser);
    if (userInLeague) {
      userInLeague.score += Math.round(earnedXP / 2);
      this.resortLeague();
    }

    // Subir de nivel si corresponde
    if (this.state.user.xp >= this.state.user.xpNext) {
      this.state.user.level += 1;
      this.state.user.xpNext = Math.round(this.state.user.xpNext * 1.35);
      this.state.user.gems += 20; // Recompensa de subida
    }

    this.save();

    return {
      outcomeType,
      outcomeMessage,
      multiplier,
      earnedXP,
      earnedCoins,
      bonusGems,
      chestWon
    };
  }

  resortLeague() {
    this.state.league.users.sort((a, b) => b.score - a.score);
    this.state.league.users.forEach((u, i) => {
      u.rank = i + 1;
      if (u.rank <= 3) {
        u.status = 'Zona de Ascenso ✨';
      } else if (u.rank >= 8) {
        u.status = '⚠️ ZONA DE DESCENSO';
      } else {
        u.status = u.isUser ? 'Zona Segura' : 'En competencia';
      }
    });
  }

  // Simulación de actividad competitiva (FOMO dinámico)
  startLeagueSimulation() {
    setInterval(() => {
      // Carlos M. o algún rival suma puntos de vez en cuando
      const rival = this.state.league.users.find(u => u.name.includes('Carlos'));
      if (rival && Math.random() > 0.65) {
        rival.score += Math.floor(Math.random() * 20) + 10;
        this.resortLeague();
        this.save();
      }
    }, 45000);
  }

  // Comprar Paquete de Gemas (Economía Ficticia con Anclaje)
  buyGemPack(packId) {
    let gemsToAdd = 0;
    let packName = '';

    switch (packId) {
      case 'pack-1':
        gemsToAdd = 100;
        packName = 'Bolsa Básica (100 Gemas)';
        break;
      case 'pack-2':
        gemsToAdd = 550; // +20% bonus
        packName = 'Cofre del Guerrero (550 Gemas)';
        break;
      case 'pack-3':
        gemsToAdd = 1300; // +60% bonus
        packName = 'Bóveda del Campeón (1,300 Gemas)';
        break;
      case 'pack-4':
        gemsToAdd = 3500;
        packName = 'Tesoro Legendario (3,500 Gemas)';
        break;
      default:
        return false;
    }

    this.state.user.gems += gemsToAdd;
    this.state.stats.totalGemsInvested += gemsToAdd;
    this.save();
    return { gemsToAdd, packName };
  }

  // Comprar Escudo de Racha (Aversión a la Pérdida)
  buyShield() {
    const cost = 60; // 60 gemas
    if (this.state.user.gems < cost) return false;

    this.state.user.gems -= cost;
    this.state.user.streakShields += 1;
    this.state.user.streakProtected = true;
    this.state.stats.shieldsUsed += 1;
    this.save();
    return true;
  }

  // Activar Congelador de Racha (Aversión al costo hundido)
  activateFreeze() {
    const cost = 100;
    if (this.state.user.gems < cost) return false;

    this.state.user.gems -= cost;
    this.state.user.streakProtected = true;
    this.save();
    return true;
  }

  // Comprar Pase VIP de Temporada (Monetización recurrente)
  buyVipPass() {
    const cost = 300;
    if (this.state.user.gems < cost) return false;

    this.state.user.gems -= cost;
    this.state.user.vipPass = true;
    this.save();
    return true;
  }

  // Abrir Cofre Misterioso (Mecánica de Caja de Skinner)
  openChest() {
    if (this.state.user.chestsAvailable <= 0) return null;

    this.state.user.chestsAvailable -= 1;

    const coinsReward = Math.floor(Math.random() * 250) + 150;
    const gemsReward = Math.random() > 0.4 ? Math.floor(Math.random() * 30) + 10 : 0;
    const winShield = Math.random() > 0.7;

    this.state.user.coins += coinsReward;
    this.state.user.gems += gemsReward;
    if (winShield) {
      this.state.user.streakShields += 1;
    }

    this.save();

    return {
      coinsReward,
      gemsReward,
      winShield
    };
  }

  // Reiniciar demostración
  reset() {
    localStorage.removeItem(this.STORAGE_KEY);
    this.state = this.loadInitial();
    this.notify();
  }
}

const rachaStore = new RachaState();
