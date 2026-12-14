'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clone = selector => $(selector).content.cloneNode(true);
const setText = (selector, text) => { $(selector).textContent = text; };
const showItem = (selector, index) => all(selector).forEach((node,i) => { node.hidden = i !== index; });

function choices(selector, onChange, initial = 0) {
  const keys = all(selector + ' button');
  function select(index, user = false) {
    keys.forEach((b,i) => b.setAttribute('aria-pressed', String(index === i)));
    onChange(index, user);
  }
  keys.forEach((b,i) => {
    b.addEventListener('click', () => select(i,true));
    b.addEventListener('keydown', e => {
      const dir = ['ArrowRight','ArrowDown'].includes(e.key) ? 1 : ['ArrowLeft','ArrowUp'].includes(e.key) ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      const next = (i+dir+keys.length)%keys.length;
      keys[next].focus();
      select(next,true);
    });
  });
  select(initial);
  return select;
}

// Both pages use the same Telegram shell. Its controls remain native HTML.
all('.device').forEach((device,i) => {
  const phone = clone('#phone');
  $('.contact b', phone).textContent = i ? 'Уровень · Партнёр' : 'Уровень';
  $('.messages', phone).append($('.chat',device));
  device.append(phone);
});

const starts = [
  ['Подберём подрядчика','Наш специалист поможет оценить подъезд, сети и посадку дома до покупки земли. Сравним сметы компаний из проверенной десятки региона.'],
  ['Сверим проект с участком','До земляных работ сверим границы, посадку дома, ввод сетей и план электрики. Из десяти проверенных компаний региона подберём тех, кто строит в ваших условиях.'],
  ['Проверим ваш расчёт','Сведём предложения в одну таблицу, найдём пропуски и сравним с расценками проверенной десятки региона.'],
  ['Запросим документы дома','Начнём с проекта, актов и гарантий продавца. Проверим, какие скрытые работы подтверждены фотографиями.']
];
const steps = [
  ['Закрепим условия в договоре','Вместе выберем материалы и работы. Закрепим в договоре цену, сроки и критерии приёмки. Отклонения подрядчик исправляет за свой счёт.'],
  ['Соберём альбом дома','Сверим этапы с графиком. Акты, схемы и фото скрытых работ войдут в Паспорт дома. Вы получите и папку с ламинированными листами.']
];
const purchase = [
  ['Осмотрим доступные узлы','Цену выезда согласуем заранее. Наш специалист сравнит дом с проектом и отметит места, где не хватает данных.'],
  ['Разберём результат до сделки','У вас будет перечень замечаний для продавца. Если потребуется ремонт, поможем проверить его смету.']
];
const stage = $('#stage'), area = $('#area');
all('#scenarios button').forEach(key => stage.add(new Option(key.textContent)));
function invalidate(form) { $('output:last-child',form).textContent = ''; }
const start = choices('#scenarios', i => {
  stage.selectedIndex = i;
  $('#incentive').hidden = i===3;
  const plan = [starts[i], ...(i===3 ? purchase : steps)];
  all('#path .steps li').forEach((li,j) => {
    $('h3',li).textContent = plan[j][0];
    $('p',li).textContent = plan[j][1];
  });
  invalidate(stage.form);
  summarize();
});
stage.addEventListener('change', () => start(stage.selectedIndex));
all('[data-quote]').forEach(link => link.addEventListener('click', () => start(2)));

const cases = [
  ['Строка 14 · Бетон','Цена выше рынка','Сравнили бетон одной марки с доставкой. Цена на 24% выше середины диапазона.',90,'+24%','Наш специалист запросил расчёт доставки и вернул смету подрядчику.'],
  ['Строка 27 · Отмостка','Не хватает работы','В смете на отмостку пропущено основание. Без него сумма на 24% ниже средней.',10,'−24%','Наш специалист вернул смету. Просим включить подготовку основания до договора.'],
  ['Строка 36 · Утепление','Материал изменился','В проекте плиты 150 мм, в смете 100 мм. Цена в диапазоне, толщина не совпадает.',50,'100 ≠ 150 мм','Наш специалист запросил замену позиции и перерасчёт по проекту.']
];
choices('#cases', i => {
  const [row,title,finding,position,deviation,decision] = cases[i];
  setText('#row',row); setText('#issue',title); setText('#finding',finding);
  setText('#market','Пример рынка ±10%'); setText('#deviation',deviation); setText('#decision',decision);
  $('.meter').style.setProperty('--position',position+'%');
});

