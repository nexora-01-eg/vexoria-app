'use strict';

const { lessons, quiz } = window.VEXORIA_CONTENT;
const STORAGE_KEY = 'vexoria-system-01-v1';
const main = document.getElementById('screen');
const storageNote = document.getElementById('storage-note');
const digits = new Intl.NumberFormat('ar-EG', { useGrouping: false });
const number = (n) => digits.format(n);
const latin = (n) => String(n).padStart(2, '0');
const lab = ['أ', 'ب', 'ج'];
const captions = [[0.4, 3.6, 'I am Vexoria.'],[4, 7.8, 'I do not sell you motivation.'],[7.8, 11.9, 'I show you the mechanism behind what you do.'],[11.9, 15.5, 'And then I give you one move.']];
const paths = {
  left:'M18 12H5m5-5-5 5 5 5', right:'M6 12h13m-5-5 5 5-5 5',
  check:'m4 12 5 5L20 6'
};
const icon = (name) => `<svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const empty = () => ({ done: [], answers: [], cursor: 0, finished: false, route: 'home', y: 0, video: 0 });
let storageAvailable = true;

function lessonIndex(route) {
  const id = /^lesson-([1-5])$/.exec(route);
  return id ? Number(id[1]) - 1 : -1;
}
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty();
    let old;
    try { old = JSON.parse(raw); } catch { return empty(); }
    if (!old || typeof old !== 'object') return empty();
    const state = empty();
    state.done = [...new Set(Array.isArray(old.done) ? old.done.filter(i => Number.isInteger(i) && i >= 0 && i < lessons.length) : [])];
    if (state.done.length === lessons.length && Array.isArray(old.answers)) {
      for (const [i, pick] of old.answers.slice(0, quiz.length).entries()) {
        if (!Number.isInteger(pick) || pick < 0 || pick >= quiz[i].answers.length) break;
        state.answers.push(pick);
      }
    }
    state.cursor = Number.isInteger(old.cursor) ? Math.max(0, Math.min(quiz.length - 1, state.answers.length, old.cursor)) : Math.max(0, state.answers.length - 1);
    state.finished = old.finished === true && state.answers.length === quiz.length;
    state.route = typeof old.route === 'string' ? old.route : 'home';
    state.y = Math.max(0, Math.min(10000, Number(old.y) || 0));
    state.video = Math.max(0, Math.min(25, Number(old.video) || 0));
    return state;
  } catch {
    storageAvailable = false;
    return empty();
  }
}
const state = load();
function save() {
  if (storageAvailable) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch { storageAvailable = false; }
  }
  if (!storageAvailable) storageNote.textContent = 'الحفظ مش متاح في المتصفح ده. لو قفلته ممكن تفقد تقدّمك.';
}
function valid(route) {
  if (route === 'home' || route === 'map' || lessonIndex(route) >= 0) return route;
  if (route === 'quiz' && state.done.length === lessons.length) return state.finished ? 'result' : 'quiz';
  if (route === 'result' && state.finished) return 'result';
  return 'map';
}
function back(to, text = 'خريطة النظام') {
  return `<button class="back" type="button" data-to="${to}">${icon('right')}${text}</button>`;
}
function button(label, action, { kind = 'primary', arrow = true, disabled = false } = {}) {
  return `<button class="${kind}" type="button" ${action}${disabled ? ' disabled' : ''}>${label}${arrow ? icon('left') : ''}</button>`;
}
function progress(filled, max, label) {
  return `<div class="track" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${filled}">${Array.from({length:max}, (_, i) => `<span${i < filled ? ' class="filled"' : ''} aria-hidden="true"></span>`).join('')}</div>`;
}
function home() {
  const started = state.done.length > 0;
  return `<section class="frame hero" aria-labelledby="title">
    <figure class="hero-portrait enter">
      <img src="entity.webp" width="750" height="1125" fetchpriority="high" alt="كيان فيكسوريا بملابس سوداء مطرزة بالذهب">
      <figcaption class="plate-id tech" dir="ltr" lang="en"><span>CITIZEN X</span><span>FILE 01</span></figcaption>
    </figure>
    <div class="hero-copy enter">
      <p class="stamp tech" lang="en"><bdi>THE FIRST SYSTEM</bdi></p>
      <h1 id="title" data-heading tabindex="-1"><span>نظام مكافحة</span> <span class="line-two">التسويف</span></h1>
      <p class="english-name" lang="en" dir="ltr">Anti-Procrastination System</p>
      <p class="promise">حوّل مهمة مأجّلها لأول خطوة تقدر تعملها النهارده.</p>
      ${button(started ? 'كمّل النظام' : 'ابدأ النظام', 'data-to="map"')}
    </div>
  </section>`;
}
function map() {
  const current = lessons.findIndex((_, i) => !state.done.includes(i));
  const ready = state.done.length === lessons.length;
  const quizLabel = state.finished ? 'شوف نتيجتك' : state.answers.length ? 'كمّل الاختبار' : 'ابدأ الاختبار';
  return `<section class="frame narrow lobby enter" aria-labelledby="title">
    <div class="page-top">${back('home','البداية')}<span class="tech" lang="en" dir="ltr">V / 01</span></div>
    <header class="room-banner glass">
      <p class="stamp tech" lang="en"><bdi>THE SYSTEM MAP</bdi></p>
      <h1 class="page-h" id="title" data-heading tabindex="-1">خريطة النظام</h1>
      <p class="map-sub">٥ دروس عملية. وفي الآخر ١٠ أسئلة.</p>
    </header>
    <div class="progress-wrap glass">
      <div class="progress-copy"><span>الدروس اللي خلصتها</span><span class="ratio" dir="ltr">${number(state.done.length)} / ${number(lessons.length)}</span></div>
      ${progress(state.done.length, lessons.length, 'تقدم الدروس')}
    </div>
    <h2 class="section-h list-title">رحلتك</h2>
    <ol class="lesson-list">
      ${lessons.map((l, i) => {
        const done = state.done.includes(i);
        return `<li class="${done ? 'done' : ''}"><span class="node" aria-hidden="true">${done ? icon('check') : latin(i + 1)}</span>
          <button class="lesson-link${i === current ? ' current' : ''}" type="button" data-to="lesson-${i + 1}">
            <span><span class="name">${l.title}</span><span class="latin" lang="en" dir="ltr">${l.code}</span></span>
            <span class="status">${done ? 'خلصت' : i === current ? 'ابدأ هنا' : 'مفتوح'}</span>
          </button></li>`;
      }).join('')}
    </ol>
    <div class="map-end reveal">
      ${button(ready ? quizLabel : 'الاختبار النهائي', `data-to="${state.finished ? 'result' : 'quiz'}"`, {disabled:!ready})}
      ${ready ? '' : '<small>الاختبار بيفتح لما تخلّص الدروس الخمسة.</small>'}
    </div>
  </section>`;
}
function media() {
  return `<section class="video-block glass" aria-labelledby="media-h">
    <div class="video-head">
      <h2 class="section-h" id="media-h">لقاء مع الكيان</h2>
      <p>فيديو تمهيدي · ٢٥ ثانية</p>
    </div>
    <div class="video-media" dir="ltr"><video controls playsinline preload="metadata" poster="entity.webp" aria-label="فيديو فيكسوريا التمهيدي" src="episode-01.mp4"></video></div>
    <div class="video-copy">
      <blockquote class="caption-card">لو اللي <span class="blue">بيعلّمك</span>…<br>مش <span class="red">إنسان</span>؟</blockquote>
      <details><summary>خلاصة المقدمة بالنص</summary><p>فيكسوريا بيقدّم طريقة تفهم بيها إيه اللي بيوقفك، وبعدها حركة واحدة تقدر تجربها. الدرس الأول بيبدأ من هنا: تعرف السبب قبل ما تحاول تغيّر عادتك.</p><p class="latin transcript" lang="en" dir="ltr">I am Vexoria. I do not sell you motivation. I show you the mechanism behind what you do. And then I give you one move.</p></details>
      <p class="media-error" hidden>الفيديو مش شغّال دلوقتي. تقدر تقرأ الخلاصة وتبدأ الدرس.</p>
    </div>
  </section>`;
}
function lesson(i) {
  const l = lessons[i];
  const complete = state.done.includes(i);
  return `<article class="frame read lesson enter" aria-labelledby="title">
    <div class="page-top">${back('map')}<span class="save-count">الدرس ${number(i + 1)} من ${number(lessons.length)}</span></div>
    <header class="lesson-head">
      <div class="lesson-intro"><h1 class="page-h" id="title" data-heading tabindex="-1">${l.title}</h1><span class="duration">حوالي ${number(l.time)} دقايق</span></div>
      <p class="english-name" lang="en" dir="ltr">${l.code}</p>
    </header>
    ${i === 0 ? media() : ''}
    <section class="read-section"><h2 class="section-h">الفكرة</h2><p>${l.idea}</p></section>
    <section class="rule glass reveal"><h2 class="section-h">القاعدة العملية</h2><p>${l.rule}</p></section>
    <section class="read-section reveal"><h2 class="section-h">مثال</h2><p>${l.example}</p></section>
    <section class="read-section drill reveal"><h2 class="section-h">جرّب دلوقتي</h2><p>${l.drill}</p></section>
    <div class="lesson-end">${complete ? '<span class="save-count">الدرس ده خلصته.</span>' : ''}${button(complete ? 'ارجع للخريطة' : 'خلصت', complete ? 'data-to="map"' : `data-done="${i}"`)}</div>
  </article>`;
}
function quizScreen() {
  const i = Math.min(currentQuestion, quiz.length - 1);
  const q = quiz[i];
  const answered = i < state.answers.length;
  const pick = state.answers[i];
  const right = pick === q.correct;
  const label = i === quiz.length - 1 ? 'شوف النتيجة' : 'السؤال اللي بعده';
  return `<section class="frame read quizscreen${answered ? '' : ' enter'}" aria-labelledby="title">
    <div class="page-top">${back('map')}<span class="tech" lang="en" dir="ltr">THE CHECK</span></div>
    <div class="quiz-counter"><span>الاختبار النهائي</span><strong dir="ltr">${latin(i + 1)} / ${latin(quiz.length)}</strong></div>
    ${progress(state.answers.length, quiz.length, 'عدد الأسئلة المجابة')}
    <h1 class="question" id="title" data-heading tabindex="-1">${q.prompt}</h1>
    <div class="options" role="group" aria-label="الاختيارات">
      ${q.answers.map((option, j) => {
        const isCorrect = answered && j === q.correct;
        const isWrong = answered && j === pick && !right;
        return `<button type="button" class="option${isCorrect ? ' is-correct' : ''}${isWrong ? ' is-wrong' : ''}" data-answer="${j}"${answered ? ' aria-disabled="true"' : ''}>
          <span class="option-index" aria-hidden="true">${isCorrect ? icon('check') : lab[j]}</span><span>${option}${isCorrect ? '<span class="option-caption">الإجابة الصح</span>' : isWrong ? '<span class="option-caption">اختيارك</span>' : ''}</span>
        </button>`;
      }).join('')}
    </div>
    ${answered ? `<div class="feedback glass" tabindex="-1" role="status"><strong>${right ? 'إجابة صح' : 'إجابة مش صح'}</strong><p>${q.why[pick]}</p></div>${button(label,'data-next')}` : ''}
  </section>`;
}
function result() {
  const correct = quiz.reduce((total, q, i) => total + Number(state.answers[i] === q.correct), 0);
  const missed = [...new Set(quiz.filter((q, i) => state.answers[i] !== q.correct).map(q => q.lesson))];
  return `<section class="frame read result enter" aria-labelledby="title">
    <div class="page-top">${back('map')}<span class="tech" lang="en" dir="ltr">SYSTEM 01</span></div>
    <div class="result-card glass">
      <span class="tech" lang="en" dir="ltr">SESSION COMPLETE</span>
      <h1 class="page-h" id="title" data-heading tabindex="-1">خلصت النظام</h1>
      <div class="score" dir="ltr" aria-hidden="true"><span>${latin(correct)}</span><small> / ${quiz.length}</small></div>
      <span class="sr-only">${number(correct)} من ${number(quiz.length)} إجابات صح</span>
      <p>${correct === quiz.length ? 'جاوبت على كل الأسئلة صح. جرّب دلوقتي تختار مهمة مأجّلها وتطبّق عليها أول حركة.' : 'اختار مهمة مأجّلها وطبّق عليها أول حركة. ولو حابب تعيد الاختبار، راجع الدروس اللي محتاجة تدريب تحت.'}</p>
      ${button('ارجع لخريطة النظام', 'data-to="map"')}
    </div>
    ${missed.length ? `<section class="review-list" aria-labelledby="review-h"><h2 class="section-h" id="review-h">دروس ترجع لها</h2><ul>${missed.map(i => `<li><button class="subtle" type="button" data-to="lesson-${i + 1}">${lessons[i].title}${icon('left')}</button></li>`).join('')}</ul></section>` : ''}
    <div class="result-controls"><button class="quiet" type="button" data-retry>أعد الاختبار</button></div>
  </section>`;
}

