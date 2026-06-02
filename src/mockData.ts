/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, AdminUser, Video, Transaction, Comment, FraudAlert, SystemSettings } from './types';

// Standard fallback videos using public Google storage test videos
const RAW_SEED_VIDEOS = [
  // --- FILM ---
  {
    id: 'vid-film-dust-2026',
    title: 'Dust Film ( 2026 )',
    description: 'best au cinema en RDC film 2026',
    videoUrl: 'https://www.youtube.com/watch?v=GbbprRV-2-s',
    thumbnailUrl: 'https://i.ytimg.com/vi/OHUTT4qSsYQ/maxresdefault.jpg',
    rewardAmount: 200,
    category: 'Film',
    viewsCount: 350,
    likesCount: 110,
    sharesCount: 18,
    duration: 10,
    watchTimeRequired: 10,
    tags: ['film', 'dust', 'rdc', 'best film', 'cinema'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-29T21:10:00Z',
    maxViews: 50,
    remainingViews: 50
  },
  // --- ADVERTISING / PUB ---
  {
    id: 'vid-pub-moov',
    title: 'Moov Money ( Congolais )',
    description: 'Moov Money avec toi chaque jour',
    videoUrl: 'https://www.youtube.com/shorts/PHNYJ_H34HU',
    thumbnailUrl: 'https://image.winudf.com/v2/image1/Y29tLnRsYy5ldGlzYWxhdC5mbG9vei5hZ2VudC5nYV9zY3JlZW5fNF8xNjI4MTQ3MjIyXzAxOQ/screen-4.jpg?fakeurl=1&type=.jpg',
    rewardAmount: 100,
    category: 'Pub',
    viewsCount: 2400,
    likesCount: 650,
    sharesCount: 120,
    duration: 10,
    watchTimeRequired: 10,
    tags: ['pub', 'moov', 'moov money', 'congo', 'telecom'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-29T21:05:00Z',
    maxViews: 10000,
    remainingViews: 10000
  },
  // --- THEATRE ---
  {
    id: 'vid-theatre-vue-de-loin',
    title: 'Vue de loin ( Congolais )',
    description: 'to seka muke',
    videoUrl: 'https://www.youtube.com/watch?v=gRx8tPbCuVI',
    thumbnailUrl: 'https://i.ytimg.com/vi/Yo8dOIpSrUk/maxresdefault.jpg',
    rewardAmount: 300,
    category: 'Theatre',
    viewsCount: 12050,
    likesCount: 4500,
    sharesCount: 340,
    duration: 240,
    watchTimeRequired: 20,
    tags: ['theatre', 'vue de loin', 'congolais', 'comedie', 'congo'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-29T21:00:00Z',
    maxViews: 5000,
    remainingViews: 5000
  },
  // --- ADVERTISING / PUB ---
  {
    id: 'vid-pub-bralima',
    title: 'Spot PUB ( BRALIMA )',
    description: 'Primus pelisa ngwasuma',
    videoUrl: 'https://www.youtube.com/watch?v=w_3yZ_cn5sU',
    thumbnailUrl: 'https://i.pinimg.com/474x/ff/51/6f/ff516f342fd2e650f8c51c48284dfad2.jpg',
    rewardAmount: 2000,
    category: 'Pub',
    viewsCount: 1540,
    likesCount: 320,
    sharesCount: 88,
    duration: 20,
    watchTimeRequired: 20,
    tags: ['pub', 'bralima', 'primus', 'congo'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-29T20:55:00Z',
    maxViews: 300,
    remainingViews: 300
  },
  // --- MUSIC ---
  {
    id: 'vid-music-innossb-mpiaka',
    title: "Innoss'B - Mpiaka (Visualiseur)",
    description: 'piikkaaa na congo vraiment yasolo',
    videoUrl: 'https://www.youtube.com/watch?v=5NmdqpLXYPY',
    thumbnailUrl: 'https://i.ytimg.com/vi/XWFbm4VGMR8/maxresdefault.jpg',
    rewardAmount: 500,
    category: 'Music',
    viewsCount: 3840,
    likesCount: 520,
    sharesCount: 160,
    duration: 20,
    watchTimeRequired: 20,
    tags: ['music', 'innossb', 'mpiaka', 'congo', 'afrobeats'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-29T21:35:00Z',
    maxViews: 5000,
    remainingViews: 5000
  },
  {
    id: 'vid-music-nathalie-makoma',
    title: 'Nathalie Makoma - I Give You All',
    description: 'makkkkooommmaa 2026',
    videoUrl: 'https://www.youtube.com/watch?v=k_A4Nzc4Sb4',
    thumbnailUrl: 'https://i.ytimg.com/vi/k_A4Nzc4Sb4/maxresdefault.jpg',
    rewardAmount: 200,
    category: 'Music',
    viewsCount: 15300,
    likesCount: 1200,
    sharesCount: 300,
    duration: 10,
    watchTimeRequired: 10,
    tags: ['music', 'nathalie makoma', 'i give you all', 'gospel', 'congo'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-29T21:30:00Z',
    maxViews: 20000,
    remainingViews: 20000
  },
  {
    id: 'vid-music-ferre-amour',
    title: 'Ferre Gola ( Amour illusoire )',
    description: "Nouveau single 'Doucement' maintenant disponible sur toutes les Clip vidéo de FERRE GOLA interprétant Amour illusoire (Clip officiel). (C) 2025 Hervé Bataringe Gola, distribué exclusivement par Sony Music Entertainment Africa (Pty) Ltd.",
    videoUrl: 'https://www.youtube.com/watch?v=l9D28VUVDjU&t=5s',
    thumbnailUrl: 'https://i.ytimg.com/vi/lmMoO456gXw/maxresdefault.jpg',
    rewardAmount: 500,
    category: 'Music',
    viewsCount: 41200,
    likesCount: 3900,
    sharesCount: 1540,
    duration: 320,
    watchTimeRequired: 20,
    tags: ['music', 'ferre gola', 'amour illusoire', 'rumba', 'congo'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-29T20:45:00Z',
    maxViews: 500,
    remainingViews: 500
  },
  {
    id: 'vid-music-fally-doucement',
    title: 'Fally Ipupa ft joe ( DOUCEMENT )',
    description: "Nouveau single 'Doucement' maintenant disponible sur toutes les plateformes",
    videoUrl: 'https://www.youtube.com/watch?v=aFRlAAwWgnY',
    thumbnailUrl: 'https://i.ytimg.com/vi/aFRlAAwWgnY/maxresdefault.jpg',
    rewardAmount: 500,
    category: 'Music',
    viewsCount: 34500,
    likesCount: 2800,
    sharesCount: 1200,
    duration: 180,
    watchTimeRequired: 20,
    tags: ['music', 'fally ipupa', 'doucement', 'hit'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-29T20:00:00Z',
    maxViews: 1000,
    remainingViews: 1000
  },
  {
    id: 'vid-music-01',
    title: 'Concert Acoustique Live - Session Intime 2026',
    description: 'Une session acoustique intimiste réunissant les voix montantes de la soul et de la folk internationale. Vibration pure et authentique.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 250,
    category: 'Music',
    viewsCount: 12400,
    likesCount: 950,
    sharesCount: 180,
    duration: 15,
    watchTimeRequired: 12,
    tags: ['music', 'live', 'unplugged', 'soul'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-28T10:00:00Z'
  },
  {
    id: 'vid-music-02',
    title: 'Afrobeat Energy - Hits & Chorégraphies Tendances',
    description: 'Plongez dans l\'effervescence de la scène musicale actuelle avec ce mix explosif et des danses vibrantes filmées à Abidjan et Lagos.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 300,
    category: 'Music',
    viewsCount: 22800,
    likesCount: 1840,
    sharesCount: 450,
    duration: 14,
    watchTimeRequired: 11,
    tags: ['music', 'afrobeat', 'dance', 'culture'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-27T18:00:00Z'
  },
  {
    id: 'vid-music-03',
    title: 'Sunset Rooftop DJ Mix - Chill & House Vibes',
    description: 'Profitez de la lumière dorée d\'un coucher de soleil avec les harmonies mélodiques et relaxantes de ce set house exclusif.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 200,
    category: 'Music',
    viewsCount: 8900,
    likesCount: 650,
    sharesCount: 140,
    duration: 15,
    watchTimeRequired: 12,
    tags: ['music', 'dj', 'deep-house', 'chill'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-26T15:20:00Z'
  },
  {
    id: 'vid-music-04',
    title: 'Magic System - Premier Gaou (Clip Officiel YouTube)',
    description: 'Le tube légendaire de l\'ambiance zouglou ivoirienne qui a fait danser le monde entier. Retrouvez l\'énergie authentique de ce classique mondial.',
    videoUrl: 'https://www.youtube.com/watch?v=L5aSgl7HKBA',
    thumbnailUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 500,
    category: 'Music',
    viewsCount: 154700,
    likesCount: 9400,
    sharesCount: 2200,
    duration: 231,
    watchTimeRequired: 30, // 30s is easy for simulator rewards!
    tags: ['music', 'retro', 'zouglou', 'classic'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-28T14:50:00Z'
  },

  // --- FILM ---
  {
    id: 'vid-film-01',
    title: 'Horizon Perdu - Bande Annonce de Science-Fiction (4K)',
    description: 'Dans un futur lointain, une équipe d\'astrophysiciens traverse une brèche spatiotemporelle pour sauver l\'humanité d\'un désastre solaire.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 300,
    category: 'Film',
    viewsCount: 45000,
    likesCount: 4200,
    sharesCount: 1130,
    duration: 45,
    watchTimeRequired: 36,
    tags: ['film', 'scifi', 'cinema', 'trailer'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-28T09:12:00Z'
  },
  {
    id: 'vid-film-02',
    title: 'L\'Énigme de l\'Horloge - Thriller Psychologique',
    description: 'Découvrez la critique exclusive et le trailer angoissant de ce film noir encensé par le festival de Cannes cette saison.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 220,
    category: 'Film',
    viewsCount: 19400,
    likesCount: 1050,
    sharesCount: 207,
    duration: 15,
    watchTimeRequired: 12,
    tags: ['film', 'thriller', 'mystere', 'cinema'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-25T11:45:00Z'
  },
  {
    id: 'vid-film-03',
    title: 'La Cité Suspendue - Les Coulisses du Cinéma d\'Aventure',
    description: 'Une plongée captivante dans la création des décors réels et effets spéciaux de la prochaine superproduction cinématographique de l\'année.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 400,
    category: 'Film',
    viewsCount: 31200,
    likesCount: 2200,
    sharesCount: 740,
    duration: 16,
    watchTimeRequired: 13,
    tags: ['film', 'cinema', 'backstage', 'adventure'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-24T14:10:00Z'
  },

  // --- SERIE ---
  {
    id: 'vid-serie-01',
    title: 'CyberCore 2088 - Bande Annonce de la Saison Initiale !',
    description: 'Suivez le combat quotidien des hackers rebelles contre la toute-puissance d\'une IA totalitaire régnant sur la mégalopole.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 350,
    category: 'Serie',
    viewsCount: 52000,
    likesCount: 6100,
    sharesCount: 1980,
    duration: 30,
    watchTimeRequired: 24,
    tags: ['serie', 'cyberpunk', 'ai', 'thriller'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-28T08:00:00Z'
  },
  {
    id: 'vid-serie-02',
    title: 'L\'Héritage des Secrets - Récap de l\'Épisode 1 à 5',
    description: 'Pour ne rien rater des rebondissements de la série dramatique événement : secrets de famille, trahisons politiques et destins brisés.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1574375927938-d5a98e8edd86?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 280,
    category: 'Serie',
    viewsCount: 16500,
    likesCount: 890,
    sharesCount: 168,
    duration: 40,
    watchTimeRequired: 32,
    tags: ['serie', 'drame', 'recap', 'intrigue'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-23T16:30:00Z'
  },
  {
    id: 'vid-serie-03',
    title: 'Déboussolés - Les secrets de montage de la série culte',
    description: 'Les créateurs expliquent la construction complexe de la chronologie non-linéaire qui a captivé des millions de fans sur mobile.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1560169897-fc0cdbdfa4d5?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 180,
    category: 'Serie',
    viewsCount: 11200,
    likesCount: 450,
    sharesCount: 92,
    duration: 15,
    watchTimeRequired: 12,
    tags: ['serie', 'making-of', 'behind-scenes'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-22T09:00:00Z'
  },

  // --- THEATRE ---
  {
    id: 'vid-theatre-01',
    title: 'Cyrano de Bergerac - Acte III Scène de la Tirade',
    description: 'Redécouvrez la grandeur dramatique de Rostand interprétée sur une scène parisienne baignée d\'une lumière sépulcrale moderne.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 450,
    category: 'Theatre',
    viewsCount: 13400,
    likesCount: 1100,
    sharesCount: 220,
    duration: 14,
    watchTimeRequired: 11,
    tags: ['theatre', 'clique', 'romantique', 'classique'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-28T12:00:00Z'
  },
  {
    id: 'vid-theatre-02',
    title: 'Théâtre d\'Ombre Acoustique - Expérience Onirique',
    description: 'Une fusion magique de théâtralité, de bruitages de nature en bambou et de projections d\'ombres chinoises immersives.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 200,
    category: 'Theatre',
    viewsCount: 7100,
    likesCount: 380,
    sharesCount: 54,
    duration: 15,
    watchTimeRequired: 12,
    tags: ['theatre', 'ombres', 'acoustique', 'experimental'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-24T18:15:00Z'
  },
  {
    id: 'vid-theatre-03',
    title: 'L\'Avare de Molière - Scène Finale de la Cassette !',
    description: 'Une revisite drôle et énergique qui transpose Harpagon dans une start-up moderne aux ambitions surréalistes. Comédie de génie.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 320,
    category: 'Theatre',
    viewsCount: 15100,
    likesCount: 920,
    sharesCount: 145,
    duration: 15,
    watchTimeRequired: 12,
    tags: ['theatre', 'moliere', 'comedie', 'scenique'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-21T10:45:00Z'
  },

  // --- COMEDI ---
  {
    id: 'vid-comedi-01',
    title: 'Stand-up Explosif : Pourquoi je déteste le multitâche',
    description: 'Extrait hilarant de stand-up sur les petits travers futiles de notre dépendance aux smartphones de dernière génération.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1585699324551-f6c309eed262?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 300,
    category: 'Comedi',
    viewsCount: 71000,
    likesCount: 9400,
    sharesCount: 3400,
    duration: 15,
    watchTimeRequired: 12,
    tags: ['comedi', 'humour', 'standup', 'lol'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-28T11:00:00Z'
  },
  {
    id: 'vid-comedi-02',
    title: 'Les Perles Cashier-Client - Sketch en Caméra Cachée',
    description: 'Une série d\'échanges loufoques provoqués par des prix mystérieux et des situations insolites en grande surface.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 220,
    category: 'Comedi',
    viewsCount: 42000,
    likesCount: 3100,
    sharesCount: 980,
    duration: 15,
    watchTimeRequired: 12,
    tags: ['comedi', 'camera-cachee', 'lol', 'blagues'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-26T14:40:00Z'
  },
  {
    id: 'vid-comedi-03',
    title: 'Imitation Parfaite des Présentateurs TV Célèbres',
    description: 'Un humoriste de talent se glisse avec brio dans les tics langagiers et postures de célèbres journalistes télévisuels.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1516280440614-37939bbacd6a?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 260,
    category: 'Comedi',
    viewsCount: 29800,
    likesCount: 1800,
    sharesCount: 490,
    duration: 45,
    watchTimeRequired: 36,
    tags: ['comedi', 'imitation', 'humour', 'sketch'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-25T17:15:00Z'
  },

  // --- SPORT ---
  {
    id: 'vid-sport-01',
    title: 'Top 10 Dribbles de Légende - Compil Mondiale 2026',
    description: 'Le meilleur condensé de vivacité avec les gestes techniques les plus somptueux et imprévisibles du football mondial.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 320,
    category: 'Sport',
    viewsCount: 38200,
    likesCount: 3100,
    sharesCount: 840,
    duration: 14,
    watchTimeRequired: 11,
    tags: ['sport', 'football', 'skills', 'match'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-27T14:00:00Z'
  },
  {
    id: 'vid-sport-02',
    title: 'Vagues Géantes à Teahupoo - Surf Extrême HD',
    description: 'Prenez une vague sensationnelle en compagnie de sportifs courageux affrontant les rouleaux majestueux de Tahiti.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 250,
    category: 'Sport',
    viewsCount: 19400,
    likesCount: 1440,
    sharesCount: 322,
    duration: 15,
    watchTimeRequired: 12,
    tags: ['sport', 'surf', 'extreme', 'ocean'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-25T09:12:00Z'
  },
  {
    id: 'vid-sport-03',
    title: 'La Course des Sommets - Marathon Alpin Extrême',
    description: 'Images spectaculaires de coureurs de trail survolant des crêtes rocheuses vertigineuses au-dessus d\'un tapis d\'orages.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 380,
    category: 'Sport',
    viewsCount: 22100,
    likesCount: 1600,
    sharesCount: 340,
    duration: 30,
    watchTimeRequired: 24,
    tags: ['sport', 'trail', 'mountain', 'running'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-24T15:30:00Z'
  },

  // --- NEWS ---
  {
    id: 'vid-news-01',
    title: 'Gros Plan : Les Cités Vertes de Demain',
    description: 'Comment l\'émergence d\'une nouvelle architecture bioclimatique transforme l\'urbanisme dans les capitales ouest-africaines.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 400,
    category: 'News',
    viewsCount: 47200,
    likesCount: 5200,
    sharesCount: 1200,
    duration: 45,
    watchTimeRequired: 36,
    tags: ['news', 'architecture', 'ecologie', 'afrique'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-28T07:15:00Z'
  },
  {
    id: 'vid-news-02',
    title: 'Reportage Spatial - Mars Reconnaissance Orbiter',
    description: 'Les clichés à couper le souffle envoyés par la sonde martienne de la NASA révélant des dunes de givre de gaz carbonique.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 200,
    category: 'News',
    viewsCount: 18400,
    likesCount: 990,
    sharesCount: 204,
    duration: 15,
    watchTimeRequired: 12,
    tags: ['news', 'espace', 'science', 'exploration'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-26T12:00:00Z'
  },
  {
    id: 'vid-news-03',
    title: 'Économie Circulaire - La Révolution du Recyclage',
    description: 'Analyse pragmatique des start-ups investissant massivement pour transformer les rebuts de plastique en mobilier de bureau moderne.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 250,
    category: 'News',
    viewsCount: 13900,
    likesCount: 680,
    sharesCount: 180,
    duration: 15,
    watchTimeRequired: 12,
    tags: ['news', 'finance', 'concept', 'innovation'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-25T14:45:00Z'
  },

  // --- PUB ---
  {
    id: 'vid-pub-01',
    title: 'VoltMotors - La Révolution de la Voiture Citadine',
    description: 'Découvrez le spot publicitaire officiel pour la Volt citadine autonome et 100% électrique à prix abordable.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 150,
    category: 'Pub',
    viewsCount: 95000,
    likesCount: 12200,
    sharesCount: 4200,
    duration: 15,
    watchTimeRequired: 12,
    tags: ['pub', 'campagne', 'automobile', 'design'],
    featured: true,
    scheduledAt: null,
    createdAt: '2026-05-28T09:00:00Z'
  },
  {
    id: 'vid-pub-02',
    title: 'Fresher Juice - Découvrez le Vrai Goût Fruité',
    description: 'Une explosion visuelle pétillante de fruits tropicaux pour célébrer le lancement de la nouvelle boisson saine de l\'été.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 130,
    category: 'Pub',
    viewsCount: 45000,
    likesCount: 2400,
    sharesCount: 810,
    duration: 15,
    watchTimeRequired: 12,
    tags: ['pub', 'summer', 'boisson', 'promo'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-27T11:00:00Z'
  },
  {
    id: 'vid-pub-03',
    title: 'PureBeat Pro - Le Son Haute Résolution Sans Fil',
    description: 'Spot marketing stylisé présentant le nouveau casque audio PureBeat Pro à réduction de bruit dynamique brevetée.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=400&auto=format&fit=crop',
    rewardAmount: 180,
    category: 'Pub',
    viewsCount: 38200,
    likesCount: 1950,
    sharesCount: 520,
    duration: 15,
    watchTimeRequired: 12,
    tags: ['pub', 'tech', 'audio', 'casque'],
    featured: false,
    scheduledAt: null,
    createdAt: '2026-05-26T16:00:00Z'
  }
];

export const SEED_VIDEOS: Video[] = RAW_SEED_VIDEOS.map((v: any) => ({
  ...v,
  maxViews: v.maxViews || 300,
  remainingViews: v.remainingViews !== undefined ? v.remainingViews : (v.maxViews || 300)
})) as Video[];

export const SEED_USERS: User[] = [
  {
    id: 'user-01',
    email: 'abrahamlumbuku@gmail.com',
    name: 'Abraham Lumbuku',
    role: 'superadmin', // Super Admin standard pour la démo
    balance: 14500, // 14,500 FC / Coins
    dailyStreak: 5,
    lastClaimedDate: '2026-05-28',
    referralCode: 'ABRAHAM77',
    referredBy: null,
    referredCount: 12,
    status: 'active',
    verified: true,
    registrationIp: '197.234.120.45',
    lastActivityAt: '2026-05-28T14:24:42Z',
    deviceFingerprint: 'chrome-windows-hash-xyz89',
    watchHistoryCount: 42,
    likedVideos: ['vid-01', 'vid-04'],
    favoriteVideos: ['vid-04']
  },
  {
    id: 'user-02',
    email: 'demo-user@youtubetv.com',
    name: 'Jean Moreau (Utilisateur)',
    role: 'user',
    balance: 2450,
    dailyStreak: 3,
    lastClaimedDate: '2026-05-27',
    referralCode: 'JEAN256',
    referredBy: 'ABRAHAM77',
    referredCount: 2,
    status: 'active',
    verified: true,
    registrationIp: '154.72.11.109',
    lastActivityAt: '2026-05-28T12:10:00Z',
    deviceFingerprint: 'safari-ios-hash-abc42',
    watchHistoryCount: 15,
    likedVideos: ['vid-02'],
    favoriteVideos: []
  },
  {
    id: 'user-03',
    email: 'demo-admin@youtubetv.com',
    name: 'Marc Dubois (Admin)',
    role: 'admin',
    balance: 8900,
    dailyStreak: 12,
    lastClaimedDate: '2026-05-28',
    referralCode: 'MARCADM',
    referredBy: null,
    referredCount: 0,
    status: 'active',
    verified: true,
    registrationIp: '197.88.243.12',
    lastActivityAt: '2026-05-28T14:05:00Z',
    deviceFingerprint: 'firefox-macos-hash-def03',
    watchHistoryCount: 28,
    likedVideos: ['vid-01', 'vid-03'],
    favoriteVideos: ['vid-01']
  },
  {
    id: 'user-04',
    email: 'fraudster@cheat.xyz',
    name: 'Alain Triche (Banni)',
    role: 'user',
    balance: 95000,
    dailyStreak: 1,
    lastClaimedDate: '2026-05-28',
    referralCode: 'TRICHEUR',
    referredBy: null,
    referredCount: 89, // suspected fake referrals
    status: 'banned',
    verified: false,
    registrationIp: '45.138.200.77', // Blocked IP
    lastActivityAt: '2026-05-28T04:20:00Z',
    deviceFingerprint: 'headless-browser-selenium',
    watchHistoryCount: 300, // suspicious high count
    likedVideos: [],
    favoriteVideos: []
  }
];

export const SEED_ADMINS: AdminUser[] = [
  {
    id: 'admin-list-01',
    email: 'demo-admin@youtubetv.com',
    name: 'Marc Dubois',
    status: 'active',
    permissions: ['video', 'moderation'],
    createdBy: 'Abraham Lumbuku',
    createdAt: '2026-01-15T08:00:00Z',
    password: 'admin123'
  },
  {
    id: 'admin-list-02',
    email: 'sophie.pay@youtubetv.com',
    name: 'Sophie Laurent',
    status: 'active',
    permissions: ['payment', 'users', 'withdrawal'],
    createdBy: 'Abraham Lumbuku',
    createdAt: '2026-03-10T11:45:00Z',
    password: 'admin123'
  },
  {
    id: 'admin-list-03',
    email: 'suspended.admin@youtubetv.com',
    name: 'Thierry Martin',
    status: 'suspended',
    permissions: ['video'],
    createdBy: 'Abraham Lumbuku',
    createdAt: '2026-02-18T16:20:00Z',
    password: 'admin123'
  }
];

export const SEED_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-001',
    userId: 'user-02',
    userName: 'Jean Moreau',
    type: 'watch_reward',
    amount: 300,
    status: 'completed',
    paymentMethod: null,
    paymentRecipient: null,
    createdAt: '2026-05-28T11:05:00Z'
  },
  {
    id: 'tx-002',
    userId: 'user-02',
    userName: 'Jean Moreau',
    type: 'daily_claim',
    amount: 100,
    status: 'completed',
    paymentMethod: null,
    paymentRecipient: null,
    createdAt: '2026-05-28T09:00:00Z'
  },
  {
    id: 'tx-003',
    userId: 'user-01',
    userName: 'Abraham Lumbuku',
    type: 'referral_bonus',
    amount: 500,
    status: 'completed',
    paymentMethod: null,
    paymentRecipient: null,
    createdAt: '2026-05-27T18:30:00Z'
  },
  {
    id: 'tx-004',
    userId: 'user-02',
    userName: 'Jean Moreau',
    type: 'withdrawal',
    amount: 5000,
    status: 'pending',
    paymentMethod: 'Mobile Money',
    paymentRecipient: '+225 0709876543 (Orange)',
    createdAt: '2026-05-28T12:00:00Z'
  },
  {
    id: 'tx-05',
    userId: 'user-03',
    userName: 'Marc Dubois',
    type: 'withdrawal',
    amount: 15000,
    status: 'completed',
    paymentMethod: 'PayPal',
    paymentRecipient: 'marc.dubois@gmail.com',
    createdAt: '2026-05-26T15:40:00Z'
  },
  {
    id: 'tx-06',
    userId: 'user-04',
    userName: 'Alain Triche (Banni)',
    type: 'withdrawal',
    amount: 50000,
    status: 'rejected',
    paymentMethod: 'Crypto',
    paymentRecipient: 'USDT-TRC20: TYU788HJG76Fvbh88',
    createdAt: '2026-05-27T23:55:00Z'
  }
];

export const SEED_COMMENTS: Comment[] = [
  {
    id: 'com-01',
    videoId: 'vid-01',
    userName: 'Jean Moreau',
    text: 'Ce remix est incroyable ! La transition à 80% est juste folle 🔥.',
    createdAt: '2026-05-28T11:10:00Z'
  },
  {
    id: 'com-02',
    videoId: 'vid-01',
    userName: 'Marc Dubois',
    text: 'Belle sélection pour de la musique urbaine. Gagner des jetons en écoutant c’est le top.',
    createdAt: '2026-05-28T14:06:00Z'
  },
  {
    id: 'com-03',
    videoId: 'vid-04',
    userName: 'Abraham Lumbuku',
    text: 'Une excellente vulgarisation scientifique. Merci pour l’explication limpide.',
    createdAt: '2026-05-26T12:00:00Z'
  }
];

export const SEED_ALERTS: FraudAlert[] = [
  {
    id: 'alert-01',
    userId: 'user-04',
    userName: 'Alain Triche (Banni)',
    type: 'fast_watching',
    description: 'A visionné 15 vidéos complètes en moins de 30 secondes. Saut d’étapes détecté.',
    ipAddress: '45.138.200.77',
    severity: 'high',
    status: 'active',
    createdAt: '2026-05-28T04:19:00Z'
  },
  {
    id: 'alert-02',
    userId: 'user-04',
    userName: 'Alain Triche (Banni)',
    type: 'multi_account',
    description: 'Même empreinte de navigateur web associée à 12 comptes référencés différents.',
    ipAddress: '45.138.200.77',
    severity: 'high',
    status: 'active',
    createdAt: '2026-05-28T04:15:00Z'
  },
  {
    id: 'alert-03',
    userId: 'user-02',
    userName: 'Jean Moreau',
    type: 'suspicious_ip',
    description: 'Changement rapide d’adresse IP géographique entre deux visionnages (Paris -> Abidjan).',
    ipAddress: '154.72.11.109',
    severity: 'medium',
    status: 'resolved',
    createdAt: '2026-05-27T10:30:00Z'
  }
];

export const DEFAULT_SETTINGS: SystemSettings = {
  logoUrl: '📺 CASHVIDEO',
  siteName: 'CASHVIDEO',
  primaryColor: '#F59E0B',
  maintenanceMode: false,
  emailSmtpConfigured: true,
  adsEnabled: true,
  rewardPerWatchMultiplier: 1.0,
  referralReward: 500, // 500 FC per sponsor
  dailyBonusBase: 100, // 100 FC per day
  minWithdrawalLimit: 2000, // 2000 FC minimum
  maxWithdrawalLimit: 50000,
  withdrawalFeePercent: 2.5, // 2.5% fee
  doubleAuthEnabled: false
};

// Local storage management utilities for robust prototype interaction
export function getSavedData<T>(key: string, seed: T): T {
  try {
    const saved = localStorage.getItem(`yt_tv_${key}`);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error(`Error loading state or localStorage block for ${key}`, e);
  }
  return seed;
}

export function saveData<T>(key: string, data: T): void {
  try {
    localStorage.setItem(`yt_tv_${key}`, JSON.stringify(data));
  } catch (e) {
    console.error(`Error saving state for ${key}`, e);
  }
}

// Initialise storage once if not set
export function initializeStorage() {
  const version = 'v19';
  if (!localStorage.getItem('yt_tv_initialized') || localStorage.getItem('yt_tv_initialized_version') !== version) {
    saveData('videos', SEED_VIDEOS);
    saveData('users', SEED_USERS);
    saveData('admins', SEED_ADMINS);
    saveData('transactions', SEED_TRANSACTIONS);
    saveData('comments', SEED_COMMENTS);
    saveData('alerts', SEED_ALERTS);
    saveData('settings', DEFAULT_SETTINGS);
    localStorage.setItem('yt_tv_initialized', 'true');
    localStorage.setItem('yt_tv_initialized_version', version);
  }
}
