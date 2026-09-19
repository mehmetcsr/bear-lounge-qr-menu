import { productDescription } from "./product-descriptions";
export type MenuVariant = { label: string; price?: number };
export type SeedProduct = {
  id: number;
  categoryId: number;
  name: string;
  price: number;
  description: string;
  variants: MenuVariant[];
  order: number;
};

type Item = [name: string, price: number, variants?: MenuVariant[], description?: string];

const raw: Array<{ name: string; slug: string; items: Item[] }> = [
  { name: "Classic Beverage", slug: "classic-beverage", items: [
    ["Cafe Latte",240],["Flat White",260],["Americano",240],["Cappuccino",240],["Red Eye",225],["Black Eye",235],["Dead Eye",245],["Gold Kahve",170],["Sütlü Gold Kahve",220],["Filter Coffee",200],
    ["Aromalı Filter Coffee",240,[{label:"Hazelnut"},{label:"Caramel"},{label:"Vanilla"},{label:"Irish"}]],
    ["Sütlü Filtre",210],["Türk Kahvesi",190],["Double Türk Kahvesi",250],["Dibek Kahvesi",205],["Double Dibek Kahvesi",265],["Menengiç Kahvesi",205],["Double Menengiç Kahvesi",265]
  ]},
  { name: "Special Beverage", slug: "special-beverage", items: [
    ["White Mocha",260],["Mocha",260],["Caramel Macchiato",260],["Caramel Latte",260],["Hazelnut Latte",260],["Coco Latte",260],["Menta Latte",260],["Creme Brulee Latte",260],["Coffee Nut Latte",260],["Toffee Nut Latte",260],["Berry White Mocha",260],["Cookie Latte",260],["Irish Latte",260]
  ]},
  { name: "Special Hot Drinks", slug: "special-hot-drinks", items: [
    ["Hot Chocolate",240],["Hot White Chocolate",240],["Salep",240],["Chai Tea Latte",240],["Sıcak Süt",190],["Mint Chai Tea Latte",280],["Bal Badem Muzlu Süt",265],["Çilekli Süt",240],["Muzlu Süt",240],["Ballı Süt",240]
  ]},
  { name: "Iced Coffee Drinks", slug: "iced-coffee-drinks", items: [
    ["Iced Latte",240],["Iced Americano",240],["Iced Filter Coffee",200],["Iced Sütlü Filtre",210],["Iced White Mocha",260],["Iced Mocha",260],["Iced Caramel Macchiato",260],["Iced Caramel Latte",260],["Iced Hazelnut Latte",260],["Iced Coco Latte",260],["Iced Menta Latte",260],["Iced Creme Brulee",260],["Iced Coffee Nut",260],["Iced Toffee Nut Latte",260],["Iced Berry White Mocha",260],["Iced Cookie Latte",260],["Iced Irish Latte",260]
  ]},
  { name: "Frozen", slug: "frozen", items: [
    ["Green Apple",275,[],"Yeşil elma"],["Melon",275,[],"Kavun"],["Watermelon",275,[],"Karpuz"],["Strawberry",275,[],"Çilek"],["Wild Berries",275,[],"Orman meyve"],["Peach",275,[],"Şeftali"],["Banana",275,[],"Muz"],["Kiwi",275,[],"Kivi"],["Pineapple",275,[],"Ananas"],["Mango",275,[],"Mango"]
  ]},
  { name: "Smoothie", slug: "smoothie", items: [
    ["Strawberry",285,[],"Çilek"],["Wild Berries",285,[],"Orman meyve"],["Peach",285,[],"Şeftali"],["Banana",285,[],"Muz"],["Pineapple",285,[],"Ananas"],["Mango",285,[],"Mango"]
  ]},
  { name: "Cool Series", slug: "cool-series", items: [
    ["Cool Lime",285],["Berry Hibiscus",285],["Yeşil Çay Portakal",285],["Mürver Çiçeği",285],["Çilek Lime",285],["Karpuz Çilek",285],["Matcha Yeşil Çay",285],["Mavi Kelebek Turunç",285],["Frambuaz Kaymak",285]
  ]},
  { name: "Cream", slug: "cream", items: [
    ["Vanilla Cream",285],["Caramel Cream",285],["Chocolate Cream",285],["Strawberry Cream",285],["White Mocha Cream",285],["Cocostar Cream",285]
  ]},
  { name: "Lemonades", slug: "lemonades", items: [
    ["Regular",210],["Strawberry",240,[],"Çilek"],["Mint",240,[],"Nane"],["Green Apple",240,[],"Yeşil elma"],["Pomegranate",240,[],"Nar"],["Currant",240,[],"Frenk üzümü"]
  ]},
  { name: "Bubble", slug: "bubble", items: [
    ["Hibiscus",285],["Tropical",285,[],"Tropikal"],["Glassy Bubble",285,[],"Bubble gum"],["Tea Winkle",285,[],"Şeftali aroması"],["Strawberry",285,[],"Çilek"],["Blueberry",285,[],"Yaban mersini"],["Chocolate",285,[],"Çikolata"],["Portakal Suyu",240],["El Mariachi",280,[],"Portakal suyu ve alkolsüz tekila şurubu"],["Fındıklı Portakal Suyu",310]
  ]},
  { name: "Oralet", slug: "oralet", items: [
    ["Kivi",65,[{label:"Küçük",price:65},{label:"Büyük",price:90}]],["Portakal",65,[{label:"Küçük",price:65},{label:"Büyük",price:90}]],["Karadut",65,[{label:"Küçük",price:65},{label:"Büyük",price:90}]],["Limon",65,[{label:"Küçük",price:65},{label:"Büyük",price:90}]],["Kuşburnu",65,[{label:"Küçük",price:65},{label:"Büyük",price:90}]],["Elma",65,[{label:"Küçük",price:65},{label:"Büyük",price:90}]],["Vişne",65,[{label:"Küçük",price:65},{label:"Büyük",price:90}]],["Şeftali",65,[{label:"Küçük",price:65},{label:"Büyük",price:90}]],["Nar",65,[{label:"Küçük",price:65},{label:"Büyük",price:90}]],["Muz",65,[{label:"Küçük",price:65},{label:"Büyük",price:90}]],["Yaban Mersini",65,[{label:"Küçük",price:65},{label:"Büyük",price:90}]]
  ]},
  { name: "Frappe", slug: "frappe", items: [
    ["Coffee Frappe",285],["Mocha Frappe",285],["White Mocha Frappe",285],["Caramel Frappe",285]
  ]},
  { name: "Teas", slug: "teas", items: [
    ["Demleme Çay",65],["Kupa Çay",90],["Kış Çayı",210],["Nane Limon",210],["Melisa Çayı",210],["Elma Tarçın",210],["Papatya Çayı",210],["Çilek - Ahududu",210],["Yeşil Çay",210],["Ihlamur",230],["Ballı Zencefilli Çay",240]
  ]},
  { name: "Soft Drinks", slug: "soft-drinks", items: [
    ["Coca Cola",145,[{label:"Klasik"},{label:"Light"},{label:"Zero"}]],["Fanta",145],["Sprite",145],
    ["Fuse Tea",140,[{label:"Şeftali"},{label:"Limon"},{label:"Karpuz"},{label:"Çilek"},{label:"Mango"},{label:"Ananas"}]],["Niğde Gazozu",130],["Cola Fındıklı",235],["Cappy Fındık",210],
    ["Cappy",140,[{label:"Karışık"},{label:"Vişne"},{label:"Şeftali"},{label:"Atom"},{label:"Elma"}]],["Beyoğlu Gazoz",130,[{label:"Limon"},{label:"Reyhan"},{label:"Turuncu"}]],["Su",40],["Soda",75],["Meyveli Soda",95],["Ayran (Özerhisar)",110],["Churchill",145],
    ["Red Bull",190,[{label:"Şeftali"},{label:"Hindistan cevizi"},{label:"Şekersiz"},{label:"Yaban mersini"},{label:"Klasik"}]],["Burn",160,[{label:"Original"},{label:"Tropical"},{label:"Gold Spark"}]],["Soda Ayran",185],["Schweppes",140,[{label:"Limon"},{label:"Mandalina"}]],["Afşar Soda",95]
  ]},
  { name: "Tost", slug: "tost", items: [
    ["Karışık Tost",410],["Kaşarlı Sucuklu Tost",385],["Kaşarlı Tost",370],["Bear Tost",495],["Bazlama - Kaşarlı",395],["Bazlama - Kaşarlı Sucuklu",410],["Bazlama - Kaşarlı - Kavurmalı",450],["Bazlama Karışık",435],["Tulum Peynirli Tost",365],["Beyaz Peynirli Tost",355],["Bazlama Tulum Peynirli Tost",390],["Bazlama Beyaz Peynirli Tost",380]
  ]},
  { name: "Sandviçler", slug: "sandvicler", items: [
    ["Hindi Füme Cheddar",245],["Hindi Füme Kaşar",245],["Izgara Tavuk",245],["Haşhaşlı Üç Peynirli",245],["Kremalı Tavuklu",245],["Dana Jambon",245]
  ]},
  { name: "Gözlemeler", slug: "gozlemeler", items: [
    ["Beyaz Peynirli",360,[],"Patates kızartması, zeytin, cherry domates, salatalık, jalapeno biberi, ketçap ve mayonez ile servis edilir."],["Kaşarlı",385,[],"Patates kızartması, zeytin, cherry domates, salatalık, jalapeno biberi, ketçap ve mayonez ile servis edilir."],["Ispanaklı",385,[],"Patates kızartması, zeytin, cherry domates, salatalık, jalapeno biberi, ketçap ve mayonez ile servis edilir."],["Patatesli",375,[],"Patates kızartması, zeytin, cherry domates, salatalık, jalapeno biberi, ketçap ve mayonez ile servis edilir."]
  ]},
  { name: "Atıştırmalıklar", slug: "atistirmaliklar", items: [
    ["Patates Kızartması",270],["Sıcak Sepeti",455],["Sigara Böreği",330],["Sosis Tava",320],["Çıtır Tavuk",335]
  ]},
  { name: "Tatlılar", slug: "tatlilar", items: [
    ["Limonlu Cheesecake",280],["Orman Meyveli Cheesecake",280],["Lotus Linzer",285],["Çikolata Linzer",285],["Yaban Mersinli Linzer",285],["Oreo Pasta",285],["Brownie",285],["Tiramisu",280],["Mozaik Pasta",270],["Klasik Marlenka",325],["Çikolatalı Marlenka",325],["Cocostar",285],["Molten Cake",285],["Magnolya",275],["Trileçe",275],["Sütlaç",275]
  ]},
  { name: "Kuruyemişler", slug: "kuruyemisler", items: [
    ["Cips",160],["Fındık",230],["Lüks Kuruyemiş",285],["Soslu Fıstık",200]
  ]}
];

