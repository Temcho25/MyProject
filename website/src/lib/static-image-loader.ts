/** Static hosting has no image server: scripts/build-static.mjs writes every width in advance. */
export default function staticImageLoader({ src, width }: { src: string; width: number }) {
  return `/_img${src.replace(/\.\w+$/, "")}-${width}.webp`;
}
