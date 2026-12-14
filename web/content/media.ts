// Self-hosted field footage (public/media). Each clip is muted, compressed
// H.264 with a poster frame, so it costs nothing until it scrolls into view.
export type Clip = { src: string; poster: string; label: string };

export const CLIPS = {
  excavator: {
    src: "/media/open-pit-excavator.mp4",
    poster: "/media/open-pit-excavator.jpg",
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

// The molten-pour clip ends with unrelated footage; only loop its first 9 s.
export const MOLTEN_POUR_LOOP_END = 9;
