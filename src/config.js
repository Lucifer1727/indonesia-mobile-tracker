// Central config: sources + brand list + keyword lists for Indonesia & Philippines.
// Edit this file to add/remove sites or tune detection.

export const SOURCES = [
  // ---------- Indonesia (Tech Media RSS) ----------
  { name: "JagatReview", country: "ID", type: "rss", url: "https://www.jagatreview.com/feed/" },
  { name: "DroidLime (ID)", country: "ID", type: "rss", url: "https://droidlime.com/feed/" },
  { name: "Selular.id (ID)", country: "ID", type: "rss", url: "https://selular.id/feed/" },
  { name: "Gizmologi (ID)", country: "ID", type: "rss", url: "https://gizmologi.id/feed/" },
  { name: "YangCanggih (ID)", country: "ID", type: "rss", url: "https://www.yangcanggih.com/feed/" },
  { name: "Gadgetren (ID)", country: "ID", type: "rss", url: "https://gadgetren.com/feed/" },
  { name: "Hybrid.co.id (ID)", country: "ID", type: "rss", url: "https://hybrid.co.id/feed/" },

  // ---------- Indonesia (Official Brand Sites, HTML best-effort) ----------
  { name: "Samsung ID Newsroom", country: "ID", type: "html", url: "https://news.samsung.com/id/" },
  { name: "OPPO ID Newsroom", country: "ID", type: "html", url: "https://www.oppo.com/id/newsroom/" },
  { name: "vivo ID News", country: "ID", type: "html", url: "https://www.vivo.com/id/about-vivo/news" },
  { name: "realme ID", country: "ID", type: "html", url: "https://www.realme.com/id/brand" },
  { name: "Xiaomi ID", country: "ID", type: "html", url: "https://www.mi.com/id/" },
  { name: "HONOR ID", country: "ID", type: "html", url: "https://www.hihonor.com/id/" },
  { name: "iQOO ID", country: "ID", type: "html", url: "https://www.iqoo.com/id" },
  { name: "TECNO ID", country: "ID", type: "html", url: "https://www.tecno-mobile.com/id/" },
  { name: "Infinix ID", country: "ID", type: "html", url: "https://id.infinixmobility.com/" },
  { name: "itel ID", country: "ID", type: "html", url: "https://www.itel-life.com/id/" },
  { name: "Apple ID", country: "ID", type: "html", url: "https://www.apple.com/id/" },
  { name: "Huawei ID", country: "ID", type: "html", url: "https://consumer.huawei.com/id/" },
  { name: "ASUS ID", country: "ID", type: "html", url: "https://www.asus.com/id/" },
  { name: "nubia ID", country: "ID", type: "html", url: "https://www.nubia.com/id" },
  { name: "Sharp ID", country: "ID", type: "html", url: "https://id.sharp/" },
  { name: "OnePlus ID", country: "ID", type: "html", url: "https://www.oneplus.com/id" },
  { name: "Sony ID", country: "ID", type: "html", url: "https://www.sony.co.id/" },
  { name: "Advan ID", country: "ID", type: "html", url: "https://advandigital.com/" },
  { name: "Polytron ID", country: "ID", type: "html", url: "https://polytron.co.id/" },

  // ---------- Philippines (Tech Media) ----------
  { name: "YugaTech", country: "PH", type: "rss", url: "https://www.yugatech.com/feed/" },
  { name: "Unbox.ph", country: "PH", type: "rss", url: "https://unbox.ph/feed/" },
  { name: "JamOnline.ph", country: "PH", type: "rss", url: "https://jamonline.ph/feed/" },
  { name: "Gizguide", country: "PH", type: "rss", url: "https://www.gizguide.com/feeds/posts/default" },
  { name: "PinoyMetroGeek", country: "PH", type: "html", url: "https://pinoymetrogeek.com/" },
  { name: "ManilaShaker", country: "PH", type: "rss", url: "https://manilashaker.com/feed/" },
  { name: "NoypiGeeks", country: "PH", type: "rss", url: "https://www.noypigeeks.com/feed/" },
  { name: "TechPinas", country: "PH", type: "rss", url: "https://www.techpinas.com/feeds/posts/default" },
  { name: "Revu Philippines", country: "PH", type: "rss", url: "https://revu.com.ph/feed/" },

  // ---------- Philippines (Official Brand Sites, HTML best-effort) ----------
  { name: "Samsung PH Newsroom", country: "PH", type: "html", url: "https://news.samsung.com/ph/" },
  { name: "OPPO PH", country: "PH", type: "html", url: "https://www.oppo.com/ph/" },
  { name: "vivo PH", country: "PH", type: "html", url: "https://www.vivo.com/ph/" },
  { name: "realme PH", country: "PH", type: "html", url: "https://www.realme.com/ph/" },
  { name: "HONOR PH", country: "PH", type: "html", url: "https://www.honor.com/ph/" },
  { name: "Xiaomi PH", country: "PH", type: "html", url: "https://www.mi.com/ph/" },
  { name: "TECNO PH", country: "PH", type: "html", url: "https://www.tecno-mobile.com/ph/" },
  { name: "Infinix PH", country: "PH", type: "html", url: "https://ph.infinixmobility.com/" },
  { name: "OnePlus PH", country: "PH", type: "html", url: "https://www.oneplus.com/ph" },
  { name: "Apple PH", country: "PH", type: "html", url: "https://www.apple.com/ph/" },
  { name: "Motorola PH", country: "PH", type: "html", url: "https://www.motorola.com/ph/" },
  { name: "Huawei PH", country: "PH", type: "html", url: "https://consumer.huawei.com/ph/" },
  { name: "ASUS PH", country: "PH", type: "html", url: "https://www.asus.com/ph/" },
  { name: "Sony PH", country: "PH", type: "html", url: "https://www.sony.com.ph/" },
  { name: "nubia PH", country: "PH", type: "html", url: "https://www.nubia.com/ph/" },

  // ---------- Malaysia & Global Watchlist ----------
  { name: "SoyaCincau", country: "MY", type: "rss", url: "https://soyacincau.com/feed" },
  { name: "Lowyat.NET", country: "MY", type: "rss", url: "https://www.lowyat.net/feed/" },
  { name: "SoyaCincau BM (MY)", country: "MY", type: "rss", url: "https://bm.soyacincau.com/feed" },
  { name: "GSMArena", country: "GLOBAL", type: "html", url: "https://www.gsmarena.com/news.php3", linkSelector: "div.news-item a, h3 a, .news-item a" },
];

