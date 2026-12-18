import { examPath, directions } from './city/life/exam-road.js'
import { roadX } from './city/life/traffic.js'
import { across } from './routes.js'
import { raceVersion, rate } from './race.js'

// Preview paths also drive guidance and the course compiler. All coordinates
// are metres in the campus survey. Keep the original race's public ID intact.
const definitions = [
  {
    id: 'classic',
    name: ['雨后赶课', 'After the Rain'],
    short: 'Rain',
    version: raceVersion,
    rate,
    from: 'Gerstein',
    to: 'Convocation Hall',
    article: [
      '抄近路过草坪，或从下课人潮中借过。跳过水坑能恢复体力。',
      'Cut across the wet grass or weave through the crowd. Clear puddles to recover stamina.',
    ],
    tag: ['经典', 'Classic'],
    colour: '#e5ff27',
    seconds: 50,
    path: across,
  },
  {
    id: 'george',
    controls: 2,
    name: ['圣乔治街竞速', 'St. George Rush'],
    short: 'St. George',
    from: 'Bahen Centre',
    to: 'Robarts Library',
    article: [
      '从 Bahen 到 Robarts。整条街都能走，先到终点的人赢。怎么去，你定。',
      'Bahen to Robarts. The entire street is in play. Get to the finish as fast as you can, your way.',
    ],
    tag: ['开放竞速', 'Open race'],
    colour: '#5ef5b1',
    // 20 inputs per second with three 60 Hz simulation steps each. Even a
    // two-and-a-half minute run fits the original 3,000-frame score format.
    rate: 20,
    seconds: 150,
    open: true,
    start: [-186.76, 171],
    path: [171, 135, 109, 68, 35, -12, -65, -110, -161, -206, -259, -298, -346, -381].map((z) => [
      Math.round(roadX(z) * 100) / 100,
      z,
    ]),
    gates: [13],
    boosts: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    width: 19,
  },
  {
    id: 'exam',
    controls: 2,
    version: 'sg3-exam',
    name: ['期末赶考', 'Finals Drive'],
    short: 'Finals',
    from: 'Jackman Institute',
    to: 'Exam Centre',
    article: [
      '刚在杰克曼儿童研究所复习完，离开考只剩两分半。开到麦考尔街 255 号，刹停后跑向考场大门。',
      'You just finished studying at Jackman. Drive to 255 McCaul, brake in the drop-off zone and sprint to the exam doors.',
    ],
    tag: ['驾车赶考', 'Driving'],
    colour: '#ffad51',
    rate: 20,
    seconds: 150,
    exam: true,
    path: examPath,
    gates: [...directions.map((t) => t.index + 10), examPath.length - 2, examPath.length - 1],
    boosts: [],
    width: 13,
  },
]
export const tracks = definitions.map((t) => {
  const lap = t.path
    .slice(1)
    .reduce((length, [x, z], i) => length + Math.hypot(x - t.path[i][0], z - t.path[i][1]), 0)
  // The input model is sent with the replay only. Keep the same board
  // identifier across control changes on an unchanged course and clock.
  return { rate: 30, version: 'sg2-' + t.id, laps: 1, metres: Math.round(lap * (t.laps || 1)), ...t }
})
export const [classic] = tracks
export function trackById(id) {
  return tracks.find((t) => t.id === id)
}
