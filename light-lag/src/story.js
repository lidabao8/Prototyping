// Letters, facts and the ending.
(function (root) {
  const LL = root.LL;
  // One letter opens after each mission. lag: one-way light time to the ship Perennial.
  LL.LETTERS = {
    first: { lag: '2 minutes', date: '4 February 2137', title: 'We left', move: '1. e4', body: [
      'I am on the Perennial, and Ceres is already a dot. I left you my chair. Do not adjust it.',
      'We go to 550 times the distance of the Earth. From there, the gravity of the Sun works as a lens, and our telescope can see continents on the planets of other stars. You know this. I say it because I am a little afraid.',
      'We promised a game of chess. I play white, because I am the one who leaves. Pawn to e4. Your answer reaches me in two minutes. Enjoy it, this is the fastest game we will ever have.'] },
    where: { lag: '11 minutes', date: '19 February 2137', title: 'Good net', move: '2. Nf3', body: [
      'I saw the report about the tug. You put a probe in empty space and waited. That is the full job in one picture.',
      'My first teacher said: a new controller sends the order to the place where the probe is. A good controller sends it to the place where the probe will be. A great one knows that she is wrong about both, and plans for it.',
      'Your pawn to e5 arrived. Knight to f3.'] },
    breath: { lag: '38 minutes', date: '1 April 2137', title: 'One message', move: '3. Bc4', body: [
      'We talk like this now: I write everything that I can think of, and then I wait. I think I write better than I talk.',
      'The crew makes a list of questions that nobody asked yet, with the answers, and sends it home. It saves two hours each time.',
      'Bishop to c4. I know what you will say about that bishop.'] },
    flash: { lag: '1 hour 50 minutes', date: '15 June 2137', title: 'The storm got here', move: '4. Nxe5', body: [
      'Your storm passed us today. It was thin by then. We were under the shield a full day before, because our ship has a reflex too. Someone on Earth wrote it 11 years ago. I would like to thank them.',
      'I think about that. The person who protects you may have done it long ago, for a you that they only imagined.',
      'You left the pawn on e5 alone. I take it. Is this a trap?'] },
    far: { lag: '4 hours', date: '30 August 2137', title: 'Titan', move: '5. Nxf7', body: [
      'So they moved you to Titan. Bring socks. The heating is a rumor.',
      'It is four hours each way to you now. I can\'t ask "how are you?" any more. When you read it, you are already someone who had another day.',
      'I take the pawn on f7 with my knight. I attack your queen and your rook. I feel very clever.'] },
    step: { lag: '9 hours', date: '12 November 2137', title: 'A picture', move: '6. Rf1', body: [
      'We got your picture from the three mirrors. There is a small radio source in it that nobody can name. Our telescope is not in place yet, but our antenna hears it too: one pulse each hour.',
      'We compared our times with yours. The thing is inside the solar system. I read that line three times.',
      'Your queen is on g2 now. That was not in my plan. Rook to f1.'] },
    ears: { lag: '15 hours', date: '9 January 2138', title: 'It looked at you?', move: '7. Be2', body: [
      'I read the report from Dov. "It turned to look at us." Fifteen hours ago he was scared, and I could do nothing about it.',
      'Now I am embarrassed about the game. I moved my bishop to e2 to block the check. Two hours later, I saw it. My king has no free square. Your knight goes to f3, and it is over.',
      'You can\'t have read my move yet. So right now, out there, I have lost, and only I know it. It is a strange feeling. Please play it anyway. I want to see it arrive.'] },
    runner: { lag: '22 hours', date: '20 March 2138', title: 'Knight to f3', move: '7... Nf3#', body: [
      'There it is. Knight to f3, mate. I knew for two days, and it still hurt. Well played.',
      'About the machine that you caught: its map shows our Sun and one other star, 82 Eridani, 20 light-years away. The date inside is 2104, in our years. Someone sent it 34 years ago.',
      'We turned our antenna away from home for the first time, to look along its path. I will write when I know more.'] },
    head: { lag: '3 days', date: '2 June 2138', title: 'It went by us', body: [
      'By now you have your own pictures. We saw it with our eyes. It passed 40 light-seconds away, and it was gone before the alarm ended. It was silent and very large, and somebody had painted something on it. A row of circles.',
      'The captain asked if it is an attack. I said that people who attack do not paint their ship.',
      'I sent my report at once. The ship was two days behind it. It is the only race that I ever won.'] },
    slow: { lag: '3 days', date: '11 June 2138', title: 'A slow passenger', body: [
      'So one of your Kestrels sits on it now, and lives slower than all of us. If it stayed there for 5 years, it would come home one year younger. Tell it that I am jealous.',
      'Our telescope is almost in place. 82 Eridani has a planet with an ocean. We saw lights on the night side. Remember that this light is 20 years old.',
      'I do not know if they are still there. They do not know if we are. I think that is what the ship is about.'] },
    stones: { lag: '3 days', date: '19 June 2138', title: 'Blankets', body: [
      'I read the list from the stones four times. Seed. Medicine. Water filters. Blankets, in the wrong size, for people with longer arms.',
      'I looked it up. In the winter of 2080 the power failed on half of the Earth. My grandmother told me about it. For five months the cities were dark. From 20 light-years away you can see that, if you look with care. They saw it in 2100. They built all this in four years.',
      'The winter ended in 2081. They sent help to people who did not need it any more. They could not know. They sent it anyway.'] }
  };
  LL.LETTERS.reply = { lag: '3 days', date: '2 July 2138', title: 'Three marks', body: [
      'Your three marks went by us today, in order, one after the other. From here they were not together at all. They were only together for the one who had to hear them. I think that is what a good letter is.',
      'Our telescope works. I looked at 82 Eridani for eight hours. There is a coast with lights, and they are brighter than last year. Last year, that is, twenty years ago. I want to believe that they are well.',
      'We turn around in spring. Each letter will be a little faster than the one before. Set up the board. You play white this time, because I am the one who comes home.'] };
  LL.ENDING = [
    ['Marit', 'Three answers, all in the same minute, and nobody in this room touched a button. Everybody here is making a noise that I can\'t write in the log.'],
    ['Dov', 'It knows that we are not an echo. It sent one more drawing. It is a hand, with six fingers. It is open.'],
    ['Marit', 'It is 57 years late, and it came 20 light-years to bring blankets. We should say something. You have the desk.']
  ];
  LL.REPLIES = [
    { id: 'thanks', text: 'Thank you. We are well. The winter ended.' },
    { id: 'you', text: 'We see your lights. Are you well?' },
    { id: 'help', text: 'If your own lights ever go dark, we will come.' }
  ];
  // Stars that the reply passes. Distances in light-years.
  LL.PASSED = [
    [0.0005, 'It passes Neptune after 4 hours. Ines hears it 3 days later.'], [4.25, 'Proxima Centauri'], [5.96, 'Barnard\'s Star'], [7.86, 'Wolf 359'], [8.6, 'Sirius'], [10.5, 'Epsilon Eridani'], [11.9, 'Tau Ceti'], [16.3, '40 Eridani'], [20.0, '82 Eridani']
  ];
  LL.EPILOGUE = [
    'Your message arrives in 2158. Somebody there reads it on an ordinary morning.',
    'If they answer at once, you can read it in 2178.',
    'Until then, they are where the pulses, the stones and Ines are: somewhere in the past, on their way to you.'
  ];
  LL.FACTS = [
    ['The delay is real', 'Light needs 8.3 minutes from the Sun to the Earth, 43 to Jupiter, 80 to Saturn and 250 to Neptune. The map uses these distances. Everything in the game travels at light speed or slower, and the game shows you only what has reached your station.'],
    ['The engine is not real', 'A Kestrel accelerates at 1,000 g and gets to half of light speed with a small tank. Nobody knows how to build that. This is the one invention that the game needs. With real engines each flight takes months, and a delay of an hour would not matter.'],
    ['The planets stand still', 'Jupiter moves 13 kilometers each second. That sounds fast, but in one mission it moves less than the width of a line on this map.'],
    ['Solar storms come in two parts', 'The flash arrives at light speed. Fast particles come later. The fastest real ones reach the Earth in less than half an hour. In the game all of them fly at 0.4 c, so you can see the front.'],
    ['Radio does not pass the Sun', 'When a planet is almost behind the Sun, the hot gas around the Sun drowns its radio. NASA stops commands to Mars for about two weeks when Mars is within 2 or 3 degrees of the Sun. The game uses a similar shadow.'],
    ['Things faster than light, almost', 'The Visitor flies toward you at 0.6 c. Its picture seems to come at 1.5 c, because each new picture has a shorter way to go. Nothing breaks the limit. Astronomers see the same effect in jets from black holes.'],
    ['Slow clocks', 'At 0.6 c, a clock runs at 80 percent of its normal speed. The game calculates this for each probe all the time. At 0.3 c the clock loses about 3 minutes in each hour.'],
    ['Three ears', 'A signal that reaches two places at different times came from somewhere on one curve, a hyperbola. A third place gives a second curve. Ships found their position in this way before GPS.'],
    ['The lens at 550', 'The gravity of the Sun bends light, and it makes a focus that starts about 550 times farther out than the Earth. A telescope there could see details on planets of other stars. No ship has gone there yet.'],
    ['82 Eridani', 'It is a real star, a little smaller than the Sun and 20 light-years away. Astronomers have found planets around it. The people there are invented.']
  ];
})(typeof window !== 'undefined' ? window : globalThis);
// The chess game in the letters. Each letter shows the board as Ines sees it when she writes.
(function (root) {
  const LL = root.LL, C = LL.C || {};
  const MOVES = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'c6d4', 'f3e5', 'd8g5', 'e5f7', 'g5g2', 'h1f1', 'g2e4', 'c4e2', 'd4f3'];
  const AT = { first: 1, where: 3, breath: 5, flash: 7, far: 9, step: 11, ears: 13, runner: 14 };
  LL.boardAt = function (id) {
    const n = AT[id]; if (!n) return null; const b = {}; 'rnbqkbnr'.split('').forEach((p, i) => { const f = 'abcdefgh'[i]; b[f + 8] = p; b[f + 7] = 'p'; b[f + 2] = 'P'; b[f + 1] = p.toUpperCase(); });
    for (const m of MOVES.slice(0, n)) { b[m.slice(2)] = b[m.slice(0, 2)]; delete b[m.slice(0, 2)]; } return { b, last: MOVES[n - 1], move: LL.LETTERS[id].move };
  };
  function piece(g, p, x, y, s, white) {
    const C = LL.C, P = pts => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(x + q[0] * s, y + q[1] * s) : g.moveTo(x + q[0] * s, y + q[1] * s)); g.closePath(); g.fill(); g.stroke(); }, O = (cx, cy, r) => { g.beginPath(); g.arc(x + cx * s, y + cy * s, r * s, 0, 7); g.fill(); g.stroke(); };
    g.fillStyle = white ? '#fffef6' : C.ink; g.strokeStyle = C.ink; g.lineWidth = 1.2; g.lineJoin = 'round'; const base = () => P([[-0.3, 0.36], [0.3, 0.36], [0.24, 0.22], [-0.24, 0.22]]);
    switch (p.toLowerCase()) {
      case 'p': P([[-0.14, 0.24], [0.14, 0.24], [0.08, -0.05], [-0.08, -0.05]]); O(0, -0.12, 0.14); base(); break;
      case 'r': P([[-0.2, 0.24], [0.2, 0.24], [0.16, -0.12], [0.24, -0.16], [0.24, -0.36], [0.12, -0.36], [0.12, -0.27], [0.06, -0.27], [0.06, -0.36], [-0.06, -0.36], [-0.06, -0.27], [-0.12, -0.27], [-0.12, -0.36], [-0.24, -0.36], [-0.24, -0.16], [-0.16, -0.12]]); base(); break;
      case 'n': P([[-0.2, 0.24], [0.22, 0.24], [0.2, -0.05], [0.1, -0.28], [0.02, -0.4], [-0.03, -0.29], [-0.16, -0.18], [-0.27, -0.02], [-0.2, 0.06], [-0.06, 0], [-0.02, 0.02]]); base(); break;
      case 'b': P([[-0.16, 0.24], [0.16, 0.24], [0.09, 0.02], [0.17, -0.12], [0, -0.34], [-0.17, -0.12], [-0.09, 0.02]]); O(0, -0.37, 0.05); base(); break;
      case 'q': P([[-0.2, 0.24], [0.2, 0.24], [0.31, -0.24], [0.14, -0.03], [0.09, -0.32], [0, -0.05], [-0.09, -0.32], [-0.14, -0.03], [-0.31, -0.24]]); O(0, -0.3, 0.05); base(); break;
      case 'k': P([[-0.2, 0.24], [0.2, 0.24], [0.29, -0.04], [0.14, -0.17], [0, -0.06], [-0.14, -0.17], [-0.29, -0.04]]); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 0.1 * s); g.lineTo(x, y - 0.4 * s); g.moveTo(x - 0.09 * s, y - 0.3 * s); g.lineTo(x + 0.09 * s, y - 0.3 * s); g.stroke(); base(); break;
    }
  }
  LL.drawBoard = function (g, B, x, y, w) {
    const C = LL.C, s = w / 8; for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const k = 'abcdefgh'[f] + (8 - r); g.fillStyle = (r + f) % 2 ? '#9db4c8' : '#dfe7e6'; g.fillRect(x + f * s, y + r * s, s, s); if (B.last.includes(k)) { g.fillStyle = 'rgba(255,212,71,0.55)'; g.fillRect(x + f * s, y + r * s, s, s); } const p = B.b[k]; if (p) piece(g, p, x + (f + 0.5) * s, y + (r + 0.5) * s, s, p === p.toUpperCase()); }
    g.strokeStyle = C.ink; g.lineWidth = 1.5; g.strokeRect(x, y, w, w); LL.text(g, B.move, x, y + w + 24, 17, C.ink, { w: 800 }); LL.text(g, 'Ines is white', x + w, y + w + 24, 13, C.ink2, { a: 'right' });
  };
})(typeof window !== 'undefined' ? window : globalThis);
