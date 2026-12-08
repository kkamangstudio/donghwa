const practice = document.querySelector('.math-practice');
const equation = practice.querySelector('.math-equation');
const question = practice.querySelector('.math-question');
const pictures = practice.querySelector('.math-pictures');
const form = practice.querySelector('.math-answer-form');
const answer = form.querySelector('input');
const feedback = practice.querySelector('.math-feedback');
const operationButtons = [...practice.querySelectorAll('[data-operation]')];
const digitButtons = [...practice.querySelectorAll('[data-digits]')];

const placeValues = [
  { label: '백의 자리', value: 100, shape: 'hundreds' },
  { label: '십의 자리', value: 10, shape: 'tens' },
  { label: '일의 자리', value: 1, shape: 'ones' }
];

let operation = 'add';
let digits = 1;
let problem;

function randomInteger(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function newProblem() {
  const min = digits === 1 ? 0 : 10 ** (digits - 1);
  const max = 10 ** digits - 1;
  const isAddition = operation === 'add';
  let first;
  let second;

  do {
    first = randomInteger(min, max);
    second = randomInteger(min, isAddition ? max : first);
  } while (problem?.operation === operation && problem.first === first && problem.second === second);

  problem = {
    operation,
    first,
    second,
    expected: isAddition ? first + second : first - second
  };
  renderProblem();
}

function appleGroup(kept, removed = 0) {
  const keptApples = '<span class="math-apple">🍎</span>'.repeat(kept);
  const removedApples = '<span class="math-apple is-removed">🍎</span>'.repeat(removed);
  const apples = keptApples + removedApples || '<span class="math-empty-apples">0개</span>';
  return `<div class="math-apples">${apples}</div>`;
}

function renderApples(first, second, isAddition) {
  pictures.setAttribute('role', 'img');
  pictures.setAttribute('aria-label', isAddition
    ? `사과 ${first}개에 사과 ${second}개를 더하는 그림`
    : `사과 ${first}개 중 ${second}개를 지운 그림`);
  pictures.innerHTML = isAddition
    ? `${appleGroup(first)}<span class="math-picture-sign">+</span>${appleGroup(second)}`
    : appleGroup(first - second, second);
}

function renderBlocks(first, second, symbol) {
  const places = placeValues.slice(-digits);
  const headings = places.map(({ label }) => `<th scope="col">${label}</th>`).join('');
  const rows = [first, second].map((number, index) => {
    const cells = places.map(({ value, shape }) => {
      const count = Math.floor(number / value) % 10;
      const blocks = `<span class="math-block ${shape}"></span>`.repeat(count);
      return `<td><div class="math-blocks" aria-hidden="true">${blocks || '–'}</div><span class="math-visually-hidden">${count}개</span></td>`;
    }).join('');
    return `<tr><th scope="row">${index === 0 ? '' : `${symbol} `}${number}</th>${cells}</tr>`;
  }).join('');

  pictures.removeAttribute('role');
  pictures.removeAttribute('aria-label');
  pictures.innerHTML = `<table class="math-place-values" aria-label="자릿값 블록">
    <thead><tr><th scope="col">수</th>${headings}</tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function clearFeedback() {
  answer.removeAttribute('aria-invalid');
  feedback.textContent = '';
}

function renderProblem() {
  const { first, second } = problem;
  const isAddition = operation === 'add';
  const symbol = isAddition ? '+' : '−';

  if (digits === 1) {
    question.textContent = isAddition ? '사과를 합치면 모두 몇 개일까요?' : '사과를 빼면 몇 개가 남을까요?';
    renderApples(first, second, isAddition);
  } else {
    question.textContent = digits === 2 ? '작은 칸은 1, 막대는 10이에요.' : '작은 칸은 1, 막대는 10, 큰 판은 100이에요.';
    renderBlocks(first, second, symbol);
  }

  equation.textContent = `${first} ${symbol} ${second} = ?`;
  answer.value = '';
  clearFeedback();
}

operationButtons.forEach(button => button.addEventListener('click', () => {
  if (operation === button.dataset.operation) return;
  operation = button.dataset.operation;
  operationButtons.forEach(option => option.setAttribute('aria-pressed', option === button));
  newProblem();
}));

digitButtons.forEach(button => button.addEventListener('click', () => {
  const selection = Number(button.dataset.digits);
  if (digits === selection) return;
  digits = selection;
  digitButtons.forEach(option => option.setAttribute('aria-pressed', option === button));
  newProblem();
}));

practice.querySelector('.math-next').addEventListener('click', newProblem);
answer.addEventListener('input', clearFeedback);
form.addEventListener('submit', event => {
  event.preventDefault();
  const value = answer.value.trim().normalize('NFKC');
  if (!/^[0-9]{1,4}$/.test(value)) {
    answer.setAttribute('aria-invalid', 'true');
    feedback.textContent = value ? '숫자로 답을 입력해 주세요.' : '답을 입력해 주세요.';
    answer.focus();
    return;
  }

  feedback.textContent = Number(value) === problem.expected ? '맞았어요!' : '그림을 보고 다시 한번 계산해 봐요.';
});

newProblem();
practice.hidden = false;
