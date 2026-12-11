const resistanceIcons = [
  { value: 'R', label: 'Rebelde', team: 'resistance' },
  { value: '✦', label: 'Alianza Rebelde', team: 'resistance' },
  { value: 'R2', label: 'Droide astromecánico', team: 'resistance' }
];

const darkIcons = [
  { value: 'V', label: 'Lado Oscuro', team: 'dark' },
  { value: '◉', label: 'Estrella de la muerte', team: 'dark' },
  { value: 'S', label: 'Alto mando imperial', team: 'dark' }
];

const state = {
  players: [
    { name: '', icon: resistanceIcons[0], score: 0 },
    { name: '', icon: darkIcons[0], score: 0 }
  ],
  board: Array(3).fill(null).map(() => Array(3).fill(null)),
  currentPlayer: 0,
  gameOver: false,
  matchOver: false,
  difficulty: 'beginner',
  matchesToWin: 3
};

const screens = {
  start: document.querySelector('#start-screen'),
  setup: document.querySelector('#setup-screen'),
  game: document.querySelector('#game-screen'),
  end: document.querySelector('#end-screen')
};

function showScreen(name) {
  Object.values(screens).forEach(screen => screen.classList.remove('active'));
  screens[name].classList.add('active');
}

function createIconPicker(containerId, icons, playerIndex) {
  const container = document.querySelector(containerId);
  container.innerHTML = '';
  icons.forEach((icon, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'icon-option';
    button.title = icon.label;
    button.dataset.index = index;
    button.innerHTML = `<span>${icon.value}</span>`;
    if (index === 0) button.classList.add('selected');
    button.addEventListener('click', () => {
      container.querySelectorAll('.icon-option').forEach(option => option.classList.remove('selected'));
      button.classList.add('selected');
      state.players[playerIndex].icon = icon;
      validateSetup();
    });
    container.appendChild(button);
  });
}

function validateSetup() {
  const p1 = document.querySelector('#player1-name').value.trim();
  const p2 = document.querySelector('#player2-name').value.trim();
  document.querySelector('#begin-game-button').disabled = !(p1 && p2);
}

function updateMatchesCount() {
  document.querySelector('#matches-count').textContent = state.matchesToWin;
  document.querySelector('#matches-decrease').disabled = state.matchesToWin <= 1;
  document.querySelector('#matches-increase').disabled = state.matchesToWin >= 10;
  document.querySelector('#p1-score').title = `Objetivo: ${state.matchesToWin} partidas`;
  document.querySelector('#p2-score').title = `Objetivo: ${state.matchesToWin} partidas`;
}

function buildBoard() {
  const boardElement = document.querySelector('#board');
  boardElement.innerHTML = '';

  for (let y = 2; y >= 0; y--) {
    for (let x = 0; x < 3; x++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.y = y;
      cell.dataset.x = x;
      cell.innerHTML = `<span class="cell-coordinate">${String.fromCharCode(65 + y)},${x + 1}</span>`;
      boardElement.appendChild(cell);
    }
  }
}

function resetBoard() {
  state.board = Array(3).fill(null).map(() => Array(3).fill(null));
  state.gameOver = false;
  buildBoard();
  updateMatchesCount();
  document.querySelector('#game-status').textContent = '';
  document.querySelector('#coordinate-input').value = '';
  document.querySelector('#coordinate-input').disabled = false;
  document.querySelector('.place-button').disabled = false;
  chooseRandomStartingPlayer();
  updateTurnPanel();
}

function chooseRandomStartingPlayer() {
  state.currentPlayer = Math.floor(Math.random() * 2);
}

function updateTurnPanel() {
  const player = state.players[state.currentPlayer];
  const turnIcon = document.querySelector('#turn-icon');
  const turnPlayer = document.querySelector('#turn-player');
  turnIcon.textContent = player.icon.value;
  document.querySelector('#turn-name').textContent = player.name;
  turnPlayer.classList.toggle('dark', state.currentPlayer === 1);
  document.querySelector('#turn-message').textContent =
    state.currentPlayer === 0 ? 'La Resistencia necesita tu jugada' : 'El Lado Oscuro exige tu jugada';
}

