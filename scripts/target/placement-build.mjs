// Kiểm tra cấp độ (placement) es/fr: 10 câu trắc nghiệm mỗi cấp A1→B2, đáp án đúng 1/4, giải thích en.
// Nguồn câu ở SRC bên dưới; chạy `node scripts/target/placement-build.mjs` ghi content/target/<tl>/placement.json (vị trí đáp án xoay đều), `--check` kiểm cấu trúc + khớp nguồn.
import fs from 'node:fs';
const SRC = {
es: { A1: [
['Yo ___ de México.','soy',['estoy','es','somos'],'Use "ser" for origin and identity: "yo soy".'],
['¿Dónde ___ el baño?','está',['es','hay','tiene'],'Use "estar" for the location of something: "está".'],
['Ella ___ dos hermanos.','tiene',['tienes','tengo','tienen'],'"Ella" takes the third-person singular of "tener": "tiene".'],
['Nosotros ___ en una casa grande.','vivimos',['vive','viven','vivo'],'"Nosotros" ends in -mos: "vivimos".'],
['___ libro es nuevo.','El',['La','Los','Las'],'"Libro" is masculine singular, so the article is "el".'],
['Tengo tres ___.','gatos',['gato','gata','un gato'],'After a number above one the noun is plural: "gatos".'],
['¿Cómo te ___?','llamas',['llamo','llama','llaman'],'"Te" goes with "tú", so the verb is "llamas".'],
['Me gusta ___ café.','el',['la','los','las'],'"Café" is masculine singular: "el café".'],
['Ellos ___ español en la escuela.','estudian',['estudia','estudio','estudiamos'],'"Ellos" needs the third-person plural: "estudian".'],
['Mi madre es ___.','alta',['alto','altos','altas'],'The adjective agrees with "madre" (feminine singular): "alta".'] ],
A2: [
['Ayer yo ___ a la playa.','fui',['voy','iré','he ido mañana'],'"Ayer" marks a finished past action, so use the preterite: "fui".'],
['Mañana ___ a visitar a mi abuela.','voy',['fui','iba','he ido'],'"Ir a + infinitive" expresses a near future: "voy a visitar".'],
['Mi casa es ___ que la tuya.','más grande',['tan grande','muy grande','grande más'],'Comparative of superiority: "más + adjective + que".'],
['Cuando era niño, ___ en el parque todos los días.','jugaba',['jugué','juego','jugaré'],'A repeated habit in the past uses the imperfect: "jugaba".'],
['Voy a la tienda para ___ pan.','comprar',['compro','compré','comprando'],'After "para" use the infinitive: "para comprar".'],
['Le doy el regalo ___ mi madre.','a',['de','en','por'],'The indirect object of a person takes "a": "a mi madre".'],
['Tengo que ___ temprano mañana.','levantarme',['me levanto','levantando','levantado'],'"Tener que" is followed by an infinitive; the reflexive pronoun attaches to it: "levantarme".'],
['No tengo ___ dinero.','mucho',['muchos','muchas','muy'],'"Dinero" is masculine singular and uncountable: "mucho".'],
['Hay ___ gente en la fiesta.','mucha',['mucho','muchos','muchas'],'"Gente" is feminine singular: "mucha gente".'],
['Estoy ___ el libro ahora.','leyendo',['leído','leer','lee'],'The present progressive is "estar + gerund": "estoy leyendo".'] ],
B1: [
['Si tengo tiempo, ___ al cine.','iré',['iría','fuera','habría ido'],'A real condition in the present takes the future in the result clause: "iré".'],
['Quiero que tú ___ conmigo.','vengas',['vienes','vendrás','venir'],'"Querer que" + a different subject triggers the subjunctive: "vengas".'],
['Cuando llegué, ellos ya ___.','habían salido',['han salido','salieron','habrán salido'],'An action completed before another past action uses the pluperfect: "habían salido".'],
['Me pidió que le ___ la verdad.','dijera',['digo','diré','dije'],'A past request ("pidió que") takes the imperfect subjunctive: "dijera".'],
['Llevo tres años ___ español.','estudiando',['estudiado','estudio','estudiar'],'"Llevar + time + gerund" says how long an activity has continued: "estudiando".'],
['Es importante que ___ temprano.','lleguemos',['llegamos','llegaremos','llegar'],'An impersonal expression of importance takes the subjunctive: "lleguemos".'],
['La casa ___ construyeron mis abuelos es muy vieja.','que',['quien','cual','donde'],'"Que" is the relative pronoun for things as the object of the clause.'],
['Si yo ___ más dinero, viajaría por el mundo.','tuviera',['tengo','tendré','tenía'],'An unreal present condition uses the imperfect subjunctive with the conditional: "tuviera ... viajaría".'],
['No creo que ___ razón.','tenga',['tiene','tendrá','tenía'],'"No creer que" takes the subjunctive: "tenga".'],
['El libro ___ por un famoso escritor.','fue escrito',['escribió','es escribiendo','ha escribido'],'The passive voice is "ser + past participle": "fue escrito".'] ],
B2: [
['Para el viernes ya ___ el informe.','habré terminado',['terminé','terminaré','había terminado'],'The future perfect ("haber" in the future + participle) says what will be done by a future point.'],
['Si hubieras estudiado más, ___ el examen.','habrías aprobado',['aprobarías','aprobaste','has aprobado'],'An unreal past condition ("hubieras estudiado") takes the conditional perfect: "habrías aprobado".'],
['Busco un empleado que ___ tres idiomas.','hable',['habla','hablará','hablaba'],'When the person sought is not known to exist, the relative clause takes the subjunctive: "hable".'],
['Ojalá ___ más tiempo libre.','tuviera',['tengo','tendré','tuve'],'"Ojalá" + imperfect subjunctive expresses an unlikely present wish: "tuviera".'],
['Me dijo que ___ al día siguiente.','vendría',['vino','viene','ha venido'],'In reported speech the future shifts to the conditional: "vendría".'],
['Se ___ varias casas en esta zona el año pasado.','construyeron',['construyó','construyen','construido'],'In the impersonal "se" passive the verb agrees with the plural noun: "se construyeron".'],
['No es que no ___ ayudarte; es que no puedo.','quiera',['quiero','querré','quería'],'"No es que" introduces a denied reason and takes the subjunctive: "quiera".'],
['El hombre ___ hija es doctora vive aquí.','cuya',['que','quien','cuyo'],'"Cuyo" is a possessive relative and agrees with the noun it precedes ("hija"): "cuya".'],
['Al ___ a casa, me di cuenta de que había olvidado las llaves.','llegar',['llegando','llegado','llegué'],'"Al + infinitive" means "upon doing": "Al llegar".'],
['Por mucho que ___, no lo conseguirás.','insistas',['insistes','insistirás','insististe'],'"Por mucho que" (however much) is followed by the subjunctive: "insistas".'] ] },
fr: { A1: [
['Je ___ étudiant.','suis',['es','est','sommes'],'"Être" with "je" is "je suis".'],
['Elle ___ deux frères.','a',['as','ai','ont'],'"Avoir" with "elle" is "elle a".'],
['Nous ___ à Paris.','habitons',['habite','habitez','habitent'],'The "nous" form of -er verbs ends in -ons: "habitons".'],
['Je lis ___ livre.','le',['la','les',"l'"],'"Livre" is masculine singular and starts with a consonant: "le livre".'],
['Ma sœur est ___.','grande',['grand','grands','grandes'],'The adjective agrees with "sœur" (feminine singular): "grande".'],
['Tu ___ comment ?',"t'appelles",["m'appelle","s'appelle",'vous appelez'],'"Tu" goes with "t\'appelles".'],
["J'aime ___ café.",'le',['la','les','à'],'"Café" is masculine singular: "le café".'],
['Ils ___ au cinéma ce soir.','vont',['va','allez','allons'],'"Aller" with "ils" is "ils vont".'],
["Il y a ___ pomme sur la table.",'une',['un','des','du'],'"Pomme" is feminine singular: "une pomme".'],
['Je ne ___ pas de voiture.','ai',['suis','fais','vais'],'"Avoir" is used for possessing something: "je n\'ai pas de voiture".'] ],
A2: [
['Hier, nous ___ au restaurant.','sommes allés',['allons','irons','allions'],'A finished past event uses the passé composé; "aller" takes "être": "sommes allés".'],
['Elle est ___ à 8 heures.','arrivée',['arrivé','arrivés','arriver'],'With "être" the participle agrees with the subject: "elle est arrivée".'],
["Quand j'étais petit, je ___ au foot tous les jours.",'jouais',['joue','jouerai','ai joué'],'A repeated habit in the past uses the imparfait: "jouais".'],
['Je vais ___ une pizza.','manger',['mange','mangé','mangeons'],'"Aller" + infinitive expresses the near future: "je vais manger".'],
['Ce sont ___ amis.','mes',['mon','ma',"m'"],'"Amis" is plural, so the possessive is "mes".'],
['Paul est plus grand ___ Marie.','que',['de','à','comme'],'Comparative of superiority: "plus + adjective + que".'],
['Je ___ lève à sept heures.','me',['te','se',"m'"],'The pronominal verb "se lever" with "je" takes "me": "je me lève".'],
['Nous avons ___ du pain.','acheté',['acheter','achète','achetons'],'The passé composé is "avoir" + past participle: "avons acheté".'],
["J'ai mal ___ la tête.",'à',['de','en','par'],'"Avoir mal à" is used for pain: "mal à la tête".'],
['Tu veux ___ eau ?',"de l'",['du','de la','des'],'Partitive before a vowel: "de l\'eau".'] ],
B1: [
["Si j'avais le temps, je ___ plus.",'voyagerais',['voyagerai','voyage','voyageais'],'An unreal present condition ("si" + imparfait) takes the conditionnel: "voyagerais".'],
["Il faut que tu ___ à l'heure.",'sois',['es','seras','étais'],'"Il faut que" takes the subjunctive: "sois".'],
['Quand elle est arrivée, nous ___ déjà mangé.','avions',['avons','aurons','étions'],'The plus-que-parfait is the imparfait of the auxiliary + participle: "avions mangé".'],
["Le livre ___ je t'ai parlé est ici.",'dont',['que','qui','où'],'"Parler de" calls for "dont": "le livre dont je t\'ai parlé".'],
['Je préfère que vous ___ ici.','restiez',['restez','resterez','resteriez'],'"Préférer que" takes the subjunctive: "restiez".'],
["Tu as vu ces photos ? Je ___ ai prises à Rome.",'les',['leur','lui','y'],'The direct-object pronoun "les" explains the agreement in "prises".'],
["J'y vais ___ pied.",'à',['en','par','sur'],'The fixed expression is "aller à pied".'],
['Elle parle ___ vite que je ne comprends rien.','si',['aussi','très','plus'],'"Si + adjective/adverb + que" expresses consequence: "si vite que".'],
['Les fleurs ___ par mon frère sont belles.','offertes',['offert','offrir','offrant'],'The participle agrees with "fleurs" (feminine plural): "offertes".'],
["Je cherche un appartement qui ___ un balcon.",'ait',['a','aura','avait'],'Searching for something not yet identified takes the subjunctive: "ait".'] ],
B2: [
["Si j'avais su, je ne ___ pas venu.",'serais',['aurais','suis','étais'],'Unreal past condition: conditionnel passé; "venir" takes "être": "ne serais pas venu".'],
["Bien qu'il ___ fatigué, il a continué.",'soit',['est','sera','serait'],'"Bien que" is always followed by the subjunctive: "soit".'],
['Après ___ mangé, ils sont partis.','avoir',['être','ayant','avait'],'"Après" takes the past infinitive: "après avoir mangé".'],
["Elle regrette de ne pas ___ appris l'anglais.",'avoir',['être','avait','ayant'],'The negation of a past infinitive: "de ne pas avoir appris".'],
["C'est le seul livre que j'___ lu deux fois.",'aie',['aurais','avais','eus'],'After "le seul" the relative clause takes the subjunctive: "aie lu".'],
["Il parle comme s'il ___ tout.",'savait',['sait','saura','sache'],'"Comme si" takes the imparfait: "savait".'],
['La maison ___ le toit est rouge est à lui.','dont',['que','où','laquelle'],'"Dont" expresses "whose": "dont le toit".'],
['Il a été condamné ___ avoir menti.','pour',['de','par','à'],'"Condamné pour" gives the reason for the conviction.'],
["Je ne pense pas qu'il ___ raison.",'ait',['a','aura','avait'],'A negated "penser que" takes the subjunctive: "ait".'],
['Les résultats ___ nous avons discuté sont publiés.','dont',['que','où','auxquels'],'"Discuter de" calls for "dont".'] ] } };
const out = tl => ({ _doc: `Kiểm tra cấp độ ${tl} A1→B2 (40 câu trắc nghiệm, 10/cấp, đáp án 1/4, giải thích en); dựng bởi scripts/target/placement-build.mjs`, version: 1, levels: ['A1', 'A2', 'B1', 'B2'],
  items: ['A1', 'A2', 'B1', 'B2'].flatMap((lv, li) => SRC[tl][lv].map(([q, a, d, e], i) => { const pos = (i + li) % 4, o = [...d]; o.splice(pos, 0, a); return { id: `${tl}-${lv.toLowerCase()}-${String(i + 1).padStart(2, '0')}`, level: lv, q, o, a: pos, en: e }; })) });
