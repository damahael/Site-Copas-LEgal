// Conversas próprias de cada assunto. Formato: usuario|Nome|texto  (">" = resposta ao post de cima)
window.CONVERSAS={
djangovskynagrecia:`greciaurgente|Grécia Urgente ✓|DJANGOVSKY DESEMBARCOU! O tetracampeão já está em Atenas e tem aeroporto parado #DjangovskyNaGrecia
>nikos_10|Nikos|nunca vi tanta bandeira grega por causa de um técnico
brunaossuda|Bruna Ossuda|ele não veio sozinho, trouxe os monstros sagrados. acabou pra vocês #DjangovskyNaGrecia
carolnovar|Carol do VAR|calma, gente. Djangovsky na Grécia é ótimo no papel. quero ver o primeiro amistoso
>djangovskyzou|Camarada Jorge|anota esse tweet pra apagar depois`,
esqueletodebarras:`brunaossuda|Bruna Ossuda|34 gols numa Copa. TRINTA E QUATRO. o Esqueleto de Barras agora é grego 💀
>klebinfedista|Kleber Infedista|contra zagueiro de papelão até eu
taticodesofa|Tático de Sofá|Esqueleto de Barras seguindo o Djangovsky era óbvio. a dúvida é quem vai municiar ele na Grécia
zepenalti|Zé Pênalti|o Esqueleto fez a mala em 2 segundos, só tinha osso
antischorros|Anti Schorros FC|com o Esqueleto na frente, a Grécia vira favorita. sem discussão`,
johnnyschorros:`diariobalcanico|Diário Balcânico ✓|Macedônia do Norte perde para a Croácia por 2 a 1 e Johnny Schorros vira alvo de críticas
djangovskyzou|Camarada Jorge|cadê o Johnny Schorros? sumiu junto com o patrocínio do papai
>nonna_scafaldi|Nonna do Fedo|lava essa boca pra falar do meu menino
klebinfedista|Kleber Infedista|Johnny Schorros carrega esse time há anos e no primeiro 2 a 1 vocês inventam esquema
carolnovar|Carol do VAR|perder pra Croácia não é manipulação, é a defesa marcando com os olhos. Johnny Schorros foi o menos culpado`,
evertocamargomascarado:`mascaradozete|Viúva do Mascarado|thread: reparem que o #EvertoCamargoMascarado e o outro Everto nunca foram vistos juntos 🧵
>gostoamargo|Meme Amargo|um é amargo, o outro é amargo de máscara
taticodesofa|Tático de Sofá|o meio-campo do Scafaldi só funciona quando o #EvertoCamargoMascarado recua pra buscar
ademir_1954|Seu Ademir|no meu tempo jogador mostrava a cara
nonna_scafaldi|Nonna do Fedo|pode usar máscara, meu filho, mas leva um casaco`,
claudiogoodbarras:`zepenalti|Zé Pênalti|Cláudio GoodBarras foi visto procurando o próprio futebol no achados e perdidos
>marlenebarras|Marlene do Barras|respeita um CAMPEÃO DO MUNDO
ademir_1954|Seu Ademir|Cláudio GoodBarras deu uma Copa à Lituânia. ele volta, podem escrever
gostoamargo|Meme Amargo|Djangovsky: "Cláudio quem?"
carolnovar|Carol do VAR|triste ver o Cláudio GoodBarras assim. ninguém desaprende, mas precisa de um time que acredite nele`,
fedoscafaldi:`macedoniafc|Arquibancada Vardar|Fedo Scafaldi fechou o treino. quando ele faz isso, vem coisa #FedoScafaldi
djangovskyzou|Camarada Jorge|fechou o treino pra ninguém ver o desespero
>nonna_scafaldi|Nonna do Fedo|desespero vai ser o seu no sábado
taticodesofa|Tático de Sofá|#FedoScafaldi precisa povoar o meio. se der campo pra Grécia, acabou
klebinfedista|Kleber Infedista|Macedônia x Grécia não é jogo, é guerra. confio no professor #FedoScafaldi`,
belasola:`bastidoresbola|Bastidores da Bola ✓|Belasola, de John Schorros, volta ao centro das teorias sobre arbitragem. Nada foi provado
djangovskyzou|Camarada Jorge|a chuteira Belasola já vem com o gol de fábrica?
>klebinfedista|Kleber Infedista|inveja de quem joga de chuteira furada
mascaradozete|Viúva do Mascarado|teoria: a máscara do Everto é patrocinada pela Belasola
carolnovar|Carol do VAR|muita fumaça sobre a Belasola e, até agora, zero prova`,
suicacampea:`eurofutebol|Euro em Dia ✓|Relembre: a campanha que fez a Suíça Campeã da Eurocopa
ademir_1954|Seu Ademir|Suíça Campeã, jogando simples e sem firula. futebol bonito
>zepenalti|Zé Pênalti|bonito e dava um sono
gostoamargo|Meme Amargo|Hungria e Macedônia vendo a Suíça com a taça: 🧍🧍
taticodesofa|Tático de Sofá|a Suíça Campeã é aula de linha baixa e contra-ataque`};