function parseCoordinate(raw) {
  const clean = raw.trim().toUpperCase().replace(/\s/g, '');
  const match = /^([ABC]),?([123])$/.exec(clean);
  if (!match) return null;
  return { y: match[1].charCodeAt(0) - 65, x: Number(match[2]) - 1 };
}

function placeMove(y, x) {
  if (state.gameOver || state.board[y][x] !== null) return false;
  state.board[y][x] = state.currentPlayer;

  const cell = document.querySelector(`.cell[data-y="${y}"][data-x="${x}"]`);
  const player = state.players[state.currentPlayer];
  const mark = document.createElement('span');
  mark.className = `cell-mark ${state.currentPlayer === 0 ? 'resistance' : 'dark'}`;
  mark.textContent = player.icon.value;
  cell.appendChild(mark);
  return true;
}

function getWinningLine() {
  const lines = [
    [[0, 0], [0, 1], [0, 2]],
    [[1, 0], [1, 1], [1, 2]],
    [[2, 0], [2, 1], [2, 2]],
    [[0, 0], [1, 0], [2, 0]],
    [[0, 1], [1, 1], [2, 1]],
    [[0, 2], [1, 2], [2, 2]],
    [[0, 0], [1, 1], [2, 2]],
    [[0, 2], [1, 1], [2, 0]]
  ];

  return lines.find(line =>
    line.every(([y, x]) => state.board[y][x] === state.currentPlayer)
  );
}

function isBoardFull() {
  return state.board.every(row => row.every(cell => cell !== null));
}

function highlightWinningLine(line) {
  line.forEach(([y, x]) => {
    document.querySelector(`.cell[data-y="${y}"][data-x="${x}"]`).classList.add('winning');
  });
}

function endMatch() {
  state.gameOver = true;
  document.querySelector('#coordinate-input').disabled = true;
  document.querySelector('.place-button').disabled = true;
  document.querySelector('#p1-score').textContent = state.players[0].score;
  document.querySelector('#p2-score').textContent = state.players[1].score;

  setTimeout(() => {
    if (state.players[0].score >= state.matchesToWin || state.players[1].score >= state.matchesToWin) {
      showFinalWinner();
    } else {
      resetBoard();
    }
  }, 1500);
}

function showFinalWinner() {
  state.matchOver = true;
  const winnerIndex = state.players[0].score >= state.matchesToWin ? 0 : 1;
  const winner = state.players[winnerIndex];
  const ending = document.querySelector('#ending-effect');
  const star = document.querySelector('#exploding-star');

  ending.classList.toggle('dark-victory', winnerIndex === 1);
  star.classList.remove('explode');
  document.querySelector('#winner-title').textContent = `¡${winner.name} gana!`;

  if (winnerIndex === 1) {
    document.querySelector('#winner-kicker').textContent = 'EL IMPERIO DOMINA';
    document.querySelector('#winner-message').textContent =
      'El Lado Oscuro celebra desde la Estrella de la Muerte.';
  } else {
    document.querySelector('#winner-kicker').textContent = 'LA ESPERANZA RENACE';
    document.querySelector('#winner-message').textContent =
      'La Resistencia logra la victoria: la Estrella de la Muerte explota.';
    setTimeout(() => star.classList.add('explode'), 400);
  }

  showScreen('end');
}

function handleCoordinateSubmit(event) {
  event.preventDefault();
  if (state.gameOver) return;

  const input = document.querySelector('#coordinate-input');
  const coordinate = parseCoordinate(input.value);
  const status = document.querySelector('#game-status');

  if (!coordinate) {
    status.textContent = 'Coordenada inválida. Pierdes el turno.';
    switchTurn();
    input.value = '';
    return;
  }

  if (state.board[coordinate.y][coordinate.x] !== null) {
    status.textContent = 'Casilla ocupada. Pierdes el turno.';
    switchTurn();
    input.value = '';
    return;
  }

  placeMove(coordinate.y, coordinate.x);
  input.value = '';
  status.textContent = '';

  const winningLine = getWinningLine();
  if (winningLine) {
    highlightWinningLine(winningLine);
    state.players[state.currentPlayer].score++;
    document.querySelector('#game-status').textContent =
      `${state.players[state.currentPlayer].name} gana esta partida`;
    endMatch();
  } else if (isBoardFull()) {
    document.querySelector('#game-status').textContent = 'Empate galáctico';
    endMatch();
  } else {
    switchTurn();
  }
}

