const $ = selector => document.querySelector(selector)
const escapeText = value => String(value).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`)
const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`
const labels = {apply:'Поступление',catalog:'Специальности',schedule:'Расписание',news:'Объявления',docs:'Документы',contacts:'Контакты',help:'Помощь',admin:'Кабинет сотрудника'}
const categories = ['Абитуриентам','Студентам','Родителям','Всем']
const steps = ['Специальность','Условия','Документы','Заявление','Результаты']
const defaults = {
 news:[
 {title:'Как выбрать специальность после 9 класса',body:'Откройте каталог и выберите базу «9 классов». Сравните сроки обучения и будущие профессии.',category:0},
 {title:'Где проверить изменения в расписании',body:'Перед выходом на занятия откройте расписание группы и сверьтесь с последним файлом техникума.',category:1},
 {title:'Как узнать стоимость обучения',body:'В карточках указана стоимость для набора 2026 года. Условия нового приёма сообщит комиссия.',category:2}],
 info:[{title:'Поступление в ЧКТ',body:'От выбора профессии до результатов приёма. Пройдите пять шагов и соберите документы.',category:0}],
 notes:{},checked:[],step:0
}
const key='chkt.portal.demo.v4'
let state = structuredClone(defaults)
try {state=JSON.parse(localStorage.getItem(key)) || state} catch {}
let timer
function notify(message){
 clearTimeout(timer)
 $('#toast').textContent=message
 timer=setTimeout(()=>$('#toast').textContent='',2900)
}
function save(message){
 try {localStorage.setItem(key,JSON.stringify(state));if(message)notify(message)}
 catch {notify('Хранилище недоступно. Изменения действуют до перезагрузки.')}
}
const link=(route,title,style='btn')=>`<a class="${style}" href="#${route}">${title}${icon('arrow')}</a>`
const source=(url,title)=>`<a class="source" href="${url.startsWith('https:')?url:site+url}" target="_blank" rel="noopener">${title} ↗</a>`
const notice='Приём 2027 · Информация уточняется приёмной комиссией.'
const docsLink='perechen-neobhodimyh-dokumentov'
const menu=$('#menu'), nav=$('#nav'), view=$('#view'), modal=$('#modal')
menu.innerHTML=icon('menu')
$('#staff').insertAdjacentHTML('afterbegin',icon('person'))
nav.innerHTML=['apply','schedule','news','contacts','help'].map(k=>`<a href="#${k}">${labels[k]}</a>`).join('')
function toggle(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggle(false);$('#results')?.replaceChildren()}})
document.addEventListener('click',e=>{
 if(!e.target.closest('#menu')) toggle(false)
 if(!e.target.closest('.search')) $('#results')?.replaceChildren()
})
const normalize=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[\s.-]/g,'')
function search(){
 const q=normalize($('#query').value)
 const rows=[...Object.entries(labels),['apply/2','Чек-лист документов'],['schedule/exams','Экзамены'],['schedule/changes','Замены'],['contacts','Телефон приёмной комиссии'],['catalog','Стоимость и сроки обучения'],...programs.map(p=>['program/'+p.id,p.code+' '+p.name]),...state.news.map(n=>['news',n.title])]
 const matches=rows.filter(([,name])=>normalize(name).includes(q))
 $('#results').innerHTML=q?matches.map(([url,name])=>link(url,escapeText(name),'result')).join('')||'<p>Ничего не найдено. Попробуйте код или другое слово.</p>':''
}
function newsItem(n){
 return `<article><small>${categories[n.category]}</small><h3>${escapeText(n.title)}</h3><p>${escapeText(n.body)}</p></article>`
}
function home(){
 const card=state.info[0]
 return `<section class="hero"><div class="wrap"><img class="campus" src="campus.svg" alt="">
 <div class="lead"><div class="eyebrow">Чебоксарский кооперативный техникум <span>Демо</span></div>
 <h1>Чем вам помочь?</h1>
 <div class="search">${icon('search')}<input id="query" type="search" aria-label="Поиск по порталу" autocomplete="off" placeholder="Поиск по порталу"><button id="find">Найти</button><div id="results"></div></div>
 <div class="popular">${[['catalog','После 9 класса'],['apply/2','Что подготовить'],['schedule/exams','Экзамены']].map(([r,t])=>`<a href="#${r==='catalog'?'catalog/9':r}">${t}</a>`).join('')}</div></div></div></section>
 <div class="wrap"><div class="services">${['catalog','schedule','docs','contacts'].map(k=>`<a href="#${k}"><i>${icon(k)}</i>${labels[k]}${icon('arrow')}</a>`).join('')}</div>
 <div class="columns"><section class="promo"><i>${icon('apply')}</i><h2>${escapeText(card.title)}</h2><p>${escapeText(card.body)}</p>${link('apply',state.step?'Продолжить маршрут':'Начать поступление')}
 <div class="trail">${steps.map((s,i)=>`<span class="${i<=state.step?'active':''}"></span>`).join('')}</div><small>Шаг ${state.step+1} из 5 · ${steps[state.step]}</small></section>
 <section class="feed"><div class="line"><h2>Актуальное</h2>${link('news','Все объявления','more')}</div>${state.news.slice(0,2).map(newsItem).join('')||empty}</section></div>
 <div class="support"><h2>Остались вопросы?</h2>${link('help','Помощь и ответы','more')}${link('contacts','Связаться с техникумом','more')}</div></div>`
}
const empty='<p>Пока нет объявлений.</p>'
function options(items){return items.map(item=>`<option>${item}</option>`).join('')}
function catalog(base){
 return `<p>10 специальностей из перечня ЧКТ. ${notice}</p><div class="filters"><input type="search" id="filter" placeholder="Название или код" aria-label="Название или код"><select aria-label="База образования" id="base"><option value="">Любой класс</option><option value="9" ${base==='9'?'selected':''}>9 классов</option><option value="11">11 классов</option></select><select id="form" aria-label="Форма обучения"><option value="">Все формы</option>${options(['Очная','Очно-заочная','Заочная'])}</select></div><div class="grid" id="cards"></div>`
}
function filter(){
 const q=normalize($('#filter').value)
 const list=programs.filter(p=>normalize(p.code+p.name+p.degree).includes(q)&&p.options.some(o=>(!$('#base').value||o.base==$('#base').value)&&(!$('#form').value||o.form===$('#form').value)))
 $('#cards').innerHTML=list.map(p=>`<a class="tile" href="#program/${p.id}"><i>${icon(p.icon)}</i><small>${p.code}</small><h3>${p.name}</h3><p>${p.degree}</p><strong>Подробнее ${icon('arrow')}</strong></a>`).join('')||'<p>Совпадений нет. Измените запрос или фильтры.</p>'
}
function terms(p){
 return `<h2>Условия набора 2026 года</h2><p>Стоимость за 2026/27 учебный год. Места платные, бюджетных мест нет.</p>${p.options.map(o=>`<div class="term"><b>${o.form} · ${o.base} кл.</b><span>${o.term}</span><span>Мест · ${o.count}</span><b>${o.price.toLocaleString('ru')} ₽</b></div>`).join('')}
 <p class="notice">${notice}</p><div class="links">${source(p.url,'Программа')}${source(files+'kol-vo_mest.pdf','Места')}${source(files+'kol-vo_mest_za_schet_byudzheta.pdf','Бюджет')}${source(files+'stoimostj_obucheniya.pdf','Стоимость')}${source(rules,'Правила приёма')}</div><p>Сверено 21.12.2026</p>`
}
const note=p=>state.notes[p.id]?`<p class="notice">Демо · ${escapeText(state.notes[p.id])}</p>`:''
function detail(p){
 return `<div class="columns detail"><section><i>${icon(p.icon)}</i><h2>${p.degree}</h2><p>${p.description}</p><h3>Что изучать</h3><p>${p.topics}</p><h3>Кем можно работать</h3><p>${p.jobs}</p>${note(p)}<button class="btn" data-choose="${p.id}">Выбрать специальность ${icon('arrow')}</button></section><section>${terms(p)}</section></div>`
}
function checks(){
 return `<p>Памятка для граждан РФ. Отметки хранятся в этом браузере. Полный список зависит от вашей ситуации.</p><b id="count">Готово ${state.checked.length} из ${checklist.length}</b>${checklist.map((name,i)=>`<label class="check"><input type="checkbox" value="${i}" ${state.checked.includes(i)?'checked':''}>${name}</label>`).join('')}${source(docsLink,'Полный перечень ЧКТ')}`
}
function apply(arg){
 const p=programs[state.selected]
 const n=/^[0-4]$/.test(arg)?Number(arg):state.step
 state.step=n
 save()
 const content=[
 `<p>Сравните профессии, сроки и формы обучения. Выбор можно изменить в любой момент.</p>${link('catalog','Открыть каталог')}`,
 p?terms(p):`<p>Для сравнения условий выберите программу.</p>${link('catalog','Выбрать специальность')}`,
 n===2?checks():'',
 `<p>Уточните даты и доступный способ подачи у комиссии. При личной подаче заполните заявление в комиссии и предъявите подготовленные документы. Здесь заявление не отправляется.</p>${source(rules,'Правила подачи')} ${link('contacts','Связаться с комиссией','more')}`,
 `<p>Уточните в комиссии, где и когда появится приказ о зачислении. Проверьте сроки предоставления оригиналов и заключения договора.</p>${link('contacts','Контакты комиссии')}`
 ]
 return `<div class="steps">${steps.map((s,i)=>`<a href="#apply/${i}" ${i===n?'aria-current="step"':''}>${i+1}. ${s}</a>`).join('')}</div><div class="progress"><div style="--step:${20*(n+1)}%"></div></div>
 <section class="panel narrow"><small>Шаг ${n+1} из 5</small><h2>${steps[n]}</h2>${p?`<b>${p.name}</b> · <a href="#catalog">Изменить</a>${note(p)}`:''}${content[n]}
 <div class="actions">${n?`<a href="#apply/${n-1}">Назад</a>`:''}${n<4&&(n>1||p)?link('apply/'+(n+1),'Далее'):''}</div></section>`
}