let currentQuestion = 0;
let observer;
let scrollTimer;
function stopScrollSave() { clearTimeout(scrollTimer); }
function settleScroll() { state.y = Math.round(window.scrollY); save(); }
function setLocation(route, replace) {
  const hash = route === 'home' ? '' : `#${route}`;
  if (hash !== location.hash) {
    const url = location.pathname + location.search + hash;
    const method = replace ? 'replaceState' : 'pushState';
    history[method]({ route }, '', url);
  }
}
function show(route, { initial = false, replace = false, scroll = 0, focus = true } = {}) {
  clearTimeout(scrollTimer);
  if (observer) observer.disconnect();
  state.route = valid(route);
  state.y = scroll;
  if (state.route === 'quiz') currentQuestion = state.cursor;
  const i = lessonIndex(state.route);
  const views = {home,map,quiz:quizScreen,result};
  main.innerHTML = i >= 0 ? lesson(i) : views[state.route]();
  setLocation(state.route, initial || replace);
  if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    observer = new IntersectionObserver((entries) => {
      entries.forEach(({target,isIntersecting}) => {
        if (!isIntersecting) return;
        if (target.getBoundingClientRect().top > innerHeight * .58) target.classList.add('seen');
        observer.unobserve(target);
      });
    }, {threshold:.12});
    main.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }
  const video = main.querySelector('video');
  if (video) {
    if (typeof VTTCue === 'function') {
      const subtitles = video.addTextTrack('captions', 'English', 'en');
      for (const [start, end, text] of captions) subtitles.addCue(new VTTCue(start, end, text));
    }
    video.addEventListener('loadedmetadata', () => {
      if (state.video > 0 && state.video < video.duration - .3) video.currentTime = state.video;
    }, {once:true});
    const captureVideo = () => { if (Math.abs(state.video - video.currentTime) >= 1 || video.paused) { state.video = video.currentTime; save(); } };
    video.addEventListener('timeupdate', captureVideo);
    video.addEventListener('pause', captureVideo);
    video.addEventListener('error', () => { main.querySelector('.media-error').hidden = false; }, {once:true});
  }
  if (focus && !initial) main.querySelector('[data-heading]')?.focus({preventScroll:true});
  window.scrollTo(0,scroll);
  if (scroll && initial) document.fonts?.ready.then(() => {
    if (state.route === route && Math.abs(window.scrollY - scroll) > 12) window.scrollTo(0,scroll);
  });
  save();
}
main.addEventListener('click', (event) => {
  const control = event.target.closest('button');
  if (!control || control.disabled || control.getAttribute('aria-disabled') === 'true') return;
  if (control.dataset.to) { show(control.dataset.to); return; }
  if (control.hasAttribute('data-done')) {
    const i = Number(control.dataset.done);
    if (!state.done.includes(i)) state.done.push(i);
    show('map');
    return;
  }
  if (control.hasAttribute('data-retry')) {
    state.answers = [];
    state.cursor = 0;
    state.finished = false;
    show('quiz');
    return;
  }
  if (control.hasAttribute('data-answer') && state.route === 'quiz' && currentQuestion === state.answers.length) {
    state.answers.push(Number(control.dataset.answer));
    main.innerHTML = quizScreen();
    main.querySelector('.feedback').focus();
    settleScroll();
    return;
  }
  if (control.hasAttribute('data-next') && state.route === 'quiz' && currentQuestion < state.answers.length) {
    if (currentQuestion + 1 === quiz.length) {
      state.finished = true;
      show('result');
    } else {
      currentQuestion++;
      state.cursor = currentQuestion;
      main.innerHTML = quizScreen();
      main.querySelector('[data-heading]').focus({preventScroll:true});
      window.scrollTo(0,0);
      settleScroll();
    }
  }
});
window.addEventListener('scroll', () => { stopScrollSave(); scrollTimer = setTimeout(settleScroll,120); }, {passive:true});
window.addEventListener('pagehide', settleScroll);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') settleScroll(); });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('popstate', () => {
  const route = location.hash.slice(1);
  if (route !== 'screen') show(route || 'home', {replace:true});
});
document.querySelector('.skip').addEventListener('click', (event) => { event.preventDefault(); main.focus({preventScroll:false}); });
const requested = location.hash.slice(1);
const initial = requested && requested !== 'screen' ? requested : state.route;
show(initial, {initial:true,scroll: initial === state.route ? state.y : 0});
