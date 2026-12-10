export const CATALOG_CATEGORIES = [
  {
    id_categorie: 'telephones',
    nom: 'Téléphones & Smartphones',
    ordre: 1,
  },
  {
    id_categorie: 'informatique',
    nom: 'Informatique & Stockage',
    ordre: 2,
  },
  {
    id_categorie: 'gaming',
    nom: 'Jeux vidéo & Consoles',
    ordre: 3,
  },
  {
    id_categorie: 'electronique',
    nom: 'Électronique & Énergie',
    ordre: 4,
  },
  {
    id_categorie: 'alimentation',
    nom: 'Alimentation & Marché frais',
    ordre: 5,
  },
  {
    id_categorie: 'maison',
    nom: 'Maison, Mobilier & Ménage',
    ordre: 6,
  },
  {
    id_categorie: 'mode-beaute',
    nom: 'Mode, Soins & Beauté',
    ordre: 7,
  },
  {
    id_categorie: 'automobile',
    nom: 'Automobile & Pièces de rechange',
    ordre: 8,
  },
];

export const CATALOG_SUPPLIERS = [
  {
    id_fournisseur: 1,
    boutique: '5G Store & Mobiles Lubumbashi',
    nom: 'Patrick Ilunga',
    adresse: 'Avenue Mobutu, Centre-ville, Lubumbashi',
    telephone: '+243 978 032 348',
    email: 'contact@5gstore-lubumbashi.cd',
    statut: 'Vérifié',
    date_inscription: '2025-02-14',
    description:
      'Boutique spécialisée dans la vente de smartphones neufs et reconditionnés (Apple iPhone, Samsung Galaxy, Xiaomi Redmi, Infinix) ainsi que les accessoires certifiés à Lubumbashi.',
  },
  {
    id_fournisseur: 2,
    boutique: 'KibéTech & Ordinateurs US',
    nom: 'Kibé Mwamba',
    adresse: 'En face d’Hypnose, Avenue Mama Yemo, Lubumbashi',
    telephone: '+243 971 862 895',
    email: 'ventes@kibetech.cd',
    statut: 'Vérifié',
    date_inscription: '2025-01-20',
    description:
      'Fournisseur informatique à Lubumbashi proposant des ordinateurs portables professionnels HP, Dell et Acer, des disques durs externes, chargeurs d’origine et équipements réseau.',
  },
  {
    id_fournisseur: 3,
    boutique: 'Game Store Katanga',
    nom: 'Cédric Kabongo',
    adresse: 'Galerie du Golf, Lubumbashi',
    telephone: '+243 823 333 599',
    email: 'gamestore@meketcongo.cd',
    statut: 'Vérifié',
    date_inscription: '2025-03-08',
    description:
      'Votre espace dédié aux consoles PlayStation (PS5, PS4, PS3), Xbox, jeux vidéo récents, manettes officielles et jouets électroniques pour toutes les générations.',
  },
  {
    id_fournisseur: 4,
    boutique: 'Marché Kenya & Vivres Frais',
    nom: 'Maman Chantal Kazadi',
    adresse: 'Commune Kenya, Grand Marché de Lubumbashi',
    telephone: '+243 990 548 614',
    email: 'vivres@marchekenya.cd',
    statut: 'Vérifié',
    date_inscription: '2025-01-11',
    description:
      'Approvisionnement direct en produits alimentaires locaux du Katanga : farine de maïs Bukari ya Kwetu, tomates fraîches, bananes plantains, poissons fumés, huile végétale et fruits.',
  },
  {
    id_fournisseur: 5,
    boutique: 'Ets Fayol Maison & Mode',
    nom: 'Fayol Mutombo',
    adresse: 'Avenue Kasavubu, Commune Lubumbashi',
    telephone: '+243 995 411 888',
    email: 'etsfayol@meketcongo.cd',
    statut: 'Vérifié',
    date_inscription: '2025-02-28',
    description:
      'Magasin général d’articles ménagers, mobilier en bois, vêtements du quotidien, sacs de voyage, soins corporels et charbon de bois conditionné.',
  },
  {
    id_fournisseur: 6,
    boutique: 'Auto Recharge Sofiro',
    nom: 'Serge Kalala',
    adresse: 'Route du Golf, Lubumbashi',
    telephone: '+243 823 333 243',
    email: 'sofiro@autorecharge.cd',
    statut: 'Vérifié',
    date_inscription: '2025-04-02',
    description:
      'Fournisseur de pièces de rechange automobiles multimarques (Toyota, Nissan, Mitsubishi, Mercedes, Kia) : amortisseurs, filtres, batteries, huiles moteur et accessoires.',
  },
];

