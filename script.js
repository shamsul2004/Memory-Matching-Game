const selectors = {
  boardContainer: document.querySelector('.board-container'),
  board: document.querySelector('.board'),
  moves: document.querySelector('.moves'),
  timer: document.querySelector('.timer'),
  win: document.querySelector('.win'),
};

const state = {
  gameStarted: false,
  flippedCards: 0,
  totalFlips: 0,
  totalTime: 0,
  loop: null,
};

const shuffle = array => {
  const clonedArray = [...array];
  for (let i = clonedArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [clonedArray[i], clonedArray[j]] = [clonedArray[j], clonedArray[i]];
  }
  return clonedArray;
};

const pickRandom = (array, items) => {
  const clonedArray = [...array];
  const randomPicks = [];

  for (let i = 0; i < items; i++) {
    const randIndex = Math.floor(Math.random() * clonedArray.length);
    randomPicks.push(clonedArray[randIndex]);
    clonedArray.splice(randIndex, 1);
  }

  return randomPicks;
};

const generateGame = () => {
  const dimensions = selectors.board.getAttribute('data-dimension');

  if (dimensions % 2 !== 0) {
    throw new Error('The dimension of the board must be an even number.');
  }

  const emojis = ['🐶', '🐱', '🐭', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁'];
  const picks = pickRandom(emojis, (dimensions * dimensions) / 2);
  const items = shuffle([...picks, ...picks]);

  const cards = `
    <div class="board" data-dimension="${dimensions}" style="grid-template-columns: repeat(${dimensions}, auto);">
      ${items.map(item => `
        <div class="card">
          <div class="card-front"></div>
          <div class="card-back">${item}</div>
        </div>
      `).join('')}
    </div>
  `;

  const parser = new DOMParser().parseFromString(cards, 'text/html');
  selectors.board.replaceWith(parser.querySelector('.board'));
  selectors.board = document.querySelector('.board'); // Reassign after replacing
};

const startGame = () => {
  state.gameStarted = true;

  state.loop = setInterval(() => {
    state.totalTime++;
    selectors.moves.innerText = `${state.totalFlips} Moves`;
    selectors.timer.innerText = `Time: ${state.totalTime} sec`;
  }, 1000);
};

const flipBackCards = () => {
  document.querySelectorAll('.card:not(.matched)').forEach(card => {
    card.classList.remove('flipped');
  });
  state.flippedCards = 0;
};

const flipCard = card => {
  if (!state.gameStarted) startGame();

  if (!card.classList.contains('flipped') && state.flippedCards < 2) {
    card.classList.add('flipped');
    state.flippedCards++;
    state.totalFlips++;

    if (state.flippedCards === 2) {
      const flippedCards = document.querySelectorAll('.flipped:not(.matched)');
      const [first, second] = flippedCards;

      if (first.innerText === second.innerText) {
        first.classList.add('matched');
        second.classList.add('matched');
      }

      setTimeout(() => {
        flipBackCards();
      }, 1000);
    }

    if (!document.querySelectorAll('.card:not(.matched)').length) {
      setTimeout(() => {
        selectors.boardContainer.classList.add('flipped');
        clearInterval(state.loop);
      }, 1000);
    }
  }
};

const attachEventListeners = () => {
  document.addEventListener('click', event => {
    const target = event.target.closest('.card');
    if (target && !target.classList.contains('flipped')) {
      flipCard(target);
    }
  });
};

generateGame();
attachEventListeners();