function switchTurn() {
  state.currentPlayer = state.currentPlayer === 0 ? 1 : 0;
  updateTurnPanel();
}

document.querySelector('#start-button').addEventListener('click', () => showScreen('setup'));

createIconPicker('#player1-icons', resistanceIcons, 0);
createIconPicker('#player2-icons', darkIcons, 1);

document.querySelector('#player1-name').addEventListener('input', validateSetup);
document.querySelector('#player2-name').addEventListener('input', validateSetup);

document.querySelectorAll('.difficulty-option').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.difficulty-option').forEach(option => option.classList.remove('selected'));
    button.classList.add('selected');
    state.difficulty = button.dataset.difficulty;
  });
});

document.querySelector('#matches-decrease').addEventListener('click', () => {
  state.matchesToWin = Math.max(1, state.matchesToWin - 1);
  updateMatchesCount();
});

document.querySelector('#matches-increase').addEventListener('click', () => {
  state.matchesToWin = Math.min(10, state.matchesToWin + 1);
  updateMatchesCount();
});

document.querySelector('#begin-game-button').addEventListener('click', () => {
  state.players[0].name = document.querySelector('#player1-name').value.trim();
  state.players[1].name = document.querySelector('#player2-name').value.trim();
  state.players[0].score = 0;
  state.players[1].score = 0;
  state.matchOver = false;

  document.querySelector('#p1-score-name').textContent = state.players[0].name;
  document.querySelector('#p2-score-name').textContent = state.players[1].name;
  document.querySelector('#p1-score-icon').textContent = state.players[0].icon.value;
  document.querySelector('#p2-score-icon').textContent = state.players[1].icon.value;
  document.querySelector('#p1-score-icon').style.color = 'var(--cyan)';
  document.querySelector('#p2-score-icon').style.color = 'var(--red)';
  document.querySelector('#p1-score').textContent = '0';
  document.querySelector('#p2-score').textContent = '0';
  updateMatchesCount();

  const boardWrap = document.querySelector('.board-wrap');
  boardWrap.classList.toggle('expert', state.difficulty === 'expert');
  document.querySelector('#game-screen').classList.toggle('expert', state.difficulty === 'expert');

  showScreen('game');
  resetBoard();
});

document.querySelector('#coordinate-form').addEventListener('submit', handleCoordinateSubmit);

document.querySelector('#play-again-button').addEventListener('click', () => {
  document.querySelector('#player1-name').value = '';
  document.querySelector('#player2-name').value = '';
  document.querySelector('#begin-game-button').disabled = true;
  state.players[0].score = 0;
  state.players[1].score = 0;
  state.players[0].icon = resistanceIcons[0];
  state.players[1].icon = darkIcons[0];
  document.querySelectorAll('.icon-option').forEach((button, index) => {
    const firstResistance = index === 0;
    const firstDark = index === 3;
    button.classList.toggle('selected', firstResistance || firstDark);
  });
  document.querySelectorAll('.difficulty-option').forEach((button, index) => {
    button.classList.toggle('selected', index === 0);
  });
  state.difficulty = 'beginner';
  state.matchesToWin = 3;
  updateMatchesCount();
  document.querySelector('.board-wrap').classList.remove('expert');
  document.querySelector('#game-screen').classList.remove('expert');
  document.querySelector('#ending-effect').classList.remove('dark-victory');
  document.querySelector('#exploding-star').classList.remove('explode');
  showScreen('setup');
});

buildBoard();
