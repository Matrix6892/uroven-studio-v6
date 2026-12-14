// The same two design options appear in the estimate and in the site standard.
(() => {
  const options = [
    ['Скрыть до отделки', '18 000 ₽ сейчас', 'Стена останется чистой. Удобно, если вы точно знаете, где будет кровать и куда повесите кондиционер.', 'Включить скрытую трассу в смету. Доплата сейчас 18 000 ₽.'],
    ['Поставить позже', '0 ₽ сейчас', 'Если в спальне станет жарко, трубы можно провести в коробе поверх отделки. Подходит, если вы хотите сначала прожить в доме лето.', 'Отложить монтаж. Трасса вне сметы, доплата сейчас 0 ₽. Видимый короб при установке согласуем отдельно.']
  ];
  const demos = [...document.querySelectorAll('.decision-demo')];
  let selected = 0, confirmed = false;
  function render() {
    for (const section of demos) {
      section.dataset.option = selected;
      const trace=section.querySelector('.trace');
      trace.hidden=!!selected;
      trace.setAttribute('aria-pressed','false');
      trace.textContent='Где трубы?';
      section.classList.remove('show-duct');
      section.querySelectorAll('.choice-pick button').forEach((el,i) => el.setAttribute('aria-pressed', i===selected));
      section.querySelector('.choice-price').textContent = options[selected][1];
      section.querySelector('.choice-outcome').textContent = options[selected][2];
      section.querySelector('.choice-label').textContent = selected ? 'Короб пойдёт вдоль стены' : 'Трубы скроет отделка';
      section.querySelector('.choice-note').textContent = confirmed ? 'В примере согласовано обеими сторонами. '+options[selected][3] : '';
      section.querySelector('.choose-option').textContent = confirmed ? 'Изменить выбор' : 'Записать выбор в смету';
      section.querySelector('svg').setAttribute('aria-label',selected?'В спальне виден белый короб от кондиционера до окна':'Стена между кондиционером и окном без короба');
    }
  }
  demos.forEach((el,i) => {
    const key='bedroom'+i;
    el.innerHTML=`
      <div class="choice-text">
        <h2>Что будет видно через пять лет?</h2>
        <p>В спальне планируют кондиционер. До договора семья решает, прятать ли трубы сейчас. В смете останутся цена и решение семьи. Через пять лет обе стороны смогут свериться с записью.</p>
        <div class="choice-pick switch" role="group" aria-label="Трасса кондиционера">
          <button>${options[0][0]}</button><button>${options[1][0]}</button>
        </div>
        <div aria-live="polite"><h3 class="choice-price"></h3><p class="choice-outcome"></p></div>
        <small>Пример на одну спальню. По сегодняшней смете трасса в коробе стоит 12 000 ₽. Будущая цена может измениться. Сам кондиционер и его установка в обе суммы не входят.</small>
        <button class="line choose-option"></button><p class="choice-note" role="status"></p>
      </div>
      <figure>
        <svg role="img" viewBox="0 0 720 552" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${key}wall" x2="90%" y2="22%"><stop stop-color="#c7c2b4"/><stop offset="1" stop-color="#fcf7eb"/></linearGradient>
            <linearGradient id="${key}sky" x2="0%" y2="100%"><stop stop-color="#92c3ee"/><stop offset=".58" stop-color="#ffebcd"/><stop offset="1" stop-color="#9db779"/></linearGradient>
            <linearGradient id="${key}wood"><stop stop-color="#81563b"/><stop offset=".72" stop-color="#b57f53"/><stop offset="1" stop-color="#d5a66f"/></linearGradient>
            <linearGradient id="${key}linen" x2="0%" y2="100%"><stop stop-color="#fffdf3"/><stop offset="1" stop-color="#c7c4bd"/></linearGradient>
            <pattern id="${key}grain" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M1 0v13" stroke="#55371f" stroke-width="2" opacity=".35"/></pattern>
            <pattern id="${key}pleat" width="22" height="16" patternUnits="userSpaceOnUse"><path d="M2 0v16" stroke="#817563" opacity=".17" stroke-width="6"/><path d="M9 0v16" stroke="#fffbf4" stroke-width="8" opacity=".56"/></pattern>
          </defs>
          <path fill="url(#${key}wall)" d="M0 0h720v552H0z"/>
          <path fill="#fffdf4" opacity=".52" d="M0 291L533 131v184L0 500z"/>
          <path fill="url(#${key}sky)" d="M575 0h145v504H575z"/>
          <path fill="#92a981" d="M550 320l96-92 21 11 53-45v295H550"/>
          <path fill="#607e59" d="M545 353q66-76 115-66l60-30v232H545"/>
          <path fill="#3e6146" d="M560 373l36-88 25 57 33-131 26 138 40-90v236H560"/>
          <path fill="#25362d" d="M579 451l51-127 29 83 31-118 30 80v128H579"/>
          <path fill="#39494b" d="M678 0h10v498h-10zM561 490h159v12H561z"/>
          <path fill="url(#${key}wood)" d="M0 502h720v50H0z"/>
          <path fill="#f4eee1" d="M518 0h90l10 514H504z"/><path fill="url(#${key}pleat)" d="M518 0h90l10 514H504z"/>
          <path class="concealed-duct" d="M279 103H515" stroke="#134acc" stroke-width="4" stroke-dasharray="8 9"/>
          <g class="surface-duct">
            <path d="M258 109H515" stroke="#756c6060" stroke-width="21"/>
            <path d="M258 104H515" stroke="#b4b2ae" stroke-width="20"/>
            <path d="M258 101H515" stroke="#fffefb" stroke-width="16"/>
            <path d="M477 93v18" stroke="#ada99e" stroke-width="3"/>
          </g>
          <g>
            <rect x="118" y="61" width="169" height="62" rx="9" fill="#5e574a33"/>
            <rect x="121" y="53" width="168" height="62" rx="9" fill="url(#${key}linen)"/>
            <rect x="123" y="55" width="164" height="44" rx="7" fill="#fffefa"/>
            <path d="M136 106h137" stroke="#445054" stroke-width="5"/>
            <circle cx="266" cy="86" r="2.2" fill="#518891"/>
          </g>
          <path d="M410 0v247" stroke="#56412e" stroke-width="2"/>
          <path fill="#946840" d="M405 226h10v26h-10z"/>
          <circle cx="410" cy="267" r="25" fill="#fff9dc"/>
          <path fill="url(#${key}wood)" d="M0 324h485v177H0z"/><path fill="url(#${key}grain)" d="M0 324h485v177H0z"/>
          <path fill="#916141" d="M346 412h127v55H346z"/><path fill="#cb986a" d="M346 408h127v8H346z"/>
          <path stroke="#583a29" stroke-width="3" d="M347 434h125"/>
          <path fill="#2f5348" d="M371 397h68v11h-68z"/><path fill="#e1caae" d="M376 386h66v11h-66z"/>
          <g fill="url(#${key}linen)">
            <path d="M96 427l20-69q1-14 14-11l143 1q13-3 17 8l21 68z"/>
            <path d="M0 352q63-5 109 3l21 69H0z"/>
            <path d="M0 415q275-18 316-1 15 6 23 87H0z"/>
          </g>
          <path fill="#9caba3" d="M0 434q265-20 313-2 22 6 27 100H0z"/>
          <path fill="#3a574f" d="M0 477q257-19 307-5 31 8 37 80H0z"/>
          <path fill="#d2b081" d="M0 481q92-18 144-3l24 74H0z"/>
          <path d="M30 475l11 77m18-80 12 80m17-80 13 80m17-79 16 79" stroke="#88633b" stroke-width="2" opacity=".4"/>
          <g fill="none" stroke="#134acc" stroke-width="2"><circle cx="369" cy="103" r="7" fill="#fefefd"/><path d="M369 111v39l-30 23h-49"/></g>
        </svg>
        <figcaption><b class="choice-label"></b><button class="trace" aria-pressed="false">Где трубы?</button></figcaption>
      </figure>`;
    el.querySelectorAll('.choice-pick button').forEach((button,j)=>button.onclick=()=>{
      if (selected!==j) {selected=j; confirmed=false; render();}
    });
    el.querySelector('.trace').onclick=event=>{
      const on=el.classList.toggle('show-duct');
      event.currentTarget.setAttribute('aria-pressed',on);
      event.currentTarget.textContent=on?'Убрать разметку':'Где трубы?';
    };
    el.querySelector('.choose-option').onclick=()=>{ confirmed=!confirmed; render(); };
  });
  render();
})();
