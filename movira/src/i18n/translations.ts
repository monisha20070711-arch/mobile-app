export type LanguageCode = 'en' | 'hi' | 'es';

export interface TranslationDictionary {
  tabs: {
    home: string;
    explore: string;
    learn: string;
    saved: string;
    profile: string;
  };
  home: {
    welcomeBack: string;
    subtitle: string;
    searchPlaceholder: string;
    dailyPick: string;
    featured: string;
    popular: string;
    categories: string;
    recentlyViewed: string;
    recommendedLessons: string;
    quickQuiz: string;
    quickGallery: string;
    seeAll: string;
  };
  explore: {
    title: string;
    searchPlaceholder: string;
    all: string;
    india: string;
    international: string;
    allStates: string;
    allCountries: string;
    noResults: string;
  };
  learn: {
    title: string;
    subtitle: string;
    overallProgress: string;
    stepsCompleted: string;
    markComplete: string;
    completed: string;
  };
  saved: {
    title: string;
    subtitle: string;
    dancesTab: string;
    lessonsTab: string;
    galleryTab: string;
    searchPlaceholder: string;
    emptyTitle: string;
    emptyHint: string;
    offlineBadge: string;
  };
  profile: {
    title: string;
    editProfile: string;
    lessonsDone: string;
    savedItems: string;
    bestQuiz: string;
    achievements: string;
    takeQuiz: string;
    openGallery: string;
    openSettings: string;
  };
  settings: {
    title: string;
    appearance: string;
    darkMode: string;
    language: string;
    notifications: string;
    dailyReminders: string;
    about: string;
    privacy: string;
    help: string;
    logout: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    tabs: {
      home: 'Home',
      explore: 'Explore',
      learn: 'Learn',
      saved: 'Saved',
      profile: 'Profile',
    },
    home: {
      welcomeBack: 'Namaste & Welcome',
      subtitle: 'Discover living folk rhythms across India & the world.',
      searchPlaceholder: 'Search dances, states, countries, instruments...',
      dailyPick: 'Daily Dance Recommendation',
      featured: 'Featured Folk Dances',
      popular: 'Popular Dances',
      categories: 'Explore by Category',
      recentlyViewed: 'Recently Viewed',
      recommendedLessons: 'Recommended Learning',
      quickQuiz: 'Cultural Quiz',
      quickGallery: 'Photo & Video Gallery',
      seeAll: 'See All',
    },
    explore: {
      title: 'Explore Folk Dances',
      searchPlaceholder: 'Search by dance, state, country or instrument...',
      all: 'All',
      india: 'India',
      international: 'International',
      allStates: 'All States',
      allCountries: 'All Countries',
      noResults: 'No folk dances match your current filters.',
    },
    learn: {
      title: 'Learn Folk Dance',
      subtitle: 'Guided tutorials from first step to stage rhythm.',
      overallProgress: 'Overall Learning Progress',
      stepsCompleted: 'steps mastered',
      markComplete: 'Mark Lesson Complete',
      completed: 'Completed',
    },
    saved: {
      title: 'My Favourites',
      subtitle: 'Your offline-ready folk dance collection.',
      dancesTab: 'Dances',
      lessonsTab: 'Lessons',
      galleryTab: 'Gallery',
      searchPlaceholder: 'Search saved items...',
      emptyTitle: 'Nothing saved here yet',
      emptyHint: 'Tap the bookmark icon on any dance, lesson, or gallery item to save it offline.',
      offlineBadge: 'Available Offline',
    },
    profile: {
      title: 'Dancer Profile',
      editProfile: 'Edit Profile',
      lessonsDone: 'Lessons Done',
      savedItems: 'Saved Items',
      bestQuiz: 'Best Quiz',
      achievements: 'Achievements',
      takeQuiz: 'Play Folk Dance Quiz',
      openGallery: 'Open Cultural Gallery',
      openSettings: 'App Settings',
    },
    settings: {
      title: 'Settings',
      appearance: 'Appearance',
      darkMode: 'Dark Mode',
      language: 'Language',
      notifications: 'Notifications',
      dailyReminders: 'Daily Dance Reminders',
      about: 'About MOVIRA',
      privacy: 'Privacy & Data',
      help: 'Help & Support',
      logout: 'Log Out',
    },
  },
  hi: {
    tabs: {
      home: 'होम',
      explore: 'खोजें',
      learn: 'सीखें',
      saved: 'सहेजे गए',
      profile: 'प्रोफ़ाइल',
    },
    home: {
      welcomeBack: 'नमस्ते एवं स्वागत है',
      subtitle: 'भारत और विश्व की लोक नृत्य परंपराओं को जानें।',
      searchPlaceholder: 'नृत्य, राज्य, देश या वाद्य यंत्र खोजें...',
      dailyPick: 'आज का विशेष लोक नृत्य',
      featured: 'प्रमुख लोक नृत्य',
      popular: 'लोकप्रिय नृत्य',
      categories: 'श्रेणी के अनुसार देखें',
      recentlyViewed: 'हाल ही में देखे गए',
      recommendedLessons: 'अनुशंसित अभ्यास',
      quickQuiz: 'सांस्कृतिक क्विज़',
      quickGallery: 'फ़ोटो और वीडियो गैलरी',
      seeAll: 'सभी देखें',
    },
    explore: {
      title: 'लोक नृत्य खोजें',
      searchPlaceholder: 'नृत्य, राज्य, देश या वाद्य यंत्र खोजें...',
      all: 'सभी',
      india: 'भारत',
      international: 'अंतर्राष्ट्रीय',
      allStates: 'सभी राज्य',
      allCountries: 'सभी देश',
      noResults: 'आपके फ़िल्टर से कोई लोक नृत्य नहीं मिला।',
    },
    learn: {
      title: 'लोक नृत्य सीखें',
      subtitle: 'शुरुआती से उन्नत स्तर तक चरणबद्ध अभ्यास।',
      overallProgress: 'कुल सीखने की प्रगति',
      stepsCompleted: 'चरण पूर्ण',
      markComplete: 'पाठ पूर्ण चिह्नित करें',
      completed: 'पूर्ण',
    },
    saved: {
      title: 'मेरे पसंदीदा',
      subtitle: 'ऑफ़लाइन सहेजे गए नृत्य और पाठ।',
      dancesTab: 'नृत्य',
      lessonsTab: 'पाठ',
      galleryTab: 'गैलरी',
      searchPlaceholder: 'सहेजे गए आइटम खोजें...',
      emptyTitle: 'अभी कुछ भी सहेजा नहीं गया है',
      emptyHint: 'ऑफ़लाइन देखने के लिए किसी भी नृत्य, पाठ या गैलरी आइटम को बुकमार्क करें।',
      offlineBadge: 'ऑफ़लाइन उपलब्ध',
    },
    profile: {
      title: 'नर्तक प्रोफ़ाइल',
      editProfile: 'प्रोफ़ाइल संपादित करें',
      lessonsDone: 'पूर्ण पाठ',
      savedItems: 'सहेजे गए',
      bestQuiz: 'सर्वश्रेष्ठ क्विज़',
      achievements: 'उपलब्धियाँ',
      takeQuiz: 'लोक नृत्य क्विज़ खेलें',
      openGallery: 'सांस्कृतिक गैलरी खोलें',
      openSettings: 'ऐप सेटिंग्स',
    },
    settings: {
      title: 'सेटिंग्स',
      appearance: 'दिखावट',
      darkMode: 'डार्क मोड',
      language: 'भाषा चुनें',
      notifications: 'सूचनाएं',
      dailyReminders: 'दैनिक नृत्य अनुस्मारक',
      about: 'MOVIRA के बारे में',
      privacy: 'गोपनीयता जानकारी',
      help: 'सहायता एवं समर्थन',
      logout: 'लॉग आउट',
    },
  },
  es: {
    tabs: {
      home: 'Inicio',
      explore: 'Explorar',
      learn: 'Aprender',
      saved: 'Guardados',
      profile: 'Perfil',
    },
    home: {
      welcomeBack: 'Bienvenido a MOVIRA',
      subtitle: 'Descubre ritmos folclóricos de India y del mundo.',
      searchPlaceholder: 'Buscar danzas, países, instrumentos...',
      dailyPick: 'Danza Recomendada del Día',
      featured: 'Danzas Destacadas',
      popular: 'Danzas Populares',
      categories: 'Explorar por Categoría',
      recentlyViewed: 'Vistas Recientemente',
      recommendedLessons: 'Clases Recomendadas',
      quickQuiz: 'Quiz Cultural',
      quickGallery: 'Galería Cultural',
      seeAll: 'Ver Todo',
    },
    explore: {
      title: 'Explorar Danzas',
      searchPlaceholder: 'Buscar por danza, estado, país o instrumento...',
      all: 'Todas',
      india: 'India',
      international: 'Internacional',
      allStates: 'Todos los Estados',
      allCountries: 'Todos los Países',
      noResults: 'Ninguna danza coincide con tu búsqueda.',
    },
    learn: {
      title: 'Aprender Folclore',
      subtitle: 'Tutoriales guiados paso a paso y seguimiento.',
      overallProgress: 'Progreso General',
      stepsCompleted: 'pasos dominados',
      markComplete: 'Marcar Lección Completa',
      completed: 'Completada',
    },
    saved: {
      title: 'Mis Favoritos',
      subtitle: 'Tu colección cultural lista sin conexión.',
      dancesTab: 'Danzas',
      lessonsTab: 'Clases',
      galleryTab: 'Galería',
      searchPlaceholder: 'Buscar en favoritos...',
      emptyTitle: 'Aún no hay elementos guardados',
      emptyHint: 'Pulsa el marcador en cualquier danza, lección o foto para guardarla.',
      offlineBadge: 'Disponible Sin Conexión',
    },
    profile: {
      title: 'Perfil de Bailarín',
      editProfile: 'Editar Perfil',
      lessonsDone: 'Clases Completas',
      savedItems: 'Guardados',
      bestQuiz: 'Mejor Quiz',
      achievements: 'Logros',
      takeQuiz: 'Jugar Quiz Cultural',
      openGallery: 'Abrir Galería',
      openSettings: 'Ajustes',
    },
    settings: {
      title: 'Ajustes',
      appearance: 'Apariencia',
      darkMode: 'Modo Oscuro',
      language: 'Idioma',
      notifications: 'Notificaciones',
      dailyReminders: 'Recordatorios Diarios',
      about: 'Acerca de MOVIRA',
      privacy: 'Privacidad',
      help: 'Ayuda y Soporte',
      logout: 'Cerrar Sesión',
    },
  },
};

export const LANGUAGE_LABELS: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'es', label: 'Español' },
];
