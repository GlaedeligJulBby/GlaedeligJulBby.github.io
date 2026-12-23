/* Alt indhold til siden: tekst, billeder, videoer og links */
var B = window.BASE || "../../billeder/";
var INDHOLD = {
  forside: B + "forside1-web.jpg",
  kontakt: B + "contact-web.jpg",
  mail: "martha@marthaelisabeth.me",
  instagram: "https://www.instagram.com/martha__elisabeth/",
  stemning: [B + "projects/bts009.jpg", B + "projects/bts003.jpg", B + "projects/bts001.jpg", B + "projects/bts033.jpg"],
  projekter: [
    { titel: "Welcome to the Theater", aar: "Upcoming", tekst: ["EP trilogy"],
      billede: B + "projects/welcome.jpg", video: B + "projects/welcome.mp4" },
    { titel: "Is She Real", aar: "2023", tekst: ["Debut Album"],
      link: ["Spotify", "https://open.spotify.com/album/0yfdltWMvY28QRAp3l6c2G"],
      billede: B + "projects/isshereal.jpg", video: B + "projects/isshereal.mp4" },
    { titel: "Is She Real Drop #1", aar: "2024", tekst: ["Fashion and merch collaboration.", "Andrea x Martha Elisabeth."],
      billede: B + "projects/drop1.jpg" },
    { titel: "Get Angry With Us", aar: "2023",
      tekst: ["Cross-disciplinary concert and performance led by Martha Elisabeth.",
              "Artists performing: FABER, Helena Gao, veiles, Nemo, Betty Bass, Solvig Tora Ringhof, Martha Elisabeth."],
      link: ["Youtube", "https://www.youtube.com/watch?v=ycTzHtctrY8&t=36s"],
      billede: B + "projects/getangry.jpg", video: B + "projects/getangry.mp4" }
  ],
  /* Navnene er midlertidige: teksten på tøjet, eller hvad man ser. Priserne er pladsholdere. */
  /* stoerrelse: 1 er stort, 0.5 er halvt så højt. Teksten herunder er de ord, der står til sidst på Clothing. */
  /* Skift til true, når man skal kunne trykke på tøjet og se det stort med "Ask about this piece" */
  toejKanAabnes: false,
  toejTekst: "Upcycled handmade unique pieces",
  toej: [
    { navn: "It's so boring to be realistic", pris: "€€€", type: "Sets", moerk: true, stoerrelse: 1, billede: B + "clothing/clothing1.webp" },
    { navn: "You look so pretty with the pain on your face", pris: "€€€", type: "Tops", moerk: true, stoerrelse: 0.88, billede: B + "clothing/clothing2.webp" },
    { navn: "Black shorts, white lace", pris: "€€€", type: "Bottoms", moerk: true, stoerrelse: 0.8, billede: B + "clothing/clothing3.webp" },
    { navn: "Cream lace set", pris: "€€€", type: "Sets", stoerrelse: 0.92, billede: B + "clothing/clothing4.webp" },
    { navn: "I've been waiting", pris: "€€€", type: "Tops", moerk: true, stoerrelse: 0.82, billede: B + "clothing/clothing5.webp" },
    { navn: "Is she real?", pris: "€€€", type: "Tops", stoerrelse: 0.7, billede: B + "clothing/clothing6.webp" },
    { navn: "Miss Perfection dress", pris: "€€€", type: "Dresses", stoerrelse: 1.04, billede: B + "clothing/clothing7.webp" },
    { navn: "Miss Perfection tee", pris: "€€€", type: "Tops", stoerrelse: 0.84, billede: B + "clothing/clothing8.webp" }
  ]
};
