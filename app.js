"use strict";
/* ============================================================
   Love Saju 2027 (Jeongmi Year) · Hongyeon, the Peach Blossom Oracle (app.js — English)
   - The Manse-ryeok calculation lives in engine.js (verified saju-2027 engine)
   - No hardcoded personal data: input is kept in this browser's localStorage only
   ============================================================ */

/* ============================================================
   0. Payment settings — change only this block when payment changes.
   ------------------------------------------------------------
   · price / originalPrice / discount : amounts shown on screen (USD) — December Limited Offer $1.99 (regular $4.99, -$3.00)
   · promoLabel / promoPeriod : limited-offer badge and period line
   · links.gumroad : the Gumroad product page where a buyer gets an Unlock Code
   · unlockCodes  : codes that unlock chapters 2–10 (spaces ignored, case-insensitive)
   ============================================================ */
const PAYMENT_CONFIG = {
  price: 1.99,
  originalPrice: 4.99,
  discount: 3.00,
  promoLabel: 'December Limited Offer',
  promoPeriod: 'Only $1.99 until December 31 · Regular $4.99 from January 1',
  productName: "2027 Korean Love Saju 'Hongyeon' — Full 10-Chapter Reading",
  links: {
    gumroad: 'https://flady.gumroad.com/l/love-saju-hongyeon-2027-en'
  },
  unlockCodes: ['HONGYEONEN27']
};

/* ============================================================
   1. Shared helpers
   ============================================================ */