// Words that strongly suggest a NEW launch / announcement (EN, ID, PH, MY).
export const LAUNCH_KEYWORDS = [
  // English / Global / PH
  "launched", "launch", "launches", "launching", "unveiled", "unveils", "debut", "debuts",
  "introduces", "introduced", "announced", "announces", "now official", "officially",
  "arrives in the philippines", "now in the philippines", "available in the philippines",
  "price in the philippines", "philippines price", "local pricing", "now available",
  "goes on sale", "open for pre-order", "pre-order", "preorder", "first sale", "flash sale",
  // Indonesian
  "diluncurkan", "resmi diluncurkan", "resmi meluncur", "meluncur", "resmi rilis", "dirilis",
  "resmi masuk indonesia", "resmi hadir", "hadir di indonesia", "tiba di indonesia",
  "dijual di indonesia", "mulai dijual", "resmi dijual", "bawa ke indonesia",
  "harga resmi", "harga indonesia", "harga dan spesifikasi", "po dibuka",
  "lolos tkdn", "sertifikasi tkdn", "postel", "sdppi",
  // Malay
  "dilancarkan", "kini di malaysia", "harga rasmi",
];

// Words that suggest a new VARIANT (color / storage / RAM / edition).
export const VARIANT_KEYWORDS = [
  "variant", "new color", "new colour", "storage variant", "ram variant",
  "12gb", "16gb", "24gb", "256gb", "512gb", "1tb", "pro+", "pro max", "ultra", "plus 5g",
  "special edition", "limited edition",
  "varian baru", "warna baru", "opsi warna", "varian memori", "kapasitas baru",
  "edisi khusus", "edisi terbatas",
];

