// 기억정원 · 계정 (연습판: 이 기기 안에만 저장돼요)
import { setUserKey } from './data.js?v=54';

const AK = 'mg_accounts_zh', CK = 'mg_user_zh';
const NAMES = ['向日葵', '郁金香', '雏菊', '玫瑰', '菊花'];
const T = {
  regTitle: '创建我的花园',
  regSub: '取一个名字，朋友们就能来你的花园串门。',
  name: '名字（朋友能看到的名字）',
  namePh: '例如：秀兰',
  pin: '密码（4 个数字）',
  make: '创建花园',
  haveAcc: '我已经有账户了',
  loginTitle: '进入我的花园',
  pick: '请点自己的名字',
  enter: '进入',
  newAcc: '创建新账户',
  del: '删除',
  errName: '请写 1 到 8 个字的名字',
  errTaken: '这个名字已经有人用了，请换一个',
  errPin: '请按 4 个数字',
  errWrong: '密码不对，请再按一次',
  errPick: '请先点自己的名字',
  who: ' 的花园',
  other: '换一个账户',
  demo: '体验版：账户只保存在这台设备上'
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
