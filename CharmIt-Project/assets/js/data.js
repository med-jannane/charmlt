const CHARM_PRODUCTS = [
  {
    id: "atelier-noir",
    name: "Atelier Noir Signature",
    category: "luxe",
    material: "Cuir italien",
    gps: true,
    price: 85,
    subtitle: "Edition couture noire avec structure ultra nette.",
    theme: "luxe",
    image: "editorial/editorial-1.jpeg"
  },
  {
    id: "urban-rose",
    name: "Urban Rose GPS",
    category: "tech",
    material: "Feutre + module GPS",
    gps: true,
    price: 79,
    subtitle: "Rose moderne et localisation instantanee.",
    theme: "tech",
    image: "editorial/editorial-2.jpeg"
  },
  {
    id: "soft-beige",
    name: "Soft Beige Daily",
    category: "felt",
    material: "Feutre premium",
    gps: false,
    price: 66,
    subtitle: "Version journaliere sobre et tres legere.",
    theme: "felt",
    image: "editorial/editorial-3.jpeg"
  },
  {
    id: "eclipse-nuit",
    name: "Eclipse Nuit Pro",
    category: "tech",
    material: "Cuir + GPS Pro",
    gps: true,
    price: 84,
    subtitle: "Mode nuit anti-vol et tracking avance.",
    theme: "tech",
    image: "editorial/editorial-4.jpeg"
  },
  {
    id: "capsule-sand",
    name: "Capsule Sand Mini",
    category: "mini",
    material: "Velours satine",
    gps: false,
    price: 62,
    subtitle: "Format evening ultra compact.",
    theme: "mini",
    image: "editorial/images (5).jpg"
  },
  {
    id: "capsule-graphite",
    name: "Capsule Graphite",
    category: "mini",
    material: "Velours satine",
    gps: true,
    price: 68,
    subtitle: "Silhouette graphique et compartiments fins.",
    theme: "mini",
    image: "editorial/images (6).jpg"
  },
  {
    id: "felt-mocca-runway",
    name: "Felt Mocca Runway",
    category: "felt",
    material: "Feutre premium",
    gps: false,
    price: 64,
    subtitle: "Mocca naturel pour look minimal chic.",
    theme: "felt",
    image: "editorial/images (7).jpg"
  },
  {
    id: "mini-blush-glow",
    name: "Mini Blush Glow",
    category: "mini",
    material: "Velours satine",
    gps: false,
    price: 60,
    subtitle: "Edition blush pour sorties et events.",
    theme: "mini",
    image: "editorial/images (8).jpg"
  },
  {
    id: "mini-midnight",
    name: "Mini Midnight",
    category: "mini",
    material: "Velours satine",
    gps: true,
    price: 63,
    subtitle: "Noir mat avec tracker discret.",
    theme: "mini",
    image: "editorial/images (9).jpg"
  },
  {
    id: "cuir-rose-studio",
    name: "Cuir Rose Studio",
    category: "luxe",
    material: "Cuir italien",
    gps: true,
    price: 81,
    subtitle: "Rose elegant, finition artisanale premium.",
    theme: "luxe",
    image: "editorial/images (10).jpg"
  },
  {
    id: "cuir-onyx-master",
    name: "Cuir Onyx Master",
    category: "luxe",
    material: "Cuir italien",
    gps: true,
    price: 85,
    subtitle: "Onyx profond pour allure executive.",
    theme: "luxe",
    image: "editorial/images (11).jpg"
  },
  {
    id: "desert-track",
    name: "Desert Track",
    category: "tech",
    material: "Feutre + module GPS",
    gps: true,
    price: 74,
    subtitle: "Style sable avec protection intelligente.",
    theme: "tech",
    image: "produits/gamme-felt/felt-sand.jpg"
  }
];

function formatPrice(value) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "MAD",
    maximumFractionDigits: 0
  }).format(value);
}