const officialSchedule=source('raspisanie','Расписание на сайте ЧКТ')
function schedule(mode){
 return `<div class="tabs">${[['','Занятия'],['changes','Замены'],['exams','Экзамены']].map(([k,t])=>`<a class="${k===(mode||'')?'selected':''}" href="#schedule${k?'/'+k:''}">${t}</a>`).join('')}</div><section class="panel" id="lessons">Загружаем расписание…</section><p>${officialSchedule}</p>`
}
async function loadSchedule(mode){
 const box=$('#lessons')
 const exams=mode==='exams'
 try{
 const response=await fetch('https://mensori-dev.github.io/chkt/'+(exams?'exams':'schedule')+'.json',{signal:AbortSignal.timeout(6500)})
 if(!response.ok)throw Error()
 const data=await response.json()
 const days=data.days||[]
 const groups=[...new Set(exams?data.entries.map(x=>x.group):days.flatMap(day=>Object.keys(day.groups)))].sort()
 const date=s=>s.split('-').reverse().join('.')
 box.innerHTML=`<div class="filters"><select aria-label="Группа" id="group">${options(groups.map(escapeText))}</select>${exams?'':`<select aria-label="День" id="day">${options(days.map(d=>escapeText(date(d.date)+' · '+d.weekday)))}</select>`}</div><div id="rows"></div><p>Снимок от ${escapeText(date(data.generatedAt.slice(0,10)))}. Сверяйте время с официальным расписанием.</p>`
 const group=box.querySelector('#group'),day=box.querySelector('#day')
 if(groups.includes(state.group))group.value=state.group
 function update(){
 const list=exams?data.entries.filter(x=>x.group===group.value):days[day.selectedIndex]?.groups[group.value]||[]
 const replacement=mode==='changes'
 const rows=replacement?[{time:'09:50',subject:'Замена аудитории · пример',room:'210'}]:list
 const warning=exams&&group.value==='Т-21'?'<p class="notice">Время экзамена для Т-21 расходится в источниках. Уточните его в учебной части.</p>':''
 box.querySelector('#rows').innerHTML=warning+(replacement?'<p class="notice">Демонстрационные данные. Реальные замены уточняйте в учебной части.</p>':'')+rows.map(x=>`<div class="lesson"><strong>${exams?escapeText(date(x.date))+' · ':''}${escapeText(x.time||'—')}</strong><b>${escapeText(x.subject)}</b><span>${x.room?'Ауд. '+escapeText(x.room):'—'}</span></div>`).join('') || '<p>Для группы нет записей на выбранный период.</p>'
 }
 group.onchange=()=>{state.group=group.value;save();update()}
 if(day)day.onchange=update
 update()
 }catch{box.innerHTML='<p>Не удалось загрузить данные. Проверьте расписание на сайте ЧКТ.</p><button id="retry">Повторить</button>';box.querySelector('button').onclick=()=>loadSchedule(mode)}
}
function admin(){
 return `<p class="notice">Демонстрация без авторизации. Изменения видны только в этом браузере. Используйте вымышленные данные.</p>
 <div class="actions"><button class="btn" data-edit="news/new">Создать объявление</button>${link('home','Как видят посетители','more')}<button data-reset>Сбросить демо</button></div>
 ${['news','info'].map(type=>`<section class="panel"><h2>${type==='news'?'Объявления':'Карточка поступления'}</h2>${state[type].map((n,i)=>`<div class="line"><b>${escapeText(n.title)}</b><div><button data-edit="${type}/${i}">Изменить</button>${type==='news'?`<button data-delete="${i}">Удалить</button>`:''}</div></div>`).join('')||empty}</section>`).join('')}
 <section class="panel"><h2>Сведения о специальностях</h2>${programs.map(p=>`<div class="line"><b>${p.name}</b><button data-edit="notes/${p.id}">Обновить</button></div>`).join('')}</section>`
}
function dialog(title,content){
 modal.innerHTML=`<div class="line"><h2>${title}</h2><button aria-label="Закрыть" id="close">✕</button></div>${content}`
 $('#close').onclick=()=>modal.close()
 modal.showModal()
}
function edit(value){
 const [type,id]=value.split('/')
 const item=state[type][id]
 const memo=type==='notes'
 dialog(memo?'Комментарий к программе':type==='info'?'Карточка поступления':'Объявление',`
 ${memo?`<h3>${programs[id].name}</h3>`:`<label>Заголовок<input id="heading" maxlength="85" value="${escapeText(item?.title||'')}"></label>`}
 ${type==='news'?`<label>Категория<select id="category">${options(categories)}</select></label>`:''}
 <label>Текст<textarea maxlength="480" id="body">${escapeText(memo?item||'':item?.body||'')}</textarea></label>
 <h3>Предпросмотр</h3><div id="preview"></div><button class="btn" id="publish">Сохранить в демо</button>`)
 if($('#category'))$('#category').selectedIndex=item?.category||0
 const draft=()=>({title:$('#heading')?.value.trim(),body:$('#body').value.trim(),category:$('#category')?.selectedIndex||0})
 function preview(){
 const n=draft()
 $('#preview').innerHTML=memo||type==='info'?`<b>${escapeText(n.title||'')}</b><p>${escapeText(n.body)}</p>`:newsItem(n)
 $('#publish').disabled=!memo&&(!n.title||!n.body)
 }
 modal.oninput=preview
 preview()
 $('#publish').onclick=()=>{
 const n=draft()
 if(memo)state.notes[id]=n.body
 else if(id==='new')state.news.unshift(n)
 else state[type][id]=n
 modal.close();save('Сохранено в этом браузере');render()
 }
}
function confirmAction(title,action){
 dialog(title,'<p>Изменения затронут только эту демонстрацию в браузере.</p><button class="btn" id="confirm">Подтвердить</button> <button id="cancel">Отмена</button>')
 $('#cancel').onclick=()=>modal.close()
 $('#confirm').onclick=()=>{action();modal.close();save('Готово');render()}
}
const resources={
 docs:()=>`<section class="panel directory">${source(docsLink,'Документы для поступления')}${source(rules,'Правила приёма')}${source('ctoimost-obucheniya','Стоимость обучения')}${source('obrazovanie','Образовательные программы')}${link('apply/2','Памятка абитуриента','more')}${link('schedule/exams','Расписание экзаменов','more')}</section>`,
 contacts:()=>`<div class="columns detail"><section><i>${icon('contacts')}</i><h2>Приёмная комиссия</h2><p>Чебоксары, ул. К. Иванова, 96</p><h3><a href="tel:+79674701610">+7 967 470-16-10</a></h3><a href="mailto:priemchkt@mail.ru">priemchkt@mail.ru</a><p>${source('kontakty-abiturientam','Контакты комиссии')}</p></section><section><h2>Учебные отделения</h2><h3>Дневное</h3><a href="tel:+78352584020">+7 (8352) 58-40-20</a><h3>Заочное</h3><a href="tel:+78352583080">+7 (8352) 58-30-80</a><p>${source('kontakty','Адрес и проезд')}</p></section></div>`,
 help:()=>`<section class="panel">${[['Как поступить после 9 класса?','Сравните программы с подходящей базой и выберите специальность.','catalog/9'],['Что важно знать родителям?','Проверьте год приёма, стоимость, перечень согласий и сроки подачи вместе с комиссией.','docs'],['Где смотреть замены?','В демо показан пример замены. Фактические изменения уточняйте в учебной части.','contacts'],['Можно отправить документы онлайн?','Этот прототип не принимает документы. Способы подачи уточняйте в комиссии.','contacts']].map(([q,a,r])=>`<details><summary>${q}</summary><p>${a}</p>${link(r,'Перейти','more')}</details>`).join('')}</section>`,
 news:()=>`<section class="panel"><small>Демонстрационные публикации</small>${state.news.map(newsItem).join('')||empty}</section>`,
 catalog,apply,schedule,admin
}
function render(){
 let [route,arg]=location.hash.slice(1).split('/')
 if(route==='program'&&!programs[Number(arg)])route='catalog'
 if(!Object.hasOwn(resources,route)&&route!=='program')route='home'
 toggle(false)
 if(modal.open)modal.close()
 const p=route==='program'?programs[Number(arg)]:null
 const title=p?p.code+' · '+p.name:labels[route]
 document.title=(title?title+' · ':'')+'ЧКТ Онлайн'
 $('#staff').href=route==='admin'?'#home':'#admin'
 $('#staff').innerHTML=icon('person')+(route==='admin'?'Выйти':'Сотрудникам')
 nav.querySelectorAll('a').forEach(a=>a.classList.toggle('current',a.hash==='#'+route))
 view.innerHTML=route==='home'?home():`<div class="wrap page"><a class="back" href="#${p?'catalog':'home'}">← ${p?'Специальности':'Главная'}</a><h1>${title}</h1>${p?detail(p):resources[route](arg)}</div>`
 if(route==='home'){
 $('#query').oninput=search
 $('#query').onclick=search
 $('#query').onfocus=search
 $('#find').onclick=()=>{search();if(!$('#query').value)$('#query').focus();else $('#results a')?.click()}
 $('#query').onkeydown=e=>{if(e.key==='Enter')$('#find').click();if(e.key==='ArrowDown')$('#results a')?.focus()}
 }
 if(route==='catalog'){for(const id of ['#filter','#base','#form'])$(id).oninput=filter;filter()}
 if(route==='schedule')loadSchedule(arg)
 view.focus({preventScroll:true})
 window.scrollTo(0,0)
}
view.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.choose){state.selected=Number(d.choose);save('Специальность выбрана');location.hash='apply/1'}
 if(d.edit)edit(d.edit)
 if(d.delete)confirmAction('Удалить объявление?',()=>state.news.splice(Number(d.delete),1))
 if('reset' in d)confirmAction('Сбросить все изменения и прогресс?',()=>state=structuredClone(defaults))
}
view.onchange=e=>{
 if(!e.target.matches('.check input'))return
 state.checked=[...view.querySelectorAll('.check input:checked')].map(input=>Number(input.value))
 $('#count').textContent=`Готово ${state.checked.length} из ${checklist.length}`
 save('Чек-лист обновлён')
}
window.onhashchange=render
render()

