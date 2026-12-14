(() => {
  'use strict';
  const guide=document.getElementById('guide');
  const $=s=>guide.querySelector(s), all=s=>[...guide.querySelectorAll(s)];
  const landing=document.getElementById('landing');
  const money=n=>n.toLocaleString('ru-RU')+' ₽';
  const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el;};
  const set=(s,text)=>$(s).textContent=text;
  const foundation=['assets/hero-foundation.webp','Каркас фундаментной плиты в опалубке до заливки бетона',[
    [50,56,'Сетка','Сверяем шаг и диаметр стержней с чертежом.'],
    [42,79,'Опалубка','Проверяем положение щитов и размеры плиты.'],
    [29,43,'Вводы','Смотрим, закреплены ли гильзы для труб.']
  ]];
  const roles={
    builder:{
      title:'Как сдать фундамент с первого раза',
      intro:'До вязки арматуры инженер разберёт чертёж с бригадой. Перед заливкой проверит те же восемь пунктов. Если возникнет спор, у вас останутся замеры и фото.',
      image:foundation,primary:['Проверить 8 пунктов','ready-list'],secondary:['Смета, фото и голосовое','samples'],
      back:['К правилам отбора','rules']
    },
    client:{
      title:'Что скроет бетон',
      intro:'Аудит фундамента уже включён в каждую стройку. Без доплат. Инженер дважды приедет на участок, пока можно увидеть и исправить ошибку.',
      image:foundation,primary:['Три шага проверки','family-steps'],secondary:['Как согласовать выбор','choice'],
      back:['К стоимости проверок','fees']
    },
    auditor:{
      title:'Первый визит до вязки арматуры',
      intro:'Откройте чертёж вместе с бригадой. Разберите первый угол, вводы и опоры сетки до того, как решение повторят на всей плите.',
      image:['assets/auditor-previsit.webp','Инженер с бригадиром сверяют чертёж у будущего фундамента',[
        [39,66,'Чертёж','Уточните версию листа и покажите первый узел.'],
        [53,29,'Оси','Попросите показать выноски осей на площадке.']
      ]],primary:['8 вопросов бригаде','visit-one'],secondary:['Акт-допуск','permit'],
      back:['К правилам отбора','rules']
    }
  };
  let role='builder';
  function press(buttons,index){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
  }
  function inspect([src,alt,points]){
    $('#scene-img').src=src; $('#scene-img').alt=alt;
    const buttons=points.map(([x,y,what,why],i)=>{
      const b=node('button',String(i+1));
      b.style.left=x+'%';b.style.top=y+'%';
      b.setAttribute('aria-label',(i+1)+'. '+what);
      b.onclick=()=>{press(buttons,i);set('.inspection b',what);set('.inspection figcaption span',why);};
      return b;
    });
    $('.pins').replaceChildren(...buttons);
    buttons[0].click();
  }
  function moveTo(el){
    el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'start'});
  }
  guide.addEventListener('click',e=>{
    const b=e.target.closest('[data-jump]');
    if(b)moveTo(b.dataset.jump==='choice'?$('.decision-demo'):$('#'+b.dataset.jump));
  });
  $('.skip').onclick=e=>{e.preventDefault();moveTo($('#guide-content'));};
  function route(event){
    const hash=location.hash.slice(1);
    const isRole=Object.hasOwn(roles,hash);
    $('audio').pause();
    if(landing){
      landing.hidden=isRole;guide.hidden=!isRole;
      if (!isRole) return;
    }
    role=isRole?hash:'builder';
    const item=roles[role];
    document.title=item.title+' · Стандарты работы · Уровень';
    guide.dataset.role=role;
    $('.share-note').hidden=true;
    all('.guide-head nav a').forEach(a=>{
      if(a.hash==='#'+role)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    all('[data-for]').forEach(el=>el.hidden=!el.dataset.for.split(' ').includes(role));
    set('#guide-title',item.title); set('#guide-intro',item.intro);
    all('.guide-actions button').forEach((button,i)=>{
      const [label,id]=i?item.secondary:item.primary;
      button.textContent=label;button.dataset.jump=id;
    });
    inspect(item.image);
    $('.return-guide').href=(landing?'':'index.html')+'#'+item.back[1];
    set('.return-guide',item.back[0]);
    const engineer=role==='auditor';
    set('#list-title',engineer?'Визит 2. Восемь проверок':'Готовы к заливке?');
    set('#list-lead',engineer?'До заливки выделите 30–40 минут. Сверьте доступные узлы с проектом и ранними снимками. Выберите статус для акта по каждому пункту.':'Пройдите чек-лист вместе с бригадой. Откройте пункт, чтобы увидеть, что измерят на месте.');
    set('#ready-list .print-guide',engineer?'Распечатать акт':'Распечатать чек-лист');
    set('#contracts h2',engineer?'Полномочия инженера':'Что закрепляем в договоре');
    updateChecks();
    if(event){
      window.scrollTo(0,0);
      if(!document.activeElement.matches('.guide-head nav [aria-current]'))$('.guide-head nav [aria-current]').focus({preventScroll:true});
    }
  }
  let shareTimer;
  $('.copy-guide').onclick=async()=>{
    const link=new URL(location.href); link.hash=role;
    const note=$('.share-note');
    clearTimeout(shareTimer);
    note.hidden=false;
    const file=link.protocol==='file:';
    try{
      await navigator.clipboard.writeText(link.href);
      note.textContent=file?'Локальная ссылка скопирована. Для другого устройства передайте файл.':'Ссылка скопирована';
      shareTimer=setTimeout(()=>note.hidden=true,5200);
    }catch{
      const input=document.createElement('input');input.readOnly=true;input.value=link.href;
      input.setAttribute('aria-label','Ссылка для копирования');
      note.replaceChildren(node('span',file?'Локальная ссылка. На другое устройство передайте файл.':'Скопируйте ссылку'),input);
      input.focus();input.select();
      input.onblur=()=>note.hidden=true;
      input.onkeydown=e=>{if(e.key==='Escape')$('.copy-guide').focus();};
    }
  };

  // All prices belong to the example. Price comparisons use the same delivery terms.
  function compare(){
    const raw=Number($('#rate').value);
    const included=$('#delivered').checked;
    const cost=raw+(included?0:800);
    $('#rate-value').value=money(raw);
    $('#rate').setAttribute('aria-valuetext',money(raw)+' за кубометр');
    set('.quote-result b',money(cost)+' с доставкой');
    const result=cost<7000?'Ниже рынка. Уточним марку, объём и подачу.':cost>8000?'Выше рынка. Уточним расстояние до завода и условия подъезда.':'В пределах рынка. Оставляем расценку в смете.';
    set('.quote-result p',(included?'Доставку второй раз не прибавляем. ':'Добавили 800 ₽ за доставку. ')+result);
  }
  $('#rate').oninput=$('#delivered').onchange=compare;compare();
  const samples=all('#sample-switch button');
  samples.forEach((button,i)=>button.onclick=()=>{
    press(samples,i);
    all('#samples .example').forEach((el,k)=>el.hidden=k!==i);
    if(i!==2)$('audio').pause();
  });
  const shots=[
    ['assets/builder-photo-cable.webp','Строитель снимает трассу кабеля со складным метром','Пока видно, как идёт кабель','Снимите трассу до стяжки. В кадре нужны угол комнаты, поворот кабеля и линейка. Выберите комнату в чате объекта.','Гостиная · 18 мая 2026','Кабель вдоль перегородки','Трасса проходит по полу и поворачивает вверх у проёма. На снимке видна линейка.'],
    ['assets/builder-rebar-detail.webp','Угол каркаса и рулетка у опалубки','Первый угол до заливки','Снимите стык сверху. В кадре должны быть видны оба ряда стержней, край опалубки и рулетка. Укажите оси по чертежу.','Фундамент · Оси А/1 · 12 апреля 2026','Угол каркаса','На снимке видны верхняя сетка, боковые фиксаторы и край опалубки. Размеры уточняются на осмотре.']
  ];
  let shot=0,photoStage=0;
  const pickShot=all('.shot button');
  function showShot(){
    const [src,alt,head,copy,room,title,note]=shots[shot];
    for(const img of all('.shot img,.photo-leaf img')){img.src=src;img.alt=alt;}
    press(pickShot,shot); set('#photo-before h3',head);set('#photo-before p',copy);
    $('#photo-before').hidden=!!photoStage; $('.photo-leaf').hidden=!photoStage;
    set('.photo-leaf small','Паспорт дома · '+room); set('.photo-leaf h3',title);set('.photo-leaf p',note);
    set('.photo-leaf b',photoStage===2?'Подтверждено. Лист в Паспорте дома.':'Черновик по фото. Сверьте место и описание.');
    set('#send-shot',['Отправить фото в бот','Подтвердить','Повторить пример'][photoStage]);
  }
  pickShot.forEach((b,i)=>b.onclick=()=>{if(i!==shot){shot=i;photoStage=0;showShot();}});
  $('#send-shot').onclick=()=>{photoStage=(photoStage+1)%3;showShot();};
  showShot();

  // The recording, aligned transcript and decisions are local demonstration data.
  const audio=$('audio'), play=$('#play-note');
  const transcript=[
    [0,'Дом 12, кухня.'],[1.75,'Семья просит две розетки у окна, для кофемашины и чайника.'],
    [5.65,'Вместе с кабелем и работой это 6 000 рублей.'],[9.34,'Срок сдачи дома не меняется.'],[12.2,'Ждём письменного согласия.']
  ];
  const bars=[4,36,24,28,20,23,14,4,29,36,31,21,33,23,29,17,32,26,30,19,26,16,9,4,26,23,36,20,34,22,23,23,17,16,17,18,4,6,35,36,26,19,15,20,9,4,4,36,29,20,23,33,33,15,4];
  for(const h of bars){const b=node('i',''); b.style.height=h+'px';$('.wave').append(b);}
  let phase='initial';
  function change(next){
    phase=next;
    const blank=phase==='initial';
    $('#before-voice').hidden=!blank;$('#after-voice').hidden=blank;
    $('#recognize').hidden=!blank;
    $('#decline-change').hidden=phase!=='pending';
    const data={
      draft:['Проверьте сумму и срок. Семья пока не согласовала изменение.','Передать семье'],
      pending:['Решение семьи в примере. Пока нет письменного согласия, работу не начинаем.','Согласовать за 6 000 ₽'],
      yes:['Письменное согласие получено в примере. В смету добавлено 6 000 ₽. Срок сохранён.','Повторить пример'],
      no:['Семья отказалась. Смета не изменилась, розетки не добавляем.','Повторить пример']
    };
    if(blank){
      audio.pause(); audio.currentTime=0; set('#transcript','');return;
    }
    set('#transcript',transcript.map(t=>t[1]).join(' '));
    set('#voice-status',data[next][0]);set('#accept-change',data[next][1]);
  }
  function playback(){
    play.setAttribute('aria-label',audio.paused?'Слушать пример голосового сообщения':'Приостановить сообщение');
    $('#play-note path').setAttribute('d',audio.paused?'M7 4L20 12L7 20Z':'M6 4h4v16H6zM14 4h4v16h-4z');
  }
  play.onclick=async()=>{
    if(!audio.paused) {audio.pause();return;}
    try{await audio.play();}catch{change('draft');set('#transcript','Аудио недоступно. '+$('#transcript').textContent);}
  };
  audio.onpause=audio.onplay=playback;
  audio.ontimeupdate=()=>{
    const t=audio.currentTime;
    set('.clock','0:'+String(Math.max(0,15-Math.floor(t))).padStart(2,'0'));
    all('.wave i').forEach((b,i)=>b.classList.toggle('heard',i/bars.length<t/15));
    if(phase==='initial')set('#transcript',t?transcript.filter(([at])=>at<=t).map(x=>x[1]).join(' '):'');
  };
  audio.onended=()=>{if(phase==='initial')change('draft');};
  $('#recognize').onclick=()=>{audio.pause();change('draft');$('#accept-change').focus();};
  $('#accept-change').onclick=()=>{
    change(phase==='draft'?'pending':phase==='pending'?'yes':'initial');
    if(phase==='initial')play.focus();
  };
  $('#decline-change').onclick=()=>{change('no');$('#accept-change').focus();};

  const questions=[
    'По какой версии чертежа работаем? Где вынесены оси и отметка верха бетона?',
    'Как отведёте воду и уплотните подушку? Когда снимете дно и подготовку с рейкой?',
    'Какую сталь заказали и где оставите бирки пачек до осмотра?',
    'Покажите, как свяжете первый угол и Т-стык. Где разнесёте нахлёсты?',
    'На что поставите нижнюю сетку? Как удержите верхнюю на нужной высоте?',
    'Где пройдут гильзы для сетей и как закрепите их, сохранив рабочие стержни?',
    'Кто сверит смесь с заявкой и проверит документы каждой машины? Как исключите долив воды?',
    'Когда будет готов каркас? Кто пришлёт три фото за 48 часов до заливки?'
  ];
  questions.forEach((q,i)=>{
    const label=node('label',''), box=document.createElement('input');box.type='checkbox';
    label.append(box,node('span',(i+1)+'. '+q));$('#questions').append(label);
  });
  const checks=[
    ['Основание и отвод воды','Дно сухое, подушка уплотнена. Сохраните два фото с рейкой до закрытия и документы об уплотнении.','Дно выемки после окончательной доработки ±5 см. Если предусмотрена бетонная подготовка по п. 4.25, толщина от 100 мм, класс от В7,5.','СП 45.13330, табл. 6.3 · СП 22.13330, п. 4.25'],
    ['Опалубка, оси и гильзы','Раскрепите щиты, сверьте размеры и диагонали. Закрепите гильзы для труб и кабеля по чертежу.','Для опалубки обычного фундамента смещение осей до 15 мм, отклонение внутреннего размера до 5 мм, от вертикали до 5 мм на метр и до 20 мм на всю высоту.','СП 70.13330, табл. 5.11'],
    ['Сваи и ростверк','Сверьте отметку оголовков, выпуски и зазор под висячим ростверком. Для плиты без свай отметьте, что свай нет.','При свободном опирании монолитного ростверка заделка головы сваи 50–100 мм. При жёстком сопряжении анкеровку определяет проект.','СП 24.13330, пп. 8.8–8.9'],
    ['Арматура и шаг','Покажите бирки пачек. Сверьте класс, диаметр, число стержней и усиления в обоих направлениях.','Отклонение шага вязаной продольной арматуры не больше четверти проектного шага и не больше 50 мм. Для хомутов до 1/25 высоты сечения, максимум 25 мм. Число стержней сохраняется.','СП 70.13330, табл. 5.10'],
    ['Ряды и зазоры','Верхняя сетка стоит на жёстких опорах. Проверьте расстояние между рядами и просветы у вводов.','Между рядами в плитах толщиной до 1 м допуск ±10 мм. Просвет между параллельными стержнями не меньше наибольшего диаметра и не меньше 25 мм в первых двух нижних рядах, 30 мм в верхнем.','СП 70.13330, табл. 5.10 · СП 63.13330, п. 10.3.5'],
    ['Защитный слой бетона','Поставьте фиксаторы снизу и сбоку. Проверьте, что каркас не касается грунта и щитов.','Для нижней рабочей арматуры монолитного фундамента минимум 40 мм с бетонной подготовкой, 70 мм без неё и не меньше диаметра стержня. Проект может требовать больше.','СП 63.13330, табл. 10.1'],
    ['Углы, стыки и нахлёсты','Покажите угол, Т-примыкание и оба конца стыка с рулеткой. Сверьте анкеровку и разбежку стыков с чертежом.','Монтажное уменьшение длины нахлёста до 5% от проектной. Расчётный минимум обязателен. Намеренно укорачивать стыки нельзя.','СП 70.13330, табл. 5.10 · СП 63.13330, п. 10.3.30'],
    ['Смесь и приёмка бетона','Сверьте заявку с проектом. Подготовьте вибратор. Назначьте ответственного за документ о качестве каждой поставки. Не доливайте воду.','Класс прочности В, подвижность П, морозостойкость F и водонепроницаемость W берут из проекта. Для П4 осадка конуса 16–20 см. Заказывайте технику и бетон после подписания допуска.','ГОСТ 7473-2026, табл. 2 · п. 5.1.5']
  ];
  const statusNames=['Без отметки','Проверено','Замечание','Неприменимо','Не проверено'];
  const boxes=[],fields=[],facts=[];
  checks.forEach(([name,what,norm,ref],i)=>{
    const row=node('div',''),box=document.createElement('input'),select=document.createElement('select');
    box.type='checkbox';box.setAttribute('aria-label','Готово. '+name);
    box.dataset.for='builder';
    select.setAttribute('aria-label','Статус. '+name);
    statusNames.forEach((s,k)=>select.add(new Option(s,k)));
    const details=node('details','');
    details.append(node('summary',(i+1)+'. '+name),node('p',what),node('p',norm),node('small',ref));
    if(i===2){
      const label=node('label',''),na=document.createElement('input');
      na.type='checkbox';na.id='no-piles';label.dataset.for='builder';
      na.onchange=()=>{box.checked=false;box.disabled=na.checked;updateChecks();};
      label.append(na,node('span','В проекте нет свай')); details.append(label);
    }
    const fact=document.createElement('input');
    fact.setAttribute('aria-label','Факт замера. '+name);
    fact.type='text'; fact.maxLength=24; fact.placeholder='Ось, замер или причина';fact.autocomplete='off';
    const result=node('div','');result.dataset.for='auditor';result.className='measure-result';
    result.append(select,fact);facts.push(fact);
    row.append(box,details,result);$('#measurements').append(row);
    box.onchange=select.onchange=updateChecks;
    boxes.push(box);fields.push(select);
  });
  function updateChecks(){
    const engineer=role==='auditor';
    const complete=engineer?fields.map(el=>el.selectedIndex>0):boxes.map(el=>el.checked||el.disabled);
    const count=complete.filter(Boolean).length;
    const issues=fields.filter(el=>el.selectedIndex===2).length;
    set('.check-total span',(engineer?'Заполнено ':'Отмечено ')+count+' из 8'+(engineer&&issues?' · Замечаний '+issues:'')+(!engineer&&boxes[2].disabled?' · Без свай':''));
    $('.check-total progress').value=count;
    all('#measurements>div').forEach((row,i)=>{
      row.classList.toggle('done',complete[i]);row.classList.toggle('omit',!engineer&&boxes[i].disabled);
    });
    $('#reset-list').disabled=!count;
  }
  $('#reset-list').onclick=()=>{
    if(role==='auditor')fields.forEach(f=>f.selectedIndex=0);
    else {boxes.forEach(b=>{b.checked=false;b.disabled=false;});$('#no-piles').checked=false;}
    updateChecks();
    (role==='auditor'?fields:boxes)[0].focus();
  };

  // Separate A4 pages keep the handout useful in the field. Never infer admission.
  const paper=$('#paper');
  let printMode='role';
  function sheet(title){
    const part=node('article','');
    part.append(node('b','Уровень   /   Стандарт работы с фундаментом'),node('h2',title));
    paper.append(part);
    return (tag,text)=>part.append(node(tag,text));
  }
  function briefing(){
    const add=sheet('До вязки арматуры');
    add('p','Объект _____________________   Лист КЖ и версия _______________   Дата __________');
    add('h3','Первый визит. Обсудите с бригадой');
    all('#questions input').forEach((b,i)=>add('p',(b.checked?'[x]  ':'[   ]  ')+(i+1)+'. '+questions[i]));
    add('h3','Что уточнить у конструктора');
    add('p','________________________________________________________________________________');
    add('p','________________________________________________________________________________');
    add('h3','Следующая встреча');
    add('p','Забронируйте осмотр за три рабочих дня. Окно ______________________________');
    add('p','За 48 часов до заливки нужны три фото. Общий вид каркаса, край с рулеткой и фиксаторами, первый угол крупно. Подтвердите готовность до выезда.');
    add('p','Платный заказ бетона и насоса только после подписания допуска.');
  }
  function permit(){
    const add=sheet('Акт-допуск к бетонированию');
    add('p','Код объекта '+($('#site-code').value.trim()||'________________')+'     Участок / оси __________________________');
    add('p','Дата и время _____________________   Тип фундамента ___________________________');
    add('p','Чертёж и версия '+($('#drawing').value.trim()||'_______________')+'     Смесь  В____ П____ F____ W____');
    add('p','Документы ________________________   Недоступные зоны _________________________');
    add('p','Фото      Ф1 [  ]      Ф2 [  ]      Ф3 [  ]      Ф4 [  ]      Ф5 [  ]      Ф6 [  ]      Ф7 [  ]');
    add('h3','Результаты осмотра');
    checks.forEach(([name],i)=>{
      const row=node('div','');row.className='paper-measure';
      row.append(node('span',(i+1)+'. '+name),node('span',fields[i].selectedIndex?statusNames[fields[i].selectedIndex]:'_____________'),node('span',facts[i].value.trim()||'Факт ____________________'));
      paper.lastElementChild.append(row);
    });
    add('h3','Замечания и повторная проверка');
    add('p','Пункт ____   Ось __________   По проекту ______________   Факт ___________________');
    add('p','Исправление __________________________________________   Срок ________________');
    add('p','Позиция подрядчика ________________________________________________________');
    add('p','Повторный замер ________________________   Дата ____________   Подпись __________');
    add('h3','Решение сторон. Отметьте один вариант');
    add('p','[   ]   Заливка допущена. Все применимые пункты проверены, критических отклонений нет.');
    add('p','[   ]   Заливка запрещена до исправления пунктов № ______ или получения данных ________');
    add('p','За смесь и документы поставщика отвечает _______________________________________');
    add('p','Инженер __________________  Подрядчик _________________  Заказчик _________________');
    add('small','Заключение по доступным узлам на момент осмотра. Не заменяет обязательную исполнительную документацию, входной контроль бетона и гарантию подрядчика. Образец для согласования.');
  }
  function checklist(){
    const add=sheet('Чек-лист перед заливкой');
    add('p','Объект _____________________   Лист КЖ и версия _______________   Дата __________');
    checks.forEach(([title,what,norm],i)=>{
      add('h3',(boxes[i].disabled?'[без свай] ':boxes[i].checked?'[x] ':'[  ] ')+(i+1)+'. '+title);
      add('p',what+' '+norm);
    });
    add('small','Примеры для монолитного фундамента. Допуски сверяются с проектом и применимыми СП. Чек-лист не заменяет акт-допуск. До подписания не заказывайте платную подачу бетона и насоса.');
  }
  function summary(){
    const builder=role==='builder';
    const add=sheet(builder?'Порядок работы подрядчика':'Что входит в аудит фундамента');
    if(builder){
      add('h3','До договора');
      add('p','Передайте смету в Excel или PDF на один дом и рабочий чертёж. Укажите объёмы, марки, доставку, технику и исключения. Сравним одинаковый состав со стройками региона и поставщиками.');
      add('h3','Оформление на участке');
      add('p','Снимите скрытые работы до закрытия с привязкой к оси или помещению. Проверьте и подтвердите готовый лист Паспорта дома. Для допработ назовите место, цену и срок. Дождитесь письменного согласия семьи.');
      add('h3','До заказа бетона');
      all('#guarantee p').forEach(p=>add('p',p.textContent));
    }else{
      add('p',roles.client.intro);
      all('#family-steps li').forEach(li=>{add('h3',li.querySelector('h3').textContent);add('p',li.querySelector('p').textContent);});
      add('h3','Паспорт фундамента');
      add('p',$('.family-proof p').textContent);
      add('p',$('.family-proof details:last-child p').textContent);
    }
    add('h3','Выбор до договора');
    add('p',$('.choice-note').textContent||'Сравните цену и последствия каждого варианта для дома. Внесите выбранное решение и его стоимость в смету до начала работ.');
    add('h3','Договорённости');
    all('#contracts details:first-child p').slice(0,2).forEach(p=>add('p',p.textContent));
    add('small','Образец для обсуждения. Условия и сроки стороны согласуют до подписания документов.');
  }
  function preparePrint(){
    paper.replaceChildren();
    if(guide.hidden)return;
    if(printMode==='check' && role==='auditor')printMode='permit';
    if(printMode==='role'){
      if(role==='auditor'){briefing();permit();}
      else {summary();if(role==='builder')checklist();}
    }else ({questions:briefing,check:checklist,permit})[printMode]();
  }
  all('[data-print]').forEach(button=>button.onclick=()=>{
    printMode=button.dataset.print;preparePrint();window.print();
  });
  addEventListener('beforeprint',preparePrint);
  addEventListener('afterprint',()=>{printMode='role';paper.replaceChildren();});
  addEventListener('hashchange',route);route();
})();