if (process.argv.includes('--check')) {
  let bad = 0; const E = m => { bad++; console.error('✗', m); };
  for (const tl of ['es', 'fr']) {
    const f = `content/target/${tl}/placement.json`, j = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (JSON.stringify(j) !== JSON.stringify(JSON.parse(JSON.stringify(out(tl))))) E(`${f} cũ so với nguồn`);
    const per = {};
    for (const it of j.items) {
      per[it.level] = (per[it.level] || 0) + 1;
      if ((it.q.match(/___/g) || []).length !== 1) E(it.id + ': cần đúng một ___');
      if (new Set(it.o).size !== 4 || !it.o[it.a]) E(it.id + ': phương án');
      if (tl === 'es' && /(?<![\p{L}])(vosotros|os|habéis|tenéis)(?![\p{L}])/iu.test(it.q + ' ' + it.o.join(' '))) E(it.id + ': vosotros');
    }
    for (const l of ['A1', 'A2', 'B1', 'B2']) if (per[l] !== 10) E(`${tl} ${l}: ${per[l]} câu`);
  }
  if (bad) process.exit(1);
  console.log('✓ placement-check: es + fr 40 câu mỗi ngôn ngữ');
} else {
  for (const tl of ['es', 'fr']) fs.writeFileSync(`content/target/${tl}/placement.json`, JSON.stringify(out(tl), null, 1) + '\n');
  console.log('✓ placement.json es + fr');
}
