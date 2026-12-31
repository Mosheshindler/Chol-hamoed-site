// Work shown on the homepage, in display order, as one swipeable row (components/WorkStrip.js). Add real projects only.
// `id` is the YouTube video id (from youtu.be/<id> or youtube.com/shorts/<id>); `kind` is the style it shows;
// `vertical: true` for Shorts (9:16).
// A Momentum Pack shows as a series (owner, Nov 25): one card holding the videos made for that campaign, each with a short
// label. No "1 of 4" numbering: a client may not have ordered all four (Orlando Torah Academy made 2).
export const WORK = [
  {id: 'K2B9m_QTuGA', title: 'AllFit', kind: '3D animated characters'},
  {
    series: true,
    title: 'Bnos Esther Malka',
    kind: 'Momentum Pack series',
    videos: [
      {id: 'OgaUezL4uqE', label: 'Campaign video'},
      {id: '9HkHT-DZgD8', label: 'We’re live!'},
      {id: 'p14AHsgB9rk', label: '50% there!'},
      {id: 'BXp8htzYcPY', label: 'We did it!'},
    ],
  },
  {id: 'T8xA5fHuLlU', title: 'Agudah: Go Vote', kind: 'AI realistic characters', vertical: true},
  {
    series: true,
    title: 'Orlando Torah Academy',
    kind: 'Momentum Pack series',
    videos: [
      {id: 't5hypa-rZT0', label: '50% there'},
      {id: '-cZfgsGZOPA', label: 'Goal reached!'},
    ],
  },
  {id: 'ImL5bp028ns', title: 'Due 5', kind: 'AI realistic characters'},
  {id: 'Bswpp6_FOuo', title: 'Khal Hampshire Hills', kind: 'Your own photos & videos', vertical: true},
]
