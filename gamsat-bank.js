/*
 * GAMSAT practice questions: a starter set for the dashboard's question bank.
 * Every question here was written for this dashboard in the style of the test. None is taken
 * from ACER or any other publisher's material; the two poems are long out of copyright.
 * sec: 1 = humanities and social sciences, 2 = written communication, 3 = sciences.
 * type: 'mcq' (one question), 'set' (a stimulus with several questions in parts) or 'written'.
 */
/*
 * A small graph drawer, so the data sets below carry exact curves that can be read off the grid.
 * Axes may be linear ({min,max,step,minor}) or logarithmic ({min,max,log:true}); a series is
 * either a function of x (f) or a list of points (pts) joined by straight lines.
 */
function gsChart(o) {
  const W = 460, H = o.h || 310, L = 58, R = 30, T = 14, B = 52, pw = W - L - R, ph = H - T - B;
  const lg = v => Math.log10(v);
  const sc = (a, len) => v => (a.log ? (lg(v) - lg(a.min)) / (lg(a.max) - lg(a.min)) : (v - a.min) / (a.max - a.min)) * len;
  const fx = sc(o.x, pw), fy = sc(o.y, ph);
  const X = v => +(L + fx(v)).toFixed(1), Y = v => +(T + ph - fy(v)).toFixed(1);
  const ticks = a => { const t = []; if (a.log) for (let v = a.min; v <= a.max * 1.0001; v *= 10) t.push(+v.toPrecision(6)); else for (let v = a.min; v <= a.max + 1e-9; v += a.step) t.push(+v.toFixed(6)); return t; };
  const minors = a => { const t = []; if (a.log) { for (let d = a.min; d < a.max * 0.9999; d *= 10) for (let k = 2; k <= 9; k++) t.push(d * k); } else if (a.minor) for (let v = a.min; v <= a.max + 1e-9; v += a.minor) t.push(v); return t; };
  const fmt = (a, v) => a.fmt ? a.fmt(v) : String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  let g = '';
  minors(o.x).forEach(v => { g += `<line class="mn" x1="${X(v)}" y1="${T}" x2="${X(v)}" y2="${T + ph}"/>`; });
  minors(o.y).forEach(v => { g += `<line class="mn" x1="${L}" y1="${Y(v)}" x2="${L + pw}" y2="${Y(v)}"/>`; });
  ticks(o.x).forEach(v => { g += `<line class="mj" x1="${X(v)}" y1="${T}" x2="${X(v)}" y2="${T + ph}"/><text x="${X(v)}" y="${T + ph + 16}" text-anchor="middle">${fmt(o.x, v)}</text>`; });
  ticks(o.y).forEach(v => { g += `<line class="mj" x1="${L}" y1="${Y(v)}" x2="${L + pw}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${fmt(o.y, v)}</text>`; });
  const id = 'gsc' + (gsChart.n = (gsChart.n || 0) + 1);
  let lines = '', labels = '';
  (o.series || []).forEach(se => {
    let pts = se.pts;
    if (!pts) {
      pts = []; const a = se.from ?? o.x.min, b = se.to ?? o.x.max, N = 260;
      for (let i = 0; i <= N; i++) { const t = i / N; const x = o.x.log ? Math.pow(10, lg(a) + t * (lg(b) - lg(a))) : a + t * (b - a); pts.push([x, se.f(x)]); }
    }
    lines += `<polyline class="se${se.dash ? ' ds' : ''}" points="${pts.map(q => X(q[0]) + ',' + Y(q[1])).join(' ')}"/>`;
    if (se.label) labels += `<text class="lb" x="${X(se.at[0])}" y="${Y(se.at[1])}" text-anchor="${se.anchor || 'start'}">${se.label}</text>`;
  });
  const zero = o.zero ? `<line class="zr" x1="${L}" y1="${Y(0)}" x2="${L + pw}" y2="${Y(0)}"/>` : '';
  return `<svg class="gs-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.alt || 'Graph'}"><defs><clipPath id="${id}"><rect x="${L}" y="${T}" width="${pw}" height="${ph}"/></clipPath></defs>${g}<rect class="fr" x="${L}" y="${T}" width="${pw}" height="${ph}"/>${zero}<g clip-path="url(#${id})">${lines}</g>${labels}<text class="ax" x="${L + pw / 2}" y="${H - 8}" text-anchor="middle">${o.x.label}</text><text class="ax" transform="translate(14 ${T + ph / 2}) rotate(-90)" text-anchor="middle">${o.y.label}</text></svg>`;
}
// pH during the titration of 25 mL of 0.10 M weak acid (pKa 4.8) with 0.10 M NaOH, from the charge balance
function gsTitration(v) {
  const Ka = Math.pow(10, -4.8), Kw = 1e-14, ca = 0.1 * 25 / (25 + v), na = 0.1 * v / (25 + v);
  let lo = 0, hi = 14;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, h = Math.pow(10, -m); if (h + na - Kw / h - ca * Ka / (Ka + h) > 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
const gsPow = v => `10<tspan dy="-5" font-size="8">${Math.round(Math.log10(v))}</tspan>`;

// Four ways of picturing communication, drawn as one figure (used by a Section 1 set)
const gsModels = (() => {
  let helix = '';
  for (let i = 0; i <= 220; i++) { const t = i / 220, r = 14 + 52 * t, a = 2 * Math.PI * 4 * t; helix += (i ? ' ' : '') + (230 + r * Math.cos(a)).toFixed(1) + ',' + (570 - 95 * t + r * 0.22 * Math.sin(a)).toFixed(1); }
  const box = (x, y, label) => `<rect class="bx" x="${x}" y="${y}" width="100" height="34" rx="4"/><text x="${x + 50}" y="${y + 21}" text-anchor="middle">${label}</text>`;
  return `<svg class="gs-fig" viewBox="0 0 460 590" role="img" aria-label="Four diagrams of communication, Models I to IV">
    <defs><marker id="gsar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>
    <text class="lb" x="230" y="16" text-anchor="middle">Model I</text>
    <text x="230" y="38" text-anchor="middle" font-style="italic">Noise</text><line class="aw" x1="230" y1="42" x2="230" y2="57" marker-end="url(#gsar)"/>
    ${box(20, 60, 'Sender')}${box(180, 60, 'Message')}${box(340, 60, 'Receiver')}
    <line class="aw" x1="122" y1="77" x2="177" y2="77" marker-end="url(#gsar)"/><line class="aw" x1="282" y1="77" x2="337" y2="77" marker-end="url(#gsar)"/>
    <text class="lb" x="230" y="128" text-anchor="middle">Model II</text>
    ${box(40, 172, 'Sender')}${box(320, 172, 'Receiver')}
    <path class="aw" d="M90 170 C90 144 370 144 370 169" marker-end="url(#gsar)"/><text x="230" y="146" text-anchor="middle">Message</text>
    <path class="aw" d="M370 208 C370 234 90 234 90 209" marker-end="url(#gsar)"/><text x="230" y="244" text-anchor="middle">Feedback</text>
    <text class="lb" x="230" y="274" text-anchor="middle">Model III</text>
    <circle class="ci" cx="188" cy="337" r="62"/><circle class="ci" cx="272" cy="337" r="62"/>
    <text x="174" y="333" text-anchor="middle">Experience</text><text x="174" y="347" text-anchor="middle">of A</text>
    <text x="286" y="333" text-anchor="middle">Experience</text><text x="286" y="347" text-anchor="middle">of B</text>
    <line class="aw" x1="230" y1="362" x2="230" y2="404"/><text x="230" y="418" text-anchor="middle">Shared meaning</text>
    <text class="lb" x="230" y="450" text-anchor="middle">Model IV</text>
    <polyline class="aw" points="${helix}"/>
    <line class="aw" x1="126" y1="572" x2="126" y2="478" marker-end="url(#gsar)"/><text x="118" y="529" text-anchor="end">Time</text>
    <text x="312" y="512">Each exchange</text><text x="312" y="526">builds on the last</text>
  </svg>`;
})();

window.GAMSAT_STARTER = [
  /* ───────────── Section 1 ───────────── */
  { id: 'gs1-01', sec: 1, topic: 'Poetry', type: 'mcq',
    stem: `<blockquote>“Hope” is the thing with feathers –<br>That perches in the soul –<br>And sings the tune without the words –<br>And never stops – at all –<br><br>And sweetest – in the Gale – is heard –<br>And sore must be the storm –<br>That could abash the little Bird<br>That kept so many warm –<br><br>I’ve heard it in the chillest land –<br>And on the strangest Sea –<br>Yet – never – in Extremity,<br>It asked a crumb – of me.</blockquote><p><i>Emily Dickinson</i></p><p>In the final stanza, the speaker suggests that hope</p>`,
    options: ['demands a sacrifice from those it helps.', 'gives without asking anything in return.', 'is found only in remote and hostile places.', 'deserts people when hardship is greatest.'],
    answer: 'B',
    why: `The bird has sung in “the chillest land” and “the strangest Sea”, yet “never … asked a crumb”. Hope sustains the speaker at no cost. C misreads the places as where hope lives, when they are where it was tested. D is the opposite of “never stops”.` },
  { id: 'gs1-02', sec: 1, topic: 'Poetry', type: 'mcq',
    stem: `<blockquote>I was angry with my friend;<br>I told my wrath, my wrath did end.<br>I was angry with my foe:<br>I told it not, my wrath did grow.</blockquote><p><i>William Blake, from “A Poison Tree”</i></p><p>The stanza implies that anger</p>`,
    options: ['is felt more strongly towards friends than towards enemies.', 'is best avoided altogether.', 'should be directed at enemies, not at friends.', 'fades when it is expressed and grows when it is concealed.'],
    answer: 'D',
    why: `The two halves are parallel and differ in one thing only: whether the anger was told. Told, it “did end”; untold, it “did grow”. The identity of the other person matters only because it decides whether the speaker speaks.` },
  { id: 'gs1-03', sec: 1, topic: 'Prose fiction', type: 'mcq',
    stem: `<p>Marguerite had rehearsed the conversation on the tram, and again on the stairs, so that by the time her brother opened the door she had already forgiven him twice. “You look well,” she said, which was not true, and he said, “You needn’t have come all this way,” which was. They stood for a moment in the hallway, each waiting for the other to mention the letter. Neither did. She handed him the cake she had bought at the station, and he held it as one holds something that might be evidence.</p><p>The final image suggests that the brother regards the cake as</p>`,
    options: ['a generous gift he feels he does not deserve.', 'a gesture whose motive he does not trust.', 'an unwelcome reminder of their childhood.', 'proof that his sister has forgiven him.'],
    answer: 'B',
    why: `“Evidence” belongs to an investigation: he handles the cake warily, as something that may later be used or may reveal an intention. Nothing in the passage points to guilt about deserving it (A) or to childhood (C), and D reads as reassurance what the image presents as suspicion.` },
  { id: 'gs1-04', sec: 1, topic: 'Prose fiction', type: 'mcq',
    stem: `<p>“You never told me you played,” said Tomas, nodding at the cello case in the corner.</p><p>“I don’t,” said his aunt.</p><p>“Then why keep it?”</p><p>She considered the question as though it had been asked about a limb. “Because the room would be wrong without it.”</p><p>The comparison “as though it had been asked about a limb” suggests that, for the aunt, the cello is</p>`,
    options: ['so much a part of her life that keeping it needs no reason.', 'a burden she has been unable to get rid of.', 'a valuable object she intends to sell.', 'a source of embarrassment she would rather not discuss.'],
    answer: 'A',
    why: `Nobody asks why a person keeps a limb; the question itself is strange. The simile shows that she has never thought of the cello as something that requires a justification, which her answer about the room confirms.` },
  { id: 'gs1-05', sec: 1, topic: 'Argument', type: 'mcq',
    stem: `<p>A city council defends its new bicycle lanes by pointing out that cycling injuries fell by a third in the year after they opened. Yet in the same year a wet winter kept many riders off the road altogether. A fall in injuries tells us little unless we know how many journeys were made.</p><p>The writer’s main point is that the council’s evidence</p>`,
    options: ['has been invented to justify the cost of the lanes.', 'shows that the lanes have made cycling more dangerous.', 'does not allow for a change in how much cycling took place.', 'proves that wet weather is the main cause of injuries.'],
    answer: 'C',
    why: `The writer does not dispute the figure; the objection is that fewer injuries could simply reflect fewer journeys. Without the number of trips, the injury count cannot show whether each trip became safer. The writer makes no claim that the lanes are dangerous (B).` },
  { id: 'gs1-06', sec: 1, topic: 'Argument', type: 'mcq',
    stem: `<p>We praise the traveller who returns “broadened” by other cultures, but travel can as easily confirm a prejudice as dislodge it. The tourist who goes looking for the quaint will find it, photograph it, and come home with his opinions stamped rather than changed.</p><p>The word “stamped” is used to suggest that the tourist’s opinions have been</p>`,
    options: ['approved as they were, without being examined.', 'damaged by contact with unfamiliar customs.', 'copied from the opinions of other tourists.', 'rejected by the people he visited.'],
    answer: 'A',
    why: `A passport is stamped at the border and handed back unaltered. The metaphor sets “stamped” against “changed”: the journey has validated what the tourist already believed.` },
  { id: 'gs1-07', sec: 1, topic: 'Tone and satire', type: 'mcq',
    stem: `<p>The Committee for the Simplification of Procedures met fourteen times last year and is pleased to report that it has produced a form, in triplicate, by which members of staff may now apply for permission to suggest a simplification.</p><p>The humour of the passage depends mainly on</p>`,
    options: ['exaggerating how often committees meet.', 'the gap between the committee’s stated purpose and what it has produced.', 'the suggestion that staff are unwilling to offer ideas.', 'the formal language used to describe a trivial event.'],
    answer: 'B',
    why: `A body set up to simplify has added a new layer of procedure, and reports this with satisfaction. The irony lies in that contradiction. The formal register (D) supports the effect but is not its source.` },
  { id: 'gs1-08', sec: 1, topic: 'Social science reasoning', type: 'mcq',
    stem: `<p>A survey asked 1,000 adults whether they agreed that “most people can be trusted”.</p><table><tbody><tr><th>Age group</th><th>Agreed</th></tr><tr><td>18–34</td><td>30%</td></tr><tr><td>35–54</td><td>40%</td></tr><tr><td>55 and over</td><td>50%</td></tr></tbody></table><p>A commentator concludes: “People become more trusting as they grow older.”</p><p>Which of the following, if true, most weakens the commentator’s conclusion?</p>`,
    options: ['Trust is difficult to define precisely.', 'Some respondents in every age group agreed with the statement.', 'The survey was completed by only 1,000 people.', 'People born in earlier decades have been more trusting than later generations at every age.'],
    answer: 'D',
    why: `The survey compares different people at one moment; it does not follow anyone through time. If older generations were always more trusting, the pattern reflects when people were born, and no individual need have changed with age.` },
  { id: 'gs1-09', sec: 1, topic: 'Sayings and aphorisms', type: 'mcq',
    stem: `<blockquote>The fox knows many things, but the hedgehog knows one big thing.</blockquote><p><i>Ancient Greek saying, attributed to Archilochus</i></p><p>A “hedgehog”, in the sense of this saying, would most likely be a thinker who</p>`,
    options: ['gathers facts without connecting them.', 'relates everything to a single organising idea.', 'changes position whenever new evidence appears.', 'distrusts all general theories.'],
    answer: 'B',
    why: `The contrast is between breadth (“many things”) and one central vision (“one big thing”). A and D describe a fox taken to an extreme, and C describes flexibility, which is also the fox’s quality.` },
  { id: 'gs1-10', sec: 1, topic: 'Sayings and aphorisms', type: 'mcq',
    stem: `<p><b>Saying 1:</b> Many hands make light work.</p><p><b>Saying 2:</b> Too many cooks spoil the broth.</p><p>Taken together, the two sayings most strongly suggest that</p>`,
    options: ['whether extra helpers help depends on the kind of task.', 'cooperation always improves the result.', 'popular sayings contradict one another and so are worthless.', 'skilled work should be done alone.'],
    answer: 'A',
    why: `Each saying is true of some tasks: labour that can be shared out is lightened by numbers, while work needing one guiding judgement is harmed by them. Reading them together limits each one. C goes further than the pair supports.` },

  /* ───────────── Section 1: sets (one stimulus, several questions) ───────────── */
  { id: 'gsv-01', sec: 1, topic: 'Diagrams and models', type: 'set',
    stem: `<p><i>The following diagrams represent four ways of picturing communication between two people.</i></p>${gsModels}`,
    parts: [
      { q: 'Which model most clearly presents the receiver as the passive end point of communication?',
        options: ['Model I', 'Model II', 'Model III', 'Model IV'], answer: 'A',
        why: 'In Model I every arrow runs one way and stops at the receiver; nothing comes back. Model II gives the receiver a return arrow, and Models III and IV have no end point at all.' },
      { q: 'Which model gives the most weight to the way communication develops?',
        options: ['Model I', 'Model II', 'Model III', 'Model IV'], answer: 'D',
        why: 'Only Model IV has a dimension of time. The coil widens as it rises, each turn resting on the one below, so an exchange is shown as growing out of earlier ones. The other models show a single exchange or a fixed state.' },
      { q: 'A message arrives exactly as it was sent, yet is understood differently from the way it was intended. Which model most readily accounts for this?',
        options: ['Model I', 'Model II', 'Model III', 'Model IV'], answer: 'C',
        why: 'Model III places meaning in the overlap between two people’s experience. Where their experience differs, the same words can be taken in different ways. Model I can explain a failure only by “noise” altering the message on the way, which the question rules out.' },
      { q: 'Which element of Model II has no equivalent in Model I?',
        options: ['Message', 'Feedback', 'Receiver', 'Sender'], answer: 'B',
        why: 'Sender, message and receiver appear in both. The return path labelled “Feedback” is what Model II adds: the receiver also responds.' },
    ] },
  { id: 'gsv-02', sec: 1, topic: 'Prose fiction', type: 'set',
    stem: `<p>When the valuer came, my mother followed him from room to room with a tray, as though he were a guest who might at any moment want tea. He was a young man with a tablet computer and a habit of saying “lovely” in a tone that committed him to nothing. He said it of the dresser my grandfather had built, and of the clock that had not gone since the flood, and of the piano, which he opened, considered, and closed again without touching a key.</p><p>“People don’t have the room for them now,” he said.</p><p>“No,” said my mother. “People don’t.”</p><p>I waited for her to tell him about the piano: who had carried it up the hill, and what was played on it the night the war ended. She told everyone. She had told the man who came to read the meter. But she only shifted the tray to her other hand and asked whether he would be wanting to see upstairs.</p><p>Afterwards she washed the two cups, though only one had been used, and stood for some time at the window with the tea towel. “He was very thorough,” she said. It was the word she used for doctors who had given her bad news.</p>`,
    parts: [
      { q: 'The valuer’s use of the word “lovely” suggests that he is',
        options: ['moved by the quality of the furniture.', 'being courteous without giving an opinion.', 'quietly mocking the family’s possessions.', 'uncertain how to do his job.'], answer: 'B',
        why: 'The word is said “in a tone that committed him to nothing” and applied alike to a dresser, a broken clock and a piano he does not try. It is a professional politeness that stands in for a judgement.' },
      { q: 'The mother’s silence about the history of the piano most strongly suggests that she',
        options: ['has begun to forget the story.', 'does not want the narrator to hear it again.', 'is ashamed of the condition of the piano.', 'has understood that the story will count for nothing with him.'], answer: 'D',
        why: 'She tells the story to everyone, even the meter reader, so her silence is a change. It follows his remark that people have no room for pianos, and her flat agreement. She has seen how he measures the piano and keeps back what he would not value.' },
      { q: '“Afterwards she washed the two cups, though only one had been used” mainly conveys the mother’s',
        options: ['need to occupy herself after an unsettling visit.', 'suspicion that the valuer was not clean.', 'expectation that another visitor will arrive.', 'pride in keeping an orderly house.'], answer: 'A',
        why: 'Washing a clean cup has no practical purpose. Together with her standing at the window, it shows someone filling time with a familiar task while she takes in what has happened. The unused cup also recalls the hospitality that was not taken up.' },
      { q: 'The final sentence implies that the mother regards the valuer’s visit as',
        options: ['a reassurance that the house has been fairly assessed.', 'a formality of little importance to her.', 'a competent verdict that she must accept but does not welcome.', 'evidence that the valuer cannot be trusted.'], answer: 'C',
        why: '“Thorough” is her word for doctors who bring bad news: people whose competence she does not question and whose conclusions she dreads. The praise is sincere and is also a way of saying that the news was bad.' },
    ] },
  { id: 'gsv-03', sec: 1, topic: 'Poetry', type: 'set',
    stem: `<blockquote>I met a traveller from an antique land,<br>Who said—“Two vast and trunkless legs of stone<br>Stand in the desert. . . . Near them, on the sand,<br>Half sunk a shattered visage lies, whose frown,<br>And wrinkled lip, and sneer of cold command,<br>Tell that its sculptor well those passions read<br>Which yet survive, stamped on these lifeless things,<br>The hand that mocked them, and the heart that fed;<br>And on the pedestal, these words appear:<br>My name is Ozymandias, King of Kings;<br>Look on my Works, ye Mighty, and despair!<br>Nothing beside remains. Round the decay<br>Of that colossal Wreck, boundless and bare<br>The lone and level sands stretch far away.”</blockquote><p><i>Percy Bysshe Shelley, “Ozymandias”</i></p>`,
    parts: [
      { q: 'As Ozymandias intended them, the words “Look on my Works, ye Mighty, and despair!” were meant to make other rulers',
        options: ['feel that they could never equal him.', 'reflect that all power comes to an end.', 'admire the skill of his sculptor.', 'fear the desert that surrounded his city.'], answer: 'A',
        why: 'The inscription is a boast addressed to “ye Mighty”: the sight of his works was to show rivals that their own ambitions were hopeless. B is what the words mean to the traveller, which is the opposite of what the king meant.' },
      { q: 'For a reader of the poem, the same words now suggest chiefly that',
        options: ['Ozymandias was a just and respected king.', 'the desert is more to be feared than any ruler.', 'even the greatest power does not last.', 'monuments ought to be built of stronger materials.'], answer: 'C',
        why: '“Nothing beside remains.” The command to look at his works is followed by empty sand, so the cause for despair has become the fate of power itself. The irony depends on the words staying the same while their setting changes.' },
      { q: '“The hand that mocked them” refers to the hand of',
        options: ['Ozymandias.', 'the traveller.', 'time.', 'the sculptor.'], answer: 'D',
        why: 'The sculptor “well those passions read” and stamped them on the stone; it is his hand that copied, and perhaps ridiculed, the king’s expression. “The heart that fed” those passions is the king’s.' },
      { q: 'Which of the following has lasted best, according to the poem?',
        options: ['The city that Ozymandias built', 'The sculptor’s record of the king’s character', 'The obedience the king commanded', 'The traveller’s memory of the desert'], answer: 'B',
        why: 'The king’s passions “yet survive, stamped on these lifeless things”: what remains legible is the frown and sneer the sculptor caught. The works themselves have vanished, so the artist’s observation has outlived the power it depicted.' },
    ] },
  { id: 'gsv-04', sec: 1, topic: 'Argument', type: 'set',
    stem: `<p><b>Comment I</b></p><p>A cafeteria has to put some food at eye level. Since no arrangement is neutral, the designer who places the fruit there is not interfering with anyone’s choice. He is only declining to pretend that he has no influence on it.</p><p><b>Comment II</b></p><p>A government that arranges our choices for our own good has first decided what our good is. The fruit at eye level is harmless. The habit of being steered is not.</p>`,
    parts: [
      { q: 'Comment I defends the arranging of choices mainly on the ground that',
        options: ['people usually choose badly when left alone.', 'fruit is better for people than the alternatives.', 'influence cannot be avoided, so it may as well be exercised deliberately.', 'designers understand people’s interests better than people do.'], answer: 'C',
        why: 'The argument turns on “no arrangement is neutral”: something must go at eye level, so the only question is whether the influence is acknowledged. The writer makes no claim that people choose badly or that designers know best.' },
      { q: 'The writer of Comment II objects chiefly to',
        options: ['the cumulative effect on people of having their choices guided.', 'the expense of redesigning public spaces.', 'the dishonesty of those who design cafeterias.', 'the particular foods that governments favour.'], answer: 'A',
        why: 'The single case is conceded (“The fruit at eye level is harmless”). The concern is “the habit of being steered”, and behind it the fact that someone else has settled what a person’s good is.' },
      { q: 'Which of the following statements would both writers be most likely to accept?',
        options: ['People choose best when nobody has arranged their options.', 'Governments are well placed to judge what is good for citizens.', 'A careful designer can avoid influencing choice.', 'Placing fruit at eye level does little harm in itself.'], answer: 'D',
        why: 'Comment I treats the placing of fruit as unobjectionable and Comment II calls it harmless. Comment I denies that options can ever be unarranged (A) or that influence can be avoided (C), and Comment II doubts B.' },
    ] },

  /* ───────────── Section 2 ───────────── */
  { id: 'gs2-01', sec: 2, topic: 'Task A: Privacy and surveillance', type: 'written',
    stem: `<p>Consider the following comments and develop a piece of writing in response to one or more of them. Allow 30 minutes.</p><ol><li>A society that watches everyone trusts no one.</li><li>Privacy is what we traded for convenience, and most of us never read the receipt.</li><li>Those with nothing to hide still have something to protect.</li><li>Surveillance makes us safer only in the way a cage makes a bird safer.</li></ol>`,
    why: `<p><b>Ways in.</b> Decide what privacy is for (dignity, dissent, the freedom to be unfinished) before judging what threatens it. A strong essay concedes the real benefits of security and convenience, then argues where the line belongs and who should draw it. Use one concrete case, not a list.</p>` },
  { id: 'gs2-02', sec: 2, topic: 'Task A: Justice and punishment', type: 'written',
    stem: `<p>Consider the following comments and develop a piece of writing in response to one or more of them. Allow 30 minutes.</p><ol><li>A prison that only punishes sends back the same person, with fewer options.</li><li>Mercy to the guilty can be cruelty to the injured.</li><li>We judge a justice system by how it treats those nobody will defend.</li><li>Punishment satisfies the public; it seldom repairs anything.</li></ol>`,
    why: `<p><b>Ways in.</b> Separate the aims of punishment: retribution, deterrence, protection, rehabilitation. They pull in different directions, and the interesting essay says which should win when they conflict, and why. Comment 2 is the counterweight that keeps the argument honest.</p>` },
  { id: 'gs2-03', sec: 2, topic: 'Task A: Free speech', type: 'written',
    stem: `<p>Consider the following comments and develop a piece of writing in response to one or more of them. Allow 30 minutes.</p><ol><li>The test of free speech is the speech we would prefer not to hear.</li><li>Words are never only words to the person they are aimed at.</li><li>A debate in which one side may not speak has not been won.</li><li>Freedom to speak is not freedom from being answered.</li></ol>`,
    why: `<p><b>Ways in.</b> Distinguish offence from harm, and the state silencing a speaker from other citizens criticising one. Take a position on where a limit is justified and test it against a case that makes your position uncomfortable.</p>` },
  { id: 'gs2-04', sec: 2, topic: 'Task A: Wealth and inequality', type: 'written',
    stem: `<p>Consider the following comments and develop a piece of writing in response to one or more of them. Allow 30 minutes.</p><ol><li>Nobody earns a fortune alone; they only collect it alone.</li><li>Equality of opportunity means little to a child who starts the race a lap behind.</li><li>Envy dressed as fairness is still envy.</li><li>A country is rich when its poorest can plan for next year.</li></ol>`,
    why: `<p><b>Ways in.</b> Ask which inequality matters: of income, of opportunity, or of security. Comments 1 and 3 give you a real disagreement to work through. Avoid statistics you cannot recall accurately; reason from principle and one example.</p>` },
  { id: 'gs2-05', sec: 2, topic: 'Task B: Friendship', type: 'written',
    stem: `<p>Consider the following comments and develop a piece of writing in response to one or more of them. Allow 30 minutes.</p><ol><li>A friend is someone who knows the worst story about you and tells the best one.</li><li>We outgrow friends the way we outgrow clothes: without malice, and with some regret.</li><li>It is easier to forgive an enemy than a friend.</li><li>Friendship is the only relationship we keep entirely by choice.</li></ol>`,
    why: `<p><b>Ways in.</b> Task B rewards reflection over debate. Pick the comment that is true in a way you did not expect, and explore why. Personal observation is welcome if it leads to a general insight; narrative for its own sake is not the aim.</p>` },
  { id: 'gs2-06', sec: 2, topic: 'Task B: Youth and age', type: 'written',
    stem: `<p>Consider the following comments and develop a piece of writing in response to one or more of them. Allow 30 minutes.</p><ol><li>The young know the rules; the old know the exceptions.</li><li>Every generation believes it invented both rebellion and worry.</li><li>Age does not bring wisdom. It brings evidence, and wisdom is what a few people do with it.</li><li>We spend our youth wanting to be taken seriously and our age wanting to be taken lightly.</li></ol>`,
    why: `<p><b>Ways in.</b> Look for what each stage of life can see that the other cannot. Comment 3 offers a useful distinction between experience and what is made of it. Avoid the easy conclusion that each generation should simply listen to the other.</p>` },
  { id: 'gs2-07', sec: 2, topic: 'Task B: Failure and success', type: 'written',
    stem: `<p>Consider the following comments and develop a piece of writing in response to one or more of them. Allow 30 minutes.</p><ol><li>Failure teaches only those who stay to mark their own paper.</li><li>Success is a poor teacher: it persuades capable people that they cannot lose.</li><li>We remember our failures in detail and our successes in outline.</li><li>To fail at what matters is better than to succeed at what does not.</li></ol>`,
    why: `<p><b>Ways in.</b> Question the comfortable idea that failure is always instructive: comment 1 says it depends on what a person does afterwards. A thoughtful essay might ask what makes a failure usable, and whether success needs the same examination.</p>` },
  { id: 'gs2-08', sec: 2, topic: 'Task B: Solitude', type: 'written',
    stem: `<p>Consider the following comments and develop a piece of writing in response to one or more of them. Allow 30 minutes.</p><ol><li>Loneliness is being without company; solitude is being without need of it.</li><li>A person who cannot be alone will never be good company.</li><li>We are most ourselves when nobody is watching, which is why we so rarely find out who that is.</li><li>The crowded room is the loneliest place there is.</li></ol>`,
    why: `<p><b>Ways in.</b> The distinction in comment 1 is the natural spine. Consider what solitude makes possible and what it costs, and whether constant connection has changed either. End on a judgement, not a summary.</p>` },

  /* ───────────── Section 3: data sets (one stimulus, several questions) ───────────── */
  { id: 'gsu-01', sec: 3, topic: 'Biology', type: 'set',
    stem: `<p>Many drugs act by binding reversibly to receptor proteins on the surface of cells. In an experiment, a strip of smooth muscle was exposed to increasing concentrations of a drug, P, and the force of its contraction was recorded. The strip contains a fixed number of receptors for P, and the force is proportional to the number of receptors occupied by P.</p><p>The experiment was then repeated with a fixed concentration of a second compound, Q, present throughout. On its own, Q produces no contraction.</p>${gsChart({ alt: 'Force of contraction against concentration of P, alone and with Q', x: { min: 1, max: 100000, log: true, label: 'Concentration of P (nmol L⁻¹)' }, y: { min: 0, max: 100, step: 20, minor: 10, label: 'Force of contraction (mN)' }, series: [{ f: c => 80 * c / (c + 100), label: 'P alone', at: [48, 51], anchor: 'end' }, { f: c => 80 * c / (c + 1000), dash: true, label: 'P with Q', at: [2600, 30] }] })}`,
    parts: [
      { q: 'With P alone, what concentration of P produces a force of 60 mN?',
        options: ['30 nmol L<sup>−1</sup>', '300 nmol L<sup>−1</sup>', '500 nmol L<sup>−1</sup>', '3000 nmol L<sup>−1</sup>'], answer: 'B',
        why: 'The horizontal axis is logarithmic, so the faint lines between 100 and 1000 mark 200, 300, 400 and so on. The solid curve crosses 60 mN at the second of them, 300 nmol L<sup>−1</sup>. Reading the axis as if it were evenly spaced gives about 500.' },
      { q: 'Which of the following is the most likely explanation for the upper limit of the force produced?',
        options: ['P is used up by the muscle at high concentrations.', 'P stops binding to receptors once its concentration passes 10 000 nmol L<sup>−1</sup>.', 'Nearly all of the receptors are occupied by P.', 'The concentration of P around the muscle reached a maximum.'], answer: 'C',
        why: 'Force is proportional to the number of occupied receptors, and the number of receptors is fixed. Once almost all are occupied, adding P cannot increase the force. The axis shows that the concentration went on rising (D), and nothing suggests that P is consumed or that binding stops.' },
      { q: 'The results obtained with Q present are best explained if Q',
        options: ['permanently inactivates a proportion of the receptors.', 'increases the number of receptors on the muscle.', 'reduces the force produced by each occupied receptor.', 'competes with P for the receptors and is displaced when enough P is present.'], answer: 'D',
        why: 'With Q the same maximum force is reached, but about ten times as much P is needed for any given force. A reversible competitor is overcome by raising the concentration of P. Options A and C would lower the maximum; B would raise it.' },
      { q: 'Suppose two concentrations of P alone, I (50 nmol L<sup>−1</sup>) and II (2000 nmol L<sup>−1</sup>), were each doubled. Which would increase the force by more than 10 mN?',
        options: ['I only', 'II only', 'both I and II', 'neither I nor II'], answer: 'A',
        why: 'From 50 to 100 nmol L<sup>−1</sup> the force rises from about 27 to 40 mN. From 2000 to 4000 it rises from about 76 to 78 mN. A doubling is the same distance along a logarithmic axis wherever it starts, so the change depends on how steep the curve is there.' },
    ] },
  { id: 'gsu-02', sec: 3, topic: 'Chemistry', type: 'set',
    stem: `<p>The solubility of a salt is the greatest mass of it that will dissolve in 100 g of water at a given temperature. If a solution is cooled until it holds more salt than this, the excess crystallises.</p><p>The graph shows the solubility of two salts, X and Y, between 0 °C and 80 °C. Assume that the solubility of each salt is unaffected by the presence of the other.</p>${gsChart({ alt: 'Solubility of salts X and Y against temperature', x: { min: 0, max: 80, step: 10, minor: 5, label: 'Temperature (°C)' }, y: { min: 0, max: 200, step: 20, minor: 10, label: 'Solubility (g per 100 g of water)' }, series: [{ f: t => 20 + t * t / 40, label: 'X', at: [67, 142] , anchor: 'end' }, { f: t => 25 + t / 4, dash: true, label: 'Y', at: [70, 52] }] })}`,
    parts: [
      { q: 'A solution containing 110 g of X in 100 g of water at 80 °C is cooled slowly. Crystals first appear at about',
        options: ['40 °C.', '60 °C.', '70 °C.', '75 °C.'], answer: 'B',
        why: 'Crystals appear when the solubility falls to the amount dissolved. The curve for X passes through 110 g per 100 g of water at 60 °C.' },
      { q: 'A saturated solution of X in 200 g of water at 60 °C is cooled to 20 °C. The mass of X that crystallises is',
        options: ['80 g.', '110 g.', '160 g.', '220 g.'], answer: 'C',
        why: 'Per 100 g of water, solubility falls from 110 g to 30 g, so 80 g crystallises. With 200 g of water the mass is doubled: 160 g. 80 g overlooks the amount of water and 220 g is the total mass dissolved at the start.' },
      { q: 'Which statement is supported by the graph?',
        options: ['Y is more soluble than X at every temperature below 40 °C.', 'The solubility of X rises by the same amount for each 20 °C rise in temperature.', 'Heating from 0 °C to 80 °C doubles the solubility of Y.', 'At 20 °C, saturated solutions of X and Y contain equal masses of dissolved salt in 100 g of water.'], answer: 'D',
        why: 'The curves cross at 20 °C, where both solubilities are 30 g per 100 g of water. Y is the more soluble only below 20 °C; the curve for X steepens as temperature rises; and Y goes from 25 g to 45 g, which is less than double.' },
      { q: 'A mixture of 60 g of X and 25 g of Y is dissolved in 100 g of water at 60 °C, and the solution is cooled to 20 °C. The crystals that form consist of',
        options: ['30 g of X and no Y.', '30 g of X and 5 g of Y.', '60 g of X and 25 g of Y.', '5 g of Y and no X.'], answer: 'A',
        why: 'At 20 °C the water can hold 30 g of each salt. It holds 60 g of X, so 30 g of X must crystallise; it holds only 25 g of Y, which is below the limit, so all of the Y stays dissolved. This is the basis of purifying a salt by recrystallisation.' },
    ] },
  { id: 'gsu-03', sec: 3, topic: 'Biology', type: 'set',
    stem: `<p>The net uptake of carbon dioxide by a leaf is the carbon dioxide taken up in photosynthesis minus the carbon dioxide released in respiration. A negative value means that the leaf is releasing more carbon dioxide than it takes up.</p><p>The graph shows the net uptake of carbon dioxide by leaves of two plant species, S and T, at different light intensities. Assume that each leaf’s rate of respiration is the same at every light intensity.</p>${gsChart({ alt: 'Net carbon dioxide uptake of leaves S and T against light intensity', zero: true, x: { min: 0, max: 400, step: 100, minor: 20, label: 'Light intensity (μmol photons m⁻² s⁻¹)' }, y: { min: -6, max: 14, step: 2, label: 'Net CO₂ uptake (μmol m⁻² s⁻¹)' }, series: [{ f: i => 24 * i / (i + 200) - 4, label: 'S', at: [300, 11.4], anchor: 'end' }, { f: i => 8 * i / (i + 40) - 1, dash: true, label: 'T', at: [300, 7.1], anchor: 'end' }] })}`,
    parts: [
      { q: 'The light intensity at which photosynthesis in leaf S exactly balances its respiration is closest to',
        options: ['0 μmol photons m<sup>−2</sup> s<sup>−1</sup>.', '40 μmol photons m<sup>−2</sup> s<sup>−1</sup>.', '120 μmol photons m<sup>−2</sup> s<sup>−1</sup>.', '200 μmol photons m<sup>−2</sup> s<sup>−1</sup>.'], answer: 'B',
        why: 'Photosynthesis balances respiration when net uptake is zero. The curve for S crosses the zero line at the second faint gridline, and those lines are 20 units apart: 40.' },
      { q: 'At a light intensity of 200 μmol photons m<sup>−2</sup> s<sup>−1</sup>, the rate at which leaf S takes up carbon dioxide in photosynthesis is',
        options: ['4 μmol m<sup>−2</sup> s<sup>−1</sup>.', '8 μmol m<sup>−2</sup> s<sup>−1</sup>.', '12 μmol m<sup>−2</sup> s<sup>−1</sup>.', '16 μmol m<sup>−2</sup> s<sup>−1</sup>.'], answer: 'C',
        why: 'In darkness there is no photosynthesis, so the value at zero light gives respiration: 4 μmol m<sup>−2</sup> s<sup>−1</sup> released. At 200 the net uptake is 8, so photosynthesis must be taking up 8 + 4 = 12.' },
      { q: 'Leaf T has a greater net uptake of carbon dioxide than leaf S',
        options: ['at every light intensity shown.', 'only in complete darkness.', 'at light intensities above about 120 μmol photons m<sup>−2</sup> s<sup>−1</sup>.', 'at light intensities below about 120 μmol photons m<sup>−2</sup> s<sup>−1</sup>.'], answer: 'D',
        why: 'The curves cross at about 120. To the left of the crossing the dashed curve (T) lies above the solid one; to the right, S is higher.' },
      { q: 'Plants of both species are kept for several weeks at a constant light intensity of 20 μmol photons m<sup>−2</sup> s<sup>−1</sup>. Which outcome is most likely?',
        options: ['Only species T gains carbon; species S gradually uses up its reserves.', 'Only species S gains carbon; species T gradually uses up its reserves.', 'Both species gain carbon, S more quickly than T.', 'Neither species gains carbon.'], answer: 'A',
        why: 'At 20 the net uptake of T is positive (about +1.7) and that of S is negative (about −1.8). A plant whose leaves lose more carbon dioxide than they take up cannot grow and must draw on stored reserves.' },
    ] },
  { id: 'gsu-04', sec: 3, topic: 'Physics', type: 'set',
    stem: `<p>The loudness of a sound is commonly given as a sound level in decibels (dB). Every tenfold increase in sound intensity (the sound power arriving per square metre) raises the level by 10 dB, and every doubling of intensity raises it by about 3 dB.</p><p>For a small source in the open, sound intensity is inversely proportional to the square of the distance from the source. The graph shows the sound level at different distances from a pump operating in an open field.</p>${gsChart({ alt: 'Sound level against distance from a pump', x: { min: 1, max: 1000, log: true, label: 'Distance from pump (m)' }, y: { min: 30, max: 110, step: 10, label: 'Sound level (dB)' }, series: [{ f: d => 100 - 20 * Math.log10(d) }] })}`,
    parts: [
      { q: 'At what distance from the pump is the sound level 70 dB?',
        options: ['3 m', '30 m', '55 m', '300 m'], answer: 'B',
        why: '70 dB is reached halfway between the 10 m and 100 m gridlines. On a logarithmic axis the halfway point between 10 and 100 is about 32, not 55: the third faint line after 10 marks 30, and the curve crosses just beyond it.' },
      { q: 'A person walks from 10 m to 20 m from the pump. The sound level falls by about',
        options: ['20 dB.', '10 dB.', '6 dB.', '3 dB.'], answer: 'C',
        why: 'Doubling the distance reduces the intensity to a quarter, which is two halvings, and each halving is about 3 dB. The graph agrees: 80 dB at 10 m and about 74 dB at the first faint line after it, which marks 20 m.' },
      { q: 'A second, identical pump is started beside the first. The sound level 100 m from the pumps is now about',
        options: ['63 dB.', '60 dB.', '66 dB.', '120 dB.'], answer: 'A',
        why: 'Two identical pumps deliver twice the intensity, and doubling the intensity adds about 3 dB to the 60 dB read from the graph. Decibel values of separate sources are not added together.' },
      { q: 'Ear protection reduces the sound intensity reaching the ear by a factor of 100. What is the closest distance to the pump at which a worker wearing it receives no more than 60 dB?',
        options: ['1 m', '3 m', '10 m', '100 m'], answer: 'C',
        why: 'A factor of 100 is two tenfold reductions, or 20 dB. The worker can therefore stand where the level is 80 dB, which the graph shows is 10 m from the pump. Without protection the answer would be 100 m.' },
    ] },
  { id: 'gsu-05', sec: 3, topic: 'Chemistry', type: 'set',
    stem: `<p>A 25.0 mL sample of a 0.10 mol L<sup>−1</sup> solution of a weak acid, HA, was titrated with 0.10 mol L<sup>−1</sup> sodium hydroxide:</p><p style="text-align:center">HA + OH<sup>−</sup> → A<sup>−</sup> + H<sub>2</sub>O</p><p>The equivalence point is reached when the amount of hydroxide added equals the amount of HA originally present. When exactly half of the HA has been converted to A<sup>−</sup>, the pH of the mixture equals the p<i>K</i><sub>a</sub> of HA. The graph shows the pH of the mixture as the sodium hydroxide was added.</p>${gsChart({ alt: 'pH against volume of sodium hydroxide added', x: { min: 0, max: 50, step: 5, minor: 2.5, label: 'Volume of NaOH added (mL)' }, y: { min: 0, max: 14, step: 2, minor: 1, label: 'pH' }, series: [{ f: gsTitration }] })}<p>The table shows the pH range over which each of four indicators changes colour.</p><table><tbody><tr><th>Indicator</th><th>pH range of colour change</th></tr><tr><td>Methyl orange</td><td>3.1 – 4.4</td></tr><tr><td>Methyl red</td><td>4.4 – 6.2</td></tr><tr><td>Phenolphthalein</td><td>8.3 – 10.0</td></tr><tr><td>Alizarin yellow</td><td>10.1 – 12.0</td></tr></tbody></table>`,
    parts: [
      { q: 'The p<i>K</i><sub>a</sub> of HA is closest to',
        options: ['2.9', '3.8', '4.2', '4.8'], answer: 'D',
        why: 'Equivalence needs 25 mL of sodium hydroxide, so half of the HA has reacted at 12.5 mL, which is the faint line between 10 and 15. The pH there is a little below 5. The starting pH, 2.9, is not the p<i>K</i><sub>a</sub>.' },
      { q: 'Which indicator would be most suitable for detecting the equivalence point of this titration?',
        options: ['Methyl orange', 'Methyl red', 'Phenolphthalein', 'Alizarin yellow'], answer: 'C',
        why: 'At 25 mL the curve is vertical and centred near pH 9. Phenolphthalein changes colour within that steep rise, so it changes on the addition of a single drop. Methyl orange and methyl red would change long before 25 mL, and alizarin yellow only after extra hydroxide has been added.' },
      { q: 'Before the equivalence point, the pH changes least for each millilitre of sodium hydroxide added between',
        options: ['0 mL and 5 mL.', '10 mL and 15 mL.', '18 mL and 23 mL.', '20 mL and 25 mL.'], answer: 'B',
        why: 'The curve is flattest around 12.5 mL, where HA and A<sup>−</sup> are present in similar amounts and the mixture acts as a buffer. It is steeper at the start and much steeper on the approach to 25 mL.' },
      { q: 'The titration is repeated with 25.0 mL of 0.10 mol L<sup>−1</sup> hydrochloric acid, a strong acid, in place of HA. Which of the following would be the same as in the titration of HA?',
        options: ['The volume of sodium hydroxide needed to reach the equivalence point', 'The pH before any sodium hydroxide is added', 'The pH after 12.5 mL of sodium hydroxide has been added', 'The pH at the equivalence point'], answer: 'A',
        why: 'Both samples contain the same amount of acid, 2.5 mmol, and each needs the same amount of hydroxide whatever its strength. A strong acid starts at a lower pH, stays lower until equivalence, and gives a neutral solution at the equivalence point, where the salt of a weak acid is basic.' },
    ] },
  { id: 'gsu-06', sec: 3, topic: 'Biology', type: 'set',
    stem: `<p>Bacteria were added to a flask of sterile nutrient broth, and the number of living cells in each millilitre was measured over the next 24 hours. The vertical axis of the graph is logarithmic: each gridline represents ten times as many cells as the one below it.</p><p>While cells divide at a constant rate, the time taken for their number to double is about 0.3 times the time taken for it to increase tenfold.</p>${gsChart({ alt: 'Number of living cells per millilitre against time, on a logarithmic vertical axis', x: { min: 0, max: 24, step: 2, minor: 1, label: 'Time (hours)' }, y: { min: 1000, max: 1e9, log: true, fmt: gsPow, label: 'Living cells per mL' }, series: [{ pts: [[0, 1e4], [2, 1e4], [10, 1e8], [16, 1e8], [24, 1e6]] }] })}`,
    parts: [
      { q: 'The number of living cells per millilitre at 5 hours was closest to',
        options: ['1.5 × 10<sup>5</sup>', '3 × 10<sup>5</sup>', '5.5 × 10<sup>5</sup>', '5 × 10<sup>6</sup>'], answer: 'B',
        why: 'At 5 hours the line is halfway between 10<sup>5</sup> and 10<sup>6</sup>. Halfway on a logarithmic axis means 10<sup>5.5</sup>, which is about 3 × 10<sup>5</sup>. 5.5 × 10<sup>5</sup> would be halfway on an evenly spaced axis.' },
      { q: 'Between 2 and 10 hours, the time taken for the number of cells to double was about',
        options: ['12 minutes.', '18 minutes.', '36 minutes.', '1 hour.'], answer: 'C',
        why: 'In that period the number rises tenfold every 2 hours (10<sup>4</sup> at 2 hours, 10<sup>5</sup> at 4 hours, and so on). The doubling time is about 0.3 × 2 hours = 0.6 hours, or 36 minutes.' },
      { q: 'Which of the following is the most likely explanation for the number of living cells between 10 and 16 hours?',
        options: ['The cells had not yet begun to divide.', 'All of the cells had died.', 'The cells were dividing faster than at any earlier time.', 'Cells were dying about as fast as new cells were produced, as nutrients ran low.'], answer: 'D',
        why: 'A constant number of living cells means gains and losses balance. In a closed flask, nutrients are consumed and wastes build up, so division slows until it only replaces the cells that die. If all the cells had died, the count would have fallen, as it begins to do after 16 hours.' },
      { q: 'A second flask is started with 10<sup>2</sup> cells per millilitre in place of 10<sup>4</sup>. If the delay before division begins and the rate of division are unchanged, the number of cells would reach 10<sup>8</sup> per millilitre after',
        options: ['12 hours.', '14 hours.', '16 hours.', '18 hours.'], answer: 'B',
        why: 'Starting a hundredfold lower means two more tenfold increases are needed, and each takes 2 hours. The first flask reached 10<sup>8</sup> at 10 hours, so the second needs 10 + 4 = 14 hours.' },
    ] },

  /* ───────────── Section 3: Chemistry ───────────── */
  { id: 'gs3-c01', sec: 3, topic: 'Chemistry', type: 'mcq',
    stem: `<p>The pH of a buffer solution is given by</p><p style="text-align:center">pH = p<i>K</i><sub>a</sub> + log<sub>10</sub>([A<sup>−</sup>] / [HA])</p><p>Ethanoic acid has p<i>K</i><sub>a</sub> = 4.76. A buffer contains 0.10 mol L<sup>−1</sup> ethanoic acid and 0.010 mol L<sup>−1</sup> sodium ethanoate.</p><p>The pH of this buffer is closest to</p>`,
    options: ['3.76', '4.76', '5.76', '6.76'], answer: 'A',
    why: `[A<sup>−</sup>]/[HA] = 0.010/0.10 = 0.1, and log<sub>10</sub>(0.1) = −1, so pH = 4.76 − 1 = 3.76. More acid than conjugate base puts the pH below the p<i>K</i><sub>a</sub>.` },
  { id: 'gs3-c02', sec: 3, topic: 'Chemistry', type: 'mcq',
    stem: `<p>Aluminium reacts with chlorine according to the equation</p><p style="text-align:center">2Al + 3Cl<sub>2</sub> → 2AlCl<sub>3</sub></p><p>4.0 mol of aluminium is mixed with 4.5 mol of chlorine and the reaction goes to completion.</p><p>The maximum amount of AlCl<sub>3</sub> that can form is</p>`,
    options: ['2.0 mol', '3.0 mol', '4.0 mol', '4.5 mol'], answer: 'B',
    why: `4.0 mol Al would need 6.0 mol Cl<sub>2</sub>, but only 4.5 mol is present, so chlorine is limiting. 4.5 mol Cl<sub>2</sub> × (2 mol AlCl<sub>3</sub> / 3 mol Cl<sub>2</sub>) = 3.0 mol.` },
  { id: 'gs3-c03', sec: 3, topic: 'Chemistry', type: 'mcq',
    stem: `<p>The initial rate of the reaction X + Y → products was measured in three experiments.</p><table><tbody><tr><th>Experiment</th><th>[X] (mol L<sup>−1</sup>)</th><th>[Y] (mol L<sup>−1</sup>)</th><th>Initial rate (mol L<sup>−1</sup> s<sup>−1</sup>)</th></tr><tr><td>1</td><td>0.10</td><td>0.10</td><td>2.0 × 10<sup>−3</sup></td></tr><tr><td>2</td><td>0.20</td><td>0.10</td><td>8.0 × 10<sup>−3</sup></td></tr><tr><td>3</td><td>0.10</td><td>0.30</td><td>6.0 × 10<sup>−3</sup></td></tr></tbody></table><p>The initial rate when [X] = [Y] = 0.20 mol L<sup>−1</sup> would be</p>`,
    options: ['4.0 × 10<sup>−3</sup> mol L<sup>−1</sup> s<sup>−1</sup>', '8.0 × 10<sup>−3</sup> mol L<sup>−1</sup> s<sup>−1</sup>', '1.6 × 10<sup>−2</sup> mol L<sup>−1</sup> s<sup>−1</sup>', '3.2 × 10<sup>−2</sup> mol L<sup>−1</sup> s<sup>−1</sup>'], answer: 'C',
    why: `Doubling [X] (experiments 1 and 2) quadruples the rate: second order in X. Tripling [Y] (1 and 3) triples it: first order in Y. Compared with experiment 1, doubling both multiplies the rate by 2<sup>2</sup> × 2 = 8, giving 1.6 × 10<sup>−2</sup>.` },
  { id: 'gs3-c04', sec: 3, topic: 'Chemistry', type: 'mcq',
    stem: `<p>Colourless N<sub>2</sub>O<sub>4</sub> and brown NO<sub>2</sub> exist in equilibrium in a sealed flask of fixed volume:</p><p style="text-align:center">N<sub>2</sub>O<sub>4</sub>(g) ⇌ 2NO<sub>2</sub>(g)&nbsp;&nbsp;&nbsp;Δ<i>H</i> = +57 kJ mol<sup>−1</sup></p><p>Which change would leave the mixture a paler brown once equilibrium is re-established?</p>`,
    options: ['Adding a catalyst', 'Heating the flask', 'Injecting more NO<sub>2</sub>', 'Cooling the flask'], answer: 'D',
    why: `The forward reaction is endothermic, so cooling favours the reverse (exothermic) direction and converts brown NO<sub>2</sub> to colourless N<sub>2</sub>O<sub>4</sub>. Heating does the opposite. A catalyst does not move the position of equilibrium. Added NO<sub>2</sub> is only partly consumed, so more remains than before.` },
  { id: 'gs3-c05', sec: 3, topic: 'Chemistry', type: 'mcq',
    stem: `<p>When warmed with acidified dichromate, primary alcohols are oxidised to aldehydes and then to carboxylic acids, and secondary alcohols are oxidised to ketones. Tertiary alcohols are not oxidised under these conditions.</p><p>An alcohol with the formula C<sub>4</sub>H<sub>10</sub>O is unchanged when warmed with acidified dichromate. The alcohol is</p>`,
    options: ['butan-1-ol.', 'butan-2-ol.', '2-methylpropan-1-ol.', '2-methylpropan-2-ol.'], answer: 'D',
    why: `Only a tertiary alcohol resists oxidation. In 2-methylpropan-2-ol the carbon bearing the OH group is bonded to three other carbons and carries no hydrogen. A and C are primary; B is secondary.` },
  { id: 'gs3-c06', sec: 3, topic: 'Chemistry', type: 'mcq',
    stem: `<p>Standard reduction potentials:</p><table><tbody><tr><th>Half-reaction</th><th><i>E</i>° (V)</th></tr><tr><td>Ag<sup>+</sup> + e<sup>−</sup> → Ag</td><td>+0.80</td></tr><tr><td>Cu<sup>2+</sup> + 2e<sup>−</sup> → Cu</td><td>+0.34</td></tr><tr><td>Fe<sup>2+</sup> + 2e<sup>−</sup> → Fe</td><td>−0.44</td></tr><tr><td>Zn<sup>2+</sup> + 2e<sup>−</sup> → Zn</td><td>−0.76</td></tr></tbody></table><p>Which galvanic cell, under standard conditions, is correctly described?</p>`,
    options: ['Zn and Cu electrodes; zinc is the anode; cell voltage 0.42 V', 'Zn and Ag electrodes; zinc is the anode; cell voltage 1.56 V', 'Fe and Ag electrodes; silver is the anode; cell voltage 1.24 V', 'Zn and Ag electrodes; silver is the anode; cell voltage 0.04 V'], answer: 'B',
    why: `The half-cell with the lower reduction potential is oxidised, so it is the anode. Cell voltage = <i>E</i>°(cathode) − <i>E</i>°(anode) = 0.80 − (−0.76) = 1.56 V. For Zn and Cu the voltage is 1.10 V, and silver, having the highest potential, is always the cathode here.` },
  { id: 'gs3-c07', sec: 3, topic: 'Chemistry', type: 'mcq',
    stem: `<p>A fixed mass of an ideal gas occupies 6.0 L at 300 K and 100 kPa. The gas is heated to 450 K and its pressure is raised to 300 kPa.</p><p>The new volume of the gas is</p>`,
    options: ['1.3 L', '2.0 L', '3.0 L', '27 L'], answer: 'C',
    why: `For a fixed amount of gas, <i>PV</i>/<i>T</i> is constant. <i>V</i><sub>2</sub> = 6.0 × (450/300) × (100/300) = 6.0 × 1.5 × ⅓ = 3.0 L. Heating expands the gas by half; tripling the pressure then compresses it to a third.` },
  { id: 'gs3-c08', sec: 3, topic: 'Chemistry', type: 'mcq',
    stem: `<p>A solution of a strong monoprotic acid has a pH of 2.0. A 10 mL sample of this solution is diluted with water to a total volume of 1.0 L.</p><p>The pH of the diluted solution is</p>`,
    options: ['2.2', '3.0', '4.0', '12.0'], answer: 'C',
    why: `10 mL to 1000 mL is a 100-fold dilution, so [H<sup>+</sup>] falls from 10<sup>−2</sup> to 10<sup>−4</sup> mol L<sup>−1</sup>. Each tenfold dilution of a strong acid raises the pH by 1, so the pH is 4.0.` },
  { id: 'gs3-c09', sec: 3, topic: 'Chemistry', type: 'mcq',
    stem: `<p>Consider the following enthalpy changes.</p><p style="text-align:center">C(s) + O<sub>2</sub>(g) → CO<sub>2</sub>(g)&nbsp;&nbsp;&nbsp;Δ<i>H</i> = −394 kJ<br>CO(g) + ½O<sub>2</sub>(g) → CO<sub>2</sub>(g)&nbsp;&nbsp;&nbsp;Δ<i>H</i> = −283 kJ</p><p>The enthalpy change for the reaction C(s) + ½O<sub>2</sub>(g) → CO(g) is</p>`,
    options: ['−677 kJ', '−111 kJ', '+111 kJ', '+677 kJ'], answer: 'B',
    why: `Add the first equation to the reverse of the second: C + O<sub>2</sub> → CO<sub>2</sub> (−394) and CO<sub>2</sub> → CO + ½O<sub>2</sub> (+283). The CO<sub>2</sub> cancels, leaving C + ½O<sub>2</sub> → CO with Δ<i>H</i> = −394 + 283 = −111 kJ.` },

  /* ───────────── Section 3: Biology ───────────── */
  { id: 'gs3-b01', sec: 3, topic: 'Biology', type: 'mcq',
    stem: `<p>Red–green colour blindness is caused by a recessive allele on the X chromosome. A woman with normal colour vision, whose father was colour blind, has children with a man who has normal colour vision.</p><p>The probability that a son of this couple is colour blind is</p>`,
    options: ['0', '¼', '½', '1'], answer: 'C',
    why: `The woman received her father’s only X chromosome, so she is a carrier. A son receives his X from his mother: half of sons receive the affected allele and, having no second X, are colour blind. ¼ is the chance that any one child is a colour-blind son, which is a different question.` },
  { id: 'gs3-b02', sec: 3, topic: 'Biology', type: 'mcq',
    stem: `<p>The rate of an enzyme-catalysed reaction was measured over a range of substrate concentrations, with and without a compound X.</p><table><tbody><tr><th></th><th><i>V</i><sub>max</sub> (μmol min<sup>−1</sup>)</th><th><i>K</i><sub>m</sub> (mmol L<sup>−1</sup>)</th></tr><tr><td>Without X</td><td>100</td><td>2</td></tr><tr><td>With X</td><td>100</td><td>8</td></tr></tbody></table><p><i>K</i><sub>m</sub> is the substrate concentration at which the rate is half of <i>V</i><sub>max</sub>.</p><p>The results are best explained if X</p>`,
    options: ['competes with the substrate for the active site.', 'binds away from the active site and slows catalysis at every substrate concentration.', 'permanently inactivates a proportion of the enzyme molecules.', 'increases the affinity of the enzyme for its substrate.'], answer: 'A',
    why: `<i>V</i><sub>max</sub> is unchanged, so enough substrate overcomes X completely; more substrate is needed to reach half that rate, so <i>K</i><sub>m</sub> rises. That is the pattern of a competitive inhibitor. B and C would lower <i>V</i><sub>max</sub>; D would lower <i>K</i><sub>m</sub>.` },
  { id: 'gs3-b03', sec: 3, topic: 'Biology', type: 'mcq',
    stem: `<p>The membrane of a red blood cell is freely permeable to water and to urea, but effectively impermeable to sodium and chloride ions. Red blood cells are placed in a solution of urea whose total solute concentration is equal to that of the cell contents.</p><p>The cells would be expected to</p>`,
    options: ['remain unchanged, because the solution has the same solute concentration as the cells.', 'shrink, because water leaves the cells.', 'swell and possibly burst, because urea and then water enter the cells.', 'shrink at first and then return to their original volume.'], answer: 'C',
    why: `Urea is absent inside the cells, so it diffuses in down its concentration gradient. That raises the solute concentration inside above that outside, and water follows by osmosis. A solution can match the cell’s solute concentration and still fail to hold its volume if the solute can cross the membrane.` },
  { id: 'gs3-b04', sec: 3, topic: 'Biology', type: 'mcq',
    stem: `<p>Cardiac output is the product of heart rate and stroke volume. At rest, a person has a heart rate of 70 beats per minute and a stroke volume of 70 mL. During exercise the heart rate rises to 140 beats per minute and cardiac output reaches 16.8 L min<sup>−1</sup>.</p><p>Compared with rest, stroke volume during exercise has increased by approximately</p>`,
    options: ['43%', '71%', '100%', '243%'], answer: 'B',
    why: `Stroke volume during exercise = 16 800 mL ÷ 140 = 120 mL. The increase is (120 − 70)/70 = 0.71, or 71%. 100% is the rise in heart rate and 243% the rise in cardiac output (from 4.9 to 16.8 L min<sup>−1</sup>).` },
  { id: 'gs3-b05', sec: 3, topic: 'Biology', type: 'mcq',
    stem: `<p>In a large, randomly mating population, 16% of individuals show a phenotype that appears only in people homozygous for a recessive allele. Assume the population is in Hardy–Weinberg equilibrium, so that genotype frequencies are <i>p</i><sup>2</sup>, 2<i>pq</i> and <i>q</i><sup>2</sup>.</p><p>The proportion of the population that is heterozygous is</p>`,
    options: ['0.24', '0.36', '0.48', '0.84'], answer: 'C',
    why: `<i>q</i><sup>2</sup> = 0.16, so <i>q</i> = 0.4 and <i>p</i> = 0.6. Heterozygotes = 2<i>pq</i> = 2 × 0.6 × 0.4 = 0.48. 0.36 is the homozygous dominant proportion and 0.84 is everyone without the recessive phenotype.` },
  { id: 'gs3-b06', sec: 3, topic: 'Biology', type: 'mcq',
    stem: `<p>The P<sub>50</sub> of a haemoglobin is the partial pressure of oxygen at which it is 50% saturated. Adult haemoglobin has a P<sub>50</sub> of about 27 mmHg and fetal haemoglobin about 19 mmHg. In active muscle, carbon dioxide and hydrogen ions raise the P<sub>50</sub> of adult haemoglobin.</p><p>Which statement is consistent with this information?</p>`,
    options: ['Fetal haemoglobin has a lower affinity for oxygen than adult haemoglobin.', 'A change in P<sub>50</sub> has no effect on how much oxygen haemoglobin releases.', 'In active muscle, haemoglobin binds oxygen more tightly than it does in the lungs.', 'At the oxygen pressure found in the placenta, fetal haemoglobin is more saturated than maternal haemoglobin.'], answer: 'D',
    why: `A lower P<sub>50</sub> means half-saturation is reached at a lower oxygen pressure: higher affinity. At any shared oxygen pressure, fetal haemoglobin therefore holds more oxygen than maternal haemoglobin, which favours transfer to the fetus. A raised P<sub>50</sub> in muscle means lower affinity and easier unloading.` },
  { id: 'gs3-b07', sec: 3, topic: 'Biology', type: 'mcq',
    stem: `<p>Antidiuretic hormone (ADH) is released from the pituitary gland and makes the collecting ducts of the kidney more permeable to water, so that more water is reabsorbed. A patient produces very large volumes of dilute urine. After an injection of ADH, the volume and concentration of the patient’s urine are unchanged.</p><p>The most likely explanation is that</p>`,
    options: ['the cells of the collecting ducts do not respond to ADH.', 'the pituitary gland is releasing too little ADH.', 'the pituitary gland is releasing too much ADH.', 'the patient has been drinking too little water.'], answer: 'A',
    why: `If the problem were a lack of ADH (B), supplying it would reduce and concentrate the urine. No response to injected hormone places the fault at the target tissue. Excess ADH (C) or dehydration (D) would give small volumes of concentrated urine.` },
  { id: 'gs3-b08', sec: 3, topic: 'Biology', type: 'mcq',
    stem: `<p>In unmyelinated axons, conduction velocity is proportional to the square root of the axon’s diameter. In myelinated axons it is directly proportional to diameter. An unmyelinated axon of diameter 1 μm conducts impulses at 2 m s<sup>−1</sup>.</p><p>The predicted conduction velocity of an unmyelinated axon of diameter 9 μm is</p>`,
    options: ['6 m s<sup>−1</sup>', '18 m s<sup>−1</sup>', '54 m s<sup>−1</sup>', '162 m s<sup>−1</sup>'], answer: 'A',
    why: `The axon is unmyelinated, so velocity scales with the square root of diameter. A 9-fold increase in diameter gives a √9 = 3-fold increase in velocity: 2 × 3 = 6 m s<sup>−1</sup>. 18 m s<sup>−1</sup> applies the rule for myelinated axons.` },
  { id: 'gs3-b09', sec: 3, topic: 'Biology', type: 'mcq',
    stem: `<p>ABO blood group is controlled by three alleles. <i>I</i><sup>A</sup> and <i>I</i><sup>B</sup> are codominant and both are dominant to <i>i</i>. A man with blood group AB and a woman with blood group O have children.</p><p>The possible blood groups of their children are</p>`,
    options: ['A, B, AB or O.', 'AB only.', 'AB or O only.', 'A or B only.'], answer: 'D',
    why: `The father is <i>I</i><sup>A</sup><i>I</i><sup>B</sup> and the mother <i>ii</i>. Every child receives <i>i</i> from the mother and either <i>I</i><sup>A</sup> or <i>I</i><sup>B</sup> from the father, giving <i>I</i><sup>A</sup><i>i</i> (group A) or <i>I</i><sup>B</sup><i>i</i> (group B). Neither parent’s own group can appear.` },
  { id: 'gs3-b10', sec: 3, topic: 'Biology', type: 'mcq',
    stem: `<p>To test whether a new drug lowers blood pressure, researchers recruit 200 adults with high blood pressure. The 100 who volunteer first are given the drug each day for a month; the other 100 are given nothing. After a month, average blood pressure has fallen by 12 mmHg in the drug group and by 3 mmHg in the other group.</p><p>Which change would most improve confidence that the drug itself caused the larger fall?</p>`,
    options: ['Assigning participants to groups at random and giving the second group an inactive tablet', 'Measuring blood pressure in both groups twice as often', 'Recruiting only participants of the same age', 'Extending the study from one month to two'], answer: 'A',
    why: `Two alternatives are left open: early volunteers may differ from later ones, and taking a daily treatment can itself change behaviour and readings. Random allocation deals with the first and a placebo with the second. The other changes add precision or narrow the sample but leave both problems in place.` },

  /* ───────────── Section 3: Physics ───────────── */
  { id: 'gs3-p01', sec: 3, topic: 'Physics', type: 'mcq',
    stem: `<p>A ball is released from rest and falls freely. Take <i>g</i> = 10 m s<sup>−2</sup> and ignore air resistance.</p><p>The distance the ball falls during the third second of its motion is</p>`,
    options: ['10 m', '15 m', '25 m', '45 m'], answer: 'C',
    why: `Distance fallen from rest is <i>s</i> = ½<i>gt</i><sup>2</sup>: 20 m after 2 s and 45 m after 3 s. The third second covers 45 − 20 = 25 m. 45 m is the total distance after three seconds.` },
  { id: 'gs3-p02', sec: 3, topic: 'Physics', type: 'mcq',
    stem: `<p>A 6 Ω resistor and a 3 Ω resistor are connected in parallel. This combination is connected in series with a 4 Ω resistor across a 12 V battery of negligible internal resistance.</p><p>The current through the 3 Ω resistor is closest to</p>`,
    options: ['0.67 A', '1.3 A', '2.0 A', '4.0 A'], answer: 'B',
    why: `The parallel pair has resistance (6 × 3)/(6 + 3) = 2 Ω, so the circuit totals 6 Ω and the battery current is 2 A. The voltage across the pair is 2 A × 2 Ω = 4 V, so the 3 Ω resistor carries 4/3 ≈ 1.3 A (and the 6 Ω resistor the other 0.67 A).` },
  { id: 'gs3-p03', sec: 3, topic: 'Physics', type: 'mcq',
    stem: `<p>For a thin lens, 1/<i>f</i> = 1/<i>u</i> + 1/<i>v</i>, where <i>f</i> is the focal length, <i>u</i> the distance of the object from the lens and <i>v</i> the distance of the image. A positive <i>v</i> indicates a real image, and magnification is <i>v</i>/<i>u</i>.</p><p>An object is placed 30 cm from a converging lens of focal length 20 cm. The image is</p>`,
    options: ['real, 60 cm from the lens and twice the size of the object.', 'real, 12 cm from the lens and smaller than the object.', 'virtual, 60 cm from the lens and twice the size of the object.', 'real, 50 cm from the lens and the same size as the object.'], answer: 'A',
    why: `1/<i>v</i> = 1/20 − 1/30 = 1/60, so <i>v</i> = +60 cm: a real image. Magnification = 60/30 = 2. An object between <i>f</i> and 2<i>f</i> from a converging lens always gives a real, enlarged image beyond 2<i>f</i>.` },
  { id: 'gs3-p04', sec: 3, topic: 'Physics', type: 'mcq',
    stem: `<p>For steady flow of a liquid through a narrow tube, the flow rate is proportional to the pressure difference between the ends of the tube and to the fourth power of the tube’s radius. A deposit on the wall of an artery reduces its radius to half of its original value.</p><p>For the flow rate to stay the same, the pressure difference along the artery must increase by a factor of</p>`,
    options: ['2', '4', '8', '16'], answer: 'D',
    why: `Halving the radius multiplies the flow rate by (½)<sup>4</sup> = 1/16 at the same pressure difference. Because flow is directly proportional to pressure difference, restoring it needs 16 times the pressure difference.` },
  { id: 'gs3-p05', sec: 3, topic: 'Physics', type: 'mcq',
    stem: `<p>A radioisotope used in medical imaging has a half-life of 6 hours. A sample has an activity of 800 MBq at 8 am.</p><p>The activity of the sample at 2 am the next day will be</p>`,
    options: ['50 MBq', '100 MBq', '133 MBq', '200 MBq'], answer: 'B',
    why: `From 8 am to 2 am is 18 hours, or three half-lives. The activity halves three times: 800 → 400 → 200 → 100 MBq.` },
];