const $ = id => document.getElementById(id);
function ss(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
function gs(k, d){ try{ const v = localStorage.getItem(k); return v === null ? d : v; }catch(e){ return d; } }
function esc(s){
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function usd(n){ return '$' + Number(n).toFixed(2); }
function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
const MONTH = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function mName(label){ return MONTH[label] || (label + ''); }
function mLabel(x){ return mName(x.label); }
function joinMonths(rows){ return rows.map(x => mLabel(x)).join(' · '); }
function dateStr(td){ return MONTH[td.m] + ' ' + td.d; }

/* Peach Blossom (桃花煞) · Red Charm (紅艶煞) — from the day/year branch samhap */
function dohwaOf(b){
  if([8, 0, 4].indexOf(b) >= 0) return 9;   // 申子辰 → 酉
  if([2, 6, 10].indexOf(b) >= 0) return 3;  // 寅午戌 → 卯
  if([11, 3, 7].indexOf(b) >= 0) return 0;  // 亥卯未 → 子
  return 6;                                 // 巳酉丑 → 午
}
const HONGYEOM = [6, 6, 2, 7, 4, 4, 10, 9, 0, 8]; // 甲午 乙午 丙寅 丁未 戊辰 己辰 庚戌 辛酉 壬子 癸申
const DOHWA_BRANCH = [0, 3, 6, 9];                 // 子午卯酉 = Peach Blossom branches

/* ============================================================
   2. Love Saju content tables (English)
   ============================================================ */
const TG_GROUP = { 비견:'비겁', 겁재:'비겁', 식신:'식상', 상관:'식상', 정재:'재성', 편재:'재성', 정관:'관성', 편관:'관성', 정인:'인성', 편인:'인성' };
const SIPSIN_H = { 정관:'正官', 편관:'偏官', 정재:'正財', 편재:'偏財', 식신:'食神', 상관:'傷官', 비견:'比肩', 겁재:'劫財', 정인:'正印', 편인:'偏印' };
const SIPSIN_EN = { 정관:'Direct Officer', 편관:'Seven Killings', 정재:'Direct Wealth', 편재:'Indirect Wealth', 식신:'Eating God', 상관:'Hurting Officer', 비견:'Friend', 겁재:'Rob Wealth', 정인:'Direct Resource', 편인:'Indirect Resource' };
function tgName(t){ return SIPSIN_EN[t] || t; }

/* --- Day Stem (日干), 10 kinds — how you love --- */
const STEM_LOVE = [
 { img:'Tall Tree', kw:'Direct · Responsible',
   style:"Like a tall tree that grows straight, you don't hide it when you like someone — you go straight for them. You want to protect and guide your person in your own way.",
   charm:"Like a tall tree, your presence is clear, and you stand out naturally even in a crowd.",
   lack:"You only relax when you are setting the direction and leading. If the other person doesn't move your way, your pride gets hurt first — “Do they like me less?”",
   pattern:"You try to grow your partner in a good direction until you are exhausted, then swallow the hurt and hand down a verdict instead of talking. “Fine, whatever” — and then your heart closes. That is the loop.",
   want:"Someone who builds the direction with you, and who lets you lean on them without it feeling like a burden when you are at your weakest.",
   quote:"Someone who likes you even when you are not leading — you are allowed to wait for that person." },
 { img:'Vine & Blossom', kw:'Delicate · Adaptable',
   style:"You wind around your partner naturally, like a vine. Your sensitivity to the mood makes people say early on, “We just click.”",
   charm:"A soft, flexible way of speaking — and a sense that reads the other person's mood before they say a word.",
   lack:"You are bad at saying no, so you bend to fit your partner until you lose what you want. You drift away quietly without ever saying what hurt, and they never know why you cooled.",
   pattern:"The more you like someone, the more you watch their reactions; one vague reply and your thoughts spiral alone. “It's fine,” you say, and your heart closes. That is the loop.",
   want:"Someone who listens without complaint when you say what you want, and who tells you plainly instead of leaving things vague.",
   quote:"Your “it's fine” isn't love, it's habit. This time, say what you actually want." },
 { img:'Sun', kw:'Passion · Expression',
   style:"Your feelings are big and your expression is bright. When you like someone, the whole world can tell.",
   charm:"A presence that lights up a room; the moment you smile brightly, people are drawn in.",
   lack:"You pour out all your passion at once, then get hurt quickly if it doesn't come back at the same temperature. Seeing a partner lose interest makes you afraid you will cool down too.",
   pattern:"You start as hot as the sun, then get anxious over every small cooling signal and start checking where things stand. The unspoken demand — “you should be happiest when you're with me” — is where fights grow.",
   want:"Someone who takes your passion with a smile, and who quietly stays by your side on the days you are drained and low.",
   quote:"Even the sun has a time to set. You're not cooling — you're resting." },
 { img:'Candle', kw:'Focus · Depth',
   style:"Quiet but burning long for one person. You are silent until your heart opens, but once someone is inside, that flame rarely goes out.",
   charm:"Subtly deep eyes, and an intuition that reads what the other person is feeling.",
   lack:"The more you like someone, the more doubt and jealousy shake you. You want to check “how much do you like me?”, so you push people away as a test — and tire them out.",
   pattern:"When anxious, you write long late-night messages or suddenly pull back to test them. Then you confirm your own suspicions alone and let the misunderstanding harden.",
   want:"Someone who shows “I'm right here” every day with consistent actions rather than words — and reassures you when you ask directly.",
   quote:"A candle doesn't go out because it fears the wind. You just have to cup your hand around the flame." },
 { img:'Mountain', kw:'Steady · Protective',
   style:"Solid and protective like a mountain. You are slow to express, but once you hold someone, you hold them for a long time.",
   charm:"A trust-inspiring steadiness — you feel safe when you are beside them.",
   lack:"You show love only by protecting and holding back words. It can look like indifference, and you endure hurt for so long that you close your heart all at once.",
   pattern:"You can't keep pace with a partner who starts to change, so when change begins you panic alone and grip tighter. They feel suffocated, and you often don't realize that is what your love is doing.",
   want:"Someone who isn't frustrated by your slow expression, and who reassures you and adapts together when things change.",
   quote:"Loving like a mountain is exhausting. You are allowed to lean, too." },
 { img:'Field', kw:'Care · Realism',
   style:"Like rich soil, you look after your partner and take care of real things. In love, care and practicality show first.",
   charm:"Detailed thoughtfulness and practical sense — a warmth that takes care of daily life too.",
   lack:"You adjust to your partner until you lose what you really want. You don't say what hurts, you pile it up inside, and one day your affection just goes cold.",
   pattern:"“They should know by now,” you think, hoping to be appreciated — but they don't realize it was hurt. That mismatch leaves a wound to your pride, again and again.",
   want:"Someone who doesn't blame you for not saying it, and who asks, “What is it that you want?”",
   quote:"A field grows everything, yet no one ever thought to tend to you." },
 { img:'Blade', kw:'Decisive · Frank',
   style:"Quick to decide and blunt, like a tempered blade. If you like it, it's yes; if you don't, it's no — your heart isn't hard to read.",
   charm:"A refreshing boldness — a clear attitude that pulls people in.",
   lack:"You don't notice that blunt words leave wounds in the other person, and you are clumsy with feelings. When your heart is hurt, you end things on the spot without a word of explanation.",
   pattern:"When something hurts you, you cut the relationship off right away or say “let's end this.” Going cold when angry is the loop.",
   want:"Someone who isn't afraid of your directness, who will honestly say “that stung” — and who shows you they won't leave.",
   quote:"A blade isn't for cutting wounds into people. It's for guarding your heart." },
 { img:'Jewel', kw:'Refined · Standards',
   style:"Precise with a fine eye. You study people in detail, and with high standards it takes you a while to be won over.",
   charm:"A polished air and sharp observation — the delicacy to notice small things.",
   lack:"Your standards are high, so small flaws stay with you. You feel hurt that no one attends to your sensitive heart, yet saying it out loud is hard.",
   pattern:"You grade relationships alone in your head, then decide “this isn't right” and cool off. They end up never knowing why.",
   want:"Someone who doesn't call your sensitivity excessive, and who can hold your feelings safely as you let them out slowly.",
   quote:"A jewel isn't flawless — it's what turns flaws into light." },
 { img:'Ocean', kw:'Depth · Openness',
   style:"Wide in view and generous, like the open sea. You rarely show your feelings, so even people who have known you long don't fully know you.",
   charm:"A deep atmosphere — an intelligent, unhurried way of speaking.",
   lack:"You keep your inner world hidden, so emotion pools up. After giving everything to everyone, you suddenly slip away into a deep dive — no contact, distance.",
   pattern:"“They should understand,” you hold it in, and at some point quietly close your heart. They never notice the moment it happened. That is the loop.",
   want:"Someone unhurried who doesn't rush your silence, and who can listen fully when you are ready to speak.",
   quote:"The sea doesn't overflow — it deepens. This time, don't drift away. Say it." },
 { img:'Dew & Rain', kw:'Empathy · Sensitivity',
   style:"Fine like dew, and the first to read the other person's feelings. You have a tenderness that notices what someone needs before they say it.",
   charm:"A quiet empathy — people feel at ease when they are with you.",
   lack:"You think a lot and decisions waver. When anxious, you want reassurance so your messages grow long, and the more tired they get, the more anxious you become.",
   pattern:"One ambiguous signal and you spend the night decoding it, then text to be reassured; when they get tired, you blame yourself and curl up smaller.",
   want:"Someone who also shows certainty in words, and who answers your anxiety with a slow “I'm here” instead of irritation.",
   quote:"Even after the heaviest rain, the ground firms again. Anxiety passes the same way." }
];

/* --- Day Branch (日支), 12 kinds — the seat of love --- */
const BRANCH_LOVE = [
 { sub:'Water of the Deep Night', charm:"Ja is one of the Peach Blossom branches (Ja, O, Myo, Yu) — a subtle, seductive charm that draws people through atmosphere rather than words.",
   lack:"Once your heart is blocked, it is hard for you to speak, and at night you chew on thoughts alone.",
   pattern:"You spend the night guessing what they are thinking, then drift quietly away without ever saying it. Again and again." },
 { sub:'A Winter Field', charm:"Chuk Earth's charm is steady diligence — once you decide, you go long.",
   lack:"Slow to follow change; you end up waiting for the other person to open up and come to you first.",
   pattern:"Even when you like someone, you can't show it — they see you as a friend and give their heart to someone else." },
 { sub:'A Tree in Early Spring', charm:"In Wood has the charm of a leader who approaches first and leads the relationship.",
   lack:"Impatience pushes you to drag the relationship forward too fast.",
   pattern:"You fall hard at the start; when they can't keep your pace, you get hurt and push them." },
 { sub:'A Spring Blossom', charm:"Myo Wood is the icon of the Peach Blossom branch — a lovely, sweet charm that sets hearts fluttering.",
   lack:"Your emotions swing widely, so you can't stand the moment the thrill fades and get anxious at small changes in them.",
   pattern:"You live on gifts, texts, and butterflies; when it becomes routine, you fret, “Do they like me less?”" },
 { sub:'Damp Spring Soil', charm:"Jin Earth's charm is an embrace that makes people comfortable beside you.",
   lack:"You think too much and delay conclusions; trying to check their heart only makes things muddier.",
   pattern:"You like them but hesitate to speak, and someone else approaches first." },
 { sub:'Early Summer Fire', charm:"Sa Fire is a hot, quick spark — when you like someone, you go straight for them.",
   lack:"When feelings rise, words run ahead, and a lukewarm reaction from them makes you anxious at once.",
   pattern:"You pour everything in; if they don't match it, you say “my feelings are gone” and abruptly end it." },
 { sub:'The Midday Sun', charm:"O Fire is a Peach Blossom branch — a brilliant presence that commands attention, and you can't hide a crush.",
   lack:"You want to be acknowledged, so you can't bear their indifference, and emotion spills out first.",
   pattern:"You rush a clear confession; if they can't match your speed, you think “why not me?” and the feelings swell." },
 { sub:'Dry Late-Summer Earth', charm:"Mi Earth's charm is gentle and considerate — people feel comfortable around you.",
   lack:"Slow to decide, you hold things in so long that they can't tell how far your real feelings go.",
   pattern:"You pile up hurt and finally close your heart over some small thing." },
 { sub:'Early Autumn Metal', charm:"Sin Metal judges fast and decides boldly — your honesty is refreshing.",
   lack:"Sharp words need softening; when emotion runs ahead, bluntness leaves a wound.",
   pattern:"The moment you spot a flaw in them, you can't hold back and say it. They tire, and you do too." },
 { sub:'Autumn Jewel', charm:"Yu Metal is a Peach Blossom branch — precise, polished taste; your high standards read as elegance.",
   lack:"Chasing perfection, you start scoring people, and a tiny flaw stays with you for a long time.",
   pattern:"When they seem to fall short of your standard, you close your heart quietly, without explanation." },
 { sub:'Dry Autumn Earth', charm:"Sul Earth's charm is responsibility and loyalty — once you decide, you keep it to the end.",
   lack:"Stubbornness makes it hard to accept the other's pace and way.",
   pattern:"You push your way as right until they tire and leave. Again." },
 { sub:'Winter Sea', charm:"Hae Water has wide openness and rich imagination — mysterious and magnetic to others.",
   lack:"You blur boundaries, get swept up in emotion, and lose the line between you and them.",
   pattern:"You try to understand them completely while ignoring your own hurt, and it bursts out later." }
];

/* --- Element lack / excess — the grain of your love --- */
const OHAENG_LOVE = [
 { lack:"Wood is empty in you — the seed to start a new relationship is weak. You wait for the other person to come to you first, and even when you care, “texting first” is unusually hard.",
   over:"Wood overflows — drive and stubbornness go too far. You try to steer the relationship, and get frustrated when they don't follow." },
 { lack:"Fire is empty in you — the temperature to express feelings runs low. Even when you like someone it doesn't show, and they wonder, “Does this person like me?”",
   over:"Fire overflows — passion overheats. Your moods swing high and low, and they may tire from the heat." },
 { lack:"Earth is empty in you — the roots of a relationship are shallow. When things shake, you have nothing to hold on to and grow anxious, needing reassurance.",
   over:"Earth overflows — you want stability too much. You fear change and excitement, and may try to keep the other person inside your walls." },
 { lack:"Metal is empty in you — the line to cut and refuse is weak. You can't end a mismatched relationship and drag it out.",
   over:"Metal overflows — your standards and edges are too sharp. Tiny flaws catch your eye, the criticism gets long, and they get hurt." },
 { lack:"Water is empty in you — emotional flow and ease are short. Once your mind is blocked, thoughts circle and harden.",
   over:"Water overflows — you think too much and emotion pools. Checking and doubting repeat, and closing your inner world tires them." }
];

/* --- Luck opens (element to fill) --- */
const LOVE_LUCK = [
 { el:'Wood', color:'Teal · Leaf green · Mint', num:'3 · 8', dir:'East', place:'Parks · walking paths · plant-filled cafés', act:'Say yes first to gatherings where new people will be', date:'A fresh daytime walk in the park together; botanical garden or book café' },
 { el:'Fire', color:'Red · Orange · Pink', num:'2 · 7', dir:'South', place:'Sunny terraces · places with a view · live venues', act:'Express your feelings first — in words or a message', date:'Sunset spots at dusk; a restaurant with lovely lighting or a live bar' },
 { el:'Earth', color:'Yellow · Beige · Camel', num:'5 · 10', dir:'Center (your neighborhood, near home)', place:'Your regular spot · quiet omakase · traditional tea house', act:'Keep the time you promised and the small routines', date:'A tour of favorite neighborhood spots; ceramics or baking class' },
 { el:'Metal', color:'White · Silver · Grey', num:'4 · 9', dir:'West', place:'Art museum · gallery · sleek restaurant', act:'Tidy what you have put off and refuse what should be refused', date:'Museum or gallery date; a clean fine-dining lunch' },
 { el:'Water', color:'Black · Navy · Deep blue', num:'1 · 6', dir:'North', place:'Riverside · quiet café · night walk routes', act:'Let thoughts flow away before sleep and reach out at ease', date:'A night riverside walk; a quiet café' }
];
const EL_COL = ['#8fd3ae', '#ff6b81', '#e2b56c', '#d3d8d2', '#7fb0e0'];

/* --- 2027 Jeongmi year: the 丁 (Jeong Fire) stem by Ten God --- */
const TG_YEAR_LOVE = {
 정관:"A year of official ties and responsible love. Relationships that can be given a name are favoured over flings — introductions, matchmaking, and formal gatherings start them, and it is a good year to make a relationship official (meeting friends, promises, wedding talk).",
 편관:"A year when intense, electrifying attractions and push-and-pull relationships come easily. Watch out for tense situations like one-sided love or triangles, and look at their attitude rather than their texting patterns.",
 정재:"A year when realistic, stable connections arrive. Good for relationships built on marriage, living together, and shared daily life — a good year to meet someone who lasts through introductions or work.",
 편재:"A year when exciting connections arrive in unexpected places. Light, fun meetings multiply, but check their sincerity with time before getting serious.",
 식신:"A year of easy, pleasurable romance. Someone to share good food, hobbies, and travel with grows close naturally, and the relationship ripens softly without rushing.",
 상관:"A year when expression is rich — confessions, messages, and grand gestures are lively. But when emotion runs ahead and words sharpen, the relationship can be wounded; soften the criticism.",
 비견:"A year of comfortable lovers like friends and colleagues, or old ties growing close again. As your pride grows, watch for rivals and misunderstandings.",
 겁재:"Connections form where people gather — and at the same time rivals and triangles are possible. A friend's introduction is good, but take a relationship from a crowded party bar slowly.",
 정인:"A year of comfort and trust building, and old ties deepening. Calm connections through introductions or acquaintances suit better than dramatic plots, and it is good for settling a relationship.",
 편인:"A year when intuition sharpens and subtle first-sight attractions or secretive connections stir the heart. But thoughts run ahead and you close your heart easily — choose confirming conversation over suspicion."
};

/* --- 2027 branch 未 (Mi Earth) as it enters your day stem --- */
const WIT_TG_LOVE = {
 정관:'a seat that gives the relationship a name and takes responsibility', 편관:'a seat that shakes and tests the relationship',
 정재:'a seat that settles love into real life', 편재:'a seat where new connections brush past',
 식신:'a seat that grows pleasure and comfort', 상관:'a seat where expression and confession burst out',
 비견:'a seat where someone like you stands beside you', 겁재:'a seat where rivals and triangles brush past',
 정인:'a seat that gives old ties and rest', 편인:'a seat where intuition and secrets linger'
};

/* --- Monthly Ten God tone / action / caution --- */
const TG_MONTH_LOVE = {
 정관:'A month when formal meetings and promises gain weight', 편관:'A month when push-and-pull tension and electric attraction brush past',
 정재:'A month when meetings with realistic terms and stability arrive', 편재:'A month when excitement brushes past in unexpected places',
 식신:'A month that suits easy, pleasurable dates', 상관:'A month when expression and confessions burst out — and slips of the tongue need care',
 비견:'A month when friend-like ease and pride rise together', 겁재:'A month when people gather and rivals or triangles may brush past',
 정인:'A month when old ties, introductions, and trust deepen', 편인:'A month when intuition sharpens and secretive attraction arrives'
};
const TG_MONTH_ACTION = {
 정관:'Go to introductions and formal gatherings; if you are seeing someone, make it a little more official.',
 편관:'Watch their attitude rather than playing games, and postpone late-night texting when feelings get urgent.',
 정재:'Talk concretely about shared money and time.',
 편재:'Visit new places, but don\u2019t give your whole heart on the first meeting.',
 식신:'A good month to make pleasant plans — good food, hobbies, walks.',
 상관:'Express what you feel, but soften your criticism.',
 비견:'Widen your connections comfortably among friends and colleagues.',
 겁재:'Focus on one person rather than a crowded night of drinks.',
 정인:'Send a hello to an old tie first, and accept an introduction.',
 편인:'Organize your thoughts alone; write down intuition but don\u2019t treat guesses as facts.'
};
const TG_WARN = {
 정관:'Don\u2019t hold up rigid standards without flexibility.', 편관:'Burnout, lack of sleep, late-night emotional texting.',
 정재:'Leaky spending and conversations that only weigh conditions.', 편재:'Impulse buying, greed, and speeding up a light fling.',
 식신:'Slacking off and breaking promises.', 상관:'Slips of the tongue and emotional arguments.',
 비견:'Stubbornness and rivalry.', 겁재:'Money deals, co-signing, triangles.',
 정인:'Putting off decisions and not expressing enough.', 편인:'Doubt and isolation; jumping to conclusions.'
};

/* --- Advice by the relation between the month branch and your day branch --- */
const MONTH_BRANCH_ADVICE = {
 육합:'Your day branch forms a Six Harmony with the month — a month when connections are drawn in precisely. Introductions, confessions, and moving the relationship forward gain strength.',
 삼합:'Your day branch forms a Three Harmony with the month — a month when people heading the same way gather. Setting plans together deepens the relationship.',
 동일:'The month repeats your day branch — your stubbornness and conviction grow stronger. Comfortable, but listen to their opinion one more time.',
 충:'Your day branch is in Clash with the month — unexpected variables and changes are likely. Postpone impulsive confessions, arguments, and break-up declarations by a day.',
 형:'Your day branch is in Punishment with the month — tension and nagging rise easily between close ones. Set a line for your words and avoid pride fights.',
 파:'Your day branch is in Break with the month — small promises slip easily. Double-check meeting times and texting plans.',
 해:'Your day branch is in Harm with the month — misunderstandings and rumours arise easily. Meet face to face instead of guessing.',
 무난:'No friction with your day branch — a quiet month. Keep your pace and treasure small meetings.'
};

/* --- Destined partner — profile by element (Chapter 4) --- */
const PARTNER_EL = [
 { el:'Wood', personality:"Growth-oriented and a planner, drawing the future together with you. They show up with actions rather than words, and hold people for a long time.",
   personality2:"When they want something they learn it, get certified, and write next year's plan in a notebook. They have strong opinions, but rather than arguing they prove it by quietly getting it done. They know many people, but only one or two ever get inside their heart.",
   strength:"The power to point you back to your direction when you wobble", weakness:"They stick to their own pace, so they notice late when you are worn out.",
   jobs:"Planning · Education · Publishing · Content · Startups · Environment / plants",
   jobsDetail:"More specifically: a planner, teacher, instructor, book editor, content writer, startup operator, or landscape gardener — “growing and making” work, likely at team-lead level. They turn what they learn straight into credentials and a portfolio.",
   first:"Tall, or straight-postured, with clear eyes — a “upright” impression",
   route:"Places where you learn together, like school, work, a study group — or a walking path or book club",
   meetPlace:"A weekend study room or book club, a classroom, a walking path near the office, or the same riverside or park route you both walk.",
   firstContact:"Leaning over the same book and saying “this part is good,” or falling into step beside you on a walk — that is the moment.",
   age:"Around your age, or a year or two older", ageDetail:"A year or two older, or the same age but with the feel of being a year ahead.",
   point:"the sense of growing together — “Can I picture a year from now with this person?”" },
 { el:'Fire', personality:"Clear in expression and bright in a room. They don't hide a crush and approach actively.",
   personality2:"Their mood is written on their face, so when they like you it shows completely. Once a date is set they are excited ahead of time, picking the place and menu in advance, and when you respond they give it back several times over. Unresponsive, lukewarm reactions deflate them fast.",
   strength:"The power to lift the room and raise your mood", weakness:"When angry, words run ahead; they get over it in no time and smile again, but their words stay with you for a long time.",
   jobs:"PR · Marketing · Broadcast · Art · Beauty · F&B · Sales",
   jobsDetail:"More specifically: marketing, PR, producer or announcer, beauty, food and beverage store management, sales — work facing people directly, or stage and event planning. They come most alive talking in front of a crowd.",
   first:"A bright face whose eyes curve when smiling, colourful clothes",
   route:"Gatherings, events, live venues, social media — anywhere people and heat come together",
   meetPlace:"Venues, gallery openings, club meetups, busy cafés, festivals or one-day classes — places where energy gathers.",
   firstContact:"They are the one who greets you brightly first and starts talking when there is something to laugh about. “Shall we take a photo together?” works well too.",
   age:"Around your age, or younger", ageDetail:"Same age or a year or two younger, but self-possessed rather than shy.",
   point:"the temperature of expression — do I smile more when I am with them?" },
 { el:'Earth', personality:"Steady and responsible. Their expression may not be flashy, but they keep promises and stay beside you.",
   personality2:"They show love by keeping promises rather than making speeches. Their feelings are quiet, so you wonder “are they indifferent?” — until the day you are sick and they silently arrive with porridge and medicine. They bring up home, family, and money as comfortably as small talk.",
   strength:"The steadiness to hold the ground even when things shake", weakness:"They fear change, so when you want to move first they follow a beat late.",
   jobs:"Real estate · Construction · Health · Administration · Finance · Food service · Agriculture",
   jobsDetail:"More specifically: real estate, construction, medical clinic or Korean medicine clinic, civil service, accounting or finance, franchise dining, agriculture, or chef — work where you settle in one place and build up. They grow their career deep in one spot.",
   first:"A calm, trustworthy gaze, neatly worn clothes",
   route:"Introductions, matchmaking, friends and family set-ups, the neighbourhood and workplace they have known for years",
   meetPlace:"A set-up by family or friends, a neighbourhood regular restaurant or café, a long-time workplace or club.",
   firstContact:"At a set-up they smile awkwardly and break the ice with a small question like “Have you eaten?” If you set the next date concretely, their heart opens.",
   age:"Around your age, or 3–5 years older", ageDetail:"Often 3–5 years older, with more of life's weather in them than their age suggests.",
   point:"the grain of stability — do you feel at ease, and do plans hold?" },
 { el:'Metal', personality:"Decisive and clean-cut. Frank, with clear principles, and once they give their heart they guard it with loyalty.",
   personality2:"They have standards for everything but don't force them on others. They finish their own work cleanly and almost never miss a promised time. Their emotional expression is brief and firm so they can look cold, yet they remember your matters for a long time and take care of them.",
   strength:"The decisiveness and responsibility that tidy up work and life", weakness:"Their words are firm, so when hurt they sometimes say “never mind” and draw a line.",
   jobs:"Finance · Law · Medicine · IT · Engineering · Civil service · Quality control",
   jobsDetail:"More specifically: finance, lawyer or legal affairs, doctor or nurse, IT developer, engineer, civil servant, quality control, or auditing — work where accuracy is life. Qualifications and career build into trust.",
   first:"A neat style, a sharp impression, a clear voice",
   route:"Work, projects, qualifications, professional groups — or an introduction from someone who says “you two would fit”",
   meetPlace:"Work meetings, projects, certification study groups, introductions by acquaintances, a sleek lounge or a café near offices.",
   firstContact:"They start with work talk and finish it precisely. When they say “Here's how you handle that” and give cause and solution together, the conversation begins.",
   age:"Around your age, or 1–4 years apart", ageDetail:"Same age to four years apart; their career catches your eye before their age does.",
   point:"the grain of trust — do their words and actions match?" },
 { el:'Water', personality:"Wise and unhurried. They read feelings deeply and make the atmosphere comfortable without saying much.",
   personality2:"They speak little but open up when the conversation deepens. They listen to the end and tell their jokes low and quiet. They love unplanned trips, the night sea, and quiet exhibitions, and always keep time for themselves.",
   strength:"The ease that accepts your feelings without rushing them", weakness:"They rarely say what is inside, so when you ask “what are you thinking?” you hear it much later.",
   jobs:"Planning · Research · Counselling · Psychology · Trade · Distribution · Music · Travel / water-related",
   jobsDetail:"More specifically: planning, research, counsellor or psychology, trade or distribution, music or photography, travel, food and beverage development — work that reads people's hearts and currents. Remote or freelance work that protects their own hours suits them too.",
   first:"Quiet, deep eyes, something mysterious in the air",
   route:"Travel, cafés, exhibitions, night walks — or online communities and long conversations",
   meetPlace:"Travel destinations, exhibitions, book cafés, night walk routes, or an online community that leads to a quiet café in person.",
   firstContact:"Someone who creates “a silence that isn't awkward” rather than a clever line. They wait until you speak.",
   age:"Around your age, 1–3 years older or younger", ageDetail:"Same age or within three years either way; the age gap doesn't feel large.",
   point:"the grain of conversation — is silence comfortable, and does the talk linger after it ends?" }
];
const PARTNER_STEM = [
 'Gap Wood — like a tall tree, clear in direction; once their heart is set, they stay beside you for a long time.',
 'Eul Wood — delicate and soft, yet firm inside.',
 'Byeong Fire — bright as the sun and clear in expression; being near them gives you energy.',
 'Jeong Fire — quiet like a candle, yet burning deeply for one person.',
 'Mu Earth — like a great mountain, steady and responsible, holding their ground.',
 'Gi Earth — like a field, practical and deeply considerate of you.',
 'Gyeong Metal — like a blade, quick to decide, frank, and loyal.',
 'Sin Metal — like a jewel, polished and fine; high standards, and once decided, deep.',
 'Im Water — like the open sea, wide in view and generous in embracing you.',
 'Gye Water — like dew, delicate, and the first to read your heart.'
];

/* --- Destined partner appearance — by element (0 Wood 1 Fire 2 Earth 3 Metal 4 Water) --- */
const PARTNER_LOOK = [
 { tag:'Tree of Spring', vibe:'upright and clear', tagHeight:'Taller than average', tagBuild:'Slim · straight back', tagVoice:'Clear and measured', tagScent:'Green · soap · citrus', tagWear:'Teal · leaf green · shirts and knits',
   face:"The face is oval and slightly long, with a smooth jawline. The brows are long and defined, and the eyes are narrow and long rather than wide — eyes that smile softly, with clear pupils, so the first thing people say on meeting them is “upright and clean.” The forehead is openly revealed, and the skin has vitality, so they look fresh even with light makeup.",
   body:"They are about 3–5 cm taller than average, or if not tall, their straight waist and back make them look tall. They don't gain weight easily, with long limbs and long fingers. Their walk is brisk and open, and even sitting their back stays straight — just their posture says “raised well.”",
   voice:"The voice is clear and a little high, speaking evenly to the end. No filler in their speech gives the impression “this person's words can be trusted.” When smiling, their eyes crease first; they laugh out loud and freely, then turn serious again — that switch is the charm.",
   speak:"“So the bottom line is this” — putting the point first is this person's charm.",
   style:"They enjoy natural colours like teal, leaf green, and beige, and wear shirts and knits neatly. Good cotton or linen shirts, a leather-strap watch, and a clean scent like unscented, grass, or soap. They keep nails and shoes neat too.",
   signature:"A clear forehead, long brows, and a straight back.",
   signature2:"Just seeing them walk from afar, their posture and brisk step make you notice — “that person.” The way their hair falls naturally stays in your memory too.",
   spot:['From a distance, their straight posture and quick step stand out first.', 'Teal, leaf green, or beige clothes with a natural-material bag or shirt as the accent.', 'A faint grass-and-soap scent lingers, and a leather-strap watch on the wrist catches your eye often.'] },
 { tag:'Midday Fire', vibe:'radiant and vivid', tagHeight:'Medium to tall', tagBuild:'Open shoulders · toned', tagVoice:'Warm and rhythmic', tagScent:'Citrus · sweet musk', tagWear:'Coral · orange · white · statement accessories',
   face:"The face is round, or a “glowing” face with clear forehead and cheekbones. The eyes are large and distinct, with double lids, or they crinkle wide when smiling. The skin has a warm peach tone and the corners of the mouth turn up, so they look like they are smiling even at rest. Their expression shows everything — their mood is written right on their face.",
   body:"Their body temperature runs high so hands and feet are warm; they are medium to tall with open shoulders. They are active, with toned legs and a quick, light step. When they turn toward someone their whole body turns — with someone they are interested in, their body moves first.",
   voice:"The voice has force and warmth with a lively rhythm. Their hands and expressions move as they talk, so there is never a dull moment. Their laughing face is bright and their laugh is loud — you can recognise them by the sound alone.",
   speak:"Vivid exclamations like “seriously” and “totally” mix in. When they feel good their voice goes up a tone and lifts everyone listening.",
   style:"They enjoy colours that flatter the skin — red, orange, coral, white. Their outfit has an accent, or they make sure to wear one accessory, watch, or perfume. The scent is sweet fruit, citrus, or musk, and their hair has shine.",
   signature:"Eyes that curve when they smile, and a bright mouth.",
   signature2:"Wherever they are, their expression catches your eye first. From afar, bright clothes or a laugh let you find them in no time — “there they are.”",
   spot:['Bright clothes or a radiant smile stand out in a crowd first.', 'They always wear one accent — earrings, a watch, or a hat.', 'As they pass, a citrus or sweet musk scent trails softly behind.'] },
 { tag:'Great Mountain', vibe:'steady and reassuring', tagHeight:'Medium or slightly short', tagBuild:'Broad shoulders and waist · solid', tagVoice:'Low and full-bodied', tagScent:'Woody · sandalwood · soap', tagWear:'Beige · camel · knits and loafers',
   face:"The face is round and broad, or has steady cheekbones and jaw — a “trustworthy” face. Even if the eyes aren't large, the lids are full and the pupils deep. The skin is a healthy tone with a warm yellow undertone, and the face fills out, looking more dependable after thirty. Their expression is sparse and unhurried, so people often call them “calm.”",
   body:"They are medium height or a little short, but shoulders and waist are broad and solid. They carry some weight, or have a thick neck and back — a generous build. Their walk isn't fast, but each step has weight, and the spot where they sit doesn't shake.",
   voice:"The voice is low and full-bodied, the pace slow. They listen to a whole sentence before answering, so conversation feels comfortable. When they laugh, it's a soft “heh” with the corners of the mouth only — the contrast of an undemonstrative person smiling is the charm.",
   speak:"“Sure, take your time,” “Have you eaten?” come out naturally. Their hands grow warm before their words do.",
   style:"They enjoy warm neutrals like beige, camel, brown, and yellow, and wear good knits, cardigans, and loafers — “comfortable but classy.” The scent is soft like wood, sandalwood, or soap, and their hands are thick and warm.",
   signature:"Broad shoulders and an unhurried walk.",
   signature2:"Standing among people, their silhouette fills the space — a reassuring shape. Even silent, they give off “that person can be trusted.”",
   spot:['Even with an unhurried step, their wide silhouette makes you notice — “that person.”', 'Beige or camel knit with good loafers, a big bag or mug in hand.', 'Woody or sandalwood scent has soaked into their clothes and feels warm up close.'] },
 { tag:'Jewel of Autumn', vibe:'neat and sharp', tagHeight:'Tall or slim', tagBuild:'Slender frame that wears clothes well', tagVoice:'Clear and calm', tagScent:'Citrus · woody · soap', tagWear:'White · grey · navy · shirts and jackets',
   face:"The face shape is angular or the jawline sharp, with features neatly arranged. The eyes are narrow with the corners lifted — an impression “cool yet proper” — but when they smile, the eye area softens. The skin is fair and clear, and from hair to clothes to fingertips everything is tidy, so “clean” is the strong first impression.",
   body:"Tall or slim, with a slender frame that wears clothes well. The shoulder line is straight and the waist and legs are long. Their step is precise and quick, posture straight, with no disarray.",
   voice:"The voice is clear and calm, with exact pronunciation. No filler in speech, and they tend to start with the conclusion. When smiling they smile with the face before the voice, and a short “hm” laugh is the charm.",
   speak:"“To get to the point,” “In short” — that is how they open. Their speech is exact, so the contrast when they act spoiled is endearing.",
   style:"White, grey, navy, black — achromatic tones with shirts, jackets, and trenches that keep their line. They wear one metal watch, ring, or earring for sure, and like citrus, woody, or clean soap scents. They keep nails and shoes groomed.",
   signature:"A neat white shirt and a defined jawline.",
   signature2:"From afar you can tell them at once — “the person dressed cleanly.” A watch on the wrist or one shining earring catches your eye instantly.",
   spot:['White shirts and achromatic jackets with a clear line look neat even from afar.', 'A metal watch on the wrist, one small earring or ring catches the light.', 'Their step is quick and posture straight, and the tap of their shoes sounds even and crisp.'] },
 { tag:'Winter Sea', vibe:'quiet and deep', tagHeight:'Medium to tall', tagBuild:'Soft and flexible', tagVoice:'Low and still', tagScent:'Sea · rain-damp earth · musk', tagWear:'Black · navy · flowing shirts and denim',
   face:"The face is oval, or has eyes, nose, and mouth that flow softly into each other — a “wave-like” face. The eyes are large and moist, or deep and dark with an unknowable mystery. The skin is clear and fair, or carries a blue undertone. Their expression is still, so people say “I can't tell what they are thinking,” and when they smile that coolness melts all at once.",
   body:"Medium to tall with a soft, flexible build. The shoulder line flows naturally, and wrists and ankles are slim. Their walk is quiet and at an even pace, so from behind you barely hear their steps. When sitting, they tend to cross their legs or fold their hands.",
   voice:"The voice is low and soft, with a relaxed tone that trails off slightly at the end. They speak little, but when they do the point hits home. When smiling, their eyes smile before their voice, and a quiet “huh” laugh lingers.",
   speak:"“That could be,” “Tell me a little more” — they ask about you first. One question is the key that opens their heart.",
   style:"They enjoy black, navy, deep teal, denim, or flowing fabrics in shirts. They wear one “quiet accent” — glasses, or a silver or black leather strap — and like calm scents like sea, rain-damp earth, and musk. Their hands are slim, long, and cool.",
   signature:"Deep eyes and a quiet step.",
   signature2:"They speak little in a crowd, yet once your eyes meet you find yourself looking again, for some reason. Black fabric or the gaze beyond glasses stays in memory for a long time.",
   spot:['Black or navy fabric and a quiet, slightly bowed walk show first.', 'Glasses or a silver necklace, a flowing shirt or oversized knit.', 'A musk scent like rain-damp earth or the sea spreads quietly up close.'] }
];
/* Element keywords (Chapter 4 tags) */
const PARTNER_EL_TAG = ['Growth · Planning', 'Expression · Passion', 'Stability · Responsibility', 'Decision · Principle', 'Ease · Depth'];

/* --- Spouse Palace (day branch, 12 branches) adding facial, posture, and prop detail --- */
const BRANCH_LOOK = [
 { face:"The eyes are clear and moist, looking sharper at night. The lashes are long and the eye area soft.",
   pose:"They like being awake late into the night; sitting, they tend to pull up their knees or rest their chin on a hand.",
   item:"Black or navy with a small silver ring, glasses or earbuds always on them." },
 { face:"The eyelids are full and the gaze still. When smiling, the eyes crease and the cheeks lift.",
   pose:"They move slowly, but once they take something on they finish it. Their hands are thick and warm.",
   item:"Achromatic or camel tones with a thick leather belt or watch; they like soap and woody scents." },
 { face:"Brows are dark and long, and the forehead is open. A “tiger-like” clear gaze is striking.",
   pose:"Their step is quick and they take the lead. When speaking they lift their head slightly and look straight at you.",
   item:"Shirts, cardigans, trenches with a wristwatch or leather strap; teal and beige are favourites." },
 { face:"Large round eyes, or eyes with many eye-smiles — “rabbit” eyes. The skin is clear.",
   pose:"Their step is light, almost on tiptoe. In front of people they unconsciously sweep their hair back.",
   item:"Pastels, ivory, leaf green with a floral scent and one small earring." },
 { face:"A broad forehead and cheekbones with full eyelids — a large “dragon-like” face. The gaze has force.",
   pose:"Wide shoulders and legs apart when sitting, taking up presence. Their voice resonates well too.",
   item:"Deep teal or navy with gold accents; scent of earth and wood; often a large watch." },
 { face:"The eye corners lift and the gaze shines sharply — “snake” eyes with focus. The lashes are dark.",
   pose:"Their movements are quick and flexible. They talk with their hands moving and their body bends easily.",
   item:"Red, black, silver with musk or peppermint scent; a ring or piercing as the accent." },
 { face:"Large sparkling eyes with radiant eye-smiles — a lively “horse” face.",
   pose:"Their step is light and the shoulders open. Laughing, they lean the upper body slightly back.",
   item:"Coral, orange, white with citrus or floral scent; sunglasses or a colour accent." },
 { face:"Eyes that slope softly down and full cheeks — a gentle “goat” face. Their smile is still.",
   pose:"They have a habit of standing with hands together in front. Sitting, they line up their toes, and their movements are soft.",
   item:"Beige, cream, camel in knits and cotton; woody or vanilla scent; soft hair." },
 { face:"An angular face line and small but sparkling eyes — clever “monkey” eyes. Eye wrinkles when smiling are cute.",
   pose:"Quick and witty in movement. They gesture a lot and change position often even while seated.",
   item:"Silver, grey, white with performance fabrics and sneakers; citrus or mineral scent." },
 { face:"Fair skin, narrow eyes, a straight nose bridge — a refined “bird” face. Their profile is lovely.",
   pose:"Neat posture; they tilt the head slightly. The neck line is long.",
   item:"White, black, burgundy with small pearl or gold earrings; floral or powdery scent." },
 { face:"Strong cheekbones and jaw, a straight gaze — a loyal-looking “dog” face. Eye wrinkles appear when smiling.",
   pose:"They stand with feet shoulder-width apart and often cross their arms. Their step has weight.",
   item:"Brown, dark green, checks with field jackets and leather; heavy scents like wood and tobacco leaf." },
 { face:"Large deep eyes with a watery sheen — a fortunate-looking “pig” face. The ears are big and thick.",
   pose:"They lean back comfortably when sitting. The back of the head is a soft curve and their step is slow.",
   item:"Navy, black, wine with oversized knits and hoodies; sea, rain, and musk scents." }
];

/* --- Neatness and style impression from the Spouse Star (Officer / Wealth) --- */
const SPOUSE_FACE_STYLE = {
 정:"The star that marks your spouse in your chart stands as ‘Direct (正)’ — a partner who looks their best in formal settings, neatly put together. From hair to clothes there is no disarray, and a properly dressed look — white shirt or jacket — gives trust at first sight.",
 편:"The spouse star in your chart is strongly ‘Indirect (偏)’ — your partner has a free, individual atmosphere. Their hairstyle, clothes, or one accessory shows their taste clearly, and they own at least one thing you would ask “where did you buy that?” about.",
 혼합:"Your chart has both Direct (正) and Indirect (偏) spouse stars — a partner who looks proper outside yet has a living individuality inside. A coloured shirt under a suit, or a neat outfit with one witty piece.",
 무:"Your natal chart has no spouse star showing on the surface — so your partner's looks are, if anything, more open than you expect. Instead, the impression is strong of “someone who runs their own life,” and bearing shows in their words and attitude before their clothes."
};

/* --- Partner's Red Charm (Red Charm branch of the stem-harmonising partner's day stem) — that extra touch --- */
const HONGYEOM_CHARM = [
 'The charm of eyes that grow clearer at night, and an eye area that moistens when smiling',
 'The charm of eyes that crease with a duck-like cuteness when smiling',
 'The charm of brows and gaze coming alive the moment they tilt their head to listen',
 'The charm of eye-smiles that move first and soften everyone around',
 'The charm of presence growing when the voice resonates low or the broad shoulders lift',
 'The charm of the eye corner lifting slightly when they glance over, changing the whole air',
 'The charm of the brightest moment — teeth showing and eyes curving in a full laugh',
 'The charm of a voice trailing off into a smile, making you want to lean in',
 'The charm of eyes sparkling and expression changing at a witty line',
 'The charm of the profile and neck line — more striking from behind, shining when they turn',
 'The charm of a calm gaze that feels reassuring even when they are not smiling',
 'The charm of a light coming into the pupils and ears and cheeks looking fortunate'
];
const CHARM_LEVEL = [
 "Your chart doesn't carry Peach Blossom or Red Charm clearly, so you are the “hidden charm” type. Your partner too is more the plain sort — someone you find yourself looking at again on the second or third meeting — “why am I so comfortable with this person?” — than a first-sight knockout. Once they open up, they last long; that is their Peach Blossom.",
 "Your chart carries a layer of Peach Blossom and Red Charm, so your partner has that “extra touch.” Ordinary most of the time, yet there is a moment when they smile or turn their head and suddenly catch your eye — don't miss it, remember it.",
 "Peach Blossom and Red Charm are richly alive in your chart — your partner very likely has looks that draw attention. One of their gaze, smile, or dress shines especially bright, so that “who is that?” follows them. But they also draw more attention from others — look at their attitude more than their looks."
];

/* --- Chapter 5: what draws them · the decisive moment · the first line · what not to do --- */
const PARTNER_ATTRACT = [
 "They are drawn to the way you quietly grow, with a direction of your own. When you are learning something or starting something new, the back of you at that moment is the most attractive scene to them.",
 "They are drawn to honest expression and the warmth of laughing together. Your reactions — the way you let their bragging land — “with you my showing off works” — are the deciding thing.",
 "They are drawn to how you keep your roots and small promises even when shaken. More than flashy words, a tender daily touch like “have you eaten?” melts them.",
 "They are drawn to how you draw a clean line and say honestly what should be said. Your decisiveness and tidy taste turn into “that person's word can be trusted.”",
 "They are drawn to your sensitivity that reads the room without words. The ease to stay beside them through silence without awkwardness is what holds them."
];
const PARTNER_TRIGGER = [
 "When you start something together — a line like “let's start a small project or a study or a walking route together” opens the door. Your heart is decided within two weeks of giving each other encouragement.",
 "When you are excited together — go to a favourite show, festival, or restaurant, and the moment your laugh bursts out there, their heart opens wide too.",
 "When you share daily life — paying for a meal, keeping a promise, setting the next meeting concretely — that is when they become sure “this person is different.”",
 "The moment they see your decision — finishing what needs to be done cleanly, or saying honestly “that bothered me too” — they feel “we speak the same language.”",
 "A night of deep talk — night rather than day, a quiet café or a walk just the two of you rather than a crowd; around the third meeting their heart opens."
];
const PARTNER_OPENER = [
 "“What are you learning these days?” — start with growth talk and their eyes light up.",
 "“Great atmosphere here — want to take a photo?” — sharing taste and mood works well.",
 "“Have you eaten? I know a good place nearby.” — a practical, warm question opens them.",
 "“Tell me if there is something to do — I can help.” — exact and useful words build trust.",
 "“Do you have a favourite night walk route?” — one quiet question about taste deepens the talk."
];
const PARTNER_DONT = [
 "Suddenly shaking things up with “want to go somewhere today?” with no plan, or scoffing at growth talk.",
 "Taking long to reply, or answering excited news with a deadpan “so?”",
 "Changing plans often, or rushing them with “why are you so slow?”",
 "Talking in circles, breaking promised times, or pushing emotionally with “so you're always right?”",
 "Chasing replies, or filling their silence with constant checking and questions."
];

/* --- Chapter 6: their pace · from crush to dating · your push-pull / confession habits --- */
const PARTNER_PACE = [
 { title:'Slow, yet certain — the pace of a Spring Tree', desc:"Even after feelings form, this person first thinks “what could we try together?”. Rushing loses them; walk a few steps in the same direction and before you know it they are on your side.",
   step1:"Weeks 1–2: hellos and interests. Set one thing to do together next.",
   step2:"Weeks 3–6: once sharing time repeats, they start asking about the next plan first.",
   step3:"After two months: when “we” sounds natural, that is confession time.",
   signal:"When they ask at the end of a talk, “what should we try next time?”, their heart is open." },
 { title:'Quick to catch fire — the pace of Midday Fire', desc:"When drawn to someone they show it plainly. Frequent texts and “let's meet” arriving first means you are already halfway in. But the flame is fast, so check their sincerity before it cools.",
   step1:"Weeks 1–2: lively texting, and they often say “that was fun.”",
   step2:"Weeks 3–6: one-on-one dates grow to once a week or more, and they start mentioning you to friends.",
   step3:"Within six weeks: on a good night, “I like you” said directly works best.",
   signal:"A “did you get home safely?” text the night you meet is a clear signal." },
 { title:'Slow, but once decided — the pace of a Great Mountain', desc:"They don't open easily, but once they decide they keep it for a long time. Slow isn't lack of interest — it is care. Don't rush; show them you keep your word.",
   step1:"Weeks 1–2: daily talk — greetings, meals, weather. See whether they keep plans exactly.",
   step2:"Months 1–2: family, friends, and hobbies come up, and they suggest a date themselves.",
   step3:"Months 2–3: “I'd like to see you often from now on” comes before a formal confession.",
   signal:"When they set the next postponed plan first and ask about your schedule, their heart is decided." },
 { title:'Fast and clear in deciding — the pace of Autumn Metal', desc:"They know clearly what they like and what they don't. They won't drag things out vaguely, so if you have decided, show it in exact words. Playing games too long makes them think “no interest?” and fold.",
   step1:"Weeks 1–2: talk is precise and quick in rhythm. They keep meeting times to the minute.",
   step2:"Weeks 3–4: they ask about taste and plans, and say directly “I think we fit well.”",
   step3:"One to one-and-a-half months: keep a confession short and clear. “I want to see you seriously.”",
   signal:"Setting the next schedule first and asking “how about you?” is the deciding signal." },
 { title:'Deepening through push and pull — the pace of a Winter Sea', desc:"Their pace is like a wave — close, then a little far. Without rushing, if you stay quietly beside them, in the end they come in deep.",
   step1:"Weeks 1–2: texts may be infrequent, but talk is deep and lingers.",
   step2:"Months 1–2: they like quiet evenings, walks, and exhibitions just the two of you, and night talks grow long.",
   step3:"After two months: a confession works well in an atmospheric moment — a rainy day or a night walk.",
   signal:"When they suddenly text less and then send a long message again, it means “I got curious about you.”" }
];
const PUSH_PULL = [
 "You are the straight-ahead type, so when you care it shows plainly. “You know I like you — how about you?” is fine, but pushing for a conclusion before the third date leaves them breathless. Confess once, then give them about a week to come to you.",
 "You adjust to their reactions until you can't say what you feel. If you play games, skip tricks like “leave them on read for a day” — say at least one sentence directly when you like them. That is the strongest push-pull for this person.",
 "When you like someone it all shows, so you can't play games. But if they slow their replies, a sudden chill can hit — “do they like me less?” Don't decide then; practise once not checking, keeping to their pace.",
 "Until you are sure, your heart sways easily. When you want to write long night messages or suddenly pull back to test them, send one honest line instead: “I felt a little anxious today.”",
 "Your expression is slow, so they may wonder “does this person have feelings for me?” Don't hold back — one cool line like “I like you” or “I missed you” is enough for them.",
 "Don't fold your feelings away with “they should know by now.” A confession can also be short and clear — “I want to see you more” — or keep a promise in place of a confession.",
 "Your frankness is a charm, but “let's end this” must never come before a confession. When hurt rises, give it a day, then put it into words: “this is what bothered me.”",
 "You have a habit of grading alone and closing your heart with “this isn't right.” Lower the standard a little, and acknowledge their small efforts one line at a time.",
 "You hold people well, but at the decisive moment you say “they'll manage” and make no plans, which leaves them uneasy. Say directly, “whatever you are, I'm watching out for you.”",
 "When anxious you want reassurance, your texts grow long, and they tire. Push-pull is not “not replying” — it is “checking my heart once and then waiting.”"
];

/* --- Chapter 8: reunion luck · letting go · prescription by status --- */
const REUNION_BY_REL = {
 육합:"2027 未 locks into your spouse palace, opening a door for a past tie to connect “again.” An ex may reach out, or you may run into them on the street. But judge whether they are the right one by “what is different from back then.”",
 삼합:"A year when ties heading the same way gather — an old connection reconnects naturally through opportunity, gatherings, or work. It is a year when “starting again as a new relationship” works better than a reunion with the old one.",
 동일:"A year when you are drawn to people who resemble you — someone like your ex appears, or your ex is still in the same place. You need an eye that checks “is this the same person again?”",
 충:"A year of Clash — regret shakes head-on. There is a chance your ex reaches out, but that contact doesn't mean starting again. Facing the reason for the break-up and letting go is the shortcut to healing.",
 형:"A year of Punishment — the closer the relationship, the more nagging and misunderstanding grow. Even if you reunite, the same problems repeat easily. Settle “what I swallowed back then” first, and don't open your heart until you see their change.",
 해:"A year of Harm — misunderstanding and rumours intrude easily. You hear news of your ex through others, or a misrelayed word creates misunderstanding. Let unconfirmed stories pass by.",
 파:"A year of Break — small misalignments pile up and scatter into “just acquaintances.” A reunion text comes and goes easily; don't stake your whole heart on one contact.",
 무난:"A quiet year — better for sorting what you learned from past relationships than for clinging to a reunion. The door for a new connection opens after summer 2027; the more you let go, the sooner the seat clears."
};
const LETGO_BY_STEM = [
 "Let go of the urge to lead. Write in a notebook: “Does that person need me, or do I need someone?” Swap pointless texting for a walk.",
 "Write down what you swallowed. Instead of “it's fine,” write just five lines of “back then, I was hurt,” put them in an envelope, and keep it. Reading it later will surprise you.",
 "A ritual to put out the flame. Put photos and memories with them in one box out of sight, and fill your calendar with new things to laugh about — exercise, shows, gatherings.",
 "Don't hold on to the night. When you want to write a long message past midnight, write three lines instead and read them in the morning. Half of night feelings is exaggeration.",
 "Don't just endure. Say once, “I already held on enough.” Letting go of regret isn't defeat; it is stepping down one stair after crossing the mountain ridge.",
 "Stop the habit of giving. Swap one hour of looking after them for an empty café, a shower, or cleaning your place. Write one “what do I want?” each day.",
 "Settle the account. Sort the relationship cleanly — list what to give back and what to throw away. End the sentence with “I learned” instead of “what a waste it ended.”",
 "Don't forget your standard. Write “that person wasn't wrong” not as their fault but as “our rhythms were different.” Turning the eye that graded one person as perfect back on yourself makes your heart lighter.",
 "Let it drift to the sea. Writing a few lines of regret and folding a paper boat or letting it go on water is a good ritual too. Remember: “I can love deeply, and I can be deep again.”",
 "Cut the loop of thought. When the same thought circles at night, name it “that is not a thought, it's a guess,” and write down three verifiable facts. The texts you wanted to send for reassurance are what free you once you cut them yourself."
];
const STATUS_RX = {
 solo:{ title:'Single — clearing a seat for a new connection',
   desc:"The empty seat is the very door a connection comes through. If you prepare body and mind for the months when 2027 ties arrive, you shine much brighter at the first meeting.",
   do:['Twice a week, step outside where people are', 'On the first weekend of a connection month, go to your Peach Blossom time and place', 'Tidy your profile photo and wardrobe once (a colour accent that brings out Peach Blossom)'],
   dont:['Measuring new people against how “that person” used to treat you', 'Giving your whole heart to a night of drinks or an impulsive meeting'] },
 crush:{ title:'Crush — confirm with a meeting, not a question',
   desc:"The temperature of a crush rises from real meetings, not questions. Match their pace and give signals, but don't test them with “do you like me?” — say “I want to see you.”",
   do:["Set one in-person meeting a week (texts alone won't do)", 'Say what you like about them in one concrete sentence', 'Set confession timing for a connection month or a stem-harmony month'],
   dont:['Measuring their feelings by reply time', 'Holding several people at once and comparing'] },
 dating:{ title:'Dating — a year to grow the relationship a size',
   desc:"2027 is a good year to make a relationship official. The more you bring up postponed talks — travel, meeting friends, living together — the deeper it goes. But in Clash, Punishment, and Harm months emotions can rise.",
   do:['Set one practical shared promise — a goal, a trip, a budget', 'Say what hurts a day later instead of the same day', 'Introduce each other to family or friends once each'],
   dont:['Asking “are we right for each other?” late at night on a tired day', 'Trying to change them into your way'] },
 broken:{ title:'After a break-up — through healing to a new door',
   desc:"Comparing and lingering right after a break-up is normal. 2027 brings clearing and a new start together — the more you tidy inside first, the sooner a new connection takes its seat.",
   do:['Put things and photos of your ex in one box and store it', 'Start seeing new people after a connection month, slowly', 'Walk 30 minutes and write three diary lines a day to let feelings out'],
   dont:['Texting your ex for reassurance (especially at night)', 'Attempting an impulsive reunion in a Clash or Harm month'] }
};

/* --- Chapter 9: marriage · companion compatibility keywords · spouse palace married life --- */
const MARRY_KEYWORDS = [
 { tags:['Growing together', 'Own pace', 'Same direction', 'Books · Travel'],
   life:"A married life where both love to learn — weekends at the library, on walks, or gardening together. If children come, you are well suited to be “parents who grow together.”",
   caution:"So neither gets impatient at the different pace, match your “our goal” once a month.",
   scene:"Plants on the living-room sill, a weekend morning walk in the neighbourhood — a home with good air." },
 { tags:['Warm home', 'Expressed love', 'Playful family', 'Anniversaries'],
   life:"A married life where people gather and laughter fills the house. You are sincere about anniversaries and holidays, and the couple goes out together often.",
   caution:"When anger rises words sharpen — set a rule of “take a breath, then speak again.”",
   scene:"A living room with lovely lighting, guests every weekend — a house full of life." },
 { tags:['Stability', 'Family first', 'Solid home', 'Steady saving'],
   life:"A married life that builds home, family, and money step by step. More than big changes, love is confirmed in the ordinary of sitting at the same table every day.",
   caution:"So fear of change doesn't make you both bored, deliberately plan a new restaurant or trip.",
   scene:"A big table and warm meals, the whole family gathering on weekends." },
 { tags:['Ordered life', 'Shared roles', 'Trust', 'Weekend brunch'],
   life:"Roles and rules are clear, so a married life with few collisions. The more trust builds that “if you say it, I listen,” the deeper the affection.",
   caution:"Don't hold back feelings — say “thank you” and “you look lovely” often.",
   scene:"A tidy home, each with a desk, weekend brunch — a clean and quiet household." },
 { tags:['Deep talk', 'Ease', 'Shared nights', 'Quiet travel'],
   life:"A married life with the ease of understanding without words. You treasure quiet time for two — night walks, travel, films.",
   caution:"Holding feelings in long can make you suddenly keep distance, so have one serious talk a week.",
   scene:"Soft lighting, the city night view outside the window, weekend-night films — a home for deep thought." }
];
const MARRIAGE_BRANCH = [
 "A home of many night talks. A couple who need quiet time alone — a house with a room each suits well.",
 "A married life that saves step by step. The firmer the practical base — home, savings, family — the deeper the bond.",
 "A home where the couple leads together. One of you proposes and leads more often, but with care for each other you can do big things.",
 "A home like a flower. The relationship brightens when anniversaries, gifts, and atmosphere are tended; routine can feel dull.",
 "A home that holds many. Plenty of hosting family and guests, and the couple runs the household with a big picture.",
 "A marriage like a flame. Passion and tension together — match your breathing and there is never a dull moment.",
 "A home like the sun. A bright, brilliant married life — but as you both seek acknowledgment, don't skimp on expressing it.",
 "A gentle home. Ripening slowly like late fruit, the relationship grows more comfortable with time — no need to rush.",
 "A witty home. A marriage where the couple teases like friends — just be careful not to wound with words.",
 "A home like a jewel. A married life of matching taste and grace — don't fault small flaws; make each other shine.",
 "A solid home. A marriage guarded by loyalty and responsibility — the key to peace is practising bending stubbornness.",
 "A home like the sea. Wide and deep-flowing married life — respect each other's boundaries and it lasts long."
];

/* --- Red-flag signals — by day stem --- */
const STEM_REDFLAG = [
 "Someone who always chips away at your strengths and direction, and hands you all the responsibility — “things fall apart if you don't lead.”",
 "Someone who is only reassured when you say “it's fine,” and never asks what you actually want.",
 "Someone who looks at your passion with cool eyes and brushes it off as “you're too sensitive.”",
 "Someone who replies late, meets only same-day, and keeps words vague — using your anxiety as bait to test you.",
 "Someone who calls your silence indifference, and presses that without expression there is no love.",
 "Someone who takes your care for granted, and returns hurt like a boomerang — “couldn't you do at least that?”",
 "Someone who mocks you as “too fragile” when your frank words get hurt, and insists only their words are right.",
 "Someone who scores you from the start — “you'll fit my standards” — and plants hurt for long if you drift a little.",
 "Someone who shrugs off your quiet silence as “nothing wrong?” yet is annoyed when you bring it up.",
 "Someone who mocks your texts when anxious for reassurance, or makes you more anxious when you stop texting."
];
const RED_FLAGS_BASE = [
 "Someone who doesn't just reply slowly — never asks how you feel and only talks about themselves.",
 "Someone who, when you say what hurt, passes it off as “you're too sensitive” instead of apologising.",
 "Someone who keeps the relationship secret or hides from others that you are together.",
 "Someone who keeps bringing up the money and time they spent, tying you up in guilt."
];
const OVER_CONFLICT = [
 "When you take the lead and try to steer them your way",
 "When emotion runs ahead and words and messages sharpen",
 "When fear of change makes you grip them tight and seek reassurance",
 "When you grade them by your standard and the criticism grows long",
 "When you talk in circles or close your heart, leaving them to guess"
];
const LACK_CONFLICT = [
 "When you decide “no interest” and close your heart because they didn't come first",
 "When you like them but show nothing, so they don't know your heart",
 "When the relationship shakes and anxiety turns into checking and clinging",
 "When you see bad signs yet can't end it and drag it out again and again",
 "When your mind blocks and you can't let it go flexibly, so it hardens"
];

/* --- Peach Blossom hour and place --- */
const DOHWA_TIME = {
 0: { name:'Ja', time:'11 p.m. – 1 a.m. (Ja hour)', place:'Waterside · riverside · quiet night café, places with photos and music', tip:'The person whose eyes meet yours on a night walk stays with you long.' },
 3: { name:'Myo', time:'5 – 7 a.m. (Myo hour)', place:'Parks · flower paths · morning walking routes, weekend flea markets', tip:'A first impression under the morning sun is good.' },
 6: { name:'O', time:'11 a.m. – 1 p.m. (O hour)', place:'Sunny outdoors · terraces · cafés with a view, exhibitions', tip:'Your charm grows in bright, lively places.' },
 9: { name:'Yu', time:'5 – 7 p.m. (Yu hour)', place:'Art museums · bars and restaurants with lovely lighting, evening dates', tip:'Sunset and lamplight bring out your atmosphere.' }
};

const SPOUSE_POS = { 년지:'childhood · family · early-relationship habits', 월지:'close surroundings · workplace · early-relationship mood', 시지:'the future · later period · the closing of the relationship' };
const SPOUSE_REL = {
 충:"Clash that meets head-on — attraction and fighting cross sharply. Accepting your differences actually deepens the bond faster.",
 형:"Punishment that polishes each other — the closer you are, the more nagging and pride fights. Dividing roles reduces friction.",
 파:"Break of small misalignments — plans and daily rhythms often slip apart. Align schedules rather than words.",
 해:"Harm of misunderstanding — words get misrelayed or others' talk intrudes easily. Say important things directly."
};
const STATUS_LABEL = { solo:'Single', crush:'Crush', dating:'Dating', broken:'After a break-up' };
const STATUS_SHORT = { solo:'Single', crush:'Crush', dating:'Dating', broken:'Post-break-up' };
const POS_EN = { 년지:'Year branch', 월지:'Month branch', 일지:'Day branch', 시지:'Hour branch' };
const POS_SHORT = { 년지:'Year', 월지:'Month', 일지:'Day', 시지:'Hour' };
function relName(r){ return r.n || r.t; }

/* ============================================================
   3. State · storage
   ============================================================ */
const LS = {
  name:'loveen.name', date:'loveen.date', time:'loveen.time', noTime:'loveen.noTime',
  gender:'loveen.gender', cal:'loveen.cal', leap:'loveen.leap', status:'loveen.status', unlock:'loveen.unlock'
};
const form = { name:'', date:'', time:'12:00', noTime:false, gender:'F', cal:'solar', leap:false, status:'solo' };
const state = { saju:null, p:null, cal:null, unlock:null, selMonth:0 };

function isUnlocked(){ return !!(state.unlock && state.unlock.mode === 'paid'); }
function normalizeUnlockCode(s){ return String(s == null ? '' : s).replace(/\s+/g, '').toUpperCase(); }
function checkUnlockCode(input){
  const v = normalizeUnlockCode(input);
  if(!v) return false;
  const codes = (PAYMENT_CONFIG.unlockCodes || []).map(normalizeUnlockCode);
  return codes.indexOf(v) >= 0;
}
function displayName(){ return form.name ? esc(form.name) : 'you'; }
function plainName(){ return form.name || 'you'; }

/* ============================================================
   4. Manse-ryeok wrapper · love analysis
   ============================================================ */
function buildSajuFrom(o){
  const p = String(o.date || '').split('-').map(Number);
  if(p.length !== 3 || !p[0]) return null;
  let y = p[0], m = p[1], d = p[2];
  const inDate = { y:p[0], m:p[1], d:p[2] };
  if(o.cal === 'lunar'){
    const s = lunarToSolar(y, m, d, !!o.leap);
    if(!s) return null;
    y = s.getFullYear(); m = s.getMonth() + 1; d = s.getDate();
  }
  if(y < 1901 || y > 2049) return null;
  const hasTime = !o.noTime;
  const mins = hasTime ? (parseInt(String(o.time || '12:00').slice(0, 2) || '12', 10) * 60 + parseInt(String(o.time || '12:00').slice(3, 5) || '0', 10)) : 720;
  if(isNaN(mins)) return null;
  const s = calcSaju(y, m, d, mins, hasTime);
  s.gender = o.gender || 'F';
  s.solar = { y, m, d };
  s.inDate = inDate;
  s.mins = mins;
  s.cal = o.cal || 'solar';
  s.leap = !!o.leap;
  return s;
}

function yearRelHead(p){
  return ({
    육합:'A year when connections are drawn in exactly', 삼합:'A year when people heading the same way gather', 동일:'A year when you are drawn to people like you',
    충:'A year of clearing and a new start amid change', 형:'A year when tension rises between close ones', 해:'A year to watch for misunderstandings',
    파:'A year when small promises slip easily', 무난:'A quiet year — you open the door first'
  })[p.yRel.t] || 'A year flowing at your own pace';
}
function loveGrade(score){
  if(score >= 82) return { g:'The year your Peach Blossom blooms wide', sub:'Love energy comes in from every direction' };
  if(score >= 70) return { g:'The year the door of connection opens', sub:'Move first and people follow' };
  if(score >= 58) return { g:'A year of butterflies and clearing crossing', sub:'You choose between a new tie and wrapping up' };
  return { g:'A year of tuning your relationships', sub:'Past the shake, you set your own place again' };
}

function analyze(s, status){
  const dStem = s.dStem, dBranch = s.dBranch;
  const posN = ['년지', '월지', '일지', '시지'];

  /* Element excess / lack */
  const lack = [], over = [];
  s.counts.forEach((v, i) => { if(v === 0) lack.push(i); if(v >= 3) over.push(i); });

  /* Peach Blossom · Red Charm */
  const dohwaDay = dohwaOf(dBranch), dohwaYear = dohwaOf(s.yb);
  const dohwaHits = [], yearDohwaHits = [];
  s.pillars.forEach((pl, i) => { if(pl.unknown) return; if(pl.branch === dohwaDay) dohwaHits.push({ pos:posN[i], b:pl.branch }); });
  if(dohwaYear !== dohwaDay){
    s.pillars.forEach((pl, i) => { if(pl.unknown) return; if(pl.branch === dohwaYear) yearDohwaHits.push({ pos:posN[i], b:pl.branch }); });
  }
  const isDohwaDay = DOHWA_BRANCH.indexOf(dBranch) >= 0;
  const hyeomPos = [];
  s.pillars.forEach((pl, i) => { if(!pl.unknown && pl.branch === HONGYEOM[dStem]) hyeomPos.push(posN[i]); });

  /* Day branch (love palace) relation with the other pillars */
  const spRels = [];
  s.pillars.forEach((pl, i) => {
    if(i === 2 || pl.unknown) return;
    const r = jiRel(dBranch, pl.branch);
    if(r.t !== '무난') spRels.push({ pos:posN[i], b:pl.branch, r });
  });
  const spGood = spRels.filter(x => ['육합', '삼합', '동일'].indexOf(x.r.t) >= 0);
  const spBad = spRels.filter(x => ['충', '형', '파', '해'].indexOf(x.r.t) >= 0);

  /* Ten God distribution (by stem) */
  const tgCnt = {};
  s.pillars.forEach((pl, i) => {
    if(i === 2 || pl.unknown) return;
    const g = TG_GROUP[tenGod(dStem, pl.stem)];
    tgCnt[g] = (tgCnt[g] || 0) + 1;
  });
  const domGroup = Object.keys(tgCnt).sort((a, b) => tgCnt[b] - tgCnt[a])[0] || null;

  /* 2027 Jeongmi year (丁未) */
  const yStem = 3, yBranch = 7;
  const yTG = tenGod(dStem, yStem);           // 丁
  const yBranchTG = tenGod(dStem, 5);          // 己 (main stem of 未)
  const yHap = inPairs(GAN_HAP, dStem, yStem); // 丁壬 harmony
  const yRel = jiRel(dBranch, yBranch);        // 未 vs day branch
  const natalH = [], natalM = [], natalJi = [];
  s.pillars.forEach((pl, i) => {
    if(i === 2 || pl.unknown) return;
    if(pl.branch === 11) natalH.push(posN[i]);
    if(pl.branch === 3) natalM.push(posN[i]);
    if(pl.branch === 6) natalJi.push(posN[i]);
  });
  const sam27 = (natalH.length && natalM.length) ? '삼합' : ((natalH.length || natalM.length) ? '반합' : null);

  /* 2027 love score */
  let score = 52;
  score += ({ 육합:16, 삼합:13, 동일:4, 무난:2, 해:-5, 형:-8, 충:-9 })[yRel.t] || 0;
  score += ({ 정관:8, 정재:9, 식신:8, 편재:5, 정인:6, 상관:4, 비견:1, 겁재:-2, 편관:-1, 편인:2 })[yTG] || 0;
  if(dohwaHits.length) score += 5;
  if(yearDohwaHits.length) score += 2;
  if(isDohwaDay) score += 4;
  if(hyeomPos.length) score += 4;
  if(yHap) score += 6;
  if(sam27 === '삼합') score += 5; else if(sam27 === '반합') score += 3;
  score = clamp(Math.round(score), 42, 96);
  const grade = loveGrade(score);

  return {
    s, status, dStem, dBranch, lack, over, dohwaDay, dohwaYear, dohwaHits, yearDohwaHits,
    isDohwaDay, hyeomPos, spRels, spGood, spBad, tgCnt, domGroup,
    yStem, yBranch, yTG, yBranchTG, yHap, yRel, natalH, natalM, natalJi, sam27,
    score, grade
  };
}

function computeReading(f){
  const s = buildSajuFrom(f);
  if(!s) return null;
  const p = analyze(s, f.status);
  const cal = buildCalendar(p);
  return { saju:s, p, cal };
}

/* --- 2027 twelve-month love calendar --- */
function buildCalendar(p){
  const YS27 = mod(2027 - 4, 10);
  const rows = [];
  for(let k = 0; k < 12; k++){
    const ms = mod((YS27 % 5) * 2 + 2 + k, 10);
    const mb = (2 + k) % 12;
    const label = (k + 1) % 12 + 1;
    const tg = tenGod(p.s.dStem, ms);
    const r = jiRel(p.s.dBranch, mb);
    const isDohwa = [6, 3, 9, 0].indexOf(mb) >= 0; // 午 卯 酉 子
    const personalDohwa = (mb === p.dohwaDay) || (mb === p.dohwaYear);
    const stemHap = inPairs(GAN_HAP, p.s.dStem, ms);
    let sc = 52;
    sc += ({ 육합:20, 삼합:16, 동일:6, 무난:2, 해:-7, 형:-10, 충:-12 })[r.t] || 0;
    if(isDohwa) sc += 8;
    if(personalDohwa) sc += isDohwa ? 6 : 12;
    if(stemHap) sc += 12;
    if(k === 5 && p.yHap) sc += 5; // July 丁未 — day stem 丁壬 harmony
    sc += ({ 정관:5, 정재:6, 편재:5, 식신:6, 정인:4, 상관:3, 비견:1, 겁재:-2, 편관:-1, 편인:1 })[tg] || 0;
    rows.push({ k, label, ms, mb, tg, td:termDateOf(k, 2027), r, isDohwa, personalDohwa, stemHap, sc });
  }
  const sorted = rows.slice().sort((a, b) => b.sc - a.sc || a.k - b.k);
  const topKs = {}, warnKs = {};
  sorted.slice(0, 3).forEach(x => { topKs[x.k] = true; });
  sorted.slice(-2).forEach(x => { warnKs[x.k] = true; });
  rows.forEach(x => { x.tag = topKs[x.k] ? 'top' : (warnKs[x.k] ? 'warn' : 'mid'); });
  return {
    rows,
    top: rows.filter(x => x.tag === 'top').sort((a, b) => a.k - b.k),
    warn: rows.filter(x => x.tag === 'warn').sort((a, b) => a.k - b.k),
    conflicts: rows.filter(x => ['충', '형', '해', '파'].indexOf(x.r.t) >= 0),
    dohwaMonths: rows.filter(x => x.isDohwa || x.personalDohwa)
  };
}

/* --- 2027 lucky date dates (for love) --- */
const WDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
function loveLuckyDates(p){
  const acts = ['First hello · first talk', 'Confession · checking hearts', 'A date · a trip', 'An honest talk', 'A step forward in the relationship', 'A gift · a surprise'];
  const cand = [];
  for(let i = 0; i < 365; i++){
    const dt = new Date(2027, 0, 1 + i);
    const di = mod(jdn(dt.getFullYear(), dt.getMonth() + 1, dt.getDate()) + 49, 12);
    let sc = 0;
    if(inPairs(YUKHAP, di, p.s.dBranch)) sc += 4;
    else if(inPairs(SAMHAP, di, p.s.dBranch)) sc += 3;
    if(di === p.dohwaDay) sc += 3;
    if(di === p.dohwaYear) sc += 1;
    if(di === p.s.dBranch) sc += 1;
    if(inPairs(CHUNG, di, p.s.dBranch)) sc -= 5;
    if(di !== p.s.dBranch && inPairs(HYUNG, di, p.s.dBranch, true)) sc -= 3;
    if(inPairs(PA, di, p.s.dBranch)) sc -= 1;
    if(inPairs(HAE, di, p.s.dBranch)) sc -= 1;
    if(sc >= 3) cand.push({ m:dt.getMonth() + 1, d:dt.getDate(), w:WDAY[dt.getDay()], sc, day:i });
  }
  const picked = [];
  for(let w = 0; w < 6; w++){
    const a = Math.floor(w * 365 / 6), b = w === 5 ? 365 : Math.floor((w + 1) * 365 / 6);
    let best = null;
    for(let i = 0; i < cand.length; i++){
      const c = cand[i];
      if(c.day >= a && c.day < b && (!best || c.sc > best.sc || (c.sc === best.sc && c.day < best.day))) best = c;
    }
    if(best) picked.push(best);
  }
  return picked.map((x, i) => ({ m:x.m, d:x.d, w:x.w, sc:x.sc, act:acts[i % acts.length] }));
}

/* ============================================================
   5. Text assembly
   ============================================================ */
function yearRelText(p){
  const b = ZHI[p.dBranch], bh = ZHI_H[p.dBranch];
  const pre = `In 2027 the annual branch Mi (未) and your day branch ${b} (${bh}) `;
  const map = {
    육합:`${pre}form a Six Harmony (午未). A year when people and connections are drawn in exactly. Introductions, gatherings, and new meetings lead well into real relationships, and if there is someone on your mind, it is the perfect year to move one step closer.`,
    삼합:`${pre}form a Three Harmony (亥卯未). A year when people facing the same direction gather. Set goals together, or if they are someone for the long run, the relationship quickly turns serious.`,
    동일:`${pre}repeat the same Mi (Same Branch). A year when you are drawn to people like you, comfortable people. But if you are both stubborn things stall — the one who steps back first wins.`,
    충:`${pre}form a Clash (丑未). A year when change, clearing, and a new departure come easily to relationships. Shaky ones get sorted out, and a new connection may arrive suddenly, without warning.`,
    형:`${pre}form a Punishment (戌未). A year when tension and restlessness rise easily between close ones. Watch nagging and pride fights, and bring up what you want to say a day later.`,
    해:`${pre}form a Harm (子未). A year when words cross and misunderstandings pile up easily. Face-to-face confirmation is the medicine, not guessing.`,
    파:`${pre}form a Break, so small promises slip easily. Double-check meeting times and texting plans.`,
    무난:`${pre}have no direct harmony or clash. A quiet year — but if you don't step forward, connections also pass quietly. The one who knocks first has the advantage.`
  };
  return map[p.yRel.t] || map['무난'];
}

function sam27Text(p){
  if(p.sam27 === '삼합'){
    return `On top of that, your natal chart holds ${p.natalH.map(x => POS_EN[x]).join(' and ')} with ${p.natalM.map(x => POS_EN[x]).join(' and ')}, so with 2027 Mi the 亥卯未 Three Harmony completes. A year when the grain of connection gathers widely and Wood grows.`;
  }
  if(p.sam27 === '반합'){
    const pos = p.natalH.length ? p.natalH : p.natalM;
    const bb = p.natalH.length ? ZHI[11] : ZHI[3];
    return `Your natal ${pos.map(x => POS_EN[x]).join(' and ')} ${bb} with 2027 Mi forms a half-harmony of 亥卯未. New connections gain strength.`;
  }
  if(p.natalJi.length) return `Your chart also has O (午), which forms an O-Mi harmony with 2027 Mi — read that grain together too.`;
  return '';
}

function yearSummary(p){
  const dStem = p.dStem;
  const yHapTxt = p.yHap ? ' And 丁 forms a 丁壬 Harmony with your day stem — the energy of 2027 reaches you directly.' : '';
  return `In the 2027 Jeongmi year, the heavenly stem 丁 Fire enters your day stem ${GAN[dStem]} (${GAN_H[dStem]}) as ${tgName(p.yTG)} (${SIPSIN_H[p.yTG]}). ${TG_YEAR_LOVE[p.yTG]}${yHapTxt} The branch 未 holds the seat of ${tgName(p.yBranchTG)}, ${WIT_TG_LOVE[p.yBranchTG]}.`;
}

function statusAdvice(p, cal){
  const top = cal.top, warn = cal.warn;
  const tl = top.map(x => mLabel(x)).join(' · ');
  const wl = warn.map(x => mLabel(x)).join(' · ');
  const t0 = top[0], w0 = warn[0];
  const t0d = `${mLabel(t0)} (${GAN[t0.ms]}${ZHI[t0.mb]} month, after ${dateStr(t0.td)} ${TERM_NAME[t0.k]})`;
  const rel = p.yRel.t;
  switch(p.status){
    case 'solo':
      return `You are single now. The months when connections arrive in 2027 are ${tl}. Among them, ${t0d} is when the first door opens — go to new gatherings, introductions, and hobby meet-ups and look slowly at the people you meet. On the other hand, in ${wl} be careful with impulsive confessions and bar-room connections, and in ${mLabel(w0)} look after your own rhythm first.`;
    case 'crush':
      return `You are in a crush now. Among ${tl}, ${t0d} is when the temperature of the relationship rises — a direct meeting and one word of certainty that month moves things forward. In ${wl} your checking and questions may tire them if they grow frequent, so keep it short and kind once a day.`;
    case 'dating':
      return `You are dating now. In ${tl} it is a good time to bring up postponed talks — travel, introductions, promises. Especially ${t0d} is a month that grows the relationship a size. In ${wl} leave room in words and plans, and ${['충', '형', '해'].indexOf(rel) >= 0 ? 'since a gust of change blows on the relationship, don\u2019t reach a conclusion on the day feelings rise.' : 'since a touch of restlessness may rise, pick one new thing to do together.'}`;
    default:
      return `You are past a break-up now. ${['충', '형', '해'].indexOf(rel) >= 0 ? `2027 Mi forms a ${relName(p.yRel)} with your day branch, so clearing the past relationship and healing come together this year.` : 'In 2027, healing and resetting gain strength.'} In the first half comparison and lingering may rise, but by ${t0d} you are ready to welcome someone new. In that month, take care of the colour and place that bring out your Peach Blossom first (Chapter 10).`;
  }
}

function dohwaSummary(p){
  const parts = [];
  if(p.isDohwaDay) parts.push('your day branch itself is a Peach Blossom branch (Ja/O/Myo/Yu) — an inborn attraction');
  if(p.dohwaHits.length){
    const seen = {};
    p.dohwaHits.forEach(h => { if(!seen[h.pos]){ seen[h.pos] = 1; parts.push(`${POS_EN[h.pos]} ${ZHI[h.b]} (${ZHI_H[h.b]}) — Peach Blossom of the day-branch triple`); } });
  }
  if(p.yearDohwaHits.length){
    const seen = {};
    p.yearDohwaHits.forEach(h => { if(!seen[h.pos]){ seen[h.pos] = 1; parts.push(`${POS_EN[h.pos]} ${ZHI[h.b]} (${ZHI_H[h.b]}) — Peach Blossom of the year-branch triple`); } });
  }
  if(p.hyeomPos.length) parts.push(`Red Charm — ${p.hyeomPos.map(x => POS_EN[x]).join(' · ')} ${ZHI[HONGYEOM[p.dStem]]} (${ZHI_H[HONGYEOM[p.dStem]]})`);
  return parts;
}

function monthLine(x, p){
  let out = `${TG_MONTH_LOVE[x.tg]}. ${MONTH_BRANCH_ADVICE[x.r.t]}`;
  if(x.personalDohwa && x.isDohwa) out += ` On top of that, your own Peach Blossom branch ${ZHI[x.mb]} (${ZHI_H[x.mb]}) arrives as a Peach Blossom month too — meetings this month are very likely to stay with you.`;
  else if(x.personalDohwa) out += ` Your own Peach Blossom branch ${ZHI[x.mb]} (${ZHI_H[x.mb]}) arrives this month — meetings this month are very likely to stay with you.`;
  else if(x.isDohwa) out += ` A Peach Blossom branch (Ja/O/Myo/Yu) arrives — the more you go out and meet people, the more connections stick.`;
  if(x.stemHap) out += ` The month stem ${GAN[x.ms]} forms a heavenly harmony with your day stem ${GAN[p.dStem]} — first-sight attraction comes easily this month.`;
  return out;
}

function yukhapOf(b){
  for(let i = 0; i < YUKHAP.length; i++){ const pr = YUKHAP[i]; if(pr[0] === b) return pr[1]; if(pr[1] === b) return pr[0]; }
  return b;
}
const ZHI_MAIN = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8]; // main stem of 子丑寅卯辰巳午未申酉戌亥
function spouseStar(p){
  const isF = (p.s.gender || 'F') === 'F';
  const tgList = [];
  p.s.pillars.forEach(pl => {
    if(pl.unknown) return;
    tgList.push(tenGod(p.dStem, pl.stem));
    tgList.push(tenGod(p.dStem, ZHI_MAIN[pl.branch]));
  });
  const jeong = isF ? '정관' : '정재';
  const pyeon = isF ? '편관' : '편재';
  const jc = tgList.filter(t => t === jeong).length;
  const pc = tgList.filter(t => t === pyeon).length;
  let kind = '무';
  if(jc && pc) kind = '혼합'; else if(jc) kind = '정'; else if(pc) kind = '편';
  return { kind, starName: isF ? 'Officer star' : 'Wealth star', jeong, pyeon, jc, pc, tgList };
}
function partnerInfo(p){
  const partnerStem = (p.dStem + 5) % 10; // heavenly-harmony partner
  const el = GAN_EL[partnerStem];
  const fillEl = p.lack.length ? p.lack[0] : p.s.counts.indexOf(Math.min.apply(null, p.s.counts));
  const partnerBranch = yukhapOf(p.dBranch);
  const star = spouseStar(p);
  const charmPts = (p.isDohwaDay ? 1 : 0) + p.dohwaHits.length + p.yearDohwaHits.length + (p.hyeomPos.length ? 1 : 0);
  const charmLevel = charmPts >= 3 ? 2 : (charmPts >= 1 ? 1 : 0);
  return { partnerStem, el, fillEl, partnerBranch, star, charmLevel,
           prof: PARTNER_EL[el], fillProf: PARTNER_EL[fillEl],
           look: PARTNER_LOOK[el], bLook: BRANCH_LOOK[p.dBranch], hyeomBranch: HONGYEOM[partnerStem] };
}

/* ============================================================
   6. Render — result header · chart
   ============================================================ */
function renderHead(p){
  const s = p.s;
  const nm = displayName();
  const grade = p.grade;
  const tags = [];
  tags.push(`<span class="tag hot">${GAN_H[s.dStem]}${ZHI_H[s.dBranch]} Day Pillar</span>`);
  tags.push(`<span class="tag">${GAN[s.dStem]} ${EL[GAN_EL[s.dStem]]} day stem · ${STEM_LOVE[s.dStem].img}</span>`);
  tags.push(`<span class="tag">${STATUS_LABEL[p.status] || 'Single'}</span>`);
  const dh = p.dohwaHits.length + p.yearDohwaHits.length + (p.isDohwaDay ? 1 : 0);
  if(dh) tags.push(`<span class="tag gold">Peach Blossom ${dh}</span>`);
  if(p.hyeomPos.length) tags.push(`<span class="tag gold">Red Charm</span>`);
  if(p.yHap) tags.push(`<span class="tag hot">丁壬 Harmony</span>`);
  $('resHead').innerHTML =
    `<p class="kicker">2027 JEONGMI · ${nm === 'You' ? 'YOUR' : nm.toUpperCase() + "'S"} LOVE SAJU</p>` +
    `<h2>${nm},<br>in 2027 your red thread is<br><span>${grade.g}</span>.</h2>` +
    `<p>${yearRelHead(p)}. Chapter 1 opens up your love chart first.</p>` +
    `<div class="tags">${tags.join('')}</div>`;
}

function renderChart(p){
  const s = p.s;
  const pillarsHtml = s.pillars.map(pl => {
    if(pl.unknown) return `<div class="pillar unk"><span class="pk">HOUR</span><span class="ps">unknown</span></div>`;
    return `<div class="pillar${pl.label === 'Day' ? ' day' : ''}"><span class="pk">${pl.label.toUpperCase()}</span>` +
      `<span class="ph">${GAN_H[pl.stem]}</span><span class="ps">${ZHI_H[pl.branch]}</span>` +
      (pl.label === 'Day' ? `<span class="me">Me</span>` : '') + `</div>`;
  }).join('');
  const mx = Math.max(1, ...s.counts);
  const obars = s.counts.map((v, i) =>
    `<div class="obar"><span class="nm">${EL[i]} ${EL_H[i]}</span><span class="track"><i class="fill" style="width:${Math.round(v / mx * 100)}%;background:${EL_COL[i]}"></i></span><span class="num">${v}</span></div>`
  ).join('');
  const de = GAN_EL[s.dStem];
  const t = String(Math.floor(s.mins / 60)).padStart(2, '0') + ':' + String(s.mins % 60).padStart(2, '0');
  $('chartCard').innerHTML =
    `<div class="eyebrow">YOUR LOVE CHART · FOUR PILLARS</div>` +
    `<div class="pillars">${pillarsHtml}</div>` +
    `<div class="obars">${obars}</div>` +
    `<div class="chart-foot">` +
      `<span>Day stem <b>${GAN[s.dStem]} (${GAN_H[s.dStem]})</b> ${EL[de]} (${EL_H[de]})</span><span class="sep">·</span>` +
      `<span>${s.dStem % 2 === 0 ? 'Yang' : 'Yin'} energy</span><span class="sep">·</span>` +
      `<span>${s.animal} year · ${GAN[s.ys]}${ZHI[s.yb].toLowerCase()}</span><span class="sep">·</span>` +
      `<span>${s.cal === 'lunar' ? 'Lunar → Solar ' : ''}${s.solar.y}.${String(s.solar.m).padStart(2, '0')}.${String(s.solar.d).padStart(2, '0')}${s.hasTime ? ' ' + t : ' time unknown'}</span>` +
    `</div>`;
}

function renderUnlockNote(){
  const el = $('unlockNote');
  if(!el) return;
  if(state.unlock && state.unlock.mode === 'paid'){
    el.innerHTML = `<span>✨ Payment confirmed — all 10 chapters are open.</span>`;
    el.classList.remove('hide');
  } else {
    el.innerHTML = '';
    el.classList.add('hide');
  }
}

/* ============================================================
   7. Render — Chapter 1 (free)
   ============================================================ */
function chapter1Html(p){
  const s = p.s, dStem = p.dStem, dBranch = p.dBranch;
  const stem = STEM_LOVE[dStem], branch = BRANCH_LOVE[dBranch];
  const nm = displayName();

  /* Innate love chart */
  const dohwaParts = dohwaSummary(p);
  const dohwaTxt = dohwaParts.length
    ? `The charm markers found in your chart are <b>${dohwaParts.join(' / ')}</b>. ` + (p.isDohwaDay ? 'In particular, your day branch is itself a Peach Blossom branch, so you carry an inborn pull that draws eyes even when you do nothing. ' : '') +
      (p.hyeomPos.length ? 'Red Charm is the star of allure that calls romantic attention — you stand out even in moments you are unaware of. ' : '') +
      'The important thing is that this charm isn\u2019t automatic — depending on which way you use it, it becomes Peach Blossom or a spark that calls a bad tie.'
    : `Your natal chart doesn't carry the Peach Blossom (Ja/O/Myo/Yu) or Red Charm clearly. That does not mean you lack charm at all — on the contrary, you are the <b>hidden Peach Blossom</b> type: your charm shows as people get close, and one person keeps their heart on you for a long time. Chapter 10 shows how to bring Peach Blossom out later in life.`;

  let spTxt;
  if(p.spGood.length){
    const g = p.spGood.map(x => `${POS_EN[x.pos]} ${ZHI[x.b]} (${ZHI_H[x.b]}) — ${relName(x.r)}`).join(', ');
    spTxt = `Your day branch locks into another pillar — <b>${g}</b>. When the love palace forms a harmony, people and ties attach naturally, and once close you rarely break with someone. `;
  } else if(p.spBad.length){
    const b = p.spBad.map(x => `${POS_EN[x.pos]} ${ZHI[x.b]} (${relName(x.r)})`).join(', ');
    spTxt = `Your day branch collides with another pillar — <b>${b}</b>. Attraction is strong, but the closer you get the more friction follows. Chapter 7 lays out the conflict points in detail. `;
  } else {
    spTxt = `Your day branch neither clashes nor tangles much with other pillars. The love palace is relatively independent, so you build love at your own pace. `;
  }
  spTxt += `${branch.charm}`;

  /* Repeated lack · pattern */
  const lackTxt = p.lack.length
    ? p.lack.map(e => OHAENG_LOVE[e].lack).join(' ')
    : `All five elements are present — rather than collapsing because one side is empty, you are the kind whose shape shifts with the person beside you.`;
  const overTxt = p.over.length
    ? p.over.map(e => OHAENG_LOVE[e].over).join(' ')
    : `Nor is any element clearly in excess — said kindly you are flexible, said less kindly the “one thing” that holds your centre may be weak.`;
  const g = p.domGroup ? TG_GROUP_TXT_LOVE[p.domGroup] : TG_GROUP_TXT_LOVE['식상'];

  /* 2027 love energy */
  const meterPct = p.score;
  const prevTop = state.cal.top.map(x => mLabel(x)).join(' · ');
  const prevWarn = state.cal.warn.map(x => mLabel(x)).join(' · ');

  return `<article class="chapter" id="ch1">
    <div class="chapter-head">
      <div class="chapter-num">01</div>
      <div class="ct"><p class="ck">CHAPTER 1 · FREE</p><h3>Your Love Chart and<br>the Wound That Repeats</h3></div>
    </div>
    <div class="chapter-body">
      <div class="cblock">
        <span class="ckicker">Innate love chart — reading the Peach Blossom</span>
        <h4>${GAN_H[dStem]}${ZHI_H[dBranch]} Day Pillar — ${stem.img} day stem · ${branch.sub} day branch</h4>
        <p><b>${stem.style}</b> ${stem.charm}</p>
        <p>Your love palace, the day branch ${ZHI[dBranch]} (${ZHI_H[dBranch]}), is ${branch.sub} — ${spTxt}</p>
        <div class="hbox"><div class="ht">Peach Blossom · Red Charm — inborn charm</div><p>${dohwaTxt}</p></div>
        <div class="poly-row pill-row">${[stem.kw, 'Peach Blossom ×' + (p.dohwaHits.length + p.yearDohwaHits.length + (p.isDohwaDay ? 1 : 0)), p.hyeomPos.length ? 'Red Charm' : 'Hidden Peach Blossom'].map(k => `<span class="tag">${k}</span>`).join('')}</div>
      </div>

      <div class="cblock">
        <span class="ckicker">The repeating lack · pattern</span>
        <h4>Where you break down when you love</h4>
        <p>${stem.lack}</p>
        <p>${stem.pattern}</p>
        <p>${branch.lack} ${branch.pattern}</p>
        <div class="hbox"><div class="ht">The grain of your love by element</div><p>${lackTxt} ${overTxt}</p></div>
        <div class="hbox"><div class="ht">Your love style through the ${g.kw} energy</div><p>${g.txt}</p></div>
        <div class="hbox"><div class="ht">So this is the love you truly want</div><p>${stem.want}</p></div>
        <div class="quote">“${stem.quote}” — Hongyeon</div>
      </div>

      <div class="cblock">
        <span class="ckicker">2027 Jeongmi year — the love forecast</span>
        <h4>${p.grade.g} · ${tgName(p.yTG)} (${SIPSIN_H[p.yTG]}) year</h4>
        <div class="meter">
          <div class="mt"><span>2027 love energy</span><b>${p.score} / 100</b></div>
          <div class="track"><i class="fill" style="width:${meterPct}%"></i></div>
          <div class="cap"><span>Reset</span><span>${p.grade.sub}</span><span>Bloom</span></div>
        </div>
        <p>${yearSummary(p)}</p>
        <p>${yearRelText(p)} ${sam27Text(p)}</p>
        <div class="hbox"><div class="ht">For you, now ‘${STATUS_SHORT[p.status] || 'Single'}’</div><p>${statusAdvice(p, state.cal)}</p></div>
        <div class="hbox"><div class="ht">2027 doors of connection at a glance</div><p>The months connections arrive are <b>${prevTop}</b>, and the months to be careful in are <b>${prevWarn}</b>. Which connection enters each month and what to do is laid out as a calendar in <b>Chapter 2</b>.</p></div>
        <div class="quote">“${plainName()}, that is where Chapter 1 ends. From the next chapter I will point out, one by one, the months your red thread actually moves.” — Hongyeon</div>
      </div>
    </div>
  </article>`;
}
const TG_GROUP_TXT_LOVE = {
 비겁:{ kw:'Peer (比劫)', txt:"The energy of being true to yourself is strong, so “being me” matters in love too. Pride is how you express affection — take care not to hide your heart because you hate losing." },
 식상:{ kw:'Output (食傷)', txt:"You feel and express well, so you create butterflies and sweetness in love. But feelings go straight into words, so holding criticism back one beat is your task." },
 재성:{ kw:'Wealth (財星)', txt:"You have the power to look after a partner practically and settle a relationship into daily life. But when give and take tilt, “after all I did” piles up as hurt." },
 관성:{ kw:'Officer (官星)', txt:"Responsibility and courtesy are in your bones, so you never take a relationship lightly. But you tighten yourself too hard — leave room so you don't hold your partner to the same standard." },
 인성:{ kw:'Resource (印星)', txt:"You think deeply and grow more attractive the more you learn. But if you calculate love in your head and delay expressing it, your partner has no way to know your heart." }
};

/* ============================================================
   8. Render — shared locked-chapter shell & unlock CTA
   ============================================================ */
function chapterShell(num, ck, title, bodyHtml, locked){
  const nn = num < 10 ? '0' + num : String(num);
  return `<article class="chapter${locked ? ' locked' : ''}" id="ch${num}">
    <div class="chapter-head">
      <div class="chapter-num">${nn}</div>
      <div class="ct"><p class="ck">${ck}</p><h3>${title}</h3></div>
    </div>
    <div class="chapter-body">${bodyHtml}</div>
  </article>`;
}

function lockedBody(num){
  const blur = {
    2:'The months connections arrive are … , … , … . Among them … is a month when a Peach Blossom branch overlaps, so first meetings stay with you for a long time. On the other hand, … warns of impulsive confessions and arguments, and in … you should …',
    3:'Your destined partner\u2019s face is … and their eyes are … . They are on the … side in height, their voice a … tone, their dressing …, and the signature you recognise at first glance is …',
    4:'Your destined partner has a … nature and works in the … field. The age gap is …, you meet at …, and the first point of contact is …',
    5:'What draws them to you is …, and the decisive moment that makes them come to you first is …. Your first line is …',
    6:'This person approaches at the pace of …. A good day to confess is … , and the push-pull rule is … …',
    7:'The bad tie you keep being drawn to is …. Especially the Clash of … can shake the relationship, so … lower the temperature of your words and … the hurt …',
    8:'Your 2027 reunion luck is … — a text may arrive in … . Your current status needs the prescription of … .',
    9:'The condition for a lasting connection is …, and the marriage · companion compatibility keywords are …. The picture of the home you will make together is …',
    10:'The colour that fills your missing … energy is …, and the hour that brings out Peach Blossom is … . Your 2027 lucky date dates are … , … …'
  }[num] || '';
  return `<div class="locked-blur" aria-hidden="true"><p>${blur}</p><p>${blur}</p><p>${blur.slice(0, 52)}…</p></div>
    <div class="lock-overlay">
      <span class="lock-badge">🔒 Chapter ${num} locked</span>
      <p>Purchase the reading to open this chapter in full.</p>
      <button class="btn gold js-pay" data-pay type="button">Unlock and keep reading</button>
    </div>`;
}

function unlockCtaHtml(p){
  return `<div class="unlock-cta" id="unlockCta">
    <p class="kicker">CHAPTERS 2–10 · THE FULL READING</p>
    <h3>Ready to see your red thread<br>in all <span>ten chapters</span>?</h3>
    <p class="uc-desc">The months 2027 connections arrive · your destined partner\u2019s looks and nature · push-pull and confession · red flags · reunion luck · marriage compatibility · Peach Blossom cures — all of it.</p>
    <div class="uc-price"><s>${usd(PAYMENT_CONFIG.originalPrice)}</s><strong>${usd(PAYMENT_CONFIG.price)}</strong><em>-${usd(PAYMENT_CONFIG.discount)}</em></div>
    <p class="uc-promo">${esc(PAYMENT_CONFIG.promoLabel)} · ${esc(PAYMENT_CONFIG.promoPeriod)}</p>
    <button class="btn primary js-pay" data-pay type="button">Unlock all 10 chapters · ${usd(PAYMENT_CONFIG.price)}</button>
    <p class="uc-note">Tap “Buy Unlock Code on Gumroad”, enter the code from your receipt, and all ten chapters open right away.</p>
  </div>`;
}

/* ============================================================
   9. Render — Chapter 2 (2027 calendar)
   ============================================================ */
function monthDetailHtml(x, p){
  const tagLabel = x.tag === 'top' ? 'Month connections arrive' : (x.tag === 'warn' ? 'A month to rest' : 'A flowing month');
  const tagCls = x.tag === 'top' ? 'hot' : (x.tag === 'warn' ? '' : 'gold');
  return `<div class="md-head"><h4>${mLabel(x)} · ${GAN[x.ms]}${ZHI[x.mb]} month</h4>
      <div class="md-tags"><span class="tag ${tagCls}">${tagLabel}</span><span class="tag">${tgName(x.tg)} ${SIPSIN_H[x.tg]}</span><span class="tag">${dateStr(x.td)} ${TERM_NAME[x.k]}~</span>${x.isDohwa ? '<span class="tag gold">Peach Blossom</span>' : ''}${x.personalDohwa ? '<span class="tag hot">My Peach Blossom</span>' : ''}${x.stemHap ? '<span class="tag hot">Stem harmony</span>' : ''}</div></div>
    <div class="md-row"><span class="k">This month\u2019s grain</span><span class="v">${monthLine(x, p)}</span></div>
    <div class="md-row"><span class="k">Day-branch relation</span><span class="v"><b>${relName(x.r)} (${x.r.m})</b> — ${x.r.d}</span></div>
    <div class="md-row"><span class="k">Action guide</span><span class="v">${TG_MONTH_ACTION[x.tg]}</span></div>
    <div class="md-row"><span class="k">Caution</span><span class="v">${TG_WARN[x.tg]}</span></div>`;
}

function ch2Html(p, cal){
  const topBoxes = cal.top.map(x =>
    `<div class="hbox"><div class="ht">Month connections arrive · ${mLabel(x)} (${GAN[x.ms]}${ZHI[x.mb]} month, after ${dateStr(x.td)} ${TERM_NAME[x.k]})</div><p>${monthLine(x, p)}</p></div>`
  ).join('');
  const warnTxt = cal.warn.map(x => `${mLabel(x)} (${GAN[x.ms]}${ZHI[x.mb]} month)`).join(' · ');
  const grid = cal.rows.map(x =>
    `<button class="m-cell${x.tag === 'top' ? ' top' : (x.tag === 'warn' ? ' warn' : '')}${x.k === state.selMonth ? ' on' : ''}" data-k="${x.k}" type="button"><span class="mc-m">${mLabel(x)}</span><span class="mc-g">${GAN[x.ms]}${ZHI[x.mb]}</span></button>`
  ).join('');
  const sel = cal.rows.filter(x => x.k === state.selMonth)[0] || cal.rows[0];
  const pw = state.p.dohwaDay;
  const dw = DOHWA_TIME[pw];
  const personalMonth = cal.rows.filter(x => x.personalDohwa).map(x => mLabel(x)).join(' · ') || 'none';
  const conflictTxt = cal.conflicts.length
    ? cal.conflicts.map(x => `${mLabel(x)} (${relName(x.r)})`).join(' · ') + ' — in these months especially, leave room in words and plans.'
    : 'There is no month forming Clash, Punishment, Break, or Harm directly with your day branch. The relationship flows relatively evenly.';

  return `<div class="cblock">
      <span class="ckicker">2027 Jeongmi — the love year as a calendar</span>
      <p>The 2027 calendar begins at the solar term <b>February (In month)</b> and runs for twelve months. We calculated how each month's stem and branch relate to your day branch ${ZHI[p.s.dBranch]} (${ZHI_H[p.s.dBranch]}), and which month the Peach Blossom branches (Ja/O/Myo/Yu) and heavenly harmonies arrive in. Tap a month below to check them one by one.</p>
      <div class="m-grid" id="mGrid">${grid}</div>
      <div class="m-detail" id="mDetail">${monthDetailHtml(sel, p)}</div>
    </div>
    <div class="cblock">
      <span class="ckicker">TOP 3 MONTHS CONNECTIONS ARRIVE</span>
      <h4>${cal.top.map(x => mLabel(x)).join(' · ')} — when your red thread moves brightest this year</h4>
      ${topBoxes}
      <div class="hbox"><div class="ht">Months to watch</div><p><b>${warnTxt}</b> — in these months postpone impulsive confessions, arguments, and break-up declarations by a day, and don't reach a conclusion when feelings rise.</p></div>
    </div>
    <div class="cblock">
      <span class="ckicker">Peach Blossom months · and months of Clash</span>
      <p>In 2027 the months a Peach Blossom branch arrives are <b>March (Myo), June (O), September (Yu), December (Ja)</b>. Among them, the month your own Peach Blossom seat ${ZHI[pw]} (${ZHI_H[pw]}) arrives is <b>${personalMonth}</b> — meetings this month are very likely to stay with you for a long time. The hour that brings out Peach Blossom is ${dw.time}, and the place is ${dw.place}.</p>
      <p><b>Months of Clash · Punishment · Break · Harm:</b> ${conflictTxt}</p>
      <div class="quote">“A connection comes in only when the month is right. Now that you have read your whole calendar in Chapter 2, let's go and see who that person is.” — Hongyeon</div>
    </div>`;
}

function paintMonth(p){
  const cal = state.cal;
  const x = cal.rows.filter(r => r.k === state.selMonth)[0] || cal.rows[0];
  const grid = $('mGrid');
  if(grid){
    grid.querySelectorAll('.m-cell').forEach(b => { b.classList.toggle('on', Number(b.dataset.k) === x.k); });
  }
  const d = $('mDetail');
  if(d) d.innerHTML = monthDetailHtml(x, p);
}

/* ============================================================
   10. Render — Chapter 3 (destined partner — looks, aura, style)
   ============================================================ */
function ch3Html(p, cal){
  const info = partnerInfo(p);
  const L = info.look, B = info.bLook, star = info.star;
  const ps = GAN[info.partnerStem], psh = GAN_H[info.partnerStem];
  const elName = EL[info.el], elH = EL_H[info.el];
  const fillName = EL[info.fillEl], fillH = EL_H[info.fillEl];
  const bName = ZHI[p.dBranch], bNameH = ZHI_H[p.dBranch];
  const hy = info.hyeomBranch;
  const fillLine = info.fillEl === info.el
    ? `And this ${elName} (${elH}) energy is exactly what is ${p.lack.length ? 'missing' : 'weakest'} in your own chart — their complexion, warmth, and atmosphere are the grain that fills your empty seat.`
    : `And the ${fillName} (${fillH}) energy that is ${p.lack.length ? 'missing' : 'weakest'} in you soaks through this person's expression and way of speaking — the longer you are beside them, the more at ease you feel.`;
  const tags = [
    ['Height sense', L.tagHeight], ['Build', L.tagBuild], ['Voice', L.tagVoice], ['Scent', L.tagScent], ['Wardrobe', L.tagWear]
  ].map(t => `<span class="look-tag"><b>${t[0]}</b> ${t[1]}</span>`).join('');
  const starLabel = star.kind === '무' ? 'None' : (star.kind === '혼합' ? 'Direct + Indirect' : (star.kind === '정' ? 'Direct' : 'Indirect'));
  const starLine = `${star.starName} ${starLabel}`;
  return `<div class="cblock">
      <span class="ckicker">Your destined partner — reading the appearance</span>
      <h4>${ps} (${psh}) day stem — a ${L.tag} born of ${elName} (${elH})</h4>
      <p>The partner who forms a heavenly harmony (天干合) with your day stem ${GAN[p.dStem]} (${GAN_H[p.dStem]}) is <b>${ps} (${psh})</b> — someone of the ${elName} (${elH}) grain. ${PARTNER_STEM[info.partnerStem]} Among that, their looks come through first as <b>${L.tag}</b>, a ${L.vibe} impression. Layer what your spouse palace ${bName} (${bNameH}) points to with the atmosphere the ${star.starName} creates, and the picture will form — “ah, so that is who they are.”</p>
      <p>${fillLine}</p>
      <div class="look-tags">${tags}</div>
    </div>
    <div class="cblock">
      <span class="ckicker">Face · eyes · overall impression</span>
      <h4>A ${L.vibe} first impression — start with the eyes and skin</h4>
      <p>${L.face}</p>
      <p><b>Spouse palace ${bName} (${bNameH}) adds</b> — ${B.face}</p>
      <div class="hbox"><div class="ht">The neatness your spouse star (${starLine}) creates</div><p>${SPOUSE_FACE_STYLE[star.kind]}</p></div>
    </div>
    <div class="cblock">
      <span class="ckicker">Build · height sense · walk and posture</span>
      <h4>${L.tagHeight} · ${L.tagBuild}</h4>
      <p>${L.body}</p>
      <p>${B.pose}</p>
    </div>
    <div class="cblock">
      <span class="ckicker">Voice · way of speaking · mood when smiling</span>
      <h4>${L.tagVoice}</h4>
      <p>${L.voice}</p>
      <div class="hbox"><div class="ht">One verbal habit</div><p>${L.speak}</p></div>
    </div>
    <div class="cblock">
      <span class="ckicker">Fashion · scent · outer details</span>
      <h4>${L.tagWear}</h4>
      <p>${L.style}</p>
      <dl class="kv">
        <dt>Scent</dt><dd>${L.tagScent}</dd>
        <dt>Wardrobe</dt><dd>${L.tagWear}</dd>
        <dt>Props</dt><dd>${B.item}</dd>
      </dl>
    </div>
    <div class="cblock">
      <span class="ckicker">The signature you recognise at first glance</span>
      <h4>${L.signature}</h4>
      <p>${L.signature2}</p>
      <div class="hbox"><div class="ht">The extra touch Peach Blossom · Red Charm add</div><p>${CHARM_LEVEL[info.charmLevel]} On them, Red Charm sits on ${ZHI[hy]} (${ZHI_H[hy]}) — ${HONGYEOM_CHARM[hy]}.</p></div>
      <div class="appear-grid">
        <div class="appear-row"><span class="ar-k">How to spot them ①</span><p>${L.spot[0]}</p></div>
        <div class="appear-row"><span class="ar-k">How to spot them ②</span><p>${L.spot[1]}</p></div>
        <div class="appear-row"><span class="ar-k">How to spot them ③</span><p>${L.spot[2]}</p></div>
      </div>
      <div class="quote">“You don't memorise a face. When you meet them and feel ‘wait, where have I seen you before?’ — that is the face your Saju remembers.” — Hongyeon</div>
    </div>`;
}

/* ============================================================
   11. Render — Chapter 4 (destined partner — nature, work, where you meet)
   ============================================================ */
function ch4Html(p, cal){
  const info = partnerInfo(p);
  const prof = info.prof;
  const el = info.el;
  const top = cal.top, t0 = top[0];
  const stem = STEM_LOVE[p.dStem];
  const stemTxt = `The partner who forms a heavenly harmony with your day stem ${GAN[p.dStem]} (${GAN_H[p.dStem]}) is <b>${GAN[info.partnerStem]} (${GAN_H[info.partnerStem]})</b> — someone carrying the energy of ${EL[info.el]} (${EL_H[info.el]}). ${PARTNER_STEM[info.partnerStem]}`;
  const fillTxt = info.fillEl !== info.el
    ? `One more thing — someone carrying the <b>${EL[info.fillEl]} (${EL_H[info.fillEl]})</b> energy that is empty in your chart suits you even better. The more they fill that grain, the more at ease you are and the longer the relationship lasts.`
    : `And that ${EL[info.el]} energy is exactly ${p.lack.length ? 'what was empty' : 'the weakest'} in your chart — this person can fill your empty seat precisely.`;
  const meetRows = (cal.rows || []).filter(x => x.stemHap).map(x => mLabel(x)).join(' · ');
  return `<div class="cblock">
      <span class="ckicker">Your destined partner — reading the nature</span>
      <h4>${stemTxt}</h4>
      <p>${prof.personality}</p>
      <p>${prof.personality2}</p>
      <p>${fillTxt}</p>
      <dl class="kv">
        <dt>Strength</dt><dd>${prof.strength}</dd>
        <dt>Watch out for</dt><dd>${prof.weakness}</dd>
        <dt>Age gap</dt><dd>${prof.age} — ${prof.ageDetail}</dd>
        <dt>One-line grain</dt><dd>${PARTNER_EL_TAG[el]} · ${prof.point}</dd>
      </dl>
      <div class="hbox"><div class="ht">Why this matches the love you truly want</div><p>${stem.want} — this person's “${prof.strength}” is the very grain that fills that wish.</p></div>
    </div>
    <div class="cblock">
      <span class="ckicker">Careers and how they work</span>
      <h4>${prof.jobs}</h4>
      <p>${prof.jobsDetail}</p>
      <div class="hbox"><div class="ht">Workplaces and groups where you are most likely to meet them</div><p>${prof.meetPlace}</p></div>
    </div>
    <div class="cblock">
      <span class="ckicker">Where and how you first meet</span>
      <h4>Where, and how, will you first cross paths?</h4>
      <p><b>Route</b> — connections are likely to arrive through ${prof.route}. By timing, <b>${joinMonths(top)}</b> — especially <b>${mLabel(t0)} (${GAN[t0.ms]}${ZHI[t0.mb]} month, after ${dateStr(t0.td)} ${TERM_NAME[t0.k]})</b> is strong for first crossing paths with them.${meetRows ? ` The stem-harmony month <b>${meetRows}</b> also brings first contact easily.` : ''}</p>
      <p><b>First contact</b> — ${prof.firstContact} So this moment doesn't slip past, write down one line about the impression of that day, and you will recognise them at the next meeting.</p>
      <p>The first impression is ${prof.first}. Wherever the first meeting was, the key to recognising them is <b>${prof.point}</b>. Even if you are not struck at first sight, if by the second or third meeting you feel “I am at ease with this person,” that is very likely the right one.</p>
      <div class="hbox"><div class="ht">What to watch at the first meeting</div><p>${stem.lack} This grain shows early at a first meeting, so rather than guessing their background, check “${prof.point.split('—')[0].trim()}” slowly.</p></div>
      <div class="quote">“The people you used to be drawn to have a different grain. Even if it is awkward at first — the one who endures that awkwardness is the right one.” — Hongyeon</div>
    </div>`;
}

/* ============================================================
   12. Render — Chapter 5 (what draws them · the decisive moment)
   ============================================================ */
function ch5Html(p, cal){
  const info = partnerInfo(p);
  const el = info.el;
  const stem = STEM_LOVE[p.dStem], branch = BRANCH_LOVE[p.dBranch];
  const top = cal.top, t0 = top[0];
  const luck = loveLuckyDates(p);
  const firstDate = luck[0];
  const dw = DOHWA_TIME[p.dohwaDay];
  const dh = p.dohwaHits.length + p.yearDohwaHits.length + (p.isDohwaDay ? 1 : 0);
  const dohwaLine = dh
    ? `Peach Blossom ×${dh}${p.hyeomPos.length ? ' · Red Charm' : ''} — ${dohwaSummary(p).join(' / ')}. An inborn pull that makes people look at you again without knowing why.`
    : 'Your Peach Blossom is the hidden kind, not showing on the surface — your charm appears as you get close, so you land far better on the third meeting than at first impression.';
  const donts = [PARTNER_DONT[el]];
  p.lack.forEach(e => donts.push(`<b>${EL[e]} missing</b> — ${LACK_CONFLICT[e]}`));
  return `<div class="cblock">
      <span class="ckicker">What draws them to you</span>
      <h4>${GAN[info.partnerStem]} (${GAN_H[info.partnerStem]}) — what grain of you the ${info.look.tag} person is drawn to</h4>
      <p>${PARTNER_ATTRACT[el]}</p>
      <ul>
        <li><b>The day stem's charm</b> — ${stem.charm}</li>
        <li><b>The day branch's charm</b> — ${branch.charm}</li>
        <li><b>The Peach Blossom's charm</b> — ${dohwaLine}</li>
      </ul>
      <div class="hbox"><div class="ht">For this person, this is strongest</div><p>When you show the grain of <b>${stem.kw.split('·')[0].trim()}</b> just as it is, their heart moves the most. Don't try to dress it up — remember the moment you laugh and speak your own way.</p></div>
    </div>
    <div class="cblock">
      <span class="ckicker">The decisive moment that makes them come to you first</span>
      <h4>${PARTNER_TRIGGER[el]}</h4>
      <p>The moment this person thinks “I am curious about that person” is usually <b>${LUCK_POINT[el]}</b>. Rather than trying to give a perfect impression from the first meeting, create this one scene and their heart moves first.</p>
      <div class="hbox"><div class="ht">The first line that makes them come to you</div><p>${PARTNER_OPENER[el]}</p></div>
      <p><b>When first contact goes well</b> — the months connections arrive are <b>${joinMonths(top)}</b>, especially <b>${mLabel(t0)} (${GAN[t0.ms]}${ZHI[t0.mb]} month, after ${dateStr(t0.td)} ${TERM_NAME[t0.k]})</b>. Your lucky day for a first talk is <b>${MONTH[firstDate.m]} ${firstDate.d} (${firstDate.w})</b>, and the place is <b>${dw.place}</b>. ${dw.tip}</p>
      <div class="quote">“Attraction is luck; stepping forward is courage. Your Saju has already spun the thread toward them. All that is left is one line.” — Hongyeon</div>
    </div>
    <div class="cblock">
      <span class="ckicker">The moment they cool — what not to do</span>
      <h4>Before their eyes turn away</h4>
      <ul>${donts.map(d => `<li>${d}</li>`).join('')}</ul>
      <p style="margin-top:10px">This person stays longest not when you hide your heart or push too hard, but <b>when they feel their own pace is respected</b>.</p>
    </div>`;
}
const LUCK_POINT = ['When you start something together', 'When you laugh and get excited together', 'When they see the tenderness of shared daily life', 'When they see your decision and honesty', 'A night of deep conversation'];

/* ============================================================
   13. Render — Chapter 6 (crush to dating — push-pull, confession, pace)
   ============================================================ */
const PARTNER_CONFESS = [
 '“I would like to keep seeing you from now on. We can take it slow.” — words that match their pace are the biggest confession for this person.',
 '“I like you. I mean it.” — on a good night, short and strong. They trust the temperature of words.',
 '“I want to see you for a long time. Next weekend, and the weekend after that — let’s spend them together.” — a confession offered as a promise works well.',
 '“I want to see you seriously. What do you think?” — short, clear, no loose ends.',
 '“I feel at ease with you. I wish this time would keep going.” — a quiet night, a quiet confession lingers deeply.'
];
function ch6Html(p, cal){
  const info = partnerInfo(p);
  const pace = PARTNER_PACE[info.el];
  const luck = loveLuckyDates(p);
  const firstD = luck[0], confD = luck[1];
  const top = cal.top, t0 = top[0];
  const warn = cal.warn.map(x => mLabel(x)).join(' · ');
  const stem = STEM_LOVE[p.dStem];
  const hapMonths = (cal.rows || []).filter(x => x.stemHap).map(x => mLabel(x)).join(' · ');
  return `<div class="cblock">
      <span class="ckicker">Their pace — from crush to dating</span>
      <h4>${pace.title}</h4>
      <p>${pace.desc}</p>
      <div class="pace-steps">
        <div class="pace-step"><span class="ps-k">STEP 1</span><p>${pace.step1}</p></div>
        <div class="pace-step"><span class="ps-k">STEP 2</span><p>${pace.step2}</p></div>
        <div class="pace-step"><span class="ps-k">STEP 3</span><p>${pace.step3}</p></div>
      </div>
      <div class="hbox"><div class="ht">The sign that they have opened their heart</div><p>${pace.signal}</p></div>
    </div>
    <div class="cblock">
      <span class="ckicker">Your push-pull · confession habits</span>
      <h4>${GAN[p.dStem]} (${GAN_H[p.dStem]}) day stem — the way you love, ${stem.kw}</h4>
      <p>${PUSH_PULL[p.dStem]}</p>
      <div class="hbox"><div class="ht">One confession line that works on them</div><p>${PARTNER_CONFESS[info.el]}</p></div>
    </div>
    <div class="cblock">
      <span class="ckicker">Confession timing — say it on these days</span>
      <h4>${mLabel(t0)} (${GAN[t0.ms]}${ZHI[t0.mb]} month, after ${dateStr(t0.td)} ${TERM_NAME[t0.k]}) is the first door</h4>
      <p>The months connections arrive in 2027 are <b>${joinMonths(top)}</b>. Among them <b>${mLabel(t0)}</b> is when the relationship's temperature rises most — a direct meeting and one word of certainty that month carries it forward.${hapMonths ? ` In the stem-harmony month <b>${hapMonths}</b>, confessions and moving forward also work well.` : ''}${p.yHap ? ' And 2027 丁 forms a 丁壬 harmony with your day stem — a confession around July lands especially well.' : ''}</p>
      <div class="dates">
        <div class="date-item"><div class="d">${firstD.m}.${firstD.d}</div><div class="w">${firstD.w}</div><div class="t">${firstD.act}</div></div>
        <div class="date-item"><div class="d">${confD.m}.${confD.d}</div><div class="w">${confD.w}</div><div class="t">${confD.act}</div></div>
      </div>
      <p style="margin-top:10px">On the other hand, in <b>${warn}</b> you may want to postpone impulsive confessions, arguments, and break-up declarations by a day. When feelings rise, don't conclude that day; lower the temperature with ordinary talk.</p>
      <div class="hbox"><div class="ht">Relationship-progress checklist</div><p>① They set the next plan first · ② A “did you get home?” text after meeting · ③ They mention you to friends once · ④ Busy yet they call instead of texting. Three of four, and you may confess.</p></div>
      <div class="quote">“A crush is a game of timing. Push too fast and they run; stand still too long and it cools. Your Saju has just told you that one step in between.” — Hongyeon</div>
    </div>`;
}

/* ============================================================
   14. Render — Chapter 7 (red flags · conflict)
   ============================================================ */
function ch7Html(p, cal){
  let spTxt;
  if(p.spBad.length){
    spTxt = p.spBad.map(x => `<b>${POS_EN[x.pos]} ${ZHI[x.b]} (${ZHI_H[x.b]}) — ${relName(x.r)}</b> (${SPOUSE_POS[x.pos]}): ${SPOUSE_REL[x.r.t]}`).join(' ');
  } else {
    spTxt = `In your natal chart there is no Clash, Punishment, Break, or Harm colliding head-on with your day branch. So much of the conflict begins <b>inside you</b> rather than with the partner — look at the element and Ten God triggers below.`;
  }
  const yBad = ['충', '형', '해'].indexOf(p.yRel.t) >= 0
    ? `But the 2027 annual branch Mi forms a <b>${relName(p.yRel)}</b> with your day branch, so this year a gust of change blows on relationships. ${yearRelText(p)}`
    : `The 2027 annual branch Mi stands in a <b>${relName(p.yRel)}</b> relation to your day branch — a year that flows without big collisions.`;

  const conflictTxt = cal.conflicts.length
    ? cal.conflicts.map(x => `<b>${mLabel(x)} (${GAN[x.ms]}${ZHI[x.mb]} month) — ${relName(x.r)}</b>: ${MONTH_BRANCH_ADVICE[x.r.t]}`).join(' ')
    : `Among the twelve months of 2027 none form a Clash, Punishment, Break, or Harm with your day branch. Still, in the months flagged as caution — <b>${joinMonths(cal.warn)}</b> — double-check words and plans.`;

  const flags = RED_FLAGS_BASE.concat([STEM_REDFLAG[p.dStem]]);
  const triggers = [];
  p.over.forEach(e => triggers.push(`<b>${EL[e]} excess</b> — ${OVER_CONFLICT[e]}.`));
  p.lack.forEach(e => triggers.push(`<b>${EL[e]} missing</b> — ${LACK_CONFLICT[e]}.`));
  if(!triggers.length) triggers.push('Your elements are well balanced, but when you are tired, watch the point where your usual strength goes too far.');
  triggers.push(`<b>${STEM_LOVE[p.dStem].kw} energy</b> — ${STEM_LOVE[p.dStem].pattern}`);

  return `<div class="cblock">
      <span class="ckicker">Conflict points carved into your natal chart</span>
      <h4>Where do you keep colliding?</h4>
      <p>${spTxt}</p>
      <p>${yBad}</p>
    </div>
    <div class="cblock">
      <span class="ckicker">2027 caution months and times of conflict</span>
      <h4>In these months, lower the temperature of your words</h4>
      <p>${conflictTxt}</p>
    </div>
    <div class="cblock">
      <span class="ckicker">Red-flag checklist</span>
      <h4>What the people you keep being drawn to have in common</h4>
      <ul>${flags.map(f => `<li>${f}</li>`).join('')}</ul>
      <p style="margin-top:10px">If <b>two or more</b> of these apply, that person may have been called not because you love them but because <b>your Saju wants to learn the repeat</b>.</p>
    </div>
    <div class="cblock">
      <span class="ckicker">Conflict triggers — the moment that calls a break-up</span>
      <h4>The lines that come out when you are breaking</h4>
      <ul>${triggers.map(t => `<li>${t}</li>`).join('')}</ul>
      <div class="quote">“A bad tie does not arrive as a bad tie from the start. It always walks to the place where you hurt the most. Closing that door is your part.” — Hongyeon</div>
    </div>`;
}

/* ============================================================
   15. Render — Chapter 8 (reunion luck · letting go · by status)
   ============================================================ */
function ch8Html(p, cal){
  const rel = p.yRel.t;
  const status = p.status || 'solo';
  const order = ['solo', 'crush', 'dating', 'broken'];
  const contactMonths = (cal.rows || []).filter(x => ['육합', '삼합'].indexOf(x.r.t) >= 0).map(x => `${mLabel(x)} (${relName(x.r)})`).join(' · ');
  const contactTxt = contactMonths
    ? `The months when the annual branch forms a harmony with your day branch are <b>${contactMonths}</b>. Old messages and chance encounters happen easily in these months.`
    : 'Among the twelve months of 2027 none form a harmony with your day branch — a year when clearing rather than reunion gains strength.';
  const reAdvice = ['충', '형', '해', '파'].indexOf(rel) >= 0
    ? 'In 2027 clearing comes before reunion. Even if a text arrives, answer a day later, and when they say “let\u2019s meet,” say you will set the place and time yourself. If you feel like starting again, write down three things that are different from back then — if they are not different, do not start.'
    : 'If a text arrives, write down three things that are different from back then — if they are not different, do not start again. Reunion is not checking your longing; it only means something when both of you have changed.';
  const rxCards = order.map(k => {
    const rx = STATUS_RX[k];
    const cur = k === status;
    return `<div class="rx-card${cur ? ' cur' : ''}">
        <div class="rx-t">${cur ? '<span class="tag hot">Your status now</span>' : ''}${rx.title}</div>
        <p>${rx.desc}</p>
        <div class="rx-do"><b>✓ Try</b> — ${rx.do.join(' / ')}</div>
        <div class="rx-dont"><b>✕ Avoid</b> — ${rx.dont.join(' / ')}</div>
      </div>`;
  }).join('');
  return `<div class="cblock">
      <span class="ckicker">2027 reunion luck — if a text comes from them</span>
      <h4>${GAN[p.dStem]} (${GAN_H[p.dStem]}) day stem — spouse palace meets 2027 Mi in “${relName(p.yRel)}”</h4>
      <p>${REUNION_BY_REL[rel]}</p>
      <div class="hbox"><div class="ht">Months a text may arrive</div><p>${contactTxt}</p></div>
      <div class="hbox"><div class="ht">If you are thinking of reuniting</div><p>${reAdvice}</p></div>
    </div>
    <div class="cblock">
      <span class="ckicker">Prescription for letting go — how to release one person</span>
      <h4>${GAN[p.dStem]} (${GAN_H[p.dStem]}) day stem's way of letting go</h4>
      <p>${LETGO_BY_STEM[p.dStem]}</p>
      <div class="hbox"><div class="ht">One line for today</div><p>“${STEM_LOVE[p.dStem].quote}” — Hongyeon</p></div>
    </div>
    <div class="cblock">
      <span class="ckicker">Prescription by current relationship status</span>
      <h4>For you, now ‘${STATUS_LABEL[status] || 'Single'}’</h4>
      <p>Read the highlighted card for your status first. The others may apply soon, so skim them too.</p>
      <div class="rx-list">${rxCards}</div>
      <div class="hbox"><div class="ht">One-line prescription for 2027, by your status</div><p>${statusAdvice(p, cal)}</p></div>
      <div class="quote">“Lingering is not what remains — it is what you are holding. Opening your hand is not forgetting; it is making a seat to receive the next person.” — Hongyeon</div>
    </div>`;
}

/* ============================================================
   16. Render — Chapter 9 (lasting connection · marriage keywords)
   ============================================================ */
function ch9Html(p, cal){
  const info = partnerInfo(p);
  const mk = MARRY_KEYWORDS[info.el];
  const tags = mk.tags.map(t => `<span class="look-tag">#${t}</span>`).join('');
  const bName = ZHI[p.dBranch], bNameH = ZHI_H[p.dBranch];
  const luck = loveLuckyDates(p);
  const dateTrip = luck[2], dateAdv = luck[4];
  const top = cal.top, t0 = top[0];
  const stem = STEM_LOVE[p.dStem];
  const star = info.star;
  let cond;
  if(p.spGood.length){
    const g = p.spGood.map(x => `${POS_EN[x.pos]} ${ZHI[x.b]} (${ZHI_H[x.b]}) ${relName(x.r)}`).join(', ');
    cond = `Your spouse palace ${bName} (${bNameH}) forms ${g} — a chart where once close, you rarely break with someone. So the one who lasts is more likely “someone who has stayed beside you a long time” than “someone with a big spark from the start.”`;
  } else if(p.spBad.length){
    const b = p.spBad.map(x => `${POS_EN[x.pos]} ${ZHI[x.b]} ${relName(x.r)}`).join(', ');
    cond = `Your spouse palace ${bName} (${bNameH}) collides in ${b} — attraction is strong, but the closer you get the more friction follows. To last, “a conversation that accepts differences” is the first condition. Read the conflict points of Chapter 7 along with this.`;
  } else {
    cond = `Your spouse palace ${bName} (${bNameH}) is not much tangled with other pillars — you last with someone who respects your space. A relationship “where each has their own time even together” is the most comfortable for this chart.`;
  }
  const fillName = EL[info.fillEl], fillH = EL_H[info.fillEl];
  const fillTxt = `And someone who fills the <b>${fillName} (${fillH})</b> energy that is ${p.lack.length ? 'missing' : 'weakest'} in you — in dating butterflies matter, in marriage the grain of daily life matters. The person with whom you breathe easily is the one with that grain.`;
  const starLabel = star.kind === '무' ? 'None' : (star.kind === '혼합' ? 'Direct + Indirect' : (star.kind === '정' ? 'Direct' : 'Indirect'));
  const starDesc = star.kind === '무'
    ? 'A spouse tie is less something shown on the surface; someone who grows close stays beside you for a long time.'
    : (star.kind === '정' ? 'The marriage tie firms up in formal settings, introductions, and family approval.'
      : (star.kind === '혼합' ? 'A marriage where you fill each other\u2019s empty places rather than fitting a mould suits you well.'
        : 'A “twist” tie — meeting someone in an unexpected place — suits you well on the way to marriage.'));
  return `<div class="cblock">
      <span class="ckicker">The condition for a lasting connection</span>
      <h4>${p.spGood.length ? 'The spouse palace is in harmony — once connected, for long' : (p.spBad.length ? 'The spouse palace collides — someone who accepts differences' : 'The spouse palace is independent — someone who respects your own space')}</h4>
      <p>${cond}</p>
      <p>${fillTxt}</p>
      <div class="hbox"><div class="ht">The love you truly want</div><p>${stem.want} — to last with this person, you need to practise giving a little of your “${stem.kw}” energy to each other.</p></div>
    </div>
    <div class="cblock">
      <span class="ckicker">Marriage · companion compatibility keywords</span>
      <h4>Marriage keywords with a ${EL[info.el]} (${EL_H[info.el]}) person</h4>
      <div class="look-tags">${tags}</div>
      <p style="margin-top:10px">${mk.life}</p>
      <div class="hbox"><div class="ht">The picture of the home you will make together</div><p>${mk.scene}</p></div>
      <div class="hbox"><div class="ht">One caution for married life</div><p>${mk.caution}</p></div>
    </div>
    <div class="cblock">
      <span class="ckicker">Married life told by the spouse palace ${bName} (${bNameH})</span>
      <h4>${ZHI_H[p.dBranch]} ${bName} — your place after marriage</h4>
      <p>${MARRIAGE_BRANCH[p.dBranch]}</p>
      <p>Spouse star is <b>${star.starName} ${starLabel}</b> — ${starDesc}</p>
    </div>
    <div class="cblock">
      <span class="ckicker">Good months to bring up marriage talk</span>
      <h4>A proposal · meeting the families · moving in together — say it then</h4>
      <p>Words that raise the relationship a step land well in <b>${mLabel(t0)} (${GAN[t0.ms]}${ZHI[t0.mb]} month, after ${dateStr(t0.td)} ${TERM_NAME[t0.k]})</b>. The months connections arrive are <b>${joinMonths(top)}</b>.</p>
      <div class="dates">
        <div class="date-item"><div class="d">${dateTrip.m}.${dateTrip.d}</div><div class="w">${dateTrip.w}</div><div class="t">${dateTrip.act}</div></div>
        <div class="date-item"><div class="d">${dateAdv.m}.${dateAdv.d}</div><div class="w">${dateAdv.w}</div><div class="t">${dateAdv.act}</div></div>
      </div>
      <div class="quote">“Marriage isn't the story of the most splendid day. It is the question of who you want to spend the most ordinary weekend with. Your Saju is already drawing the face of that weekend.” — Hongyeon</div>
    </div>`;
}

/* ============================================================
   17. Render — Chapter 10 (Peach Blossom cures · action guide)
   ============================================================ */
function ch10Html(p, cal){
  const fillEl = p.lack.length ? p.lack[0] : p.s.counts.indexOf(Math.min.apply(null, p.s.counts));
  const L = LOVE_LUCK[fillEl];
  const dwBranch = p.dohwaDay;
  const dw = DOHWA_TIME[dwBranch];
  const dohwaMonths = cal.rows.filter(x => x.personalDohwa || x.isDohwa).map(x => mLabel(x)).join(' · ');
  const personalMonths = cal.rows.filter(x => x.personalDohwa).map(x => mLabel(x)).join(' · ') || '★';
  const luckDates = loveLuckyDates(p);
  const top = cal.top[0];

  const monthRows = cal.rows.map(x => {
    const tl = x.tag === 'top' ? 'Connection month' : (x.tag === 'warn' ? 'Resting month' : 'Flowing month');
    const cls = x.tag === 'top' ? 'hot' : (x.tag === 'warn' ? '' : 'gold');
    return `<div class="md-row"><span class="k">${mLabel(x)}<br>${GAN[x.ms]}${ZHI[x.mb]}</span><span class="v"><span class="tag ${cls}" style="margin-right:4px">${tl}</span>${TG_MONTH_ACTION[x.tg]}</span></div>`;
  }).join('');

  return `<div class="cblock">
      <span class="ckicker">Peach Blossom cure ① — call connections with the element to fill</span>
      <h4>Fill the ${p.lack.length ? 'empty' : 'weakest'} ${EL[fillEl]} (${EL_H[fillEl]}) energy</h4>
      <dl class="kv">
        <dt>Lucky colour</dt><dd>${L.color}</dd>
        <dt>Number · direction</dt><dd>${L.num} · ${L.dir}</dd>
        <dt>Suits you</dt><dd>${L.place}</dd>
        <dt>Small action</dt><dd>${L.act}</dd>
        <dt>Lucky date</dt><dd>${L.date}</dd>
      </dl>
      <div class="hbox"><div class="ht">Try this from today</div><p>${L.act} — repeat just this one thing for one month in 2027. That is how the missing ${EL[fillEl]} energy is filled.</p></div>
    </div>
    <div class="cblock">
      <span class="ckicker">Peach Blossom cure ② — the hour and place that bring it out</span>
      <h4>${ZHI[dwBranch]} (${ZHI_H[dwBranch]}) Peach Blossom — ${dw.time}</h4>
      <p>Your Peach Blossom seat is <b>${ZHI[dwBranch]} (${ZHI_H[dwBranch]})</b>. The hour that calls connections is <b>${dw.time}</b>, and the place is <b>${dw.place}</b>. ${dw.tip}</p>
      <p>In 2027 the months Peach Blossom arrives are <b>${dohwaMonths}</b>, and among them the months your own Peach Blossom seat arrives directly are <b>${personalMonths}</b>. On the first weekend of these months, be sure to go out and meet people.</p>
    </div>
    <div class="cblock">
      <span class="ckicker">Peach Blossom cure ③ — the red thread ritual</span>
      <h4>Hongyeon's red thread ritual</h4>
      <ul>
        <li>Tie a single red thread around your left little finger, and once a day think: <b>“It's okay to step forward first.”</b></li>
        <li>On heavy days don't untie it — just write <b>three lines</b> of that day's hurt on paper and set them down.</li>
        <li>On the first day of the month connections arrive (<b>${mLabel(top)}</b>), tie a fresh thread and go out to the hour and place that bring out Peach Blossom.</li>
      </ul>
    </div>
    <div class="cblock">
      <span class="ckicker">2027 lucky date dates</span>
      <h4>Say it on these days and it lands well</h4>
      <div class="dates">${luckDates.map(x => `<div class="date-item"><div class="d">${x.m}.${x.d}</div><div class="w">${x.w}</div><div class="t">${x.act}</div></div>`).join('')}</div>
      <p style="margin-top:10px;font-size:12px;color:var(--ink3)">Chosen in half-year spans across 2027 — days that form Six or Three Harmony with your day branch, where Peach Blossom overlaps, and that avoid Clash and Punishment.</p>
    </div>
    <div class="cblock">
      <span class="ckicker">2027 monthly love action guide</span>
      <h4>Twelve months — move like this</h4>
      ${monthRows}
      <div class="quote">“Now you know it all. Saju is not a fixed fate — it is a map of where you slip. In 2027, don't fall twice in the same spot.” — Hongyeon</div>
    </div>`;
}

/* ============================================================
   18. Render — Chapters 2–10 wrap & whole result
   ============================================================ */
function renderChaptersWrap(p){
  const unlocked = isUnlocked();
  const cal = state.cal;
  let html = '';
  html += chapterShell(2, 'CHAPTER 2 · 2027 LOVE CALENDAR', 'The 2027 love flow and<br>the months connections arrive', unlocked ? ch2Html(p, cal) : lockedBody(2), !unlocked);
  html += chapterShell(3, 'CHAPTER 3 · YOUR DESTINED PARTNER — APPEARANCE', 'Your destined partner —<br>face, eyes, aura, build, voice, style', unlocked ? ch3Html(p, cal) : lockedBody(3), !unlocked);
  html += chapterShell(4, 'CHAPTER 4 · YOUR DESTINED PARTNER — NATURE', 'Your destined partner —<br>nature, career, where you meet and first contact', unlocked ? ch4Html(p, cal) : lockedBody(4), !unlocked);
  html += chapterShell(5, 'CHAPTER 5 · WHAT DRAWS THEM & THE DECISIVE MOMENT', 'What draws them to you &<br>the decisive moment that makes them come first', unlocked ? ch5Html(p, cal) : lockedBody(5), !unlocked);
  html += chapterShell(6, 'CHAPTER 6 · FROM CRUSH TO DATING', 'From crush to dating —<br>push-pull, confession, relationship pace', unlocked ? ch6Html(p, cal) : lockedBody(6), !unlocked);
  html += chapterShell(7, 'CHAPTER 7 · RED FLAGS AND CONFLICT', 'The red flags you must avoid<br>and your conflict points', unlocked ? ch7Html(p, cal) : lockedBody(7), !unlocked);
  html += chapterShell(8, 'CHAPTER 8 · REUNION LUCK & BY STATUS', 'Reunion luck, letting go,<br>and a prescription for your status', unlocked ? ch8Html(p, cal) : lockedBody(8), !unlocked);
  html += chapterShell(9, 'CHAPTER 9 · LASTING CONNECTION AND MARRIAGE', 'A lasting connection and<br>marriage · companion keywords', unlocked ? ch9Html(p, cal) : lockedBody(9), !unlocked);
  html += chapterShell(10, 'CHAPTER 10 · PEACH BLOSSOM CURES AND ACTION GUIDE', 'Peach Blossom cures to draw connections,<br>lucky dates, and a monthly guide', unlocked ? ch10Html(p, cal) : lockedBody(10), !unlocked);
  if(!unlocked) html += unlockCtaHtml(p);
  $('chaptersWrap').innerHTML = html;

  if(unlocked){
    const grid = $('mGrid');
    if(grid){
      grid.querySelectorAll('.m-cell').forEach(btn => btn.addEventListener('click', () => {
        state.selMonth = Number(btn.dataset.k);
        paintMonth(state.p);
      }));
    }
  }
  bindPayTriggers();
}

function renderResult(scroll){
  if(!state.p) return;
  const p = state.p;
  $('resultSec').classList.remove('hide');
  renderHead(p);
  renderChart(p);
  renderUnlockNote();
  $('chapter1').innerHTML = chapter1Html(p);
  renderChaptersWrap(p);
  updateBottomBar();
  updateTopBtn();
  if(scroll){
    const el = $('resultSec');
    if(el && el.scrollIntoView) setTimeout(() => { try{ el.scrollIntoView({ behavior:'smooth', block:'start' }); }catch(e){} }, 60);
  }
}

/* ============================================================
   14. Payment · unlock-code modal
   ============================================================ */
function openPayModal(){
  renderPayModal();
  $('payMask').classList.add('on');
  $('payModal').classList.add('on');
  try{ document.body.classList.add('lock-scroll'); }catch(e){}
}
function closePay(){
  $('payMask').classList.remove('on');
  $('payModal').classList.remove('on');
  try{ document.body.classList.remove('lock-scroll'); }catch(e){}
}
function renderPayModal(){
  const cfg = PAYMENT_CONFIG;
  const lk = cfg.links || {};
  const gumroadUrl = lk.gumroad || '';

  if(isUnlocked()){
    $('payBody').innerHTML =
      `<div class="modal-item">
        <div class="mi-name">${esc(cfg.productName)}</div>
        <div class="mi-promo" style="margin-top:8px">Unlock code verified · all 10 chapters are open</div>
      </div>
      <button class="btn primary" id="goUnlockedBtn" type="button" style="margin-top:14px">${state.p ? 'Continue from Chapter 2' : 'Enter your birth date'}</button>`;
    const gu = $('goUnlockedBtn');
    if(gu) gu.addEventListener('click', () => {
      closePay();
      if(state.p) scrollToEl($('ch2'));
      else scrollToEl($('inputSec'));
    });
    return;
  }

  $('payBody').innerHTML =
    `<div class="modal-item">
      <div class="mi-name">${esc(cfg.productName)}</div>
      <div class="mi-price"><s>${usd(cfg.originalPrice)}</s><span><strong>${usd(cfg.price)}</strong><em>-${usd(cfg.discount)}</em></span></div>
      <div class="mi-promo">${esc(cfg.promoLabel)} · ${esc(cfg.promoPeriod)}</div>
    </div>
    <div class="pay-steps">
      <div class="pay-step">
        <div class="ps-head"><span class="ps-num">STEP 1</span><span class="ps-title">Buy your Unlock Code on Gumroad</span></div>
        <p class="ps-desc">A one-time payment of ${usd(cfg.price)} on Gumroad. Your Unlock Code is on the receipt and the Content page right after checkout.</p>
        <a class="pay-dm" id="gumroadBuyBtn" href="${esc(gumroadUrl)}" target="_blank" rel="noopener noreferrer">Buy Unlock Code on Gumroad (${usd(cfg.price)})</a>
      </div>
      <div class="pay-step">
        <div class="ps-head"><span class="ps-num">STEP 2</span><span class="ps-title">Enter your Unlock Code</span></div>
        <p class="ps-desc">Type the code from your Gumroad receipt, and all ten chapters open at once.</p>
        <div class="code-row">
          <input class="code-input" id="codeInput" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Unlock code" aria-label="Unlock code">
          <button class="btn primary code-btn" id="unlockBtn" type="button">Unlock all 10 chapters</button>
        </div>
        <p class="code-err" id="codeErr" role="alert"></p>
      </div>
    </div>
    <p class="pay-note">Your unlock is saved in this browser, so on the same device you won't need to enter it again.</p>`;

  const ub = $('unlockBtn');
  if(ub) ub.addEventListener('click', submitUnlockCode);
  const ci = $('codeInput');
  if(ci && ci.addEventListener) ci.addEventListener('keydown', (e) => {
    if(e && (e.key === 'Enter' || e.keyCode === 13)){ if(e.preventDefault) e.preventDefault(); submitUnlockCode(); }
  });
}

function submitUnlockCode(){
  const inp = $('codeInput');
  const err = $('codeErr');
  const val = inp ? inp.value : '';
  if(checkUnlockCode(val)){
    if(err){ err.textContent = ''; err.classList.remove('on'); }
    state.unlock = { mode:'paid', at: new Date().toISOString().slice(0, 10), via:'code' };
    ss(LS.unlock, JSON.stringify(state.unlock));
    closePay();
    if(state.p) renderResult(false);
    updateBottomBar();
    toast('Unlock code verified — all 10 chapters are open');
    if(state.p) scrollToEl($('ch2'));
  } else {
    if(err){
      err.textContent = 'That code doesn\u2019t match. Please check the Unlock Code on your Gumroad receipt.';
      err.classList.add('on');
    }
    try{ if(inp && inp.focus) inp.focus(); }catch(e){}
  }
}

function bindPayTriggers(){
  if(!document.querySelectorAll) return;
  const nodes = document.querySelectorAll('.js-pay');
  for(let i = 0; i < nodes.length; i++){
    const n = nodes[i];
    if(n.__payBound) continue;
    n.__payBound = true;
    n.addEventListener('click', (e) => { if(e && e.preventDefault) e.preventDefault(); openPayModal(); });
  }
}

/* ============================================================
   15. Bottom bar · top button · toast
   ============================================================ */
function updateBottomBar(){
  const unlocked = isUnlocked();
  const info = $('bbInfo');
  if(!state.p){
    $('bbOrig').textContent = 'Regular ' + usd(PAYMENT_CONFIG.originalPrice);
    $('bbMain').textContent = usd(PAYMENT_CONFIG.price);
    $('bbSub').textContent = PAYMENT_CONFIG.promoLabel;
    $('bbBtn').textContent = 'View my Love Saju';
    $('bbBtn').classList.remove('gold');
    if(info) info.classList.remove('compact');
  } else if(!unlocked){
    $('bbOrig').textContent = 'Regular ' + usd(PAYMENT_CONFIG.originalPrice);
    $('bbMain').textContent = usd(PAYMENT_CONFIG.price);
    $('bbSub').textContent = 'Ch. 1 free · Limited offer';
    $('bbBtn').textContent = 'Unlock 10 chapters · ' + usd(PAYMENT_CONFIG.price);
    $('bbBtn').classList.remove('gold');
    if(info) info.classList.remove('compact');
  } else {
    $('bbOrig').textContent = 'Payment confirmed';
    $('bbMain').textContent = 'All 10 chapters open';
    $('bbSub').textContent = 'Unlock code verified';
    $('bbBtn').textContent = 'Go to Chapter 2';
    $('bbBtn').classList.add('gold');
    if(info) info.classList.add('compact');
  }
}
function updateTopBtn(){
  const b = $('topBtn');
  if(b) b.textContent = state.p ? 'Edit my details' : 'My Saju';
}
function toast(msg){
  const t = $('toast'); if(!t) return;
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('on'), 2600);
}
function scrollToEl(el){
  if(!el) return;
  try{ if(el.scrollIntoView) el.scrollIntoView({ behavior:'smooth', block:'start' }); }catch(e){}
}