// Comprehensive phone brand + sub-brand registry.
// Each entry has a canonical display label and matching aliases.
export const BRAND_CATALOG = [
  { brand: "Samsung", aliases: ["samsung", "galaxy"] },
  { brand: "Apple", aliases: ["apple", "iphone"] },
  { brand: "Xiaomi", aliases: ["xiaomi"] },
  { brand: "Redmi", aliases: ["redmi"] },
  { brand: "POCO", aliases: ["poco"] },
  { brand: "OPPO", aliases: ["oppo", "find x", "find n", "reno"] },
  { brand: "vivo", aliases: ["vivo"] },
  { brand: "iQOO", aliases: ["iqoo"] },
  { brand: "realme", aliases: ["realme", "narzo"] },
  { brand: "HONOR", aliases: ["honor"] },
  { brand: "Infinix", aliases: ["infinix"] },
  { brand: "TECNO", aliases: ["tecno"] },
  { brand: "itel", aliases: ["itel"] },
  { brand: "OnePlus", aliases: ["oneplus"] },
  { brand: "Nothing", aliases: ["nothing phone", "cmf phone", "cmf by nothing"] },
  { brand: "Motorola", aliases: ["motorola", "moto", "razr"] },
  { brand: "Nokia / HMD", aliases: ["nokia", "hmd"] },
  { brand: "Huawei", aliases: ["huawei", "huawei pura", "huawei mate", "huawei nova"] },
  { brand: "ZTE", aliases: ["zte"] },
  { brand: "nubia / RedMagic", aliases: ["nubia", "redmagic", "red magic"] },
  { brand: "ASUS", aliases: ["asus", "rog phone", "zenfone"] },
  { brand: "Sony", aliases: ["sony", "xperia"] },
  { brand: "Google Pixel", aliases: ["google pixel", "pixel"] },
  { brand: "Lenovo", aliases: ["lenovo", "legion phone"] },
  { brand: "Meizu", aliases: ["meizu"] },
  { brand: "Sharp", aliases: ["sharp", "aquos"] },
  { brand: "Advan", aliases: ["advan"] },
  { brand: "Polytron", aliases: ["polytron"] },
  { brand: "Evercoss", aliases: ["evercoss"] },
  { brand: "Luna", aliases: ["luna"] },
  { brand: "Cherry Mobile", aliases: ["cherry mobile"] },
  { brand: "MyPhone", aliases: ["myphone"] },
  { brand: "Starmobile", aliases: ["starmobile"] },
  { brand: "Cloudfone", aliases: ["cloudfone"] },
  { brand: "TCL / Alcatel", aliases: ["tcl", "alcatel"] },
  { brand: "Black Shark", aliases: ["black shark"] },
  { brand: "Fairphone", aliases: ["fairphone"] },
  { brand: "Doogee", aliases: ["doogee"] },
  { brand: "Ulefone", aliases: ["ulefone"] },
  { brand: "Oukitel", aliases: ["oukitel"] },
  { brand: "Blackview", aliases: ["blackview"] },
  { brand: "Cubot", aliases: ["cubot"] },
  { brand: "Umidigi", aliases: ["umidigi"] },
  { brand: "Lava", aliases: ["lava"] },
  { brand: "HTC", aliases: ["htc"] },
  { brand: "LG", aliases: ["lg"] },
];

// Flat list preserved for compatibility & simple inspection.
export const BRANDS = [...new Set(BRAND_CATALOG.flatMap((b) => b.aliases))];

// Exclude obvious non-phone news even if a brand & launch keyword match.
export const EXCLUDE_KEYWORDS = [
  "satellite", "spacex", "rocket", "shuttle", "app launch", "play store launch",
  "windows launch", "game launch", "laptop launch",
  "smartwatch launch", "earbuds launch", "tws launch", "tv launch", "tablet launch",
  "laptop", "notebook", "chromebook", "googlebook", "xbook", "macbook", "thinkpad", "vivobook", "zenbook",
  "controller", "station dock", "gamepad", "console", "nintendo", "playstation",
  "accessor", "charger", "power bank", "powerbank", "speaker", "headphone", "earbuds",
  "smartwatch", "watch gt", "watch d", "galaxy watch", "apple watch", "sound gear",
  "tablet", "matepad", "ipad", "galaxy tab", "redmi pad", "xiaomi pad",
  "dehumidifier", "kulkas", "mesin cuci", "air conditioner", "smart tv", "oled tv", "qled tv",
  "electric vehicle", "mobil listrik", "motor listrik", "ev3", "mpv", "suv coupe", "pickleball",
  "kamera mirrorless", "kamera dslr", "printer", "router",
];

// Only consider articles newer than this (hours). Overridden by MAX_AGE_HOURS env.
export const DEFAULT_MAX_AGE_HOURS = 48;