const houses = [
  ['Компактный дом','Из гостиной сразу на террасу. Один этаж, без лестницы и длинных коридоров.','Утепление плиты, порог террасы, примыкание окон к стенам.'],
  ['Семейный дом','Крытая терраса продолжает столовую. Даже в дождь можно накрыть стол в саду.','Опоры навеса, стык кровель, отвод воды, выход на террасу.'],
  ['Большой дом','Второй свет открывает вид на сад с двух этажей. Спальни наверху, общая гостиная внизу.','Межэтажное перекрытие, опоры лестницы, монтаж панорамного остекления, утепление кровли.']
];
const size = choices('#sizes',(i,user) => {
  showItem('.house img',i);
  ['#house-name','#house-story','#house-work'].forEach((key,j) => setText(key,houses[i][j]));
  if(user) { area.selectedIndex = i+1; invalidate(stage.form); }
});
$('#choose').addEventListener('click', () => size(all('#sizes button').indexOf($('#sizes [aria-pressed=true]')),true));
area.addEventListener('change', () => { if(area.selectedIndex) size(area.selectedIndex-1); });

const split = $('#split');
function moveDivider() {
  const val = Number(split.value);
  $('.compare').style.setProperty('--cut',val+'%');
  split.setAttribute('aria-valuetext','До '+val+'%, после '+(100-val)+'%');
  $('.before').hidden = val < (innerWidth<650?29:15);
  $('.after').hidden = val > (innerWidth<650?66:82);
}
split.addEventListener('input',moveDivider);
choices('#nodes', i => {
  showItem('.pair',i);
  split.value = [48,50,34][i];
  moveDivider();
  setText('#defect',[
    'Между плитами оставили щели. После переделки утеплитель плотно прилегает к дереву по всему краю.',
    'Трубы пересекались и провисали. Теперь каждая линия закреплена, к соединениям есть доступ.',
    'Провода закрывали автоматы. Теперь жгуты уложены, линии подписаны, а на дверце закреплена схема.'
  ][i]);
});

function summarize() {
  const picked = all('#visits input:checked');
  const sum = picked.reduce((total,el) => total + Number(el.value),0);
  const pkg = picked.some(el=>el.value==='75000');
  const cost = (pkg?'от ':'')+sum.toLocaleString('ru-RU')+' ₽';
  const thermal = picked.some(el=>el.value==='0');
  setText('#sum',sum?cost:thermal?'По запросу':'от 12 000 ₽');
  $('#thermal-note').hidden=!thermal;
  const details = picked.map(el => el.nextSibling.textContent.toLowerCase()).join(', ');
  setText('#selected',stage.selectedIndex===3 ? 'Осмотр готового дома согласуется отдельно.' :
    'Сопровождение и аудит фундамента включены, 0 ₽. '+(picked.length? (sum?'Дополнительные выезды '+cost+'. ':'')+'Выбрано: '+details+'.'+(thermal?' Стоимость тепловизионного осмотра согласуем отдельно.':''):'Без дополнительных выездов.'));
}
$('#visits').addEventListener('change',event=>{
  if(event.target.checked) all('#visits input').forEach(el=>{
    if(el!==event.target && (event.target.value==='75000' || el.value==='75000')) el.checked=false;
  });
  summarize(); invalidate(stage.form);
});
$('#sum').setAttribute('aria-live','polite');

const leaf = choices('#leaves',i => showItem('.leaf',i));
choices('#modes',i=>{
  $('#partner .writer').hidden = !!i;
  $('.orders').hidden = !i;
});
let sheet = 0;
const updates = [
  ['Снимки готовы','Общий план, коллектор, поворот у окна. Отправьте их боту до заливки стяжки.','Отправить 3 фото'],
  ['Нейросеть готовит лист','Привязываем снимки к этапу отопления…','Оформляем…'],
  ['Проект акта · Лист 12','Гостиная. Контур уложен спиралью у панорамного окна. Приложены 3 фото. Результат испытаний нужно внести отдельно.','Подтвердить'],
  ['Лист 12 в Паспорте дома','Подрядчик подтвердил описание. Лист сохранён с фотографиями. Приёмка работ ещё предстоит.','Повторить демо']
];
function renderSheet(next) {
  sheet = next;
  const [title,body,action] = updates[next];
  all('.writer').forEach(root=>{
    const heading = document.createElement('b');
    heading.textContent=title;
    const p = document.createElement('p');
    p.textContent=body;
    $('.message',root).replaceChildren(heading,p);
    const send = $('.send',root);
    send.disabled=next===1;
    send.textContent=action;
    $('.passport',root).hidden=next!==3;
    root.classList.toggle('busy',next===1);
    if(root.closest('.binding')) $('.evidence',root).hidden=next===3;
  });
  setText('#page-status',next===3?'Гостиная, контур у окна. Описание подтверждено. К проекту акта приложены три фото, приёмка впереди.':'Пока без записи. Подтвердите описание по трём фотографиям.');
  if(next===3) $('#page-status').append($('.strip').cloneNode(true));
}
all('.writer').forEach(root=>{
  root.append(clone('#photos'));
  $('.send',root).addEventListener('click',()=>{
    if(sheet===0) {
      renderSheet(1);
      setTimeout(()=>renderSheet(2),reduced.matches?0:850);
    } else if(sheet===2){
      renderSheet(3); leaf(2);
    } else if(sheet===3){
      renderSheet(0); leaf(0);
    }
  });
  $('.passport',root).addEventListener('click',()=>leaf(2));
});
renderSheet(0);