/* ============================================================
   16. Form · events · boot
   ============================================================ */
function readForm(){
  form.name = (($('fName') && $('fName').value) || '').trim();
  form.date = ($('fDate') && $('fDate').value) || '';
  form.time = ($('fTime') && $('fTime').value) || '12:00';
  form.noTime = !!($('fNoTime') && $('fNoTime').checked);
  const gEl = $('fGender') && $('fGender').querySelector('.on');
  form.gender = gEl ? gEl.dataset.v : (form.gender || 'F');
  const cEl = $('fCal') && $('fCal').querySelector('.on');
  form.cal = cEl ? cEl.dataset.v : (form.cal || 'solar');
  form.leap = !!($('fLeap') && $('fLeap').checked);
  const sEl = $('fStatus') && $('fStatus').querySelector('.on');
  form.status = sEl ? sEl.dataset.v : (form.status || 'solo');
}
function persistForm(){
  ss(LS.name, form.name); ss(LS.date, form.date); ss(LS.time, form.time);
  ss(LS.noTime, form.noTime ? '1' : '0'); ss(LS.gender, form.gender);
  ss(LS.cal, form.cal); ss(LS.leap, form.leap ? '1' : '0'); ss(LS.status, form.status);
}
function loadForm(){
  form.name = gs(LS.name, '');
  form.date = gs(LS.date, '');
  form.time = gs(LS.time, '12:00');
  form.noTime = gs(LS.noTime, '0') === '1';
  form.gender = gs(LS.gender, 'F');
  form.cal = gs(LS.cal, 'solar');
  form.leap = gs(LS.leap, '0') === '1';
  form.status = gs(LS.status, 'solo');
}
function applyFormToUI(){
  if($('fName')) $('fName').value = form.name;
  if($('fDate')) $('fDate').value = form.date;
  if($('fTime')){ $('fTime').value = form.time; $('fTime').disabled = form.noTime; }
  if($('fNoTime')) $('fNoTime').checked = form.noTime;
  if($('fLeap')) $('fLeap').checked = form.leap;
  if($('fLeapWrap')) $('fLeapWrap').classList.toggle('hide', form.cal !== 'lunar');
  segSet($('fCal'), form.cal); segSet($('fGender'), form.gender); segSet($('fStatus'), form.status);
}
function segSet(el, v){
  if(!el) return;
  el.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
}
function submitForm(scroll){
  readForm();
  if(!form.date){ toast('Please enter your birth date'); try{ if($('fDate')) $('fDate').focus(); }catch(e){} return; }
  const res = computeReading(form);
  if(!res){ toast('That date couldn\u2019t be calculated. Please check it again.'); return; }
  persistForm();
  state.saju = res.saju; state.p = res.p; state.cal = res.cal;
  state.selMonth = res.cal.top[0] ? res.cal.top[0].k : 0;
  renderResult(scroll !== false);
  toast(isUnlocked() ? 'Your Love Saju has been refreshed' : 'Chapter 1 is open — free');
}
function loadUnlock(){
  state.unlock = null;
  try{
    const raw = gs(LS.unlock, '');
    if(raw){ const u = JSON.parse(raw); if(u && u.mode === 'paid') state.unlock = u; }
  }catch(e){ state.unlock = null; }
}

