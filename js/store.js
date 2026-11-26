/**
 * Store centralizado para NexusHub
 * Control de estado reactivo y persistencia local
 */
class AppStore {
  constructor() {
    this.STORAGE_KEY = 'nexushub_data_v1';
    this.listeners = [];
    this.state = this.loadState();
  }

  loadState() {
    try {
      const serialized = localStorage.getItem(this.STORAGE_KEY);
      if (serialized) {
        const parsed = JSON.parse(serialized);
        // Validar integridad mínima
        if (parsed.tasks && parsed.finances && parsed.habits && parsed.notes) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Error al cargar localStorage, usando valores por defecto:", e);
    }
    const defaultData = getInitialData();
    this.saveToStorage(defaultData);
    return defaultData;
  }

  saveToStorage(dataToSave) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(dataToSave || this.state));
    } catch (e) {
      console.error("Error al guardar en localStorage:", e);
    }
  }

  save() {
    this.saveToStorage();
    this.notify();
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(fn => fn(this.state));
  }

  // === TAREAS ===
  addTask(task) {
    const newTask = {
      id: 'task-' + Date.now(),
      createdAt: new Date().toISOString(),
      status: 'pending',
      ...task
    };
    this.state.tasks.unshift(newTask);
    this.save();
    return newTask;
  }

  updateTaskStatus(id, newStatus) {
    const task = this.state.tasks.find(t => t.id === id);
    if (task) {
      task.status = newStatus;
      this.save();
    }
  }

  deleteTask(id) {
    this.state.tasks = this.state.tasks.filter(t => t.id !== id);
    this.save();
  }

  // === FINANZAS ===
  addTransaction(item) {
    const newTrans = {
      id: 'fin-' + Date.now(),
      date: item.date || new Date().toISOString().split('T')[0],
      ...item,
      amount: parseFloat(item.amount) || 0
    };
    this.state.finances.unshift(newTrans);
    this.save();
    return newTrans;
  }

  deleteTransaction(id) {
    this.state.finances = this.state.finances.filter(f => f.id !== id);
    this.save();
  }

  getFinancialSummary() {
    const totalIncome = this.state.finances
      .filter(f => f.type === 'income')
      .reduce((acc, f) => acc + (Number(f.amount) || 0), 0);

    const totalExpense = this.state.finances
      .filter(f => f.type === 'expense')
      .reduce((acc, f) => acc + (Number(f.amount) || 0), 0);

    const balance = totalIncome - totalExpense;

    // Gastos agrupados por categoría
    const categoryTotals = {};
    this.state.finances
      .filter(f => f.type === 'expense')
      .forEach(f => {
        const cat = f.category || 'Otros';
        categoryTotals[cat] = (categoryTotals[cat] || 0) + Number(f.amount);
      });

    return { totalIncome, totalExpense, balance, categoryTotals };
  }

  // === HÁBITOS ===
  addHabit(habit) {
    const newHabit = {
      id: 'hab-' + Date.now(),
      icon: habit.icon || '⭐',
      category: habit.category || 'General',
      targetDays: Number(habit.targetDays) || 7,
      history: {},
      streak: 0,
      ...habit
    };
    this.state.habits.push(newHabit);
    this.save();
    return newHabit;
  }

  toggleHabitDay(habitId, dateStr) {
    const habit = this.state.habits.find(h => h.id === habitId);
    if (habit) {
      if (!habit.history) habit.history = {};
      habit.history[dateStr] = !habit.history[dateStr];
      this.recalculateStreak(habit);
      this.save();
    }
  }

  recalculateStreak(habit) {
    let streak = 0;
    const now = new Date();
    // Revisar hacia atrás desde hoy
    for (let i = 0; i < 30; i++) {
      const d = new Date(now.getTime() - i * 86400000).toISOString().split('T')[0];
      if (habit.history && habit.history[d]) {
        streak++;
      } else {
        if (i === 0) continue; // Si hoy aún no lo marcó, permite que la racha de ayer siga viva
        break;
      }
    }
    habit.streak = streak;
  }

  deleteHabit(id) {
    this.state.habits = this.state.habits.filter(h => h.id !== id);
    this.save();
  }

  // === NOTAS ===
  addNote(note) {
    const newNote = {
      id: 'note-' + Date.now(),
      updatedAt: new Date().toISOString().split('T')[0],
      pinned: false,
      ...note
    };
    this.state.notes.unshift(newNote);
    this.save();
    return newNote;
  }

  togglePinNote(id) {
    const note = this.state.notes.find(n => n.id === id);
    if (note) {
      note.pinned = !note.pinned;
      this.save();
    }
  }

  deleteNote(id) {
    this.state.notes = this.state.notes.filter(n => n.id !== id);
    this.save();
  }

  // === POMODORO ===
  recordPomodoroSession(minutes) {
    if (!this.state.pomodoro) {
      this.state.pomodoro = { workDuration: 25, shortBreak: 5, longBreak: 15, completedSessions: 0, totalFocusMinutes: 0 };
    }
    this.state.pomodoro.completedSessions = (this.state.pomodoro.completedSessions || 0) + 1;
    this.state.pomodoro.totalFocusMinutes = (this.state.pomodoro.totalFocusMinutes || 0) + minutes;
    this.save();
  }

  // === CONFIGURACIÓN Y BACKUP ===
  exportJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(this.state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `nexushub_respaldo_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }

  importJSON(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (data && typeof data === 'object') {
        this.state = data;
        this.save();
        return true;
      }
    } catch (e) {
      console.error("Formato JSON inválido:", e);
    }
    return false;
  }

  resetToDefault() {
    this.state = getInitialData();
    this.save();
  }
}

const store = new AppStore();
