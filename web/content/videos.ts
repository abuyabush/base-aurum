export type Video = {
  id: string;
  title: string;
  desc: string;
};

// To add a video: copy a line below, change id/title/desc.
// The "id" is the code in the YouTube link:
//   https://youtu.be/yAouzZpWYPU        -> id: "yAouzZpWYPU"
//   https://youtube.com/watch?v=ABC123  -> id: "ABC123"
export const VIDEOS: Video[] = [
  { id: "yAouzZpWYPU", title: "How a leaching site looks", desc: "Inside a working gold leaching site." },
  { id: "OStsnxKRjTg", title: "One of our leaching sites", desc: "A closer look at a Base Aurum site." },
];