export const seedCategories = raw.map((category, index) => ({
  id: index + 1,
  name: category.name,
  slug: category.slug,
  order: index,
  active: true,
}));

let nextProductId = 1;
const shortDescriptions = ["Klasik kahve lezzeti.", "Özel kahve lezzeti.", "Sıcak bir mola.", "Soğuk kahve keyfi.", "Buz gibi ferahlık.", "Yumuşak içimli smoothie.", "Serinletici bir seçim.", "Kremalı içecek keyfi.", "Ferah limonata lezzeti.", "Bubble içecek keyfi.", "Sıcak, meyveli bir mola.", "Soğuk frappe keyfi.", "Demli bir mola.", "Serin bir eşlikçi.", "Sıcak tost keyfi.", "Pratik bir lezzet.", "Sıcak gözleme keyfi.", "Paylaşmalık bir atıştırmalık.", "Tatlı bir mola.", "Sohbete eşlik eder."];
export const seedProducts: SeedProduct[] = raw.flatMap((category, categoryIndex) =>
  category.items.map(([name, price, variants = [], description = ""], order) => ({
    id: nextProductId++,
    categoryId: categoryIndex + 1,
    name,
    price,
    description: productDescription(name, categoryIndex + 1),
    variants,
    order,
  })),
);

export const seedBranches = [
  { id: 1, name: "Yeşilova Şubesi", address: "Yeşilova Mahallesi 4016. Cadde No:10/BJ, Etimesgut / Ankara", mapUrl: "https://www.google.com/maps/dir/?api=1&destination=39.964405%2C32.610975", reviewUrl: "https://www.google.com/maps/search/?api=1&query=Bear+Lounge+Ye%C5%9Filova+Etimesgut", phone: "0501 158 77 57", openingHours: "09:00 - 02:00", order: 0, active: true },
  { id: 2, name: "Şehit Osman Avcı Şubesi", address: "Şehit Osman Avcı Mah. Malazgirt 1071 Cad. No: 10 DE, Etimesgut / Ankara", mapUrl: "https://www.google.com/maps/dir/?api=1&destination=39.972766%2C32.656653", reviewUrl: "https://www.google.com/maps/search/?api=1&query=Bear+Lounge+2+%C5%9Eehit+Osman+Avc%C4%B1+Etimesgut", phone: "0501 158 77 57", openingHours: "09:00 - 02:00", order: 1, active: true },
];

export const seedSettings = {
  businessName: "Bear Lounge",
  phone: "0501 158 77 57",
  instagramUrl: "",
  googleUrl: "https://www.google.com/maps/search/?api=1&query=Bear+Lounge+Ye%C5%9Filova+4016+Cadde+Etimesgut+Ankara",
  locationUrl: "https://www.google.com/maps/dir/?api=1&destination=39.964405%2C32.610975",
  primaryColor: "#171717",
  accentColor: "#f05a28",
};
