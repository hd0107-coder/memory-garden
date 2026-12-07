// 기억정원 · 계정 (연습판: 이 기기 안에만 저장돼요)
import { setUserKey } from './data.js?v=51';

const AK = 'mg_accounts_ko', CK = 'mg_user_ko';
const NAMES = ['해바라기', '튤립', '데이지', '장미', '국화'];
const T = {
  regTitle: '내 정원 만들기',
  regSub: '친구들이 내 정원에 놀러 올 수 있도록 이름을 정해 주세요.',
  name: '이름 (친구에게 보이는 이름)',
  namePh: '예: 순자',
  pin: '비밀번호 숫자 4개',
  make: '정원 만들기',
  haveAcc: '이미 계정이 있어요',
  loginTitle: '내 정원으로 들어가기',
  pick: '내 이름을 눌러 주세요',
  enter: '들어가기',
  newAcc: '새 계정 만들기',
  del: '지우기',
  errName: '이름을 1~8글자로 적어 주세요',
  errTaken: '이미 있는 이름이에요. 다른 이름을 골라 주세요',
  errPin: '숫자 4개를 눌러 주세요',
  errWrong: '비밀번호가 달라요. 다시 눌러 주세요',
  errPick: '먼저 내 이름을 눌러 주세요',
  who: '님의 정원',
  other: '다른 계정으로 바꾸기',
  demo: '연습판: 계정은 이 기기에만 저장돼요'
};

const read = () => { try { return JSON.parse(localStorage.getItem(AK)) || {}; } catch (e) { return {}; } };
const write = a => { try { localStorage.setItem(AK, JSON.stringify(a)); } catch (e) { /* 무시 */ } };
const hash = s => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const getCur = () => { try { return localStorage.getItem(CK) || ''; } catch (e) { return ''; } };
const setCur = u => { try { if (u) localStorage.setItem(CK, u); else localStorage.removeItem(CK); } catch (e) { /* 무시 */ } };

// 페이지를 열 때: 로그인한 계정이 있으면 그 계정의 저장 칸을 사용
const ACC0 = read();
const CUR0 = ACC0[getCur()] ? getCur() : '';
if (CUR0) setUserKey(CUR0);
export const currentUser = () => CUR0;

export function accountGate(E, done) {
  const $ = id => document.getElementById(id);
  const box = $('acct'), who = $('acWho');
  const showWho = u => {
    E.user = u;
    who.innerHTML = '';
    const b = document.createElement('b'); b.textContent = u + T.who; who.appendChild(b);
    const a = document.createElement('button'); a.className = 'acLink'; a.textContent = T.other;
    a.onclick = () => { setCur(''); location.reload(); };
    who.appendChild(a);
  };
  if (CUR0) { showWho(CUR0); done(CUR0); return; }

  let mode = Object.keys(ACC0).length ? 'login' : 'reg', pin = '', picked = '';
  const render = () => {
    const acc = read();
    box.innerHTML = '';
    const h = document.createElement('h2'); h.className = 'acH'; h.textContent = mode === 'reg' ? T.regTitle : T.loginTitle; box.appendChild(h);
    const add = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; box.appendChild(e); return e; };
    let nick = null;
    if (mode === 'reg') {
      add('p', 'note', T.regSub);
      add('label', 'acL', T.name);
      nick = add('input', 'acIn'); nick.maxLength = 8; nick.placeholder = T.namePh; nick.autocomplete = 'off';
      const chips = add('div', 'acChips');
      NAMES.forEach(n => { const c = document.createElement('button'); c.className = 'acChip'; c.textContent = n; c.onclick = () => { nick.value = n; }; chips.appendChild(c); });
    } else {
      add('label', 'acL', T.pick);
      const list = add('div', 'acChips');
      Object.keys(acc).forEach(n => { const c = document.createElement('button'); c.className = 'acChip big' + (picked === n ? ' on' : ''); c.textContent = n; c.onclick = () => { picked = n; pin = ''; render(); }; list.appendChild(c); });
    }
    add('label', 'acL', T.pin);
    const dots = add('div', 'acDots');
    const paint = () => { dots.innerHTML = ''; for (let i = 0; i < 4; i++) { const d = document.createElement('span'); if (i < pin.length) d.className = 'on'; dots.appendChild(d); } };
    paint();
    const pad = add('div', 'acPad');
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', ''].forEach(k => {
      const b = document.createElement('button');
      if (!k) { b.style.visibility = 'hidden'; pad.appendChild(b); return; }
      b.textContent = k === 'del' ? T.del : k;
      b.onclick = () => { if (k === 'del') pin = pin.slice(0, -1); else if (pin.length < 4) pin += k; paint(); err.textContent = ''; };
      pad.appendChild(b);
    });
    const err = add('p', 'acErr', '');
    const go = add('button', 'big primary', mode === 'reg' ? T.make : T.enter);
    go.onclick = () => {
      const a = read();
      if (mode === 'reg') {
        const n = (nick.value || '').trim();
        if (!n || n.length > 8) { err.textContent = T.errName; return; }
        if (a[n]) { err.textContent = T.errTaken; return; }
        if (pin.length !== 4) { err.textContent = T.errPin; return; }
        const first = !Object.keys(a).length;
        a[n] = { pin: hash(pin), at: Date.now() }; write(a); setCur(n);
        // 처음 만든 계정은 지금까지의 정원을 이어서 사용
        if (first) { setUserKey(n); E.save(); box.classList.add('hidden'); showWho(n); done(n); }
        else location.reload();
      } else {
        if (!picked) { err.textContent = T.errPick; return; }
        if (pin.length !== 4) { err.textContent = T.errPin; return; }
        if (!a[picked] || a[picked].pin !== hash(pin)) { pin = ''; paint(); err.textContent = T.errWrong; return; }
        setCur(picked); location.reload();
      }
    };
    const sw = add('button', 'acLink', mode === 'reg' ? (Object.keys(acc).length ? T.haveAcc : '') : T.newAcc);
    if (!sw.textContent) sw.remove();
    sw.onclick = () => { mode = mode === 'reg' ? 'login' : 'reg'; pin = ''; picked = ''; render(); };
    add('p', 'note', T.demo);
  };
  box.classList.remove('hidden');
  render();
}
