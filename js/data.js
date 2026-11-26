/**
 * Datos iniciales de demostración para NexusHub en Español
 */
function getInitialData() {
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const twoDaysAgo = new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0];
  const threeDaysAgo = new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  return {
    tasks: [
      {
        id: 'task-1',
        title: 'Completar presentación de propuesta para clientes',
        description: 'Revisar diapositivas de finanzas y objetivos del Q1.',
        category: 'Trabajo',
        priority: 'alta',
        status: 'in-progress',
        dueDate: today,
        createdAt: new Date().toISOString()
      },
      {
        id: 'task-2',
        title: 'Revisar estado de conciliación bancaria mensual',
        description: 'Verificar cobros de suscripciones y facturas pendientes.',
        category: 'Finanzas',
        priority: 'alta',
        status: 'pending',
        dueDate: tomorrow,
        createdAt: new Date().toISOString()
      },
      {
        id: 'task-3',
        title: 'Entrenamiento de fuerza y estiramientos',
        description: 'Sesión de 45 minutos en el gimnasio o en casa.',
        category: 'Salud',
        priority: 'media',
        status: 'completed',
        dueDate: today,
        createdAt: new Date().toISOString()
      },
      {
        id: 'task-4',
        title: 'Leer 20 páginas de "Hábitos Atómicos"',
        description: 'Capítulo sobre diseño del entorno para buenos hábitos.',
        category: 'Personal',
        priority: 'baja',
        status: 'pending',
        dueDate: today,
        createdAt: new Date().toISOString()
      },
      {
        id: 'task-5',
        title: 'Actualizar dependencias y seguridad del proyecto',
        description: 'Ejecutar auditoría npm y pruebas unitarias.',
        category: 'Trabajo',
        priority: 'media',
        status: 'completed',
        dueDate: yesterday,
        createdAt: new Date().toISOString()
      }
    ],

    finances: [
      {
        id: 'fin-1',
        type: 'income',
        description: 'Nómina / Salario Mensual',
        amount: 2850.00,
        category: 'Salario',
        date: today
      },
      {
        id: 'fin-2',
        type: 'expense',
        description: 'Supermercado semanal',
        amount: 142.50,
        category: 'Alimentación',
        date: today
      },
      {
        id: 'fin-3',
        type: 'expense',
        description: 'Internet Fibra y Telefonía',
        amount: 49.99,
        category: 'Servicios',
        date: yesterday
      },
      {
        id: 'fin-4',
        type: 'income',
        description: 'Proyecto Freelance Frontend',
        amount: 620.00,
        category: 'Freelance',
        date: twoDaysAgo
      },
      {
        id: 'fin-5',
        type: 'expense',
        description: 'Cena con amigos',
        amount: 58.00,
        category: 'Ocio',
        date: threeDaysAgo
      },
      {
        id: 'fin-6',
        type: 'expense',
        description: 'Gasolina / Transporte',
        amount: 65.00,
        category: 'Transporte',
        date: yesterday
      }
    ],

    habits: [
      {
        id: 'hab-1',
        title: 'Beber 2.5L de agua',
        icon: '💧',
        category: 'Salud',
        targetDays: 7,
        history: {
          [threeDaysAgo]: true,
          [twoDaysAgo]: true,
          [yesterday]: true,
          [today]: true
        },
        streak: 4
      },
      {
        id: 'hab-2',
        title: 'Meditar 10 minutos',
        icon: '🧘',
        category: 'Bienestar',
        targetDays: 7,
        history: {
          [threeDaysAgo]: true,
          [twoDaysAgo]: false,
          [yesterday]: true,
          [today]: true
        },
        streak: 2
      },
      {
        id: 'hab-3',
        title: 'Lectura activa',
        icon: '📚',
        category: 'Aprendizaje',
        targetDays: 5,
        history: {
          [threeDaysAgo]: true,
          [twoDaysAgo]: true,
          [yesterday]: true,
          [today]: false
        },
        streak: 3
      },
      {
        id: 'hab-4',
        title: 'Caminar 8,000 pasos',
        icon: '👟',
        category: 'Salud',
        targetDays: 6,
        history: {
          [threeDaysAgo]: false,
          [twoDaysAgo]: true,
          [yesterday]: true,
          [today]: true
        },
        streak: 3
      }
    ],

    notes: [
      {
        id: 'note-1',
        title: 'Ideas para el nuevo proyecto web',
        content: '1. Integrar modo oscuro automático.\n2. Priorizar diseño mobile-first y soporte de gestos táctiles.\n3. Añadir persistencia offline con LocalStorage o IndexedDB.\n4. Diseñar gráficos interactivos y claros.',
        tag: 'Ideas',
        pinned: true,
        updatedAt: today
      },
      {
        id: 'note-2',
        title: 'Recordatorio reunión semanal',
        content: 'Puntos clave a discutir:\n- Hitos alcanzados este sprint\n- Bloqueos detectados\n- Plan de entregas del próximo mes',
        tag: 'Trabajo',
        pinned: false,
        updatedAt: yesterday
      },
      {
        id: 'note-3',
        title: 'Libros recomendados para 2026',
        content: '- "Deep Work" de Cal Newport\n- "Thinking in Systems" de Donella Meadows\n- "Designing Data-Intensive Applications"',
        tag: 'Personal',
        pinned: false,
        updatedAt: twoDaysAgo
      }
    ],

    pomodoro: {
      workDuration: 25,
      shortBreak: 5,
      longBreak: 15,
      completedSessions: 3,
      totalFocusMinutes: 75
    },

    settings: {
      userName: 'Alex',
      currency: '€',
      theme: 'dark',
      sound: true
    }
  };
}
