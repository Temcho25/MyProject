import type { Locale } from "@/i18n/locales";
import type { Dictionary } from "@/i18n";
import { clipPoster, clips, clipVideo, type Clip } from "@/data/clips";
import { href, paths } from "./routes";
import type { ReelItem } from "@/components/ClipReel";

/** Localised props for <ClipReel>. */
export const reelProps = (locale: Locale, t: Dictionary, group?: Clip["group"], withTour = true) => ({
  items: clips
    .filter((c) => !group || c.group === group)
    .map<ReelItem>((c) => ({
      key: c.key,
      src: clipVideo(c.key),
      poster: clipPoster(c.key),
      title: c.title[locale],
      line: c.line[locale],
      href: withTour && c.tour ? href(locale, paths.tour(c.tour)) : undefined,
    })),
  labels: { open: t.clips.open, close: t.nav.close, prev: t.clips.prev, next: t.clips.next, tour: t.common.viewTour },
});