function bindSeg(el, onPick){
  if(!el) return;
  el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    el.querySelectorAll('button').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
    if(onPick) onPick(b.dataset.v);
  }));
}

function boot(){
  loadForm();
  loadUnlock();
  applyFormToUI();

  /* calendar toggle */
  bindSeg($('fCal'), (v) => { if($('fLeapWrap')) $('fLeapWrap').classList.toggle('hide', v !== 'lunar'); });
  bindSeg($('fGender'));
  bindSeg($('fStatus'));

  if($('fNoTime')) $('fNoTime').addEventListener('change', (e) => {
    if($('fTime')) $('fTime').disabled = e.target.checked;
  });

  if($('fSubmit')) $('fSubmit').addEventListener('click', () => submitForm(true));
  if($('sampleBtn')) $('sampleBtn').addEventListener('click', () => {
    form.name = 'Harin'; form.date = '1997-05-21'; form.time = '08:30'; form.noTime = false;
    form.gender = 'F'; form.cal = 'solar'; form.leap = false; form.status = 'solo';
    applyFormToUI();
    submitForm(true);
  });

  /* landing CTAs */
  const toInput = () => {
    scrollToEl($('inputSec'));
    if($('formTitle')) $('formTitle').textContent = state.p ? 'Want to change your details?' : 'Tell me about you.';
    if($('formSub')) $('formSub').textContent = state.p ? 'Fix only what you want to change and I\u2019ll read it again.' : 'Your birth date and time is enough. I\u2019ll read from Chapter 1 right away.';
    try{ if($('fDate') && !form.date && $('fDate').focus) $('fDate').focus({ preventScroll:true }); }catch(e){}
  };
  if($('hookCta')) $('hookCta').addEventListener('click', toInput);
  if($('topBtn')) $('topBtn').addEventListener('click', toInput);
  if($('heroUnlockBtn')) $('heroUnlockBtn').addEventListener('click', () => {
    if(state.p){ openPayModal(); }
    else { toInput(); toast('Enter your birth date first — Chapter 1 is free'); }
  });

  /* bottom bar */
  if($('bbBtn')) $('bbBtn').addEventListener('click', () => {
    if(!state.p){ toInput(); return; }
    if(!isUnlocked()){ openPayModal(); return; }
    scrollToEl($('ch2'));
  });

  /* modal */
  if($('payMask')) $('payMask').addEventListener('click', closePay);
  if($('payClose')) $('payClose').addEventListener('click', closePay);

  /* reveal on scroll */
  if(typeof IntersectionObserver !== 'undefined'){
    try{
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => { if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin:'0px 0px -8% 0px' });
      document.querySelectorAll('.reveal').forEach(el => io.observe(el));
    }catch(e){}
  }

  bindPayTriggers();
  updateBottomBar();
  updateTopBtn();

  /* if a birth date is stored, quietly open the reading again */
  if(form.date){
    const res = computeReading(form);
    if(res){
      state.saju = res.saju; state.p = res.p; state.cal = res.cal;
      state.selMonth = res.cal.top[0] ? res.cal.top[0].k : 0;
      renderResult(false);
    }
  }
}

document.addEventListener('DOMContentLoaded', boot);
