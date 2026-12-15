// Self-hosted field footage (public/media). Each clip is muted, compressed
// H.264 with a poster frame, so it costs nothing until it scrolls into view.
// `small` is an optional lighter file for phones and tablets.
export type Clip = { src: string; small?: string; poster: string; label: string };

export const CLIPS = {
  excavator: {
    src: "/media/excavator-hd.mp4",
    small: "/media/excavator-lite.mp4",
    poster: "/media/excavator-hd.jpg",
    label: "Excavator working an open-pit gold face",
  },
  goldMontage: {
    src: "/media/gold-montage.mp4",
    poster: "/media/gold-montage.jpg",
    label: "Gold recovered on site: concentrate, nuggets and washing tables",
  },
  moltenPour: {
    src: "/media/molten-pour.mp4",
    poster: "/media/molten-pour.jpg",
    label: "Molten gold poured from a crucible into a mould",
  },
} satisfies Record<string, Clip>;
