import type { Localized } from "@/i18n/locales";
import type { TourSlug } from "./tours";

/**
 * Short vertical clips (public/video/<key>.mp4, poster in public/images/clips/<key>.webp).
 * 720×1280, muted, 5–13 s. `tour` adds a button to the matching tour in the viewer:
 * set it only when the place really is on that route.
 */
export type Clip = { key: string; group: "china" | "harbin"; title: Localized; line: Localized; tour?: TourSlug };

const winter: TourSlug = "winter-china-harbin-12-days";

export const clips: Clip[] = [
  { key: "lanterns", group: "china", title: { ru: "Тысяча фонарей", en: "A thousand lanterns", ka: "ათასი ფარანი" }, line: { ru: "Старинный Китай", en: "Old China", ka: "ძველი ჩინეთი" } },
  { key: "golden-path", group: "china", title: { ru: "Тропа на ладони", en: "A path in the palm", ka: "ბილიკი ხელისგულზე" }, line: { ru: "Горы", en: "Mountains", ka: "მთები" } },
  { key: "shenzhen-lights", group: "china", title: { ru: "Город-шоу", en: "The city is the show", ka: "ქალაქი-შოუ" }, line: { ru: "Шэньчжэнь", en: "Shenzhen", ka: "შენჯენი" } },
  { key: "above-clouds", group: "china", title: { ru: "Выше облаков", en: "Above the clouds", ka: "ღრუბლებს ზემოთ" }, line: { ru: "Горы", en: "Mountains", ka: "მთები" } },
  { key: "suspended-train", group: "china", title: { ru: "Поезд под рельсом", en: "The train under the rail", ka: "მატარებელი რელსის ქვეშ" }, line: { ru: "Китай будущего", en: "Future China", ka: "მომავლის ჩინეთი" } },
  { key: "mountain-escalator", group: "china", title: { ru: "Эскалатор в горы", en: "An escalator up the cliffs", ka: "ესკალატორი მთაში" }, line: { ru: "Горы", en: "Mountains", ka: "მთები" } },
  { key: "space-street", group: "china", title: { ru: "Космос над улицей", en: "Space above the street", ka: "კოსმოსი ქუჩის თავზე" }, line: { ru: "Китай будущего", en: "Future China", ka: "მომავლის ჩინეთი" } },
  { key: "sky-kart", group: "china", title: { ru: "Картинг среди гор", en: "Karting in the hills", ka: "კარტინგი მთებში" }, line: { ru: "Приключения", en: "Adventure", ka: "თავგადასავალი" } },
  { key: "giant-snacks", group: "china", title: { ru: "Магазин гигантских сладостей", en: "The giant snack shop", ka: "გიგანტური ტკბილეულის მაღაზია" }, line: { ru: "Город", en: "City life", ka: "ქალაქი" } },
  { key: "cyborg", group: "china", title: { ru: "Киборг у торгового центра", en: "A cyborg by the mall", ka: "კიბორგი სავაჭრო ცენტრთან" }, line: { ru: "Китай будущего", en: "Future China", ka: "მომავლის ჩინეთი" } },
  { key: "shenzhen-rain", group: "china", title: { ru: "Неон после дождя", en: "Neon after the rain", ka: "ნეონი წვიმის შემდეგ" }, line: { ru: "Шэньчжэнь", en: "Shenzhen", ka: "შენჯენი" } },
  { key: "harbin-night", group: "harbin", tour: winter, title: { ru: "Город изо льда", en: "A city made of ice", ka: "ყინულის ქალაქი" }, line: { ru: "Харбин", en: "Harbin", ka: "ხარბინი" } },
  { key: "harbin-castles", group: "harbin", tour: winter, title: { ru: "Светящиеся замки", en: "Glowing castles", ka: "განათებული ციხე-სიმაგრეები" }, line: { ru: "Харбин", en: "Harbin", ka: "ხარბინი" } },
  { key: "harbin-ice-day", group: "harbin", tour: winter, title: { ru: "Лёд и синее небо", en: "Ice and blue sky", ka: "ყინული და ლურჯი ცა" }, line: { ru: "Харбин", en: "Harbin", ka: "ხარბინი" } },
  { key: "harbin-park", group: "harbin", tour: winter, title: { ru: "Радуга на снегу", en: "A rainbow on the snow", ka: "ცისარტყელა თოვლზე" }, line: { ru: "Харбин", en: "Harbin", ka: "ხარბინი" } },
  { key: "harbin-dusk", group: "harbin", tour: winter, title: { ru: "Ледяные скульптуры", en: "Ice sculptures", ka: "ყინულის ქანდაკებები" }, line: { ru: "Харбин", en: "Harbin", ka: "ხარბინი" } },
  { key: "harbin-evening", group: "harbin", tour: winter, title: { ru: "Вечер в ледовом парке", en: "Evening in the ice park", ka: "საღამო ყინულის პარკში" }, line: { ru: "Харбин", en: "Harbin", ka: "ხარბინი" } },
];

export const clipVideo = (key: string) => `/video/${key}.mp4`;
export const clipPoster = (key: string) => `/images/clips/${key}.webp`;