let available=true, accepted=false;
function updateJob(){
  const b=$('#pause');
  b.setAttribute('aria-checked',String(available));
  b.textContent=available?'Принимаю заказы · На паузу':'Пауза · Возобновить приём';
  setText('#rank',available?'Приоритет в очереди':'Рейтинг сохранён');
  const head=document.createElement('b'), detail=document.createElement('p'), job=$('#job');
  head.textContent=!available?'Приём на паузе':accepted?'Запрос принят':'Входящий заказ';
  detail.textContent=!available?'Новые заказы не поступают. Два текущих дома остаются в работе. Когда бригада освободится, включите приём, чтобы вернуться в очередь.':accepted?'Объект в Дмитрове добавлен к расчётам. Подготовьте смету по проекту.':'Дмитров · 150 м² · газобетон. Участок подтверждён, проект и бюджет согласованы. Старт в мае.';
  job.replaceChildren(head,detail);
  if(available){
    const respond=document.createElement('button');
    respond.textContent=accepted?'Вернуть в очередь':'Взять в расчёт';
    respond.onclick=()=>{accepted=!accepted; updateJob(); $('#job button').focus({preventScroll:true});};
    job.append(respond);
  }
}
$('#pause').onclick=()=>{ available=!available; updateJob(); };
updateJob();
$('#power').oninput=e=>{ $('#volume').value=e.target.value; };
const review=$('#review');
$('#ready').onclick=()=>review.showModal();
$('#review a').onclick=()=>{review.close(); start(3);};
all('main form').forEach(form=>{
  form.addEventListener('input',()=>invalidate(form));
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const partner=form.id==='partner-form';
    const summary=partner ?
      'Анкета заполнена. '+$('#district').value+' · '+$('#tech').value+' · объектов в месяц: '+$('#power').value+'. Все четыре условия отмечены.' :
      'Заявка собрана. '+$('#town').value.trim()+' · '+stage.value+' · '+area.value+'. '+$('#selected').textContent;
    $('output:last-child',form).textContent=summary+' Данные никуда не отправлены.';
  });
});

const header=$('header');
let page;
function bar() { if (!page) return; header.hidden=scrollY<$('.photo',page).offsetHeight*.58; }
function route(){
  const id=location.hash.slice(1);
  if ($('#landing') && ['client','builder','auditor'].includes(id)) { page=null; return; }
  if ($('#landing')) $('#landing').hidden=false;
  const target=document.getElementById(id);
  const isBuilder=!!target?.closest('#builders');
  const next=isBuilder?$('#builders'):$('#home');
  if(next!==page){
    page=next;
    document.title=isBuilder?'Стандарт сильных · Уровень':'Уровень · Строительство частного дома';
    $('#home').hidden=isBuilder;
    $('#builders').hidden=!isBuilder;
    showItem('header nav',Number(isBuilder));
    $('.skip').href=isBuilder?'#economy':'#path';
    $('.brand',header).href=isBuilder?'#builders':'#home';
    all('.swap').forEach(a=>{
      a.href=isBuilder?'#home':'#builders';
      a.textContent=isBuilder?'Заказчикам':'Строителям';
    });
    scrollTo(0,0);
    if (target && page.contains(target)) target.scrollIntoView();
  }
  bar();
}
addEventListener('hashchange',route);
addEventListener('scroll',bar,{passive:true});
addEventListener('resize',()=>{bar();moveDivider();});
route();