// Completa qualquer assunto (inclusive os criados depois) com comentários sobre ele.
(() => {
const P={
ao_vivo:['QUE JOGO é esse {a} x {b}, não consigo piscar','{a} precisa tirar o atacante sumido agora, {b} tá gostando','juiz de {a} x {b} tá querendo aparecer','se {b} marcar o próximo, pode desligar a TV','meu coração não aguenta {a} x {b}','o meio-campo de {a} sumiu do mapa','goleiro de {b} fazendo o jogo da vida','alguém avisa a zaga de {a} que a bola tá rolando','{a} x {b} no detalhe, quem errar primeiro paga','não saio do sofá até acabar {a} x {b}'],
fim:['acabou {a} x {b} e eu ainda tô processando','a torcida de {b} vai ficar quietinha ou vai reclamar do juiz?','esse {a} x {b} mostrou que tem treinador devendo explicação','melhor em campo de {a} x {b}? tenho dúvida nenhuma que foi o goleiro','{a} jogou pro gasto, contra time forte não passa','quem apostou nesse placar de {a} x {b} tá mentindo','{b} precisa rever essa defesa urgente','resultado justo. {a} x {b} foi decidido no meio','replay de {a} x {b} rodando aqui em casa até agora','amistoso ou não, {a} x {b} teve cara de final'],
agendado:['contando as horas pra {a} x {b}','palpite pra {a} x {b}: 3 a 2, podem cobrar','{a} chega mais inteiro, mas {b} adora estragar festa','quero ver a escalação de {a} antes de me iludir','{b} se fechar direitinho, complica demais pra {a}','já avisei no trabalho que na hora de {a} x {b} eu não existo','{a} x {b} é teste de verdade, sem desculpa depois','quem vai marcar o primeiro em {a} x {b}?','tô achando que {b} surpreende','se {a} tropeçar aqui, a crise começa'],
noticia:['li "{t}" duas vezes pra acreditar','sobre "{t}": quero ouvir o outro lado antes de opinar','"{t}" e a minha timeline pegou fogo','isso aí vai render a semana inteira','a imprensa sabe fazer uma manchete, hein','quem previu "{t}" pode se apresentar','tem torcedor comemorando e tem torcedor fingindo que não viu','aposto que os treinadores já leram e não gostaram','guardem essa manchete, "{t}" vai ser cobrada depois','o grupo da família não fala de outra coisa'],
torneio:['{t} é onde se descobre quem tem elenco','a tabela de {t} tá cruel','em {t} não existe jogo fácil, parem com isso','quem leva {t}? eu vou de zebra','{t} no meio da semana acaba com o meu rendimento','o saldo de gols vai decidir vaga, anotem','mata-mata de {t} é outro campeonato','teve favorito em {t} jogando como se fosse treino','quero final entre as nossas duas seleções em {t}','quem poupar titular em {t} vai se arrepender'],
debate:['minha opinião sobre {t}: tem muito torcedor com memória curta','{t} é o assunto que acaba com amizade','vi três argumentos ótimos sobre {t} e discordo dos três','em {t}, experiência pesa mais que fama','cada um puxa {t} pro lado do seu time, normal','quero números sobre {t}, não grito','{t}: se fosse fácil, qualquer um era treinador','daqui a um mês todo mundo muda de lado sobre {t}','o pessoal fala de {t} e esquece da defesa','pergunta sincera: alguém já mudou de ideia sobre {t} lendo comentário?']};
const R=['discordo totalmente','isso! finalmente alguém falou','print tirado, te cobro depois','kkkkkkkk para','você viu o mesmo jogo que eu?','exagerou um pouco, mas entendo','assino embaixo','clubismo falando alto aí','calma, ainda é cedo','o tempo vai te dar razão ou vergonha','fonte: vozes da sua cabeça','pior que concordo'];
const N=[['Ju da Zaga','judazaga'],['Caio Sofredor','caiosofre'],['Bia Corneta','biacorneta'],['Nando do VAR','nandovar'],['Cida das Antigas','cidaantigas'],['Tiago Sincero','tiagosincero'],['Duda FC','dudafc'],['Valdir de Bar','valdirdebar'],['Luan Iludido','luaniludido'],['Sol do Contra','soldocontra'],['Rafa Raiz','raframaiz'],['Mari Setorista','marisetor'],['Gabi do Pastel','gabipastel'],['Murilo Cansado','murilocansa']];
window.gerarPosts=item=>{
 const tema=item.tema||'',res=item.resumo||'',tudo=(tema+' '+res+' '+(item.categoria||'')).toLowerCase();
 let h=[...tema].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,11);
 const s=n=>(h=(h*1103515245+12345)>>>0)%65536%n;
 const embaralha=l=>{const c=[...l];for(let i=c.length-1;i>0;i--){const j=s(i+1);[c[i],c[j]]=[c[j],c[i]];}return c;};
 const m=res.match(/(?:parcial|encerrado:|:) ([^:.\d]+?)(?: \d+)? x (?:\d+ )?([^.\d(]+?)(?:\.| está| na |$)/);
 let tipo='debate',a='',b='';
 if(m){[,a,b]=m.map(x=>x.trim());tipo=/andamento|ao vivo/i.test(res)?'ao_vivo':/encerrado/i.test(res)?'fim':'agendado';}
 else if(/not[ií]cia/.test(tudo))tipo='noticia';
 else if(/copa|torneio|euro|liga|ta[çc]a/.test(tudo))tipo='torneio';
 const t=tema.replace(/^#/,'').replace(/([a-z])([A-Z])/g,'$1 $2');
 const nomes=embaralha(N);
 return embaralha(P[tipo]).map((x,i)=>({autor:nomes[i][0],arroba:nomes[i][1],texto:x.replaceAll('{t}',t).replaceAll('{a}',a).replaceAll('{b}',b),
  respostas:embaralha(R).slice(0,s(4)).map((r,k)=>({autor:nomes[(i+k+3)%14][0],arroba:nomes[(i+k+3)%14][1],texto:r}))}));
};
})();
