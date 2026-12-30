(() => {
// {F} = time do Fedo, {A} = time do Andrey, {gj}/{ge} = gols de Johnny/Esqueleto.
// Cada assunto: [quem posta, posts, respostas, notícia exigida (opcional)]. f=fã do Fedo, a=fã do Andrey, n=neutro
const T = [
['a',['EU NÃO TO BEM. o goleiro pegou TRÊS pênaltis. estátua pro Yaakobishvili AGORA','4 copas. FOUR. QUATRO. o russo pega a Hungria esquecida e devolve campeã, respeitem','Puskás sorrindo lá de cima e o Fedo chorando aqui embaixo','hat-trick do Esqueleto em final de novo. já virou rotina e eu não enjoo'],
 ['ganhar nos pênaltis até minha vó','chora mais, a taça tá em Budapeste','o Esqueleto perdeu gol na cara na prorrogação, vamos falar disso?'],/hungria.*campe/i],
['f',['Macedônia caiu pra Espanha e de repente todo mundo é especialista. Super Copa de Natal ninguém lembra né','perder pro Yamal acontece. o contrato do Fedo é sem prazo, a vingança também','travaram o Johnny e o resto do time ficou olhando. acorda {F}'],
 ['16-avos kkkkkkkkkk','a toalha de bingo vocês ganham pelo menos','calma que na próxima o homem volta mordido'],/hungria.*campe/i],
['a',['Andrey falou que a Rússia não ganhava nem toalha em bingo, saiu e foi campeão com a Hungria. cinema','chamaram de charlatão depois do Natal. o charlatão agradece 🏆'],
 ['o homem não perde uma chance de humilhar kkkk','um título e já esqueceram a Super Copa'],/hungria.*campe/i],
['n',['Everto Camargo de centroavante foi a melhor gambiarra da história das copas','o Esqueleto falhou no 3º gol da Espanha e ainda saiu como maior artilheiro. roteirista maluco'],
 ['melhor da copa merecidíssimo','Camargo original > versão mascarada, assinado'],/hungria.*campe/i],
['a',['Esqueleto {ge} gols. Johnny {gj}. as Esqueletes sabem contar 💀','RECEPTÁCULO DO FUTEBOL. o resto é resto','o Esqueleto Maluco dribla de lambreta e o Johnny dribla a fase ruim no DM'],
 ['olha as assistências e os times que cada um carregou antes de falar','Johnny passa isso em dois jogos','esqueletoide não pode ver um número 🙄']],
['f',['Johnny Schorros não tem fase ruim, tem jogo em que a bola não colabora','11 gols no time do Andrey no torneio de Natal. o pai é o Johnny','{gj} gols do Johnny e ainda tem gente comparando com um esqueleto'],
 ['e na hora da copa sumiu contra a Espanha','o Esqueleto tem {ge}, só avisando','LENDA VIVA 🐐']],
['f',['o Mascarado dá um passe longo que o original só vê no replay','E. Camargo Masked: menos traição, mais assistência','quem foi pro outro lado que fique lá. a máscara caiu muito bem nesse time'],
 ['genérico kkkkk','o chapeleiro merece uma medalha','o original foi eleito melhor da copa, beijos']],
['n',['Cláudio Goodbarras foi visto na arquibancada. pediram pra ele sair','já teve bola de ouro. hoje tem bola murcha','o Cláudio não tá em decadência, ele tá cavando','convocaram o Cláudio! pra segurar a garrafinha','saudade do Barra de San Marino. esse de agora nem parece o mesmo'],
 ['respeitem a história 😔','kkkkkkkkk coitado','volta nunca','o homem não consegue nem banco']],
['f',['Fedo é o único que coloca o coração no jogo. o outro coloca planilha','o "técnico de várzea" ganhou uma e já tá se achando o Ferguson','anota: {F} vai amassar {A} no próximo encontro'],
 ['coração e a chuteira no tornozelo alheio né','Ferguson é pouco pro Andrey','recalque em 4K']],
['a',['o Mindset do russo dá aula. pessimista e campeão','Fedo sem o Johnny é treinador de condomínio','{A} joga bola. {F} joga na canela'],
 ['mindset de quem estacionou o ônibus','fala isso na cara do italiano','verdade dói']],
['n',['Fedo x Andrey é a única novela que eu acompanho','opinião impopular: os dois são chatos e geniais na mesma medida','se {F} e {A} se cruzarem eu falto no trabalho','o Barra Folha devia pesquisar quem aguenta essa rivalidade'],
 ['Fedo > Andrey e não aceito debate','Andrey > Fedo, os troféus falam','eu só quero ver o circo pegar fogo']]];

const P = {
 f:['Schorralheira Oficial|schorralheira','Nonna do Fedo|nonna_scafaldi','Kleber 🇮🇹|klebinfedista','Viúva do Johnny|johnnyzete','Marquinhos do Bar|mqs_oficial'],
 a:['Esquelete 💀|esqueletizada','Camarada Jorge|djangovskyzou','Bruna Mindset|brumindset','Osso Duro FC|ossodurofc','Seu Ademir|ademir_1954'],
 n:['Tático de Sofá|taticodesofa','Carol do VAR|carolnovar','Zé Pênalti|zepenalti','Barra Folha|barrafolha','perna de pau|pdp_oficial']};
const cores=['#c0392b','#1d6fa5','#2e7d4f','#7b4ea3','#b36b00','#37474f'];
const sorte=n=>Math.random()*n|0, um=l=>l[sorte(l.length)], mistura=l=>l.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const el=(tag,classe,texto)=>{const e=document.createElement(tag);if(classe)e.className=classe;if(texto!=null)e.textContent=texto;return e;};
const raiz=document.querySelector('#torcida'); if(!raiz)return;
let F='Macedônia do Norte',A='Hungria',gj=168,ge=169,noticias=[],baralho=[],lotes=[];
const txt=s=>s.replace(/\{(\w+)\}/g,(_,k)=>({F,A,gj,ge})[k]);

const topo=el('header'), titulo=el('h2',null,'Twitter das Copas'), placar=el('p'), botao=el('button','tw-atualizar','Atualizar'), feed=el('div','tw-feed');
topo.append(titulo,botao,placar); raiz.append(topo,feed); feed.setAttribute('aria-live','polite');

function acao(icone,n,nome){const b=el('button','tw-acao',icone+' '+n);b.type='button';b.setAttribute('aria-label',nome);
 b.onclick=()=>{const on=b.classList.toggle('on');b.textContent=icone+' '+(n+on);};return b;}
// Perfis destacados voltam de vez em quando; os demais são montados na hora.
const N='Ana Bruno Caio Duda Enzo Fernanda Gabi Heitor Igor Júlia Kauê Larissa Matheus Nina Otávio Paula Rafa Sofia Thiago Vitória Wesley Yasmin Cida Valdir Lurdes Nando Pri Tonho'.split(' ');
const S='Souza Lima Rocha Nunes Prado Teixeira Moura Barros Viana Freitas Sales Pacheco'.split(' ');
const APELIDO={f:['fedista','schorros','scafaldi'],a:['esquelete','mindset','django'],n:['fc','da_bola','_','10','eterno','resenha']};
let usados=new Set();
function perfil(lado){
 if(Math.random()<.15){const p=um(P[lado]);if(!usados.has(p)){usados.add(p);return p.split('|');}}
 const nome=um(N), sobre=um(S), base=(nome+um(['','_',sobre.slice(0,3),'.'+sobre])).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 return [um([nome+' '+sobre,nome,nome+' '+um(['⚽','🔥','👀','🐐',''])]).trim(), base+um([APELIDO[lado][sorte(APELIDO[lado].length)],String(sorte(99)),''])];}
function tweet(lado,texto,minutos,autor){
 const [nome,user]=autor||perfil(lado), t=el('article','tw-post'), av=el('span','tw-av',nome[0]), corpo=el('div');
 av.style.background=um(cores);
 const cab=el('div','tw-cab');cab.append(el('b',null,nome),el('span',null,' @'+user+' · '+(minutos<60?minutos+' min':(minutos/60|0)+' h')));
 corpo.append(cab,el('p',null,texto));t.append(av,corpo);return [t,corpo];}

// Se a última Copa foi de um dos treinadores (inclusive em notícia futura), a torcida reage sozinha.
function daUltimaCopa(){
 const n=noticias.find(x=>/campe[ãa]/i.test(x.titulo)&&!/super ?copa/i.test(x.titulo)); if(!n)return [];
 const tem=t=>n.titulo.toLowerCase().includes(t.toLowerCase());
 if(T.some(t=>t[3]&&t[3].test(n.titulo)))return [];
 const [time,lado,rival]=tem(F)?[F,'f','a']:tem(A)?[A,'a','f']:[];
 return time?[[lado,[time+' CAMPEÃ DO MUNDO!!! pode chorar, rival','eu nunca duvidei (duvidei sim). '+time+'!!!']],[rival,['título de '+time+' com essa chave fácil? aceito não','aproveitem, na próxima a gente busca']]]:[];}

function mostrar(posts){
 let min=0; feed.textContent='';
 posts.forEach(p=>{min+=1+sorte(14);
  const [post,corpo]=tweet(p.lado,p.texto,min,[p.autor,p.arroba]), caixa=el('div','tw-respostas'), curtidas=sorte(900)+3, n=p.respostas.length;
  caixa.hidden=true;
  p.respostas.forEach((r,i)=>{const [item,c]=tweet(r.lado,r.texto,Math.max(1,Math.round(min*(n-i)/(n+1))),[r.autor,r.arroba]);
   if(r.para)c.insertBefore(el('div','tw-cab','respondendo a @'+r.para),c.lastChild);caixa.append(item);});
  const ver=el('button','tw-acao','💬 '+n);ver.type='button';ver.setAttribute('aria-label','Ver respostas');ver.onclick=()=>caixa.hidden=!caixa.hidden;
  const barra=el('div','tw-barra');barra.append(ver,acao('🔁',curtidas/5|0,'Repostar'),acao('♥',curtidas,'Curtir'));
  corpo.append(barra,caixa);feed.append(post);});
 feed.scrollTop=0;}

async function atualizar(forcar){
 botao.disabled=true;botao.textContent='Gerando…';
 if(!feed.children.length)feed.append(el('p','tw-post','Carregando a timeline…'));
 const r=await pega('/api/torcida/'+(forcar?'novo':'feed'));
 if(r?.posts?.length)mostrar(r.posts);else local();
 placar.textContent='Fedo: '+F+'. Andrey: '+A+'.'+(r?.posts?'':' IA indisponível: mostrando posts guardados.');
 botao.disabled=false;botao.textContent='Atualizar';}

function local(){
 const ultimas=noticias.slice(0,6);
 const ia=lotes.filter(l=>l.times[0]===F&&l.times[1]===A&&ultimas.some(n=>n.id===l.noticiaId)).flatMap(l=>l.posts.map(p=>[p.lado,[p.texto],p.respostas]));
 const ativos=ia.length?ia:T.filter(t=>!t[3]||ultimas.some(n=>t[3].test(n.titulo))).concat(daUltimaCopa());
 const validos=new Map(), limpo=s=>!/\bPES\b|video ?game/i.test(s);ativos.forEach(t=>t[1].filter(limpo).forEach(s=>validos.set(s,t)));
 baralho=baralho.filter(s=>validos.has(s));
 if(baralho.length<10)baralho=baralho.concat(mistura([...validos.keys()].filter(s=>!baralho.includes(s))));
 let min=0; feed.textContent=''; usados=new Set();
 baralho.splice(0,10).forEach(s=>{
  const [lado,,respostas=[]]=validos.get(s); min+=1+sorte(14);
  const [post,corpo]=tweet(lado,txt(s),min), curtidas=sorte(900)+3;
  const rs=mistura(respostas).slice(0,1+sorte(3)).filter(Boolean), caixa=el('div','tw-respostas');caixa.hidden=true;
  rs.forEach(r=>caixa.append(tweet(um(['f','a','n'].filter(x=>x!==lado)),txt(r),Math.max(1,min-sorte(min)))[0]));
  const ver=el('button','tw-acao','💬 '+rs.length);ver.setAttribute('aria-label','Ver respostas');ver.onclick=()=>caixa.hidden=!caixa.hidden;
  const barra=el('div','tw-barra');barra.append(ver,acao('🔁',curtidas/5|0,'Repostar'),acao('♥',curtidas,'Curtir'));
  corpo.append(barra,caixa);feed.append(post);});
 const n=noticias[0];
 if(n&&Math.random()<.4){const [post,corpo]=tweet('n',um(['gente, vocês viram isso?','isso aqui vai render discussão','saiu no portal 👇']),2+sorte(20));
  const a=el('a','tw-noticia',n.titulo);a.href='/noticias/noticias.html?id='+n.id;corpo.append(a);feed.prepend(post);}
 feed.scrollTop=0;}

const pega=u=>fetch(u).then(r=>r.ok?r.json():null).catch(()=>null);
botao.type='button';botao.onclick=()=>atualizar(true);
Promise.all([window.__NOTICIAS__||pega('/api/noticias'),pega('/api/config'),pega('/api/estatisticas'),pega('/api/torcida')]).then(([n,c,e,l])=>{
 lotes=l||[];
 noticias=n||[];F=c?.timeFedo||F;A=c?.timeAndrey||A;
 const gols=nome=>e?.jogadores.find(j=>j.nome===nome)?.gols;
 gj=gols('Johnny Schorros')??gj;ge=gols('Esqueleto de Barras')??ge;
 atualizar(false);});
})();