// During a light change, let the rooms warm up independently of the sky.
// Composite only the masked facade. At rest the browser displays a WebP.
function roomLight() {
  const canvas = $('#light canvas');
  const layers = all('#light .front');
  if (!layers[0].src.startsWith('data:') && location.protocol === 'file:') return;
  if (!layers.every(img=>img.complete && img.naturalWidth)) return;
  const gl = canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,premultipliedAlpha:false});
  if(!gl) return;
  canvas.width=layers[0].naturalWidth; canvas.height=layers[0].naturalHeight;
  gl.viewport(0,0,canvas.width,canvas.height);
  const program = gl.createProgram();
  function compile(type, text) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,text);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  compile(gl.VERTEX_SHADER,`
    attribute vec2 xy;
    varying vec2 pos;
    void main(){pos=vec2(xy.x,-xy.y)*.5+.5;gl_Position=vec4(xy,0.,1.);}
  `);
  compile(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying vec2 pos;
    uniform float light;
    uniform sampler2D morning,evening;
    void main(){
      vec4 a=texture2D(morning,pos),b=texture2D(evening,pos);
      float lamp=smoothstep(.06,.48,(b.r-b.b)-(a.r-a.b));
      float pace=.10+.36*smoothstep(.30,.82,pos.x);
      float warmth=smoothstep(pace,pace+.50,light);
      vec3 tone=mix(a.rgb,b.rgb,mix(smoothstep(0.,.89,light),warmth,lamp));
      float glow=4.*warmth*(1.-warmth)*lamp;
      gl_FragColor=vec4(tone+glow*vec3(.09,.047,.013),a.a);
    }
  `);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const xy=gl.getAttribLocation(program,'xy');
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(xy);
  gl.vertexAttribPointer(xy,2,gl.FLOAT,false,0,0);
  layers.forEach((img,i)=>{
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    gl.uniform1i(gl.getUniformLocation(program,i?'evening':'morning'),i);
  });
  const time=gl.getUniformLocation(program,'light');
  return value=>{
    if(gl.isContextLost()) return false;
    gl.uniform1f(time,value);
    gl.drawArrays(gl.TRIANGLES,0,3);
    return true;
  };
}
let draw, frame, light=0;
const cover=$('#light');
choices('.orbit',(index,user)=>{
  cover.classList.toggle('dusk',Boolean(index));
  cancelAnimationFrame(frame);
  cover.classList.remove('lit');
  if(!user || reduced.matches){ light=index; return; }
  if(draw===undefined){
    try{ draw=roomLight() || null; } catch { draw=null; }
  }
  if(!draw){ light=index; return; }
  let last = performance.now();
  function run(now){
    const dir = Math.sign(index-light);
    const delta=Math.max(0,now-last)/1050;
    last=now;
    light+=dir*Math.min(delta,Math.abs(index-light));
    if(reduced.matches || light===index || !draw(light)){
      light=index;
      cover.classList.remove('lit');
      return;
    }
    cover.classList.add('lit');
    frame=requestAnimationFrame(run);
  }
  frame=requestAnimationFrame(run);
});

// One light illuminates both price lists, including their facing edges.
if(matchMedia('(hover:hover) and (pointer:fine) and (forced-colors:none)').matches && !reduced.matches) {
  let point, repaint;
  const cards=all('.prices article');
  function paint(){
    repaint=0;
    const boxes=cards.map(card=>card.getBoundingClientRect());
    cards.forEach((card,i)=>{
      const box=boxes[i], x=point?.clientX-box.left, y=point?.clientY-box.top;
      const near=point && Math.hypot(Math.max(0,-x,x-box.width),Math.max(0,-y,y-box.height))<260;
      card.classList.toggle('shine',!!near);
      if(near){ card.style.setProperty('--x',x+'px'); card.style.setProperty('--y',y+'px'); }
    });
  }
  const schedule=()=>{ if(!repaint) repaint=requestAnimationFrame(paint); };
  const reset=()=>{point=null;schedule();};
  document.addEventListener('mousemove',e=>{point=e;schedule();},{passive:true});
  document.addEventListener('mouseleave',reset);
  addEventListener('blur',reset);
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
}

if(!reduced.matches && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(!entry.isIntersecting) return;
    const el=entry.target;
    const text=el.textContent;
    el.setAttribute('aria-label',text);
    const words=text.split(' ').map((word,i)=>{
      const span=document.createElement('span');
      span.setAttribute('aria-hidden','true');
      span.textContent=word;
      span.style.setProperty('--i',i);
      return [span,' '];
    });
    el.replaceChildren(...words.flat());
    observer.unobserve(el);
  }),{threshold:.2});
  all('.opening h1,#album h2').forEach(el=>observer.observe(el));
}

// The photos in the builder's draft and the family's Passport share one viewer.
const viewer=$('#viewer');
let currentPhoto=0;
function enlarge(i){
  const list=all('#partner .strip img');
  currentPhoto=(i+list.length)%list.length;
  const image=list[currentPhoto].cloneNode();
  image.loading='eager';
  $('#zoom').replaceChildren(image);
  setText('#zoom-title',image.alt+' · '+(currentPhoto+1)+' из '+list.length);
}
document.addEventListener('click',e=>{
  const button=e.target.closest('.strip button');
  if(!button)return;
  enlarge([...button.parentNode.children].indexOf(button));
  viewer.showModal();
});
$('.paging button:first-child').onclick=()=>enlarge(currentPhoto-1);
$('.paging button:last-child').onclick=()=>enlarge(currentPhoto+1);
viewer.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight')enlarge(currentPhoto+1);
  if(e.key==='ArrowLeft')enlarge(currentPhoto-1);
});
