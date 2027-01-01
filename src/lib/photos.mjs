// Licensed stock photos (Unsplash License), self-hosted in public/assets/images/stock.
// Illustrative people only: never captioned as Edify Nuva learners or alumni.
// The registry comes from tools/photo-list.txt. Which page uses which photo is set in tools/set-photos.py.
import { N, ALT } from './photo-registry.mjs';
export { ALT };
export const STOCK = Object.fromEntries(Object.entries(N).map(([k, v]) => [k, `/assets/images/stock/${v}.webp`]));
export const stock = (k) => STOCK[k] || k;
// pools for the two ways to learn: each page takes a different pair
export const POOL = {
  campus: ['classTeacher', 'trainerGroup', 'classFront', 'presenter', 'boardroomIndia', 'mentorTeam', 'womanBoard', 'womanPresents', 'groupLaptop', 'seminar', 'boardTwo', 'seminarFront', 'studyPair', 'officePair'],
  online: ['liveWave', 'womanHome', 'homeStudio', 'zoomMug', 'homeWoman', 'consultant', 'homeDesk', 'marketer', 'studentWall', 'beanie', 'mlMan', 'studentBench', 'architectMan']
};
// card covers for resource pages, by topic
export const TOPIC_PHOTO = {
  Market: 'startupTeam', Practice: 'boardHands', Platforms: 'trioStanding', Careers: 'outdoorTeam', Hyderabad: 'hydTowers',
  Students: 'classSmile', Switchers: 'interviewMan', Professionals: 'leadMan', Salesforce: 'architectMan', ServiceNow: 'itDesk', 'Job search': 'suitMan'
};
