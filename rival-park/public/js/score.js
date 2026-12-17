// Sixteenth-note charts. Roots are MIDI bass notes. Lowercase chords are minor.
// Melody digits index the song scale, '-' ties a note. Bass uses semitones (o = octave).
(function () {
  'use strict';
  const major = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
  const minor = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15];
  const songs = {
    lobby: { // After Hours
      bpm: 76, swing: .14, key: 60, scale: major,
      chords: 'F e d G C a d G',
      bass: '0--------..7--..',
      hook: ['......4---2-....', '0-------........', '....2--.4---5-..', '4----.2---......',
             '..........4-7-..', '6---5---4-------', '....2---..0---..', '1-------........'],
      // Rootless voicings keep the inner voices close as the bass moves.
      voicings: [[57,60,64,67], [55,59,62,67], [53,57,60,64], [53,57,60,62],
                 [55,59,62,64], [55,59,60,64], [53,57,60,64], [53,57,59,64]]
    },
    chase: { // Switchback
      bpm: 148, swing: .09, key: 57, scale: minor, voice: 'reed',
      chords: 'a a F G a C d E',
      bass: '0..o..7.0..3.7..', comp: [2, 7, 10, 14], kick: [0, 6, 8, 11], snare: [4, 12],
      hook: ['4..2.0..4..2.0..', '6-..4...2---..1.', '0..2.3..5..4.3..', '1--.3...6---....',
             '7..4.2..7..4.2..', '6..4.2..6-..7...', '5--.3..1---.0.1.', '4-..4...4-------']
    },
    manor: { // Wax & Wane
      bpm: 72, swing: 0, key: 62, scale: minor, voice: 'glass',
      chords: 'd d Bb g d f e A',
      bass: '0-----------....', comp: [0], kick: [], snare: [],
      hook: ['4-------......5.', '4-----1---......', '2-------..0-----', '........3---2...',
             '1-------......0.', '2-----4---......', '1---3---5-------', '4---------......']
    },
    orchard: { // Windfalls
      bpm: 117, swing: .26, key: 62, scale: major, voice: 'wood',
      chords: 'D G D A b G e A',
      bass: '0---..7.o---..7.', comp: [3, 6, 10, 14], kick: [0, 8, 14], snare: [4, 12],
      hook: ['2..4..5.4---..2.', '0..3..5.7---....', '9..7..4.2---..0.', '1-..4---....0.1.',
             '2..4..5.7--.5...', '4..3..2.0---....', '1..3..5.8--.7...', '4---1...0-------']
    },
    parade: { // False Bottom, a fairground waltz in 3/4
      bpm: 154, swing: .08, key: 57, scale: minor, voice: 'organ', steps: 12,
      chords: 'a E a C d a E a',
      bass: '0---7...o...', comp: [4, 8], kick: [0], snare: [8],
      hook: ['4---2.4.7...', '8-..4-..1-..', '2---0.2.4...', '6-------....',
             '5---3.5.8...', '7-..4-..2-..', '1---4.1.4...', '0-------....']
    },
    maze: { // Sun Vault
      bpm: 124, swing: 0, key: 59, scale: minor, voice: 'bronze',
      chords: 'b G e b G D e F#',
      bass: '0--..7..o--..7..', comp: [0, 10], kick: [0, 3, 6, 10], snare: [8, 14],
      hook: ['0--...4-..1-....', '2--...5-..4-....', '3--...1-..6-....', '4-------..2-....',
             '5--...7-..9-....', '8--...6-..4-....', '3-..5-..6-..8-..', '4-------........']
    },
    comet: { // Slingshot
      bpm: 136, swing: 0, key: 60, scale: minor, voice: 'prism',
      chords: 'Ab Bb c g Ab f c Bb',
      bass: '..0.o.7...0.o.7.', comp: [2, 6, 10, 14], kick: [0, 4, 8, 12], snare: [4, 12],
      hook: ['..7---4...5---2.', '..6---3...4---1.', '2---4---7-----..', '..6---4---......',
             '..9---7...5---4.', '..8---5...3---1.', '2---4---7---9---', '8-----6---......']
    },
    dig: { // Copper Sun
      bpm: 109, swing: .13, key: 57, scale: [0, 1, 4, 5, 7, 8, 10, 12, 13, 16], voice: 'lute',
      chords: 'A Bb A A d Bb g A',
      bass: '0--7..o...7.0...', comp: [0, 6, 12], kick: [0, 6, 12], snare: [3, 10, 14],
      hook: ['0..12-4...2.1...', '3--.1..3..5.3...', '4--.2..1..0-----', '......0.1.2.4...',
             '5..47-5...3.1...', '3--.5..3..1---..', '6..53-1...3.1...', '0---------......']
    },
    titan: { // Rivet Line
      bpm: 128, swing: 0, key: 53, scale: minor, voice: 'brass',
      chords: 'f f Db Eb f Ab Bb C',
      bass: '0.0..o0...7.0.o.', comp: [0, 5, 10], kick: [0, 2, 6, 10, 12], snare: [8],
      hook: ['0----.0...7-..6.', '4-----2---......', '5----.5...7-..9.', '8-----6---......',
             '7----.4...2-..0.', '6----.4...2-..0.', '3---3---5---6---', '4-----------....']
    }
  };
  const roots = { A: 45, Bb: 46, B: 47, C: 36, Db: 37, D: 38, Eb: 39, E: 40, F: 41, 'F#': 42, G: 43, Ab: 44 };
  for (const song of Object.values(songs)) {
    song.steps ||= 16;
    song.chords = song.chords.split(' ').map(name => {
      const third = name === name.toLowerCase() ? 3 : 4;
      return [roots[name[0].toUpperCase() + name.slice(1)], third];
    });
  }
  function length(line, i) {
    let n = 1;
    while (line[i + n] === '-') n++;
    return n;
  }
  function arrange(id, step, t, dt, rush, band) {
    const s = songs[id], i = step % s.steps, bar = Math.floor(step / s.steps);
    const b = bar % 8, section = Math.floor(bar / 8) % 4;
    const [root, third] = s.chords[b], eerie = id === 'manor', heavy = id === 'titan';
    const breakBar = section === 2 && b < 4 && !rush;
    const { note, drum } = band;
    if (i % 2) t += dt * s.swing;
    if (id === 'lobby') {
      // Lay out for half a chorus, then bring the brushes and tune back separately.
      const quiet = section === 2 && b < 4;
      if (!i || (!quiet && b % 2 === 0 && s.bass[i] === '7'))
        note('round', root + (i ? 7 : 0), t, dt * (i ? 4 : 12), i ? .063 : .099, 0);
      if (!i || (i === 10 && section === 1 && b % 2)) {
        s.voicings[b].forEach((pitch, k) =>
          note('felt', pitch, t + k * .024, dt * (i ? 6 : 16), i ? .028 : .052, (k - 1.5) * .23));
      }
      const line = s.hook[b];
      if (/\d/.test(line[i]) && !quiet && (section !== 0 || b < 4)) {
        const pitch = s.key + s.scale[+line[i]];
        note('felt', pitch, t + .035, length(line, i) * dt + .8, .075, -.15);
        if (section === 3) note('felt', pitch, t + 3 * dt, 1.2, .021, .42);
      }
      if (!quiet && b !== 7) {
        if (!i || (i === 9 && b % 2)) drum('thump', t, i ? .56 : .85);
        if (i === 4 || i === 12) drum('brush', t + .024, i === 4 ? .68 : .9);
        if (section % 2 && i % 4 === 2) drum('hat', t, .22);
      }
      return;
    }
    const bass = s.bass[i];
    if (bass !== '.' && bass !== '-') {
      const offset = bass === 'o' ? 12 : bass === '3' ? third : +bass;
      note(heavy ? 'growl' : 'bass', root + offset, t, dt * length(s.bass, i) + .09, eerie ? .11 : .19, 0);
    }
    if (s.comp.includes(i) && (!breakBar || !i)) {
      const sustain = eerie || id === 'maze';
      const chord = [third, 7, id === 'orchard' ? 14 : 12];
      chord.forEach((n, k) => note(sustain ? 'veil' : heavy ? 'brass' : 'keys',
        root + 12 + n, t + k * .011, sustain ? dt * (eerie ? 19 : 7) : dt * 2.6, sustain ? .053 : .046, (k - 1) * .44));
    }
    const line = s.hook[b], digit = line[i];
    if (/\d/.test(digit) && !(breakBar && b % 2 === 0)) {
      const pitch = s.key + s.scale[+digit], len = length(line, i);
      const voice = section === 1 && b % 2 ? 'wood' : s.voice;
      note(voice, pitch, t, dt * len + (eerie ? 1.6 : .12), heavy ? .10 : .125, -.12);
      if (eerie || id === 'comet' || section === 3)
        note('glass', pitch + (eerie ? -12 : 0), t + dt * 3, dt * len + .34, .044, .48);
    }
    if ((section === 1 || section === 3 || rush) && i % 4 === 2 && !eerie) {
      note('wood', root + 24 + [0, third, 7, third][i >> 2], t, .15, .052, .34);
    }
    if (s.kick.includes(i) && (!breakBar || !i)) drum('kick', t, heavy ? 1.2 : .85);
    if (s.snare.includes(i)) drum(id === 'dig' || id === 'maze' ? 'rim' : 'clap', t, breakBar ? .45 : .85);
    if (!eerie && !breakBar && (i % 4 === 2 || (section % 2 && i % 4 === 0)))
      drum('hat', t, i % 4 ? .8 : .42);
    if ((rush || (!eerie && b === 7 && section !== 2)) && i >= s.steps - 4)
      drum('tom', t, .38 + .13 * (i % 4), i % 4);
    if (rush && i % 4 === 0) drum('rim', t, .55);
  }
  self.ParkScore = { songs, arrange };
})();