const categoryById = Object.fromEntries(CATALOG_CATEGORIES.map((c) => [c.id_categorie, c]));
const supplierById = Object.fromEntries(CATALOG_SUPPLIERS.map((s) => [s.id_fournisseur, s]));

function makeItem({
  id,
  nom,
  categorie_id,
  fournisseur_id,
  prix,
  stock,
  image,
  description,
  date_publication,
}) {
  const cat = categoryById[categorie_id];
  const sup = supplierById[fournisseur_id];
  return {
    id_produit: id,
    nom,
    categorie_id,
    categorie_nom: cat ? cat.nom : 'Catalogue',
    categorie: cat || null,
    id_fournisseur: fournisseur_id,
    boutique: sup ? sup.boutique : 'Fournisseur local',
    fournisseur: sup || null,
    prix,
    devise: 'CDF',
    stock,
    description,
    photo_principale: image,
    photos: [image],
    date_publication,
    statut: 'publie',
  };
}

export const CATALOG_PRODUCTS = [
  // 1. Téléphones & Smartphones
  makeItem({
    id: 101,
    nom: 'Samsung Galaxy A17 (128 Go / 6 Go RAM)',
    categorie_id: 'telephones',
    fournisseur_id: 1,
    prix: 485000,
    stock: 14,
    image: '/assets/aistudio/images__13__aca8bfc2.jpg',
    description:
      'Smartphone Samsung Galaxy A17 neuf sous boîte scellée, 128 Go de stockage, 6 Go de RAM, grand écran immersif et triple capteur photo.',
    date_publication: '2026-12-09T10:30:00',
  }),
  makeItem({
    id: 102,
    nom: 'Apple iPhone 12 Pro & iPhone 13 (Coques incluses)',
    categorie_id: 'telephones',
    fournisseur_id: 1,
    prix: 395000,
    stock: 9,
    image: '/assets/aistudio/images__14__14fba6b8.jpg',
    description:
      'iPhone 12 Pro et iPhone 13 en excellent état avec batterie vérifiée, débloqués tout réseau et livrés avec coque de protection.',
    date_publication: '2026-12-09T09:15:00',
  }),
  makeItem({
    id: 103,
    nom: 'Xiaomi Redmi 12 Bleu Ciel (128 Go)',
    categorie_id: 'telephones',
    fournisseur_id: 1,
    prix: 365000,
    stock: 18,
    image: '/assets/aistudio/images__20__8f0e3281.jpg',
    description:
      'Xiaomi Redmi 12 coloris bleu ciel dans sa boîte d’origine. Écran Full HD+ 90 Hz, batterie 5000 mAh et triple caméra IA 50 MP.',
    date_publication: '2026-12-08T16:40:00',
  }),
  makeItem({
    id: 104,
    nom: 'Infinix Hot / Smart Bleu Nuit Double Caméra',
    categorie_id: 'telephones',
    fournisseur_id: 1,
    prix: 290000,
    stock: 22,
    image: '/assets/aistudio/images__19__d373e785.jpg',
    description:
      'Smartphone Infinix finition bleu nuit avec écran bord à bord, autonomie longue durée et charge rapide USB-C.',
    date_publication: '2026-12-08T14:20:00',
  }),
  makeItem({
    id: 105,
    nom: 'Samsung Galaxy A-Series Argent',
    categorie_id: 'telephones',
    fournisseur_id: 1,
    prix: 440000,
    stock: 11,
    image: '/assets/aistudio/images__18__5325c35a.jpg',
    description:
      'Samsung Galaxy finition argent métallisé avec boîte complète et garantie boutique à Lubumbashi.',
    date_publication: '2026-12-08T11:10:00',
  }),
  makeItem({
    id: 106,
    nom: 'Lot Apple iPhone Pro Max Neufs Scellés',
    categorie_id: 'telephones',
    fournisseur_id: 1,
    prix: 1650000,
    stock: 6,
    image: '/assets/aistudio/images__17__e49970f7.jpg',
    description:
      'Apple iPhone neufs en boîtes scellées d’usine, disponibles immédiatement en magasin au centre-ville de Lubumbashi.',
    date_publication: '2026-12-07T17:00:00',
  }),
  makeItem({
    id: 107,
    nom: 'Samsung Galaxy Noir Double Capteur',
    categorie_id: 'telephones',
    fournisseur_id: 1,
    prix: 335000,
    stock: 15,
    image: '/assets/aistudio/images__16__bbd8b603.jpg',
    description:
      'Smartphone Samsung Galaxy noir élégant, fluide pour les réseaux sociaux, WhatsApp et la bureautique mobile.',
    date_publication: '2026-12-07T13:30:00',
  }),
  makeItem({
    id: 108,
    nom: 'Collection Smartphones & Enceintes Boutique',
    categorie_id: 'telephones',
    fournisseur_id: 1,
    prix: 520000,
    stock: 10,
    image: '/assets/aistudio/images__15__96f2e925.jpg',
    description:
      'Large choix de téléphones iPhone et Android accompagnés d’enceintes Bluetooth et montres connectées disponibles sur place.',
    date_publication: '2026-12-07T09:45:00',
  }),

  // 2. Informatique & Stockage
  makeItem({
    id: 201,
    nom: 'PC Portable Gamer Acer Nitro 5',
    categorie_id: 'informatique',
    fournisseur_id: 2,
    prix: 2150000,
    stock: 4,
    image: '/assets/aistudio/images__36__736ead34.jpg',
    description:
      'Ordinateur portable Acer Nitro 5 performant pour le gaming, le montage vidéo et l’architecture. Clavier rétroéclairé rouge et refroidissement avancé.',
    date_publication: '2026-12-09T11:20:00',
  }),
  makeItem({
    id: 202,
    nom: 'PC Portable Hybride 2-en-1 Clavier Détachable',
    categorie_id: 'informatique',
    fournisseur_id: 2,
    prix: 620000,
    stock: 7,
    image: '/assets/aistudio/images__35__670c7ad6.jpg',
    description:
      'Tablette PC professionnelle avec écran tactile haute définition et clavier magnétique détachable, idéale pour la mobilité.',
    date_publication: '2026-12-09T08:50:00',
  }),
  makeItem({
    id: 203,
    nom: 'Ordinateurs Portables HP ProBook (Import US)',
    categorie_id: 'informatique',
    fournisseur_id: 2,
    prix: 490000,
    stock: 16,
    image: '/assets/aistudio/images__34__c55a48aa.jpg',
    description:
      'Lot d’ordinateurs portables HP importés des États-Unis, testés et garantis, adaptés aux étudiants et entreprises de Lubumbashi.',
    date_publication: '2026-12-08T15:30:00',
  }),
  makeItem({
    id: 204,
    nom: 'Disque Dur Externe Toshiba Canvio Basics 1 To',
    categorie_id: 'informatique',
    fournisseur_id: 2,
    prix: 165000,
    stock: 25,
    image: '/assets/aistudio/images__33__2a7aa58e.jpg',
    description:
      'Disque dur portable Toshiba Canvio Basics 1 To USB 3.0 neuf sous emballage pour sauvegarder vos documents, photos et vidéos.',
    date_publication: '2026-12-08T12:10:00',
  }),
  makeItem({
    id: 205,
    nom: 'PC Portable Bureautique & Étudiant (100 $)',
    categorie_id: 'informatique',
    fournisseur_id: 2,
    prix: 285000,
    stock: 12,
    image: '/assets/aistudio/images__27__13b3ce07.jpg',
    description:
      'Ordinateur portable abordable prêt à l’emploi avec chargeur inclus pour la navigation web, Word, Excel et les cours en ligne.',
    date_publication: '2026-12-07T15:00:00',
  }),
  makeItem({
    id: 206,
    nom: 'Mini PC Portables Colorés 11,6 pouces',
    categorie_id: 'informatique',
    fournisseur_id: 2,
    prix: 285000,
    stock: 19,
    image: '/assets/aistudio/t_l_chargement__1__8ed1e2eb.jpg',
    description:
      'Mini ordinateurs portables compacts en plusieurs coloris (rose, bleu, noir, rouge), légers et faciles à transporter.',
    date_publication: '2026-12-06T18:00:00',
  }),
  makeItem({
    id: 207,
    nom: 'Chargeur PC Portable Lenovo 65W USB-C Original',
    categorie_id: 'informatique',
    fournisseur_id: 2,
    prix: 65000,
    stock: 30,
    image: '/assets/aistudio/images__25__62041989.jpg',
    description:
      'Adaptateur secteur Lenovo 65W USB-C avec câble d’alimentation complet, compatible ThinkPad et IdeaPad.',
    date_publication: '2026-12-06T14:25:00',
  }),

  // 3. Jeux vidéo & Consoles
  makeItem({
    id: 301,
    nom: 'Console Sony PlayStation 5 (PS5) & Manettes',
    categorie_id: 'gaming',
    fournisseur_id: 3,
    prix: 1750000,
    stock: 5,
    image: '/assets/aistudio/images__32__ffa29318.jpg',
    description:
      'Console PlayStation 5 neuve disponible avec manette DualSense, câbles HDMI 2.1 et large choix de jeux physiques.',
    date_publication: '2026-12-09T12:00:00',
  }),
  makeItem({
    id: 302,
    nom: 'Pack Console PS5 & Jeux de Collection',
    categorie_id: 'gaming',
    fournisseur_id: 3,
    prix: 1890000,
    stock: 4,
    image: '/assets/aistudio/images__31__7a30d039.jpg',
    description:
      'Espace complet PlayStation 5, manettes DualSense supplémentaires, casques gaming et disques de jeux récents.',
    date_publication: '2026-12-08T17:15:00',
  }),
  makeItem({
    id: 303,
    nom: 'Console Xbox Series X / S & PS5 Game Store',
    categorie_id: 'gaming',
    fournisseur_id: 3,
    prix: 1620000,
    stock: 6,
    image: '/assets/aistudio/images__30__cea9ee45.jpg',
    description:
      'Consoles nouvelle génération Xbox Series X/S et PlayStation disponibles en boutique avec garantie test sur place.',
    date_publication: '2026-12-08T10:45:00',
  }),
  makeItem({
    id: 304,
    nom: 'Console Sony PS3 Super Slim 500 Go + Manette',
    categorie_id: 'gaming',
    fournisseur_id: 3,
    prix: 380000,
    stock: 8,
    image: '/assets/aistudio/images__29__67542721.jpg',
    description:
      'Console PlayStation 3 Super Slim 500 Go en boîte avec manette sans fil DualShock 3 et câbles d’alimentation.',
    date_publication: '2026-12-07T11:30:00',
  }),
  makeItem({
    id: 305,
    nom: 'Jeu Vidéo EA Sports FC 25 (Édition PS5)',
    categorie_id: 'gaming',
    fournisseur_id: 3,
    prix: 185000,
    stock: 20,
    image: '/assets/aistudio/images__28__f6d240df.jpg',
    description:
      'Disque officiel EA Sports FC 25 pour PlayStation 5, neuf sous blister pour jouer en local ou en ligne.',
    date_publication: '2026-12-07T08:40:00',
  }),
  makeItem({
    id: 306,
    nom: 'Console Sony PlayStation 4 (PS4) 500 Go',
    categorie_id: 'gaming',
    fournisseur_id: 3,
    prix: 690000,
    stock: 7,
    image: '/assets/aistudio/images__26__6c20f206.jpg',
    description:
      'Console PlayStation 4 reconditionnée et testée, livrée avec manette DualShock 4 et jeux préinstallés.',
    date_publication: '2026-12-06T16:15:00',
  }),
  makeItem({
    id: 307,
    nom: 'Console Portable Rétro Brick Game',
    categorie_id: 'gaming',
    fournisseur_id: 3,
    prix: 25000,
    stock: 35,
    image: '/assets/aistudio/images__37__9bfb5cf5.jpg',
    description:
      'Console de poche classique Brick Game avec plusieurs jeux intégrés, idéale pour les enfants et les cadeaux.',
    date_publication: '2026-12-06T10:00:00',
  }),

  // 4. Électronique & Énergie
  makeItem({
    id: 401,
    nom: 'Paire de Talkies-Walkies Baofeng BF-888S',
    categorie_id: 'electronique',
    fournisseur_id: 2,
    prix: 125000,
    stock: 14,
    image: '/assets/aistudio/images__38__6b4557bd.jpg',
    description:
      'Coffret de deux talkies-walkies longue portée Baofeng BF-888S 16 canaux UHF avec bases de recharge, antennes et batteries.',
    date_publication: '2026-12-09T09:00:00',
  }),
  makeItem({
    id: 402,
    nom: 'Kit Accessoires Créateur (Micro sans fil, Power Bank, Trépied)',
    categorie_id: 'electronique',
    fournisseur_id: 1,
    prix: 95000,
    stock: 18,
    image: '/assets/aistudio/images__24__115914fc.jpg',
    description:
      'Pack complet de gadgets : microphone cravate sans fil, support magnétique de téléphone, batterie externe et perche trépied.',
    date_publication: '2026-12-08T13:45:00',
  }),
  makeItem({
    id: 403,
    nom: 'Montre Connectée Smart Watch C90 Max',
    categorie_id: 'electronique',
    fournisseur_id: 1,
    prix: 85000,
    stock: 24,
    image: '/assets/aistudio/images__23__8312032f.jpg',
    description:
      'Montre connectée C90 Max avec écran tactile HD, suivi sportif, notifications d’appels et bracelet sport confortable.',
    date_publication: '2026-12-07T16:20:00',
  }),
  makeItem({
    id: 404,
    nom: 'Onduleur Voiture Olesson 12V/24V vers 220V + USB',
    categorie_id: 'electronique',
    fournisseur_id: 6,
    prix: 110000,
    stock: 12,
    image: '/assets/aistudio/images__22__cb0fb14c.jpg',
    description:
      'Convertisseur d’énergie Olesson DC 12V/24V vers AC 220V équipé de prises universelles, affichage digital et ports USB charge rapide.',
    date_publication: '2026-12-07T10:15:00',
  }),
  makeItem({
    id: 405,
    nom: 'Chargeur Rapide Samsung 45W PD USB-C',
    categorie_id: 'electronique',
    fournisseur_id: 1,
    prix: 45000,
    stock: 40,
    image: '/assets/aistudio/images__21__e150dfc5.jpg',
    description:
      'Adaptateur secteur Samsung Super Fast Charging 45W USB-C d’origine pour téléphones Galaxy et tablettes.',
    date_publication: '2026-12-06T12:30:00',
  }),

  // 5. Alimentation & Marché frais
  makeItem({
    id: 501,
    nom: 'Farine de Maïs Bukari ya Kwetu (Sac 25 kg)',
    categorie_id: 'alimentation',
    fournisseur_id: 4,
    prix: 52000,
    stock: 50,
    image: '/assets/aistudio/t_l_chargement_11072407.jpg',
    description:
      'Sac de 25 kg de farine de maïs blanche de qualité supérieure Bukari ya Kwetu (Breakfast Meal), fraîchement moulue.',
    date_publication: '2026-12-09T07:30:00',
  }),
  makeItem({
    id: 502,
    nom: 'Tomates Fraîches du Katanga (Panier 5 kg)',
    categorie_id: 'alimentation',
    fournisseur_id: 4,
    prix: 18000,
    stock: 30,
    image: '/assets/aistudio/images__12__b50b195e.jpg',
    description:
      'Tomates rouges mûres et fermes récoltées localement, idéales pour la cuisine quotidienne et les restaurants.',
    date_publication: '2026-12-09T06:45:00',
  }),
  makeItem({
    id: 503,
    nom: 'Poissons Fumés & Séchés Locaux (Lot marché)',
    categorie_id: 'alimentation',
    fournisseur_id: 4,
    prix: 35000,
    stock: 20,
    image: '/assets/aistudio/images__11__c6892c68.jpg',
    description:
      'Poissons fumés soigneusement triés et séchés naturellement, prêts pour vos plats traditionnels.',
    date_publication: '2026-12-08T08:15:00',
  }),
  makeItem({
    id: 504,
    nom: 'Assortiment Fruits & Légumes Frais du Jour',
    categorie_id: 'alimentation',
    fournisseur_id: 4,
    prix: 28000,
    stock: 26,
    image: '/assets/aistudio/images__6__9ec34d8d.jpg',
    description:
      'Sélection fraîche de pastèques, poivrons, pommes et oranges livrée chaque matin en provenance des maraîchers.',
    date_publication: '2026-12-07T09:00:00',
  }),
  makeItem({
    id: 505,
    nom: 'Huile Végétale & Huile Rouge Artisanale (Bidon 1,5 L)',
    categorie_id: 'alimentation',
    fournisseur_id: 4,
    prix: 12000,
    stock: 45,
    image: '/assets/aistudio/images__5__3ffcf235.jpg',
    description:
      'Huile de cuisson pure conditionnée en bidons propres de 1,5 L pour la friture et l’assaisonnement.',
    date_publication: '2026-12-06T15:40:00',
  }),
  makeItem({
    id: 506,
    nom: 'Épis de Maïs Jaune Frais (Lot de 15 épis)',
    categorie_id: 'alimentation',
    fournisseur_id: 4,
    prix: 10000,
    stock: 38,
    image: '/assets/aistudio/images__4__dd3969d3.jpg',
    description:
      'Maïs jaune frais tendre et sucré, idéal pour la grillade ou la cuisson à l’eau.',
    date_publication: '2026-12-06T11:20:00',
  }),
  makeItem({
    id: 507,
    nom: 'Bananes Plantains Fraîches (Régime complet)',
    categorie_id: 'alimentation',
    fournisseur_id: 4,
    prix: 15000,
    stock: 28,
    image: '/assets/aistudio/images__3__3361ab80.jpg',
    description:
      'Régimes de bananes plantains fraîches sélectionnées chaque matin au marché Kenya.',
    date_publication: '2026-12-05T16:10:00',
  }),

  // 6. Maison, Mobilier & Ménage
  makeItem({
    id: 601,
    nom: 'Armoire Garde-Robe 2 Portes avec Miroir',
    categorie_id: 'maison',
    fournisseur_id: 5,
    prix: 680000,
    stock: 5,
    image: '/assets/aistudio/images_a2e28870.jpg',
    description:
      'Armoire moderne 2 portes aspect bois chêne avec grand miroir central intégré, serrures à clé et penderie spacieuse.',
    date_publication: '2026-12-08T18:00:00',
  }),
  makeItem({
    id: 602,
    nom: 'Sacs de Voyage & Articles Ménagers (Ets Fayol)',
    categorie_id: 'maison',
    fournisseur_id: 5,
    prix: 45000,
    stock: 22,
    image: '/assets/aistudio/images__2__d0af6b87.jpg',
    description:
      'Seaux robustes, paniers à linge, sacs de voyage grand format et ustensiles de maison disponibles chez Ets Fayol.',
    date_publication: '2026-12-07T14:00:00',
  }),
  makeItem({
    id: 603,
    nom: 'Charbon de Bois Makala (Grand Sac)',
    categorie_id: 'maison',
    fournisseur_id: 5,
    prix: 32000,
    stock: 60,
    image: '/assets/aistudio/images__1__02c408fc.jpg',
    description:
      'Sac grand format de braise sèche haute tenue calorifique pour la cuisson domestique et les restaurants.',
    date_publication: '2026-12-06T09:15:00',
  }),

  // 7. Mode, Soins & Beauté
  makeItem({
    id: 701,
    nom: 'Haut Manches Longues Rayé Femme',
    categorie_id: 'mode-beaute',
    fournisseur_id: 5,
    prix: 8000,
    stock: 32,
    image: '/assets/aistudio/images__10__22bf6924.jpg',
    description:
      'T-shirt ajusté à manches longues rayures noires et blanches en coton doux et extensible. Prix unitaire 8 000 FC.',
    date_publication: '2026-12-09T10:05:00',
  }),
  makeItem({
    id: 702,
    nom: 'Lotions & Huiles Corporelles (Prince / Day by Day)',
    categorie_id: 'mode-beaute',
    fournisseur_id: 5,
    prix: 16500,
    stock: 34,
    image: '/assets/aistudio/images__7__e5904758.jpg',
    description:
      'Gamme variée de laits de toilette Day by Day et huiles corporelles hydratantes pour toute la famille.',
    date_publication: '2026-12-07T12:45:00',
  }),
  makeItem({
    id: 703,
    nom: 'Sacs Urbains & Accessoires du Quotidien',
    categorie_id: 'mode-beaute',
    fournisseur_id: 5,
    prix: 24000,
    stock: 19,
    image: '/assets/aistudio/images__8__150f281b.jpg',
    description:
      'Sacs de ville pratiques et pochettes résistantes pour vos déplacements et courses à Lubumbashi.',
    date_publication: '2026-12-05T14:50:00',
  }),

  // 8. Automobile & Pièces de rechange
  makeItem({
    id: 801,
    nom: 'Kit Pièces Auto Multimarques (Amortisseurs, Filtres, Batteries)',
    categorie_id: 'automobile',
    fournisseur_id: 6,
    prix: 245000,
    stock: 16,
    image: '/assets/aistudio/images__9__041d6281.jpg',
    description:
      'Pièces de rechange certifiées pour véhicules Toyota, Nissan, Mitsubishi, Kia, Ford et Mercedes : amortisseurs, disques de frein, filtres et huiles moteur.',
    date_publication: '2026-12-08T09:30:00',
  }),
];
