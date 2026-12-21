'use strict';

// ---------- Elements ----------
const playerEls = [0, 1].map(i => document.querySelector(`.player--${i}`));
const nameEls = [0, 1].map(i => document.getElementById(`name--${i}`));
const scoreEls = [0, 1].map(i => document.getElementById(`score--${i}`));
const currentEls = [0, 1].map(i => document.getElementById(`current--${i}`));
const winsEls = [0, 1].map(i => document.getElementById(`wins--${i}`));
const progressEls = [0, 1].map(i => document.getElementById(`progress--${i}`));

const diceEl = document.querySelector('.dice');
// Image paths for faces 1–6, taken from index.html so they survive bundling
const diceFaces = [...document.querySelectorAll('.dice-faces img')].map(img => img.src);
const messageEl = document.querySelector('.message');
const targetInput = document.getElementById('target');
const btnNew = document.querySelector('.btn--new');
const btnRoll = document.querySelector('.btn--roll');
const btnHold = document.querySelector('.btn--hold');

// ---------- Persistent settings ----------
const STORAGE_KEY = 'pig-game';
const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
const wins = saved.wins || [0, 0];
if (saved.names) saved.names.forEach((n, i) => (nameEls[i].textContent = n));
if (saved.target) targetInput.value = saved.target;

const persist = () =>
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      wins,
      names: nameEls.map(el => el.textContent),
      target: targetScore(),
    })
  );

const targetScore = () => {
  const v = Math.round(Number(targetInput.value));
  return Number.isFinite(v) && v >= 10 ? Math.min(v, 500) : 100;
};
const nameOf = i => nameEls[i].textContent.trim() || `Player ${i + 1}`;

// ---------- State ----------
let scores, currentScore, activePlayer, playing, rolling;

const setMessage = text => (messageEl.textContent = text);

const render = () => {
  const target = targetScore();
  [0, 1].forEach(i => {
    scoreEls[i].textContent = scores[i];
    currentEls[i].textContent = i === activePlayer ? currentScore : 0;
    winsEls[i].textContent = wins[i];
    // Show banked + current-turn progress toward the target
    const pending = i === activePlayer ? currentScore : 0;
    progressEls[i].style.width = `${Math.min(100, ((scores[i] + pending) / target) * 100)}%`;
    playerEls[i].classList.toggle('player--active', playing && i === activePlayer);
  });
  btnRoll.disabled = btnHold.disabled = !playing;
  btnHold.disabled = !playing || currentScore === 0;
};

const init = () => {
  scores = [0, 0];
  currentScore = 0;
  activePlayer = 0;
  playing = true;
  rolling = false;
  diceEl.classList.add('hidden');
  playerEls.forEach(el => el.classList.remove('player--winner'));
  targetInput.disabled = false;
  setMessage(`${nameOf(0)} starts — first to ${targetScore()} wins!`);
  render();
};

const switchPlayer = () => {
  currentScore = 0;
  activePlayer = activePlayer === 0 ? 1 : 0;
};

// ---------- Actions ----------
const roll = () => {
  if (!playing || rolling) return;
  rolling = true;
  targetInput.disabled = true; // lock target once the game is under way

  const dice = Math.trunc(Math.random() * 6) + 1;
  diceEl.classList.remove('hidden');
  diceEl.classList.remove('dice--roll');
  void diceEl.offsetWidth; // restart the animation
  diceEl.classList.add('dice--roll');

  // Reveal the face midway through the tumble
  setTimeout(() => {
    diceEl.src = diceFaces[dice - 1];
    diceEl.alt = `Dice showing ${dice}`;
  }, 200);

  setTimeout(() => {
    rolling = false;
    if (dice !== 1) {
      currentScore += dice;
      setMessage(`${nameOf(activePlayer)} rolled ${dice}. Turn total: ${currentScore}`);
    } else {
      setMessage(
        currentScore
          ? `🐷 ${nameOf(activePlayer)} rolled a 1 and lost ${currentScore} points!`
          : `🐷 ${nameOf(activePlayer)} rolled a 1. Turn over!`
      );
      switchPlayer();
    }
    render();
  }, 400);
};

const hold = () => {
  if (!playing || rolling || currentScore === 0) return;
  scores[activePlayer] += currentScore;

  if (scores[activePlayer] >= targetScore()) {
    playing = false;
    wins[activePlayer]++;
    persist();
    diceEl.classList.add('hidden');
    playerEls[activePlayer].classList.add('player--winner');
    setMessage(`🏆 ${nameOf(activePlayer)} wins with ${scores[activePlayer]}!`);
    currentScore = 0;
  } else {
    setMessage(`${nameOf(activePlayer)} banked ${currentScore}. ${nameOf(1 - activePlayer)}'s turn.`);
    switchPlayer();
  }
  render();
};

// ---------- Events ----------
btnRoll.addEventListener('click', roll);
btnHold.addEventListener('click', hold);
btnNew.addEventListener('click', init);

targetInput.addEventListener('change', () => {
  targetInput.value = targetScore();
  persist();
  render();
});

nameEls.forEach(el => {
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      el.blur();
    }
  });
  el.addEventListener('blur', () => {
    el.textContent = el.textContent.trim().slice(0, 16) || 'Player';
    persist();
  });
});

document.addEventListener('keydown', e => {
  // Ignore shortcuts while typing a name or the target
  if (e.target.isContentEditable || e.target.tagName === 'INPUT') return;
  const key = e.key.toLowerCase();
  if (key === 'r') roll();
  else if (key === 'h') hold();
  else if (key === 'n') init();
});

init();
