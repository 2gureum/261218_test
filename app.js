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

  function calculateMbti() {
    const scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };

    answers.forEach((selectedIdx, qIdx) => {
      if (selectedIdx === null) return;
      const trait = QUESTIONS[qIdx].options[selectedIdx].trait;
      scores[trait] += 1;
    });

    // 동점일 경우 다른 지표 성향을 미세 가중치로 반영해 자연스럽게 결정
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

    return `${ei}${sn}${tf}${jp}`;
  }

  function showLoadingAndResult() {
    showScreen('loading');
    const mbti = calculateMbti();

    setTimeout(() => {
      renderResult(mbti, true);
      showScreen('result');
      isTransitioning = false;
    }, LOADING_DELAY_MS);
  }

  function renderResult(mbti, updateUrl = false) {
    const data = DOG_RESULTS[mbti] || DOG_RESULTS.ENFP;

    resultEmojiEl.textContent = data.emoji;
    resultMbtiChipEl.textContent = data.mbti;
    resultNicknameEl.textContent = data.nickname;
    resultDogNameEl.textContent = data.dogName;
    resultSummaryEl.textContent = data.summary;

    resultTraitsEl.innerHTML = '';
    data.traits.forEach((trait) => {
      const li = document.createElement('li');
      li.textContent = trait;
      resultTraitsEl.appendChild(li);
    });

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
