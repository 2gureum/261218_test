(() => {
  const TOTAL_QUESTIONS = QUESTIONS.length;
  const LOADING_DELAY_MS = 1400;

  let currentIndex = 0;
  let answers = new Array(TOTAL_QUESTIONS).fill(null);
  let isTransitioning = false;
  let toastTimer = null;

  // DOM 요소
  const progressHeader = document.getElementById('progress-header');
  const progressLabel = document.getElementById('progress-label');
  const progressFill = document.getElementById('progress-fill');
  const progressTrack = document.getElementById('progress-track');
  const prevBtn = document.getElementById('prev-btn');

  const screens = {
    start: document.getElementById('screen-start'),
    quiz: document.getElementById('screen-quiz'),
    loading: document.getElementById('screen-loading'),
    result: document.getElementById('screen-result'),
  };

  const startBtn = document.getElementById('start-btn');
  const questionNumberEl = document.getElementById('question-number');
  const questionTextEl = document.getElementById('question-text');
  const optionsListEl = document.getElementById('options-list');

  const resultEmojiEl = document.getElementById('result-emoji');
  const resultMbtiChipEl = document.getElementById('result-mbti-chip');
  const resultNicknameEl = document.getElementById('result-nickname');
  const resultDogNameEl = document.getElementById('result-dog-name');
  const resultSummaryEl = document.getElementById('result-summary');
  const resultTraitsEl = document.getElementById('result-traits');
  const mbtiGaugeListEl = document.getElementById('mbti-gauge-list');
  const resultProsEl = document.getElementById('result-pros');
  const resultConsEl = document.getElementById('result-cons');
  const resultGrowthEl = document.getElementById('result-growth');
  const resultHowToUseEl = document.getElementById('result-how-to-use');
  const resultBestAtEl = document.getElementById('result-best-at');

  const goodEmojiEl = document.getElementById('good-emoji');
  const goodNameEl = document.getElementById('good-name');
  const goodMbtiEl = document.getElementById('good-mbti');
  const goodDescEl = document.getElementById('good-desc');

  const badEmojiEl = document.getElementById('bad-emoji');
  const badNameEl = document.getElementById('bad-name');
  const badMbtiEl = document.getElementById('bad-mbti');
  const badDescEl = document.getElementById('bad-desc');

  const shareBtn = document.getElementById('share-btn');
  const retryBtn = document.getElementById('retry-btn');
  const toastEl = document.getElementById('toast');

  function showScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });

    if (name === 'quiz') {
      progressHeader.classList.remove('hidden');
    } else {
      progressHeader.classList.add('hidden');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateProgress() {
    const step = currentIndex + 1;
    const percent = Math.round((step / TOTAL_QUESTIONS) * 100);
    progressLabel.textContent = `${step} / ${TOTAL_QUESTIONS}`;
    progressFill.style.width = `${percent}%`;
    progressTrack.setAttribute('aria-valuenow', String(percent));
    prevBtn.disabled = currentIndex === 0;
  }

  function renderQuestion() {
    const q = QUESTIONS[currentIndex];
    updateProgress();

    // 부드러운 질문 전환 애니메이션 재실행
    screens.quiz.classList.remove('question-swap');
    void screens.quiz.offsetWidth;
    screens.quiz.classList.add('question-swap');

    questionNumberEl.textContent = `Q${q.id}`;
    questionTextEl.textContent = q.question;
    optionsListEl.innerHTML = '';

    const labels = ['A', 'B', 'C', 'D'];
    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      if (answers[currentIndex] === idx) {
        btn.classList.add('selected');
      }

      const indexBadge = document.createElement('span');
      indexBadge.className = 'option-index';
      indexBadge.textContent = labels[idx];

      const textSpan = document.createElement('span');
      textSpan.textContent = opt.text;

      btn.appendChild(indexBadge);
      btn.appendChild(textSpan);

      btn.addEventListener('click', () => handleSelectOption(idx, btn));
      optionsListEl.appendChild(btn);
    });
  }

  function handleSelectOption(optionIndex, clickedBtn) {
    if (isTransitioning) return;
    isTransitioning = true;

    answers[currentIndex] = optionIndex;

    const allBtns = optionsListEl.querySelectorAll('.option-btn');
    allBtns.forEach((b) => b.classList.remove('selected'));
    clickedBtn.classList.add('selected');

    setTimeout(() => {
      if (currentIndex < TOTAL_QUESTIONS - 1) {
        currentIndex += 1;
        renderQuestion();
        isTransitioning = false;
      } else {
        showLoadingAndResult();
      }
    }, 220);
  }

  function getTraitScores() {
    const scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
    answers.forEach((selectedIdx, qIdx) => {
      if (selectedIdx === null) return;
      const trait = QUESTIONS[qIdx].options[selectedIdx].trait;
      scores[trait] += 1;
    });
    return scores;
  }

  function calculateMbti() {
    const scores = getTraitScores();

    // 동점(0:0 등)일 경우 다른 지표 성향을 미세 가중치로 반영해 자연스럽게 결정
    const ei =
      scores.E !== scores.I
        ? scores.E > scores.I
          ? 'E'
          : 'I'
        : scores.F + scores.P >= scores.T + scores.J
          ? 'E'
          : 'I';

    const sn =
      scores.S !== scores.N
        ? scores.S > scores.N
          ? 'S'
          : 'N'
        : scores.J >= scores.P
          ? 'S'
          : 'N';

    const tf =
      scores.T !== scores.F
        ? scores.T > scores.F
          ? 'T'
          : 'F'
        : scores.J >= scores.P
          ? 'T'
          : 'F';

    const jp =
      scores.J !== scores.P
        ? scores.J > scores.P
          ? 'J'
          : 'P'
        : scores.S >= scores.N
          ? 'J'
          : 'P';

    return { mbti: `${ei}${sn}${tf}${jp}`, scores };
  }

  function showLoadingAndResult() {
    showScreen('loading');
    const { mbti, scores } = calculateMbti();

    setTimeout(() => {
      renderResult(mbti, true, scores);
      showScreen('result');
      isTransitioning = false;
    }, LOADING_DELAY_MS);
  }

  function appendHighlightedTrait(li, text) {
    const parts = text.split(/\*\*(.+?)\*\*/g);
    parts.forEach((part, idx) => {
      if (idx % 2 === 1) {
        const strong = document.createElement('strong');
        strong.className = 'trait-highlight';
        strong.textContent = part;
        li.appendChild(strong);
      } else if (part) {
        li.appendChild(document.createTextNode(part));
      }
    });
  }

  function renderMbtiGauges(mbti, scores) {
    const hasAnswers = answers.some((a) => a !== null);
    const axes = [
      { left: 'E', right: 'I', leftName: '외향 (E)', rightName: '내향 (I)', idx: 0 },
      { left: 'S', right: 'N', leftName: '감각 (S)', rightName: '직관 (N)', idx: 1 },
      { left: 'T', right: 'F', leftName: '사고 (T)', rightName: '감정 (F)', idx: 2 },
      { left: 'J', right: 'P', leftName: '판단 (J)', rightName: '인식 (P)', idx: 3 },
    ];

    mbtiGaugeListEl.innerHTML = '';

    axes.forEach(({ left, right, leftName, rightName, idx }) => {
      let leftPct = 50;
      let rightPct = 50;

      if (hasAnswers && scores) {
        const lVal = scores[left] || 0;
        const rVal = scores[right] || 0;
        const total = lVal + rVal;
        if (total > 0) {
          leftPct = Math.round((lVal / total) * 100);
          rightPct = 100 - leftPct;
        }
      } else {
        // 공유 링크(?type=...)로 직접 들어온 경우 대표 비율 표시
        const winner = mbti[idx];
        leftPct = winner === left ? 70 : 30;
        rightPct = 100 - leftPct;
      }

      const winnerChar = mbti[idx];

      const item = document.createElement('div');
      item.className = 'gauge-item';

      const labels = document.createElement('div');
      labels.className = 'gauge-labels';

      const leftSpan = document.createElement('span');
      leftSpan.className = `gauge-side ${winnerChar === left ? 'winner' : ''}`;
      leftSpan.textContent = `${leftName} ${leftPct}%`;

      const rightSpan = document.createElement('span');
      rightSpan.className = `gauge-side ${winnerChar === right ? 'winner' : ''}`;
      rightSpan.textContent = `${rightPct}% ${rightName}`;

      labels.appendChild(leftSpan);
      labels.appendChild(rightSpan);

      const track = document.createElement('div');
      track.className = 'gauge-bar-track';

      const barLeft = document.createElement('div');
      barLeft.className = 'gauge-bar-left';
      barLeft.style.width = `${leftPct}%`;

      const barRight = document.createElement('div');
      barRight.className = 'gauge-bar-right';
      barRight.style.width = `${rightPct}%`;

      track.appendChild(barLeft);
      track.appendChild(barRight);

      item.appendChild(labels);
      item.appendChild(track);
      mbtiGaugeListEl.appendChild(item);
    });
  }

  function renderResult(mbti, updateUrl = false, scores = null) {
    const data = DOG_RESULTS[mbti] || DOG_RESULTS.ENFP;

    resultEmojiEl.textContent = data.emoji;
    resultMbtiChipEl.textContent = data.mbti;
    resultNicknameEl.textContent = data.nickname;
    resultDogNameEl.textContent = data.dogName;
    resultSummaryEl.textContent = data.summary;

    resultTraitsEl.innerHTML = '';
    data.traits.forEach((trait) => {
      const li = document.createElement('li');
      appendHighlightedTrait(li, trait);
      resultTraitsEl.appendChild(li);
    });

    renderMbtiGauges(data.mbti, scores);

    resultProsEl.innerHTML = '';
    data.pros.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      resultProsEl.appendChild(li);
    });

    resultConsEl.innerHTML = '';
    data.cons.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      resultConsEl.appendChild(li);
    });

    resultGrowthEl.textContent = data.growthPoint;
    resultHowToUseEl.textContent = data.howToUse;
    resultBestAtEl.textContent = data.bestAt;

    const goodDog = DOG_RESULTS[data.goodMatch.mbti];
    goodEmojiEl.textContent = goodDog.emoji;
    goodNameEl.textContent = goodDog.dogName;
    goodMbtiEl.textContent = `${goodDog.mbti} · ${goodDog.nickname}`;
    goodDescEl.textContent = data.goodMatch.desc;

    const badDog = DOG_RESULTS[data.badMatch.mbti];
    badEmojiEl.textContent = badDog.emoji;
    badNameEl.textContent = badDog.dogName;
    badMbtiEl.textContent = `${badDog.mbti} · ${badDog.nickname}`;
    badDescEl.textContent = data.badMatch.desc;

    if (updateUrl) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('type', data.mbti);
        window.history.replaceState({}, '', url.toString());
      } catch (_) {
        // file:// 환경 등에서는 URL 변경을 생략
      }
    }
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2400);
  }

  async function handleShare() {
    const currentMbti = resultMbtiChipEl.textContent.trim();
    let shareUrl = window.location.href;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('type', currentMbti);
      shareUrl = url.toString();
    } catch (_) {
      // fallback
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showToast('결과 링크가 클립보드에 복사되었어요! 🐾');
        return;
      }
    } catch (_) {
      // fallback 실행
    }

    const tempInput = document.createElement('input');
    tempInput.value = shareUrl;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    showToast('결과 링크가 클립보드에 복사되었어요! 🐾');
  }

  function resetQuiz() {
    currentIndex = 0;
    answers = new Array(TOTAL_QUESTIONS).fill(null);
    isTransitioning = false;

    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('type');
      window.history.replaceState({}, '', url.toString());
    } catch (_) {
      // ignore
    }

    showScreen('start');
  }

  // 이벤트 바인딩
  startBtn.addEventListener('click', () => {
    currentIndex = 0;
    answers = new Array(TOTAL_QUESTIONS).fill(null);
    isTransitioning = false;
    renderQuestion();
    showScreen('quiz');
  });

  prevBtn.addEventListener('click', () => {
    if (isTransitioning || currentIndex === 0) return;
    currentIndex -= 1;
    renderQuestion();
  });

  shareBtn.addEventListener('click', handleShare);
  retryBtn.addEventListener('click', resetQuiz);

  // 공유 링크(?type=ENFP)로 접속 시 바로 결과 화면 표시
  function initFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const sharedType = (params.get('type') || '').toUpperCase();
      if (sharedType && DOG_RESULTS[sharedType]) {
        renderResult(sharedType, false);
        showScreen('result');
      }
    } catch (_) {
      // ignore
    }
  }

  initFromUrl();
})();
