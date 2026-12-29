/* =========================================================
   PlaySmart – Your Personal Sports Training Hub
   Pure Vanilla JavaScript (Zero frameworks, localStorage)
   ========================================================= */

(function () {
  'use strict';

  var KEYS = {
    THEME: 'playsmart_theme',
    DRILLS: 'playsmart_completed_drills',
    DRILL_HISTORY: 'playsmart_drill_history',
    ROUTINES: 'playsmart_completed_routines',
    QUIZ_BEST: 'playsmart_quiz_best',
    QUIZ_ATTEMPTS: 'playsmart_quiz_attempts',
    USERS: 'playsmart_users',
    CURRENT_USER: 'playsmart_current_user',
  };

  /* -------------------------------------------------------
     Core Storage Helpers
     ------------------------------------------------------- */
  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // Storage unavailable
    }
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* -------------------------------------------------------
     Toast Notification
     ------------------------------------------------------- */
  var toastTimer = null;
  function showToast(message) {
    var el = document.getElementById('ps-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ps-toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2800);
  }

  /* -------------------------------------------------------
     Drills Dataset (18 structured drills across Indoor & Outdoor)
     ------------------------------------------------------- */
  var DRILLS = [
    {
      id: 'bdm-footwork',
      sport: 'Badminton',
      category: 'indoor',
      level: 'Beginner',
      title: 'Six-Corner Shadow Footwork',
      duration: 15,
      reps: '4 sets × 6 corners',
      focus: 'Agility & court recovery',
      diagram: 'court',
      steps: [
        'Start in a low ready stance at the center T-position with racket held chest-high.',
        'Shuffle explosively to the front-right net corner, landing heel-to-toe on your racket leg.',
        'Perform a crisp shadow net lift, then push straight back to the center base before the next corner.',
      ],
    },
    {
      id: 'bdm-clear',
      sport: 'Badminton',
      category: 'indoor',
      level: 'Intermediate',
      title: 'Deep Overhead Clear Consistency',
      duration: 20,
      reps: '3 sets × 20 shuttles',
      focus: 'Overhead power & timing',
      diagram: 'court',
      steps: [
        'Move side-on behind the shuttle with your non-racket arm pointing upward to judge drop height.',
        'Rotate hips and forearm smoothly, striking the shuttle at your highest comfortable reach.',
        'Target the rear tramline box on every clear to push your opponent deep.',
      ],
    },
    {
      id: 'bdm-smash',
      sport: 'Badminton',
      category: 'indoor',
      level: 'Advanced',
      title: 'Jump-Smash & Net Follow-Up',
      duration: 20,
      reps: '5 sets × 8 combos',
      focus: 'Attacking finish speed',
      diagram: 'court',
      steps: [
        'Launch straight up behind the shuttle with knees tucked and elbow cocked high.',
        'Snap the wrist steeply downward toward the sideline angle and land balanced.',
        'Immediately drive two quick steps toward the net for a follow-up kill.',
      ],
    },
    {
      id: 'chs-setup',
      sport: 'Chess',
      category: 'indoor',
      level: 'Beginner',
      title: '8x8 Board Setup & Center Control',
      duration: 15,
      reps: '5 setups + 20 coordinates',
      focus: 'Board vision & piece moves',
      diagram: 'chess',
      steps: [
        'Place h1 as a light square ("white on right") and set each Queen on her matching color.',
        'Call out 20 random squares (e.g., e4, c6, f7) and name their color aloud without hesitation.',
        'Practice developing Pawns, Knights, and Bishops toward d4, e4, d5, and e5 first.',
      ],
    },
    {
      id: 'chs-tactics',
      sport: 'Chess',
      category: 'indoor',
      level: 'Intermediate',
      title: 'Fork, Pin & Skewer Pattern Sprint',
      duration: 25,
      reps: '20 tactical positions',
      focus: 'Tactical calculation',
      diagram: 'chess',
      steps: [
        'Scan every legal Check, Capture, and Threat before committing to any move.',
        'Spot Knight forks targeting King + Queen or Rook on matching square colors.',
        'Pin pieces aligned with the opponent King and pile on a second lower-value attacker.',
      ],
    },
    {
      id: 'chs-endgame',
      sport: 'Chess',
      category: 'indoor',
      level: 'Advanced',
      title: 'King Opposition & Rook Endgames',
      duration: 25,
      reps: '6 endgame conversions',
      focus: 'Endgame precision',
      diagram: 'chess',
      steps: [
        'Activate your King aggressively toward the center once Queens are traded off.',
        'Hold direct opposition (one square apart) to shepherd a passed pawn to promotion.',
        'Practice placing your Rook behind passed pawns and cutting off the defending King.',
      ],
    },
    {
      id: 'tt-rally',
      sport: 'Table Tennis',
      category: 'indoor',
      level: 'Beginner',
      title: 'Forehand Drive Wall & Partner Rally',
      duration: 15,
      reps: '3 sets × 30 balls',
      focus: 'Consistent paddle angle',
      diagram: 'table',
      steps: [
        'Stand shoulder-width apart close to the table with knees bent and weight forward.',
        'Brush smoothly upward and forward across the top-back of the ball at waist height.',
        'Recover the racket back near your hip after every swing for rapid repetition.',
      ],
    },
    {
      id: 'tt-serve',
      sport: 'Table Tennis',
      category: 'indoor',
      level: 'Intermediate',
      title: 'Short Backspin Serve Placement',
      duration: 20,
      reps: '50 scored serves',
      focus: 'Spin deception & control',
      diagram: 'table',
      steps: [
        'Toss the ball vertically at least 16 cm above an open flat palm.',
        'Slice crisply underneath the ball with a relaxed wrist so it bounces twice on the opponent side.',
        'Alternate placement sharply between forehand short and middle elbow.',
      ],
    },
    {
      id: 'crm-flick',
      sport: 'Carrom',
      category: 'indoor',
      level: 'Beginner',
      title: 'Baseline Striker Alignment & Straight Flick',
      duration: 15,
      reps: '4 sets × 15 pocket shots',
      focus: 'Accuracy & clean release',
      diagram: 'carrom',
      steps: [
        'Rest your palm flat behind the baseline and place the striker squarely touching both lines.',
        'Align your aiming finger directly through the center of the object coin and target pocket.',
        'Snap cleanly with a crisp fingertip flick without lifting your elbow.',
      ],
    },
    {
      id: 'crk-drive',
      sport: 'Cricket',
      category: 'outdoor',
      level: 'Beginner',
      title: 'Forward Defense & Straight Drive',
      duration: 20,
      reps: '4 sets × 15 feeds',
      focus: 'Head stillness & straight bat',
      diagram: 'cricket',
      steps: [
        'Take a balanced side-on stance with relaxed V-grip and eyes level toward the bowler.',
        'Step your front foot directly beside the pitch of the ball with bent knee.',
        'Swing down straight with a high top elbow, meeting the ball cleanly under your eyes.',
      ],
    },
    {
      id: 'crk-line',
      sport: 'Cricket',
      category: 'outdoor',
      level: 'Intermediate',
      title: 'Fourth-Stump Target Channel Bowling',
      duration: 25,
      reps: '6 overs target mat',
      focus: 'Line & length consistency',
      diagram: 'cricket',
      steps: [
        'Place a flat target cone on good length just outside off-stump.',
        'Keep run-up rhythm steady, brace your front leg, and snap the wrist upright behind the seam.',
        'Track how many balls out of 36 land cleanly inside the target corridor.',
      ],
    },
    {
      id: 'crk-death',
      sport: 'Cricket',
      category: 'outdoor',
      level: 'Advanced',
      title: 'Match Scenario: 12 Runs Off 6 Balls',
      duration: 20,
      reps: '4 simulated overs',
      focus: 'Clutch decision making',
      diagram: 'cricket',
      steps: [
        'Set realistic field cones simulating boundary riders and inner-ring catchers.',
        'Commit to a clear pre-ball plan: yorker/slower ball if bowling, target gap if batting.',
        'Score every over honestly and review your dot-ball or boundary rate afterward.',
      ],
    },
    {
      id: 'ftb-touch',
      sport: 'Football',
      category: 'outdoor',
      level: 'Beginner',
      title: 'Inside-Foot First Touch & Wall Pass',
      duration: 15,
      reps: '4 sets × 20 each foot',
      focus: 'Ball cushion & control',
      diagram: 'football',
      steps: [
        'Stay on the balls of your feet and scan over your shoulder before the ball arrives.',
        'Relax your receiving ankle slightly to cushion the pass inside your playing radius.',
        'Crisply return the pass with firm locked-ankle contact using your instep.',
      ],
    },
    {
      id: 'ftb-rondo',
      sport: 'Football',
      category: 'outdoor',
      level: 'Intermediate',
      title: '4v2 Rondo Passing Triangles',
      duration: 20,
      reps: '4 rounds × 4 minutes',
      focus: 'Quick one-two vision',
      diagram: 'football',
      steps: [
        'Form a crisp 8m × 8m square with four passers around two active defenders.',
        'Limit touches to two maximum and immediately shift to create a 45° passing lane.',
        'Reset count to zero if defenders intercept the pass cleanly.',
      ],
    },
    {
      id: 'ftb-finish',
      sport: 'Football',
      category: 'outdoor',
      level: 'Advanced',
      title: 'Cutback & First-Time Corner Finish',
      duration: 20,
      reps: '4 sets × 10 shots',
      focus: 'Composed finishing under pace',
      diagram: 'football',
      steps: [
        'Time your diagonal box run behind the cone marker as the winger approaches the byline.',
        'Keep your chest slightly over the ball with your non-kicking foot aimed toward the corner.',
        'Prioritize crisp placement into the side netting over blind maximum power.',
      ],
    },
    {
      id: 'bsk-dribble',
      sport: 'Basketball',
      category: 'indoor',
      level: 'Beginner',
      title: 'Low Pound & Eyes-Up Crossover',
      duration: 15,
      reps: '4 sets × 60 seconds',
      focus: 'Fingertip handle control',
      diagram: 'basketball',
      steps: [
        'Drop hips into an athletic stance with your chin up scanning straight ahead.',
        'Pound the basketball sharply below hip level using firm fingertip pads—never palm slap.',
        'Alternate low crisp crossovers keeping the ball tucked close to your ankles.',
      ],
    },
    {
      id: 'bsk-shoot',
      sport: 'Basketball',
      category: 'outdoor',
      level: 'Intermediate',
      title: '5-Spot Catch-and-Shoot Form Arc',
      duration: 25,
      reps: '100 tracked attempts',
      focus: 'BEEF shooting mechanics',
      diagram: 'basketball',
      steps: [
        'Square feet and hips to the rim immediately as you catch the pass.',
        'Align shooting elbow cleanly under the ball with eyes fixed on the back of the rim.',
        'Release smoothly and hold your high gooseneck follow-through until the ball drops.',
      ],
    },
    {
      id: 'vlb-pass',
      sport: 'Volleyball',
      category: 'outdoor',
      level: 'Beginner',
      title: 'Forearm Platform Target Passing',
      duration: 20,
      reps: '4 sets × 20 clean passes',
      focus: 'Serve-receive consistency',
      diagram: 'volleyball',
      steps: [
        'Beat the ball to the receiving spot and square your base firmly toward the setter zone.',
        'Lock straight elbows together to form a flat, sturdy forearm platform.',
        'Absorb and guide the ball upward using smooth leg extension rather than wild arm swings.',
      ],
    },
  ];

  var WARMUP_ITEMS = [
    { id: 'wu-1', title: '5-Minute Easy Jog & High Knees', desc: 'Raise body temperature gradually before stretching cold muscles.' },
    { id: 'wu-2', title: 'Dynamic Arm Circles & Shoulder Openers', desc: 'Essential for Cricket bowling, Badminton overhead clears, Volleyball spikes, and Basketball shooting.' },
    { id: 'wu-3', title: 'Walking Lunges with Torso Twist', desc: 'Activates quads, glutes, hip flexors, and rotational core stability.' },
    { id: 'wu-4', title: 'Lateral Shuffles & Split-Step Hops', desc: 'Prepares ankles and knees for sudden side-to-side directional changes.' },
  ];

  var SAFETY_ITEMS = [
    { id: 'sf-1', title: 'Proper Footwear & Court Grip', desc: 'Wear non-marking shoes indoors and turf/stud footwear matching outdoor field conditions.' },
    { id: 'sf-2', title: 'Hydrate Every 20 Minutes', desc: 'Sip small amounts of water throughout practice—add electrolytes in hot outdoor sessions.' },
    { id: 'sf-3', title: 'Use Protective Gear Consistently', desc: 'Helmets, pads, shin guards, and wrist guards prevent avoidable acute injuries during live drills.' },
    { id: 'sf-4', title: 'Stop on Sharp Joint Pain', desc: 'Normal muscle fatigue is expected; sharp joint or tendon pain means rest and consult a coach.' },
  ];

  /* -------------------------------------------------------
     Quiz Questions Bank (12 authentic sports questions)
     ------------------------------------------------------- */
  var QUIZ_QUESTIONS = [
    {
      topic: 'indoor',
      difficulty: 'Beginner',
      q: 'In Chess, how must the bottom-right corner square (h1 for White) be colored when setting up the board?',
      options: ['Dark square', 'Light square ("white on right")', 'Either color works', 'Marked with a red border'],
      answer: 1,
      explain: 'Always orient the board so each player’s bottom-right corner square is a light square, and each Queen sits on her matching color.',
    },
    {
      topic: 'indoor',
      difficulty: 'Beginner',
      q: 'Which Chess piece is the ONLY piece allowed to jump directly over other pieces?',
      options: ['Bishop', 'Rook', 'Knight', 'Queen'],
      answer: 2,
      explain: 'The Knight leaps in an L-shape (2 squares straight + 1 perpendicular) and jumps cleanly over occupied squares.',
    },
    {
      topic: 'indoor',
      difficulty: 'Intermediate',
      q: 'In Badminton, why should players immediately return to the center T-position after hitting a corner shot?',
      options: ['To rest their legs', 'To minimize distance to all six court corners', 'It is required by scoring rules', 'To block the referee’s view'],
      answer: 1,
      explain: 'Base recovery at the center reduces reaction distance to any smash, drop, or clear your opponent plays next.',
    },
    {
      topic: 'indoor',
      difficulty: 'Intermediate',
      q: 'How many total points are required to win a standard game of Table Tennis (by a 2-point lead)?',
      options: ['11 points', '15 points', '21 points', '25 points'],
      answer: 0,
      explain: 'Modern competitive Table Tennis games are played to 11 points, requiring a 2-point margin if tied at 10–10.',
    },
    {
      topic: 'indoor',
      difficulty: 'Beginner',
      q: 'In Carrom, what must your striker always touch before taking a shot?',
      options: ['The center red queen', 'Any corner pocket', 'Both lines of your baseline', 'Two white coins'],
      answer: 2,
      explain: 'Legal placement requires the striker to touch both baseline lines cleanly before flicking.',
    },
    {
      topic: 'outdoor',
      difficulty: 'Beginner',
      q: 'In Cricket, what does keeping your "head still over the ball" help a batter achieve?',
      options: ['Louder bat sound', 'Cleaner balance and accurate shot timing', 'Faster running speed only', 'Longer bowling spells'],
      answer: 1,
      explain: 'A level, still head improves depth perception and prevents pulling off the line of the incoming delivery.',
    },
    {
      topic: 'outdoor',
      difficulty: 'Intermediate',
      q: 'In Football, what is the golden habit right BEFORE receiving a pass in a 4v2 Rondo?',
      options: ['Close your eyes and swing hard', 'Scan over your shoulder to read space and defenders', 'Look straight down at the grass', 'Call a timeout'],
      answer: 1,
      explain: 'Pre-scanning lets you know whether to turn immediately, play one-touch, or shield the ball before it even arrives.',
    },
    {
      topic: 'outdoor',
      difficulty: 'Beginner',
      q: 'In Basketball shooting mechanics, what does the "E" in the classic B.E.E.F. acronym stand for?',
      options: ['Energy', 'Elbow alignment under the ball', 'Edge of the court', 'Extension of knees only'],
      answer: 1,
      explain: 'B.E.E.F. stands for Balance, Eyes on target, Elbow tucked under the ball, and Follow-through.',
    },
    {
      topic: 'outdoor',
      difficulty: 'Beginner',
      q: 'In Volleyball, what is the primary role of a Libero?',
      options: ['Front-row power spiking only', 'Back-row serve-receive and defensive specialist', 'Serving every single rotation', 'Calling fouls from the bench'],
      answer: 1,
      explain: 'The Libero wears a contrasting jersey and anchors back-row passing, digging, and coverage.',
    },
    {
      topic: 'safety',
      difficulty: 'Beginner',
      q: 'Why is a 5–10 minute dynamic warm-up preferred before intense sports drills?',
      options: ['It replaces drinking water', 'It raises muscle temperature, mobility, and reaction readiness safely', 'It makes practice shorter without moving', 'It only helps advanced athletes'],
      answer: 1,
      explain: 'Dynamic movements activate joints and blood flow cleanly, lowering sprain and strain risk before high-speed reps.',
    },
    {
      topic: 'safety',
      difficulty: 'Intermediate',
      q: 'During outdoor training in warm weather, how often should athletes sip water?',
      options: ['Only after practice ends', 'Every 15–20 minutes in small sips', 'Only once per hour', 'Never during drills'],
      answer: 1,
      explain: 'Regular small hydration breaks preserve focus, coordination, and thermoregulation throughout a session.',
    },
    {
      topic: 'safety',
      difficulty: 'Beginner',
      q: 'What should you do if you feel sharp, sudden pain in a knee, ankle, or shoulder during a drill?',
      options: ['Sprint harder to ignore it', 'Stop immediately, alert a coach, and rest the joint', 'Keep jumping for 10 more reps', 'Skip stretching forever'],
      answer: 1,
      explain: 'Pushing through sharp joint pain risks serious injury; early rest and evaluation keep you healthy long-term.',
    },
  ];

  /* -------------------------------------------------------
     SVG Diagram Generator for Drills (Crisp, offline-safe)
     ------------------------------------------------------- */
  function getDrillDiagramSVG(kind) {
    if (kind === 'chess') {
      var cells = '';
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 8; c++) {
          var light = (r + c) % 2 === 0;
          var x = 72 + c * 32;
          var y = 16 + r * 32;
          cells += '<rect x="' + x + '" y="' + y + '" width="32" height="32" fill="' + (light ? '#EFE8D8' : '#647C6A') + '"/>';
        }
      }
      return (
        '<svg viewBox="0 0 400 160" aria-hidden="true">' +
        '<rect width="400" height="160" fill="#0F172A"/>' +
        cells +
        '<circle cx="184" cy="64" r="10" fill="#E6481E" stroke="#FFFFFF" stroke-width="2"/>' +
        '<line x1="184" y1="64" x2="248" y2="96" stroke="#FDE047" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="248" cy="96" r="6" fill="#2DD4BF"/>' +
        '</svg>'
      );
    }
    if (kind === 'cricket') {
      return (
        '<svg viewBox="0 0 400 160" aria-hidden="true">' +
        '<rect width="400" height="160" fill="#14532D"/>' +
        '<ellipse cx="200" cy="80" rx="170" ry="68" fill="#15803D" stroke="rgba(255,255,255,0.4)" stroke-dasharray="5 4"/>' +
        '<rect x="130" y="64" width="140" height="32" rx="2" fill="#D6C7A1"/>' +
        '<line x1="146" y1="58" x2="146" y2="102" stroke="#FFFFFF" stroke-width="2"/>' +
        '<line x1="254" y1="58" x2="254" y2="102" stroke="#FFFFFF" stroke-width="2"/>' +
        '<line x1="148" y1="80" x2="232" y2="74" stroke="#FDE047" stroke-width="3" stroke-dasharray="6 4"/>' +
        '<circle cx="232" cy="74" r="7" fill="#E6481E" stroke="#FFFFFF" stroke-width="2"/>' +
        '</svg>'
      );
    }
    if (kind === 'football') {
      return (
        '<svg viewBox="0 0 400 160" aria-hidden="true">' +
        '<rect width="400" height="160" fill="#166534"/>' +
        '<rect x="20" y="14" width="360" height="132" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="2"/>' +
        '<line x1="200" y1="14" x2="200" y2="146" stroke="rgba(255,255,255,0.55)" stroke-width="1.5"/>' +
        '<circle cx="200" cy="80" r="28" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="1.5"/>' +
        '<line x1="110" y1="108" x2="200" y2="54" stroke="#FDE047" stroke-width="3"/>' +
        '<line x1="200" y1="54" x2="290" y2="96" stroke="#FFFFFF" stroke-width="2.5" stroke-dasharray="5 4"/>' +
        '<circle cx="110" cy="108" r="8" fill="#E6481E" stroke="#FFFFFF" stroke-width="2"/>' +
        '<circle cx="200" cy="54" r="8" fill="#E6481E" stroke="#FFFFFF" stroke-width="2"/>' +
        '<circle cx="290" cy="96" r="8" fill="#2DD4BF" stroke="#0B1424" stroke-width="2"/>' +
        '</svg>'
      );
    }
    if (kind === 'basketball') {
      return (
        '<svg viewBox="0 0 400 160" aria-hidden="true">' +
        '<rect width="400" height="160" fill="#8C5227"/>' +
        '<rect x="26" y="12" width="348" height="136" fill="#A96533" stroke="#FFFFFF" stroke-width="2"/>' +
        '<rect x="148" y="12" width="104" height="68" fill="rgba(11,20,36,0.28)" stroke="#FFFFFF" stroke-width="2"/>' +
        '<circle cx="200" cy="80" r="24" fill="none" stroke="#FFFFFF" stroke-width="1.8"/>' +
        '<circle cx="200" cy="24" r="6" fill="none" stroke="#FF6338" stroke-width="2.5"/>' +
        '<path d="M98 118 Q155 46 200 28" fill="none" stroke="#FDE047" stroke-width="3"/>' +
        '<circle cx="98" cy="118" r="8" fill="#E6481E" stroke="#FFFFFF" stroke-width="2"/>' +
        '</svg>'
      );
    }
    if (kind === 'volleyball') {
      return (
        '<svg viewBox="0 0 400 160" aria-hidden="true">' +
        '<rect width="400" height="160" fill="#1E3A5F"/>' +
        '<rect x="44" y="14" width="312" height="132" fill="#C97E4B" stroke="#FFFFFF" stroke-width="2"/>' +
        '<line x1="36" y1="80" x2="364" y2="80" stroke="#0B1424" stroke-width="4"/>' +
        '<line x1="36" y1="80" x2="364" y2="80" stroke="#FFFFFF" stroke-width="1.4" stroke-dasharray="6 4"/>' +
        '<line x1="120" y1="126" x2="220" y2="54" stroke="#FDE047" stroke-width="3"/>' +
        '<circle cx="120" cy="126" r="8" fill="#E6481E" stroke="#FFFFFF" stroke-width="2"/>' +
        '<circle cx="220" cy="54" r="7" fill="#2DD4BF" stroke="#0B1424" stroke-width="2"/>' +
        '</svg>'
      );
    }
    if (kind === 'table') {
      return (
        '<svg viewBox="0 0 400 160" aria-hidden="true">' +
        '<rect width="400" height="160" fill="#0F172A"/>' +
        '<rect x="48" y="20" width="304" height="120" rx="4" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="2.5"/>' +
        '<line x1="48" y1="80" x2="352" y2="80" stroke="#FFFFFF" stroke-width="1.4"/>' +
        '<line x1="200" y1="16" x2="200" y2="144" stroke="#E2E8F0" stroke-width="4"/>' +
        '<path d="M90 108 Q200 26 306 54" fill="none" stroke="#FDE047" stroke-width="2.8" stroke-dasharray="5 4"/>' +
        '<circle cx="90" cy="108" r="6" fill="#FFFFFF"/>' +
        '<circle cx="306" cy="54" r="7" fill="#E6481E" stroke="#FFFFFF" stroke-width="2"/>' +
        '</svg>'
      );
    }
    if (kind === 'carrom') {
      return (
        '<svg viewBox="0 0 400 160" aria-hidden="true">' +
        '<rect width="400" height="160" fill="#3B2314"/>' +
        '<rect x="116" y="12" width="168" height="136" rx="4" fill="#E8CFA0" stroke="#6B3E26" stroke-width="6"/>' +
        '<circle cx="132" cy="28" r="7" fill="#1E293B"/>' +
        '<circle cx="268" cy="28" r="7" fill="#1E293B"/>' +
        '<circle cx="132" cy="132" r="7" fill="#1E293B"/>' +
        '<circle cx="268" cy="132" r="7" fill="#1E293B"/>' +
        '<circle cx="200" cy="80" r="9" fill="#B91C1C"/>' +
        '<line x1="164" y1="120" x2="262" y2="34" stroke="#0F766E" stroke-width="2.6" stroke-dasharray="5 4"/>' +
        '<circle cx="164" cy="120" r="7" fill="#FFFFFF" stroke="#0B1424" stroke-width="1.5"/>' +
        '</svg>'
      );
    }
    // Default Badminton / Court diagram
    return (
      '<svg viewBox="0 0 400 160" aria-hidden="true">' +
      '<rect width="400" height="160" fill="#0F4C5C"/>' +
      '<rect x="40" y="14" width="320" height="132" fill="#126872" stroke="#FFFFFF" stroke-width="2"/>' +
      '<line x1="200" y1="14" x2="200" y2="146" stroke="#FFFFFF" stroke-width="2"/>' +
      '<line x1="40" y1="80" x2="360" y2="80" stroke="rgba(255,255,255,0.5)" stroke-dasharray="5 4"/>' +
      '<line x1="200" y1="80" x2="288" y2="34" stroke="#FDE047" stroke-width="2.8"/>' +
      '<line x1="200" y1="80" x2="112" y2="122" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="4 4"/>' +
      '<circle cx="200" cy="80" r="8" fill="#E6481E" stroke="#FFFFFF" stroke-width="2"/>' +
      '<circle cx="288" cy="34" r="6" fill="#2DD4BF"/>' +
      '</svg>'
    );
  }

  /* -------------------------------------------------------
     Theme Engine (Dark & Light persisted across all pages)
     ------------------------------------------------------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    writeJSON(KEYS.THEME, theme);
    var toggles = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < toggles.length; i++) {
      var btn = toggles[i];
      var isDark = theme === 'dark';
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      btn.innerHTML = isDark
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg><span>Light</span>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><span>Dark</span>';
    }
  }

  function initTheme() {
    var saved = readJSON(KEYS.THEME, null);
    var theme = saved === 'light' || saved === 'dark' ? saved : 'dark';
    applyTheme(theme);
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-theme-toggle]');
      if (!btn) return;
      var current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* -------------------------------------------------------
     Mobile Drawer Navigation
     ------------------------------------------------------- */
  function initMobileNav() {
    var btn = document.getElementById('mobile-menu-toggle');
    var drawer = document.getElementById('mobile-drawer');
    if (!btn || !drawer) return;
    btn.addEventListener('click', function () {
      var isOpen = drawer.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  /* -------------------------------------------------------
     Sign Up / Sign In / Athlete Profile Modal (localStorage)
     ------------------------------------------------------- */
  function getCurrentUser() {
    return readJSON(KEYS.CURRENT_USER, null);
  }

  function updateAccountButtons() {
    var user = getCurrentUser();
    var btns = document.querySelectorAll('[data-auth-open]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].textContent = user ? user.name.split(' ')[0] : 'Sign Up';
    }
    var greet = document.getElementById('home-user-greeting');
    if (greet) {
      greet.textContent = user
        ? 'Welcome back, ' + user.name + ' (' + user.sport + ' · ' + user.level + ')'
        : 'Track your daily practice, save quiz scores, and build athletic consistency.';
    }
  }

  function ensureAuthModal() {
    if (document.getElementById('ps-auth-modal')) return;
    var wrap = document.createElement('div');
    wrap.id = 'ps-auth-modal';
    wrap.className = 'modal-backdrop';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'ps-auth-title');
    wrap.innerHTML =
      '<div class="modal-card">' +
      '  <div class="modal-head">' +
      '    <div><h2 id="ps-auth-title">Create Athlete Account</h2><div class="meta-line" id="ps-auth-sub">Save your personal PlaySmart profile on this browser.</div></div>' +
      '    <button type="button" class="modal-close" id="ps-auth-close" aria-label="Close">&times;</button>' +
      '  </div>' +
      '  <div id="ps-auth-body"></div>' +
      '</div>';
    document.body.appendChild(wrap);

    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) closeAuthModal();
    });
    document.getElementById('ps-auth-close').addEventListener('click', closeAuthModal);
  }

  function renderAuthContent(mode) {
    var titleEl = document.getElementById('ps-auth-title');
    var subEl = document.getElementById('ps-auth-sub');
    var body = document.getElementById('ps-auth-body');
    var user = getCurrentUser();

    if (user && mode !== 'signup' && mode !== 'signin') {
      var done = readJSON(KEYS.DRILLS, []);
      var best = readJSON(KEYS.QUIZ_BEST, null);
      var hist = readJSON(KEYS.DRILL_HISTORY, []);
      titleEl.textContent = 'Athlete Profile';
      subEl.textContent = 'Signed in locally via browser storage.';
      var recentHTML = hist.slice(0, 3).map(function (item) {
        return (
          '<div class="recent-history-item">' +
          '  <span><strong>' + escapeHTML(item.title) + '</strong> <span class="meta-line">· ' + escapeHTML(item.sport) + '</span></span>' +
          '  <span class="recent-history-meta">' + escapeHTML(formatShortDate(item.completedAt)) + '</span>' +
          '</div>'
        );
      }).join('');
      body.innerHTML =
        '<div style="padding:1rem;border:1px solid var(--border);border-radius:10px;background:var(--bg-canvas);margin-bottom:1rem;">' +
        '  <div style="font-size:1.15rem;font-weight:800;">' + escapeHTML(user.name) + '</div>' +
        '  <div class="meta-line">' + escapeHTML(user.email) + '</div>' +
        '  <div class="meta-line" style="margin-top:0.35rem;">Focus: ' + escapeHTML(user.sport) + ' · ' + escapeHTML(user.level) + '</div>' +
        '</div>' +
        '<div class="grid-2" style="margin-bottom:1rem;">' +
        '  <div class="stat-tile"><div class="stat-label">Drills Done</div><div class="stat-value">' + done.length + '/' + DRILLS.length + '</div></div>' +
        '  <div class="stat-tile"><div class="stat-label">Best Quiz</div><div class="stat-value">' + (best !== null ? best + '%' : '—') + '</div></div>' +
        '</div>' +
        (recentHTML ? '<div style="margin-bottom:1rem;"><div class="meta-line" style="margin-bottom:0.45rem;">Recent Learned Drills</div><div class="recent-history-list">' + recentHTML + '</div></div>' : '') +
        '<button type="button" class="btn btn-secondary" style="width:100%;" id="ps-signout-btn">Sign Out</button>';
      document.getElementById('ps-signout-btn').addEventListener('click', function () {
        localStorage.removeItem(KEYS.CURRENT_USER);
        updateAccountButtons();
        closeAuthModal();
        showToast('Signed out of PlaySmart.');
      });
      return;
    }

    if (mode === 'signin') {
      titleEl.textContent = 'Sign In';
      subEl.textContent = 'Enter your registered email and password.';
      body.innerHTML =
        '<form id="ps-signin-form" novalidate>' +
        '  <div class="form-field"><label for="si-email">Email Address</label><input id="si-email" type="email" required placeholder="athlete@example.com"/></div>' +
        '  <div class="form-field"><label for="si-pass">Password</label><input id="si-pass" type="password" required placeholder="Enter password"/></div>' +
        '  <div id="ps-auth-err"></div>' +
        '  <button type="submit" class="btn btn-primary" style="width:100%;margin-top:0.5rem;">Sign In</button>' +
        '</form>' +
        '<p style="margin:1rem 0 0;font-size:0.86rem;color:var(--text-muted);text-align:center;">New to PlaySmart? <button type="button" id="ps-switch-signup" style="background:none;border:0;color:var(--accent);font-weight:700;padding:0;">Create Account</button></p>';
      document.getElementById('ps-switch-signup').addEventListener('click', function () {
        renderAuthContent('signup');
      });
      document.getElementById('ps-signin-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var email = document.getElementById('si-email').value.trim().toLowerCase();
        var pass = document.getElementById('si-pass').value;
        var users = readJSON(KEYS.USERS, []);
        var found = users.find(function (u) {
          return u.email === email && u.password === pass;
        });
        if (!found) {
          document.getElementById('ps-auth-err').innerHTML = '<div class="form-error">No matching account found. Check email/password or sign up first.</div>';
          return;
        }
        writeJSON(KEYS.CURRENT_USER, { name: found.name, email: found.email, sport: found.sport, level: found.level });
        updateAccountButtons();
        closeAuthModal();
        showToast('Welcome back, ' + found.name + '!');
      });
      return;
    }

    titleEl.textContent = 'Create Athlete Account';
    subEl.textContent = 'Join PlaySmart to personalize your sports training hub.';
    body.innerHTML =
      '<form id="ps-signup-form" novalidate>' +
      '  <div class="form-field"><label for="su-name">Full Name</label><input id="su-name" type="text" required placeholder="e.g. Rohan Sharma"/></div>' +
      '  <div class="form-field"><label for="su-email">Email Address</label><input id="su-email" type="email" required placeholder="rohan@example.com"/></div>' +
      '  <div class="form-field"><label for="su-pass">Password (min 6 characters)</label><input id="su-pass" type="password" required minlength="6" placeholder="Create password"/></div>' +
      '  <div class="grid-2">' +
      '    <div class="form-field"><label for="su-sport">Primary Sport</label><select id="su-sport">' +
      '      <option>Cricket</option><option>Football</option><option>Badminton</option><option>Chess</option><option>Basketball</option><option>Volleyball</option><option>Table Tennis</option><option>Carrom</option>' +
      '    </select></div>' +
      '    <div class="form-field"><label for="su-level">Training Level</label><select id="su-level">' +
      '      <option>Beginner</option><option>Intermediate</option><option>Advanced</option>' +
      '    </select></div>' +
      '  </div>' +
      '  <div id="ps-auth-err"></div>' +
      '  <button type="submit" class="btn btn-primary" style="width:100%;margin-top:0.5rem;">Sign Up</button>' +
      '</form>' +
      '<p style="margin:1rem 0 0;font-size:0.86rem;color:var(--text-muted);text-align:center;">Already registered? <button type="button" id="ps-switch-signin" style="background:none;border:0;color:var(--accent);font-weight:700;padding:0;">Sign In</button></p>';

    document.getElementById('ps-switch-signin').addEventListener('click', function () {
      renderAuthContent('signin');
    });

    document.getElementById('ps-signup-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('su-name').value.trim();
      var email = document.getElementById('su-email').value.trim().toLowerCase();
      var pass = document.getElementById('su-pass').value;
      var sport = document.getElementById('su-sport').value;
      var level = document.getElementById('su-level').value;
      var errEl = document.getElementById('ps-auth-err');

      if (name.length < 2) {
        errEl.innerHTML = '<div class="form-error">Please enter your full name.</div>';
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errEl.innerHTML = '<div class="form-error">Please enter a valid email address.</div>';
        return;
      }
      if (pass.length < 6) {
        errEl.innerHTML = '<div class="form-error">Password must be at least 6 characters long.</div>';
        return;
      }

      var users = readJSON(KEYS.USERS, []);
      var existingIdx = users.findIndex(function (u) {
        return u.email === email;
      });
      var newUser = { name: name, email: email, password: pass, sport: sport, level: level };
      if (existingIdx >= 0) {
        users[existingIdx] = newUser;
      } else {
        users.push(newUser);
      }
      writeJSON(KEYS.USERS, users);
      writeJSON(KEYS.CURRENT_USER, { name: name, email: email, sport: sport, level: level });
      updateAccountButtons();
      closeAuthModal();
      showToast('Account created! Welcome to PlaySmart, ' + name + '.');
    });
  }

  function openAuthModal() {
    ensureAuthModal();
    renderAuthContent(getCurrentUser() ? 'profile' : 'signup');
    document.getElementById('ps-auth-modal').classList.add('open');
  }

  function closeAuthModal() {
    var m = document.getElementById('ps-auth-modal');
    if (m) m.classList.remove('open');
  }

  function initAuth() {
    updateAccountButtons();
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-auth-open]')) {
        openAuthModal();
      }
    });
  }

  /* -------------------------------------------------------
     Scroll-Reveal Observer
     ------------------------------------------------------- */
  function initScrollReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach(function (el) { el.classList.add('visible'); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    els.forEach(function (el) { obs.observe(el); });
  }

  /* -------------------------------------------------------
     Per-Sport Level Tabs (indoor.html & outdoor.html)
     ------------------------------------------------------- */
  function initLevelTabs() {
    document.addEventListener('click', function (e) {
      var tab = e.target.closest('[data-level-tab]');
      if (!tab) return;
      var group = tab.closest('[data-level-group]');
      if (!group) return;
      var target = tab.getAttribute('data-level-tab');
      group.querySelectorAll('[data-level-tab]').forEach(function (b) {
        b.classList.toggle('active', b === tab);
        b.setAttribute('aria-selected', String(b === tab));
      });
      group.querySelectorAll('[data-level-panel]').forEach(function (p) {
        p.classList.toggle('active', p.getAttribute('data-level-panel') === target);
      });
    });

    // Optional sport anchor/filter bar on indoor/outdoor pages
    var pageFilterBtns = document.querySelectorAll('[data-sport-jump]');
    pageFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-sport-jump');
        pageFilterBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        document.querySelectorAll('.sport-guide').forEach(function (card) {
          card.style.display = target === 'all' || card.id === target ? '' : 'none';
        });
      });
    });
  }

  function formatShortDate(iso) {
    try {
      var d = new Date(iso);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) +
        ' · ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return 'Recently';
    }
  }

  function findDrillById(id) {
    for (var i = 0; i < DRILLS.length; i++) {
      if (DRILLS[i].id === id) return DRILLS[i];
    }
    return null;
  }

  function getDrillHistory() {
    var raw = readJSON(KEYS.DRILL_HISTORY, []);
    return Array.isArray(raw) ? raw : [];
  }

  function logDrillToHistory(drill) {
    var history = getDrillHistory();
    history.unshift({
      entryId: 'h-' + Date.now() + '-' + Math.floor(Math.random() * 10000),
      id: drill.id,
      title: drill.title,
      sport: drill.sport,
      category: drill.category,
      level: drill.level,
      duration: drill.duration,
      reps: drill.reps,
      completedAt: new Date().toISOString(),
    });
    if (history.length > 200) history = history.slice(0, 200);
    writeJSON(KEYS.DRILL_HISTORY, history);
  }

  /* -------------------------------------------------------
     Homepage Personal Snapshot Counters + Recent History
     ------------------------------------------------------- */
  function initHomeSnapshot() {
    var doneEl = document.getElementById('snap-drills');
    if (!doneEl) return;
    var done = readJSON(KEYS.DRILLS, []);
    var best = readJSON(KEYS.QUIZ_BEST, null);
    var totalMins = DRILLS.reduce(function (sum, d) {
      return done.indexOf(d.id) >= 0 ? sum + d.duration : sum;
    }, 0);
    var pct = Math.round((done.length / DRILLS.length) * 100);
    doneEl.textContent = done.length + ' / ' + DRILLS.length;
    var minsEl = document.getElementById('snap-mins');
    if (minsEl) minsEl.textContent = totalMins + ' min';
    var pctEl = document.getElementById('snap-pct');
    if (pctEl) pctEl.textContent = pct + '%';
    var quizEl = document.getElementById('snap-quiz');
    if (quizEl) quizEl.textContent = best !== null ? best + '%' : '—';
    var barEl = document.getElementById('snap-bar');
    if (barEl) barEl.style.width = pct + '%';

    var recentWrap = document.getElementById('home-recent-history');
    if (recentWrap) {
      var history = getDrillHistory().slice(0, 4);
      if (!history.length) {
        recentWrap.innerHTML = '<div class="meta-line">No drills logged yet. Complete any drill on the Drills page to start building your history.</div>';
      } else {
        recentWrap.innerHTML = history.map(function (item) {
          return (
            '<div class="recent-history-item">' +
            '  <div><strong>' + escapeHTML(item.title) + '</strong> <span class="meta-line">· ' + escapeHTML(item.sport) + ' · ' + escapeHTML(item.level) + ' · ' + item.duration + ' min</span></div>' +
            '  <div class="recent-history-meta">' + escapeHTML(formatShortDate(item.completedAt)) + '</div>' +
            '</div>'
          );
        }).join('');
      }
    }
  }

  /* -------------------------------------------------------
     Drills Page: Filtering, Progress Tracker & Live Timers
     ------------------------------------------------------- */
  function initDrillsPage() {
    var grid = document.getElementById('drills-grid');
    if (!grid) return;

    var catSelect = document.getElementById('filter-category');
    var sportSelect = document.getElementById('filter-sport');
    var levelSelect = document.getElementById('filter-level');
    var searchInput = document.getElementById('filter-search');
    var activeTimer = { id: null, secs: 0, handle: null };

    // Pre-fill category or sport from URL query params (e.g., drills.html?sport=Cricket)
    var params = new URLSearchParams(window.location.search);
    if (params.get('category') && catSelect) catSelect.value = params.get('category');
    if (params.get('sport') && sportSelect) sportSelect.value = params.get('sport');
    if (params.get('level') && levelSelect) levelSelect.value = params.get('level');

    function updateStats() {
      var done = readJSON(KEYS.DRILLS, []);
      var pct = Math.round((done.length / DRILLS.length) * 100);
      var mins = DRILLS.reduce(function (sum, d) {
        return done.indexOf(d.id) >= 0 ? sum + d.duration : sum;
      }, 0);
      var elCount = document.getElementById('tracker-count');
      var elPct = document.getElementById('tracker-pct');
      var elMins = document.getElementById('tracker-mins');
      var elBar = document.getElementById('tracker-bar');
      if (elCount) elCount.textContent = done.length + ' / ' + DRILLS.length;
      if (elPct) elPct.textContent = pct + '%';
      if (elMins) elMins.textContent = mins + ' min';
      if (elBar) elBar.style.width = pct + '%';
    }

    function formatTime(secs) {
      var m = Math.floor(secs / 60);
      var s = secs % 60;
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    function renderDrills() {
      var done = readJSON(KEYS.DRILLS, []);
      var cat = catSelect ? catSelect.value : 'all';
      var sp = sportSelect ? sportSelect.value : 'all';
      var lv = levelSelect ? levelSelect.value : 'all';
      var q = searchInput ? searchInput.value.trim().toLowerCase() : '';

      var filtered = DRILLS.filter(function (d) {
        if (cat !== 'all' && d.category !== cat) return false;
        if (sp !== 'all' && d.sport !== sp) return false;
        if (lv !== 'all' && d.level !== lv) return false;
        if (q && (d.title + ' ' + d.sport + ' ' + d.focus + ' ' + d.level).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });

      var countNote = document.getElementById('drills-showing');
      if (countNote) countNote.textContent = 'Showing ' + filtered.length + ' of ' + DRILLS.length + ' drills';

      if (!filtered.length) {
        grid.innerHTML = '<div style="grid-column:1/-1;padding:2.5rem;text-align:center;border:1px dashed var(--border-strong);border-radius:12px;background:var(--bg-surface);">No drills match your current filters. Try switching category or clearing search.</div>';
        return;
      }

      grid.innerHTML = filtered.map(function (d) {
        var isDone = done.indexOf(d.id) >= 0;
        var isRunning = activeTimer.id === d.id && activeTimer.handle !== null;
        var timerLabel = activeTimer.id === d.id ? formatTime(activeTimer.secs) : d.duration + ':00';
        return (
          '<article class="drill-card' + (isDone ? ' completed' : '') + '">' +
          '  <div class="drill-card-top">' +
          '    <div>' +
          '      <div class="meta-line">' + escapeHTML(d.sport) + ' · ' + escapeHTML(d.category === 'indoor' ? 'Indoor' : 'Outdoor') + ' · ' + escapeHTML(d.level) + '</div>' +
          '      <h3>' + escapeHTML(d.title) + '</h3>' +
          '    </div>' +
          '    <button type="button" class="drill-check" data-toggle-drill="' + d.id + '" aria-pressed="' + isDone + '">' + (isDone ? '✓ Done' : 'Mark Done') + '</button>' +
          '  </div>' +
          '  <div class="drill-diagram-box">' + getDrillDiagramSVG(d.diagram) + '</div>' +
          '  <div class="drill-card-body">' +
          '    <ol class="drill-steps">' +
          d.steps.map(function (st) { return '<li>' + escapeHTML(st) + '</li>'; }).join('') +
          '    </ol>' +
          '    <div class="drill-meta-row">' +
          '      <span class="tabular">' + escapeHTML(d.reps) + ' · ' + d.duration + ' min</span>' +
          '      <button type="button" class="timer-btn' + (isRunning ? ' running' : '') + '" data-timer-drill="' + d.id + '" data-timer-mins="' + d.duration + '">' + (isRunning ? '⏸ ' : '▶ ') + timerLabel + '</button>' +
          '    </div>' +
          '  </div>' +
          '</article>'
        );
      }).join('');
    }

    grid.addEventListener('click', function (e) {
      var checkBtn = e.target.closest('[data-toggle-drill]');
      if (checkBtn) {
        var id = checkBtn.getAttribute('data-toggle-drill');
        var done = readJSON(KEYS.DRILLS, []);
        var idx = done.indexOf(id);
        var drillObj = findDrillById(id);
        if (idx >= 0) {
          done.splice(idx, 1);
          showToast('Drill unmarked. Past history entry kept.');
        } else {
          done.push(id);
          if (drillObj) logDrillToHistory(drillObj);
          showToast('Great work! Drill added to your learned history.');
        }
        writeJSON(KEYS.DRILLS, done);
        updateStats();
        renderDrills();
        renderHistory();
        return;
      }

      var timerBtn = e.target.closest('[data-timer-drill]');
      if (timerBtn) {
        var tid = timerBtn.getAttribute('data-timer-drill');
        var mins = parseInt(timerBtn.getAttribute('data-timer-mins'), 10) || 15;
        if (activeTimer.id === tid && activeTimer.handle) {
          clearInterval(activeTimer.handle);
          activeTimer.handle = null;
          renderDrills();
        } else {
          if (activeTimer.handle) clearInterval(activeTimer.handle);
          if (activeTimer.id !== tid || activeTimer.secs <= 0) {
            activeTimer.id = tid;
            activeTimer.secs = mins * 60;
          }
          activeTimer.handle = setInterval(function () {
            activeTimer.secs -= 1;
            if (activeTimer.secs <= 0) {
              clearInterval(activeTimer.handle);
              activeTimer.handle = null;
              activeTimer.secs = 0;
              showToast('Drill timer complete! Mark it done to save to history.');
            }
            var liveBtn = grid.querySelector('[data-timer-drill="' + tid + '"]');
            if (liveBtn) {
              liveBtn.textContent = (activeTimer.handle ? '⏸ ' : '▶ ') + formatTime(activeTimer.secs);
            }
          }, 1000);
          renderDrills();
        }
      }
    });

    [catSelect, sportSelect, levelSelect].forEach(function (el) {
      if (el) el.addEventListener('change', renderDrills);
    });
    if (searchInput) searchInput.addEventListener('input', renderDrills);

    // Learned Drills History Log
    var historyBody = document.getElementById('history-table-body');
    var historyFilter = document.getElementById('history-sport-filter');
    var historyCount = document.getElementById('history-count');
    var historyClearBtn = document.getElementById('history-clear-btn');

    function renderHistory() {
      if (!historyBody) return;
      var allHistory = getDrillHistory();
      var sportFilter = historyFilter ? historyFilter.value : 'all';
      var filtered = sportFilter === 'all'
        ? allHistory
        : allHistory.filter(function (h) { return h.sport === sportFilter; });

      var totalSessionsEl = document.getElementById('tracker-sessions');
      if (totalSessionsEl) totalSessionsEl.textContent = String(allHistory.length);

      if (historyCount) {
        var minsLogged = filtered.reduce(function (s, h) { return s + (Number(h.duration) || 0); }, 0);
        historyCount.textContent = filtered.length + (filtered.length === 1 ? ' session' : ' sessions') + ' · ' + minsLogged + ' min logged';
      }

      if (!filtered.length) {
        historyBody.innerHTML = '<tr><td colspan="6" class="history-empty">No learned drills recorded yet' + (sportFilter !== 'all' ? ' for ' + escapeHTML(sportFilter) : '') + '. Mark any drill as Done above to log it with date &amp; time.</td></tr>';
        return;
      }

      historyBody.innerHTML = filtered.map(function (h) {
        return (
          '<tr>' +
          '  <td class="tabular">' + escapeHTML(formatShortDate(h.completedAt)) + '</td>' +
          '  <td><strong>' + escapeHTML(h.sport) + '</strong><div class="meta-line">' + escapeHTML(h.category === 'indoor' ? 'Indoor' : 'Outdoor') + '</div></td>' +
          '  <td>' + escapeHTML(h.title) + '</td>' +
          '  <td>' + escapeHTML(h.level) + '</td>' +
          '  <td class="tabular">' + escapeHTML(h.duration + ' min') + '<div class="meta-line">' + escapeHTML(h.reps) + '</div></td>' +
          '  <td style="text-align:right;"><button type="button" class="history-remove-btn" data-remove-history="' + escapeHTML(h.entryId) + '">Remove</button></td>' +
          '</tr>'
        );
      }).join('');
    }

    if (historyFilter) {
      historyFilter.addEventListener('change', renderHistory);
    }

    if (historyBody) {
      historyBody.addEventListener('click', function (e) {
        var remBtn = e.target.closest('[data-remove-history]');
        if (!remBtn) return;
        var entryId = remBtn.getAttribute('data-remove-history');
        var next = getDrillHistory().filter(function (h) { return h.entryId !== entryId; });
        writeJSON(KEYS.DRILL_HISTORY, next);
        renderHistory();
        showToast('History entry removed.');
      });
    }

    if (historyClearBtn) {
      var confirmClearHistory = false;
      historyClearBtn.addEventListener('click', function () {
        if (!confirmClearHistory) {
          confirmClearHistory = true;
          historyClearBtn.textContent = 'Confirm Clear History';
          setTimeout(function () {
            confirmClearHistory = false;
            historyClearBtn.textContent = 'Clear History';
          }, 4000);
          return;
        }
        writeJSON(KEYS.DRILL_HISTORY, []);
        confirmClearHistory = false;
        historyClearBtn.textContent = 'Clear History';
        renderHistory();
        showToast('Learned drills history cleared.');
      });
    }

    // Inline reset progress confirmation
    var resetBtn = document.getElementById('reset-progress-btn');
    var resetConfirm = document.getElementById('reset-confirm-bar');
    if (resetBtn && resetConfirm) {
      resetBtn.addEventListener('click', function () {
        resetConfirm.style.display = 'inline-flex';
        resetBtn.style.display = 'none';
      });
      document.getElementById('reset-cancel-btn').addEventListener('click', function () {
        resetConfirm.style.display = 'none';
        resetBtn.style.display = '';
      });
      document.getElementById('reset-yes-btn').addEventListener('click', function () {
        writeJSON(KEYS.DRILLS, []);
        writeJSON(KEYS.ROUTINES, []);
        writeJSON(KEYS.DRILL_HISTORY, []);
        resetConfirm.style.display = 'none';
        resetBtn.style.display = '';
        updateStats();
        renderDrills();
        renderRoutines();
        renderHistory();
        showToast('Practice progress and history cleared.');
      });
    }

    // Warm-up & Safety Checklists
    function renderRoutines() {
      var doneR = readJSON(KEYS.ROUTINES, []);
      var wuBox = document.getElementById('warmup-list');
      var sfBox = document.getElementById('safety-list');
      if (wuBox) {
        wuBox.innerHTML = WARMUP_ITEMS.map(function (it) {
          var checked = doneR.indexOf(it.id) >= 0 ? 'checked' : '';
          return '<label class="routine-item"><input type="checkbox" data-routine-id="' + it.id + '" ' + checked + '/><div><h4>' + escapeHTML(it.title) + '</h4><p>' + escapeHTML(it.desc) + '</p></div></label>';
        }).join('');
      }
      if (sfBox) {
        sfBox.innerHTML = SAFETY_ITEMS.map(function (it) {
          var checked = doneR.indexOf(it.id) >= 0 ? 'checked' : '';
          return '<label class="routine-item"><input type="checkbox" data-routine-id="' + it.id + '" ' + checked + '/><div><h4>' + escapeHTML(it.title) + '</h4><p>' + escapeHTML(it.desc) + '</p></div></label>';
        }).join('');
      }
    }

    document.addEventListener('change', function (e) {
      var cb = e.target.closest('[data-routine-id]');
      if (!cb) return;
      var rid = cb.getAttribute('data-routine-id');
      var doneR = readJSON(KEYS.ROUTINES, []);
      if (cb.checked && doneR.indexOf(rid) === -1) doneR.push(rid);
      if (!cb.checked) doneR = doneR.filter(function (x) { return x !== rid; });
      writeJSON(KEYS.ROUTINES, doneR);
    });

    updateStats();
    renderDrills();
    renderRoutines();
    renderHistory();
  }

  /* -------------------------------------------------------
     Interactive Quiz Page
     ------------------------------------------------------- */
  function initQuizPage() {
    var container = document.getElementById('quiz-container');
    if (!container) return;

    var pool = [];
    var idx = 0;
    var score = 0;
    var answered = false;
    var history = [];

    function updateBestBanner() {
      var best = readJSON(KEYS.QUIZ_BEST, null);
      var attempts = readJSON(KEYS.QUIZ_ATTEMPTS, 0);
      var elBest = document.getElementById('quiz-best-score');
      var elAtt = document.getElementById('quiz-attempts-count');
      if (elBest) elBest.textContent = best !== null ? best + '%' : 'Not attempted';
      if (elAtt) elAtt.textContent = String(attempts);
    }

    function renderStart() {
      updateBestBanner();
      container.innerHTML =
        '<div style="text-align:center;">' +
        '  <div class="section-kicker">Test Your Sports IQ</div>' +
        '  <h2 style="margin:0 0 0.6rem;font-size:2rem;font-weight:850;">PlaySmart Interactive Sports Quiz</h2>' +
        '  <p style="margin:0 auto 1.5rem;max-width:52ch;color:var(--text-muted);">Choose a category below to challenge your rules, tactics, warm-up, and sports safety knowledge.</p>' +
        '  <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.65rem;margin-bottom:1.5rem;">' +
        '    <button type="button" class="btn btn-primary" data-quiz-start="all">All Sports (12 Qs)</button>' +
        '    <button type="button" class="btn btn-secondary" data-quiz-start="indoor">Indoor Games (5 Qs)</button>' +
        '    <button type="button" class="btn btn-secondary" data-quiz-start="outdoor">Outdoor Games (4 Qs)</button>' +
        '    <button type="button" class="btn btn-secondary" data-quiz-start="safety">Warm-up & Safety (3 Qs)</button>' +
        '  </div>' +
        '</div>';
    }

    function renderQuestion() {
      var q = pool[idx];
      var pct = Math.round(((idx) / pool.length) * 100);
      var keys = ['A', 'B', 'C', 'D'];
      answered = false;

      container.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.6rem;font-size:0.85rem;color:var(--text-soft);">' +
        '  <span class="tabular"><strong>Question ' + (idx + 1) + '</strong> of ' + pool.length + ' · ' + escapeHTML(q.difficulty) + '</span>' +
        '  <span class="tabular">Score: ' + score + '</span>' +
        '</div>' +
        '<div class="progress-track" style="margin-bottom:1.5rem;"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
        '<h3 style="margin:0 0 1.25rem;font-size:1.35rem;font-weight:800;line-height:1.35;">' + escapeHTML(q.q) + '</h3>' +
        '<div id="quiz-options">' +
        q.options.map(function (opt, i) {
          return '<button type="button" class="quiz-option" data-quiz-pick="' + i + '"><span class="quiz-key">' + keys[i] + '</span><span>' + escapeHTML(opt) + '</span></button>';
        }).join('') +
        '</div>' +
        '<div id="quiz-feedback-area"></div>' +
        '<div style="margin-top:1.35rem;display:flex;justify-content:flex-end;">' +
        '  <button type="button" class="btn btn-primary" id="quiz-next-btn" style="display:none;">' + (idx + 1 === pool.length ? 'See Final Score' : 'Next Question →') + '</button>' +
        '</div>';
    }

    function renderResult() {
      var pct = Math.round((score / pool.length) * 100);
      var prevBest = readJSON(KEYS.QUIZ_BEST, 0);
      if (pct >= prevBest) writeJSON(KEYS.QUIZ_BEST, pct);
      var attempts = readJSON(KEYS.QUIZ_ATTEMPTS, 0) + 1;
      writeJSON(KEYS.QUIZ_ATTEMPTS, attempts);
      updateBestBanner();

      var tier = pct >= 85
        ? 'Coach-Level Mastery! Outstanding command of tactics and safety.'
        : pct >= 60
          ? 'Solid Match Readiness! Review a couple missed cues and you will hit pro consistency.'
          : 'Great Starting Baseline! Explore the Indoor, Outdoor, and Drills pages, then retake for a higher score.';

      container.innerHTML =
        '<div style="text-align:center;">' +
        '  <div class="score-circle">' + pct + '%</div>' +
        '  <h2 style="margin:0;font-size:1.9rem;font-weight:850;">You scored ' + score + ' out of ' + pool.length + '</h2>' +
        '  <p style="margin:0.55rem auto 1.5rem;max-width:52ch;color:var(--text-muted);">' + tier + '</p>' +
        '  <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.75rem;margin-bottom:2rem;">' +
        '    <button type="button" class="btn btn-primary" data-quiz-restart>Retake Quiz</button>' +
        '    <a class="btn btn-secondary" href="drills.html">Practice Drills</a>' +
        '  </div>' +
        '</div>' +
        '<div style="border-top:1px solid var(--border);padding-top:1.25rem;text-align:left;">' +
        '  <h3 style="margin:0 0 0.85rem;font-size:1.1rem;font-weight:800;">Answer Review</h3>' +
        history.map(function (h, i) {
          return (
            '<div style="padding:0.85rem;border:1px solid var(--border);border-radius:8px;margin-bottom:0.65rem;background:var(--bg-canvas);">' +
            '  <div style="font-size:0.85rem;font-weight:800;color:' + (h.ok ? 'var(--teal)' : 'var(--danger)') + ';">' + (h.ok ? '✓ Correct' : '✕ Missed') + ' · Q' + (i + 1) + '</div>' +
            '  <div style="font-weight:700;margin:0.2rem 0;">' + escapeHTML(h.q) + '</div>' +
            '  <div style="font-size:0.88rem;color:var(--text-muted);">' + escapeHTML(h.explain) + '</div>' +
            '</div>'
          );
        }).join('') +
        '</div>';
      showToast('Quiz complete! Score: ' + pct + '%');
    }

    container.addEventListener('click', function (e) {
      var startBtn = e.target.closest('[data-quiz-start]');
      if (startBtn) {
        var topic = startBtn.getAttribute('data-quiz-start');
        pool = topic === 'all'
          ? QUIZ_QUESTIONS.slice()
          : QUIZ_QUESTIONS.filter(function (q) { return q.topic === topic; });
        idx = 0;
        score = 0;
        history = [];
        renderQuestion();
        return;
      }

      if (e.target.closest('[data-quiz-restart]')) {
        renderStart();
        return;
      }

      var pickBtn = e.target.closest('[data-quiz-pick]');
      if (pickBtn && !answered) {
        answered = true;
        var chosen = parseInt(pickBtn.getAttribute('data-quiz-pick'), 10);
        var q = pool[idx];
        var ok = chosen === q.answer;
        if (ok) score += 1;
        history.push({ q: q.q, ok: ok, explain: q.explain });

        container.querySelectorAll('[data-quiz-pick]').forEach(function (b) {
          var i = parseInt(b.getAttribute('data-quiz-pick'), 10);
          b.disabled = true;
          if (i === q.answer) b.classList.add('correct');
          else if (i === chosen) b.classList.add('wrong');
        });

        var fb = document.getElementById('quiz-feedback-area');
        if (fb) {
          fb.innerHTML =
            '<div class="quiz-feedback ' + (ok ? 'good' : 'bad') + '">' +
            '<strong>' + (ok ? '✓ Spot on! ' : '✕ Not quite. ') + '</strong>' + escapeHTML(q.explain) +
            '</div>';
        }
        var nextBtn = document.getElementById('quiz-next-btn');
        if (nextBtn) nextBtn.style.display = 'inline-flex';
        return;
      }

      if (e.target.closest('#quiz-next-btn')) {
        idx += 1;
        if (idx < pool.length) renderQuestion();
        else renderResult();
      }
    });

    renderStart();
  }

  /* -------------------------------------------------------
     Boot Everything Cleanly
     ------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initMobileNav();
    initAuth();
    initScrollReveal();
    initLevelTabs();
    initHomeSnapshot();
    initDrillsPage();
    initQuizPage();
  });
})();
