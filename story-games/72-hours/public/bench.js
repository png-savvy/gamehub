import { Stage } from './stage/stage.js';
await Promise.all([document.fonts.load('20px Alfa Slab One'), document.fonts.load('20px Cabin')]);
const s = new Stage(document.getElementById('c'));
s.fixed = true;
window.stage = s;
