/* =====================================================================
   FOOT & FRANÇAIS — script.js
   Educatief voetbalspel: Frans A1 voor een 10-jarige voetbalfan.

   Opbouw van dit bestand:
   1. DATA      — woordenschat, werkwoorden, grammatica, dialogen, levels
   2. STATE     — spelersvoortgang + LocalStorage + adaptief leren
   3. AUDIO     — eenvoudige geluidseffecten via WebAudio (geen bestanden)
   4. UI/ENGINE — schermen, missie-engine, minigames, feedback
   5. SHOP/BADGES/CONFETTI

   Data, logica en UI zijn zoveel mogelijk gescheiden:
   - DATA-objecten bevatten enkel inhoud.
   - QuestionFactory bouwt vragen uit data.
   - MissionEngine speelt vragen af en praat met State en UI.
   ===================================================================== */

"use strict";

/* =====================================================================
   1. DATA
   ===================================================================== */

/** Woordenschat: [frans, nederlands, categorie]
 *  Categorieën: plaats, voorwerp, persoon, dier, kleur, richting
 */
const VOCAB = [
  // Stad en plaatsen
  ["la gare","het station","plaats"],
  ["le métro","de metro","plaats"],
  ["l'arrêt","de halte","plaats"],
  ["la ligne","de lijn","plaats"],
  ["le cinéma","de bioscoop","plaats"],
  ["la rue","de straat","plaats"],
  ["le café","het café","plaats"],
  ["la boucherie","de slagerij","plaats"],
  ["le supermarché","de supermarkt","plaats"],
  ["le magasin","de winkel","plaats"],
  ["la poste","het postkantoor","plaats"],
  ["l'école","de school","plaats"],
  ["le terrain de foot","het voetbalveld","plaats"],
  ["le club de foot","de voetbalclub","plaats"],
  ["le restaurant","het restaurant","plaats"],
  ["le bois","het bos","plaats"],
  ["le zoo","de zoo","plaats"],
  ["le parc","het park","plaats"],
  ["la place","het plein","plaats"],
  ["le rond-point","de rotonde","plaats"],
  ["le carrefour","het kruispunt","plaats"],
  ["les feux","de verkeerslichten","plaats"],
  ["l'appartement","het appartement","plaats"],
  ["la maison","het huis","plaats"],
  // Voorwerpen
  ["une table","een tafel","voorwerp"],
  ["une chaise","een stoel","voorwerp"],
  ["une lampe","een lamp","voorwerp"],
  ["une télé","een tv","voorwerp"],
  ["des BD","strips","voorwerp"],
  ["un message","een bericht","voorwerp"],
  ["un cahier","een schrift","voorwerp"],
  ["un stylo","een pen","voorwerp"],
  ["une gomme","een gom","voorwerp"],
  ["un jeu","een spel","voorwerp"],
  ["une balle","een (kleine) bal","voorwerp"],
  ["un ballon","een (voet)bal","voorwerp"],
  ["un vélo","een fiets","voorwerp"],
  ["un sac à dos","een rugzak","voorwerp"],
  ["un livre","een boek","voorwerp"],
  ["une règle","een lat","voorwerp"],
  ["une boîte","een doos","voorwerp"],
  ["une tomate","een tomaat","voorwerp"],
  ["une pomme","een appel","voorwerp"],
  ["une banane","een banaan","voorwerp"],
  ["une limonade","een limonade","voorwerp"],
  ["un médicament","een medicijn","voorwerp"],
  ["une robe","een jurk","voorwerp"],
  ["un short","een short","voorwerp"],
  ["un t-shirt","een t-shirt","voorwerp"],
  ["des chaussures","schoenen","voorwerp"],
  ["des baskets","sportschoenen","voorwerp"],
  ["des balles de tennis","tennisballen","voorwerp"],
  // Personen en familie
  ["la mère","de moeder","persoon"],
  ["le père","de vader","persoon"],
  ["mon oncle","mijn oom","persoon"],
  ["la tante","de tante","persoon"],
  ["les enfants","de kinderen","persoon"],
  ["le garçon","de jongen","persoon"],
  ["la fille","het meisje","persoon"],
  ["les parents","de ouders","persoon"],
  ["le docteur","de dokter","persoon"],
  ["l'homme","de man","persoon"],
  // Dieren
  ["le lapin","het konijn","dier"],
  ["le chat","de kat","dier"],
  ["le chien","de hond","dier"],
  ["la tortue","de schildpad","dier"],
  ["le coq","de haan","dier"],
  ["l'éléphant","de olifant","dier"],
  // Kleuren en beschrijvingen
  ["rouge","rood","kleur"],
  ["jaune","geel","kleur"],
  ["bleu","blauw","kleur"],
  ["vert","groen","kleur"],
  ["noir","zwart","kleur"],
  ["brun","bruin","kleur"],
  ["gris","grijs","kleur"],
  ["blanc","wit","kleur"],
  ["orange","oranje","kleur"],
  ["blond","blond","kleur"],
  ["vieux / vieille","oud","kleur"],
  ["joli / jolie","mooi","kleur"],
  ["grand / grande","groot","kleur"],
  ["petit / petite","klein","kleur"],
  ["lourd / lourde","zwaar","kleur"],
  ["chaud / chaude","warm","kleur"],
  ["froid / froide","koud","kleur"],
  // Richtingen
  ["à droite","naar rechts","richting"],
  ["à gauche","naar links","richting"],
  ["tout droit","rechtdoor","richting"],
  ["au carrefour","op het kruispunt","richting"],
  ["au rond-point","op de rotonde","richting"],
  ["aux feux","aan de verkeerslichten","richting"],
  ["la première rue","de eerste straat","richting"],
  ["la deuxième rue","de tweede straat","richting"],
  ["à côté de","naast","richting"],
  ["près de","dichtbij","richting"],
  ["loin de","ver van","richting"],
  ["devant","voor","richting"],
  ["derrière","achter","richting"],
  ["dans","in","richting"],
  ["chez","bij (iemand thuis)","richting"]
];

/** Werkwoorden: vervoegingen per persoon */
const VERBS = {
  aller:      { nl:"gaan",        forms:{ je:"vais", tu:"vas", il:"va", nous:"allons", vous:"allez", ils:"vont" } },
  prendre:    { nl:"nemen",       forms:{ je:"prends", tu:"prends", il:"prend", nous:"prenons", vous:"prenez", ils:"prennent" } },
  tourner:    { nl:"draaien/afslaan", forms:{ je:"tourne", tu:"tournes", il:"tourne", nous:"tournons", vous:"tournez", ils:"tournent" } },
  chercher:   { nl:"zoeken",      forms:{ je:"cherche", tu:"cherches", il:"cherche", nous:"cherchons", vous:"cherchez", ils:"cherchent" } },
  habiter:    { nl:"wonen",       forms:{ je:"habite", tu:"habites", il:"habite", nous:"habitons", vous:"habitez", ils:"habitent" }, elision:true },
  donner:     { nl:"geven",       forms:{ je:"donne", tu:"donnes", il:"donne", nous:"donnons", vous:"donnez", ils:"donnent" } },
  arriver:    { nl:"aankomen",    forms:{ je:"arrive", tu:"arrives", il:"arrive", nous:"arrivons", vous:"arrivez", ils:"arrivent" }, elision:true },
  travailler: { nl:"werken",      forms:{ je:"travaille", tu:"travailles", il:"travaille", nous:"travaillons", vous:"travaillez", ils:"travaillent" } },
  attendre:   { nl:"wachten",     forms:{ je:"attends", tu:"attends", il:"attend", nous:"attendons", vous:"attendez", ils:"attendent" }, elision:true },
  changer:    { nl:"veranderen/overstappen", forms:{ je:"change", tu:"changes", il:"change", nous:"changeons", vous:"changez", ils:"changent" } },
  comprendre: { nl:"begrijpen",   forms:{ je:"comprends", tu:"comprends", il:"comprend", nous:"comprenons", vous:"comprenez", ils:"comprennent" } }
};
const PRONOUN_LABEL = { je:"je", tu:"tu", il:"il / elle", nous:"nous", vous:"vous", ils:"ils / elles" };

/** Grammatica: samentrekkingen à/de + lidwoord. [zin met ___, opties, correct, uitleg, voorbeeld] */
const GRAMMAR_A = [
  ["Je vais ___ bois.", ["au","à la","à l'","aux"], "au", "à + le = au. 'Le bois' is mannelijk.", "Je vais au bois."],
  ["Tu vas ___ gare.", ["au","à la","à l'","aux"], "à la", "à + la = à la. 'La gare' is vrouwelijk.", "Tu vas à la gare."],
  ["Elle a mal ___ oreille.", ["au","à la","à l'","aux"], "à l'", "Voor een klinker gebruik je à l'.", "Elle a mal à l'oreille."],
  ["Il a mal ___ yeux.", ["au","à la","à l'","aux"], "aux", "à + les = aux (meervoud).", "Il a mal aux yeux."],
  ["Nous allons ___ cinéma.", ["au","à la","à l'","aux"], "au", "à + le = au. 'Le cinéma' is mannelijk.", "Nous allons au cinéma."],
  ["Je vais ___ école.", ["au","à la","à l'","aux"], "à l'", "'École' begint met een klinker: à l'école.", "Je vais à l'école."],
  ["Vous allez ___ feux.", ["au","à la","à l'","aux"], "aux", "à + les = aux. 'Les feux' is meervoud.", "Vous allez aux feux."],
  ["Tu as mal ___ tête.", ["au","à la","à l'","aux"], "à la", "à + la = à la. 'La tête' is vrouwelijk.", "Tu as mal à la tête."]
];
const GRAMMAR_DE = [
  ["Amélie habite à gauche ___ café.", ["du","de la","de l'","des"], "du", "de + le = du. 'Le café' is mannelijk.", "Amélie habite à gauche du café."],
  ["Adrien habite à droite ___ gare.", ["du","de la","de l'","des"], "de la", "de + la = de la. 'La gare' is vrouwelijk.", "Adrien habite à droite de la gare."],
  ["J'habite à côté ___ école.", ["du","de la","de l'","des"], "de l'", "Voor een klinker gebruik je de l'.", "J'habite à côté de l'école."],
  ["C'est loin ___ magasins.", ["du","de la","de l'","des"], "des", "de + les = des (meervoud).", "C'est loin des magasins."],
  ["Le café est près ___ supermarché.", ["du","de la","de l'","des"], "du", "de + le = du.", "Le café est près du supermarché."],
  ["Le parc est loin ___ poste.", ["du","de la","de l'","des"], "de la", "de + la = de la.", "Le parc est loin de la poste."],
  ["Le stade est à côté ___ arrêt.", ["du","de la","de l'","des"], "de l'", "'Arrêt' begint met een klinker: de l'.", "Le stade est à côté de l'arrêt."],
  ["J'habite près ___ feux.", ["du","de la","de l'","des"], "des", "de + les = des.", "J'habite près des feux."]
];

/** Zinnen met trop + wensen */
const TROP_SENTENCES = [
  ["Le sac à dos est ___ lourd.", ["trop","très peu","fini","beaucoup"], "trop", "Trop = te (te veel). De rugzak is te zwaar.", "Le sac à dos est trop lourd."],
  ["La chaise est trop ___ . (oud)", ["vieille","jolie","grande","chaude"], "vieille", "Vieille = oud (vrouwelijk).", "La chaise est trop vieille."],
  ["Les baskets sont trop ___ . (klein)", ["petites","lourdes","froides","blanches"], "petites", "Petites = klein (vrouwelijk meervoud).", "Les baskets sont trop petites."],
  ["Il fait trop ___ . (koud)", ["froid","chaud","grand","gris"], "froid", "Il fait trop froid = het is te koud.", "Il fait trop froid."],
  ["C'est trop ___ . (duur)", ["cher","près","fini","droit"], "cher", "Trop cher = te duur.", "C'est trop cher."]
];
const WISH_SENTENCES = [
  ["Hoe zeg je: 'Ik zou graag in de stad wonen'?", ["J'aimerais habiter en ville.","Je cherche en ville.","Je prends la ville.","J'arrive la ville."], "J'aimerais habiter en ville.", "J'aimerais + werkwoord = ik zou graag…", "J'aimerais habiter en ville."],
  ["Hoe zeg je: 'Ik zou graag een spel hebben'?", ["Je voudrais avoir un jeu.","Je donne un jeu.","Je comprends un jeu.","Je travaille un jeu."], "Je voudrais avoir un jeu.", "Je voudrais + werkwoord = ik zou graag…", "Je voudrais avoir un jeu."],
  ["Hoe zeg je: 'Ik zou graag water drinken'?", ["J'aimerais boire de l'eau.","J'attends de l'eau.","Je tourne de l'eau.","Je vais de l'eau."], "J'aimerais boire de l'eau.", "J'aimerais boire = ik zou graag drinken.", "J'aimerais boire de l'eau."],
  ["Hoe zeg je: 'Ik zou graag in een groot huis wonen'?", ["J'aimerais habiter dans une grande maison.","J'habite trop une maison.","Je voudrais la maison grande est.","Je cherche dans grande."], "J'aimerais habiter dans une grande maison.", "J'aimerais habiter dans… = ik zou graag wonen in…", "J'aimerais habiter dans une grande maison."]
];

/** Communicatieve zinnen NL → FR (Coach drill) */
const PHRASES = [
  ["Waar woon jij?","Tu habites où ?"],
  ["Ik woon in de Stationsstraat.","J'habite rue de la Gare."],
  ["Ik woon dichtbij de school.","J'habite près de l'école."],
  ["Ik woon ver van de bioscoop.","J'habite loin du cinéma."],
  ["Ik zoek het station.","Je cherche la gare."],
  ["Ik zoek de bioscoop.","Je cherche le cinéma."],
  ["Excuseer, meneer.","Excusez-moi, Monsieur."],
  ["Excuseer, mevrouw.","Excusez-moi, Madame."],
  ["Het is gemakkelijk.","C'est facile."],
  ["Het is heel dichtbij.","C'est tout près."],
  ["Het is niet ver.","Ce n'est pas loin."],
  ["Ga rechtdoor.","Allez tout droit."],
  ["Draai naar links.","Tournez à gauche."],
  ["Draai naar rechts.","Tournez à droite."],
  ["Neem de eerste straat links.","Prenez la première rue à gauche."],
  ["Neem de tweede straat rechts.","Prenez la deuxième rue à droite."],
  ["Dank je.","Merci."],
  ["Graag gedaan.","De rien."],
  ["Ik begrijp het niet.","Je ne comprends pas."],
  ["Ik neem de trein.","Je prends le train."],
  ["Ik neem de bus.","Je prends le bus."],
  ["Wij nemen de metro.","Nous prenons le métro."],
  ["Ik ben in Brussel.","Je suis à Bruxelles."],
  ["Ik neem lijn nummer 5.","Je prends la ligne numéro 5."],
  ["Er zijn twee haltes.","Il y a deux arrêts."],
  ["Ik ben er.","Je suis là."],
  ["Jij bent aan het station.","Tu es à la gare."],
  ["Het is te duur.","C'est trop cher."],
  ["Het is te zwaar.","C'est trop lourd."],
  ["Het is te klein.","C'est trop petit."],
  ["Het is te groot.","C'est trop grand."]
];

/** Dialogen (Champions Dialogue): regels met één gat */
const DIALOGUES = [
  {
    intro: "Je vraagt de weg naar het station.",
    lines: [
      { speaker:"Jij", text:"Excusez-moi, je ___ la gare.", options:["cherche","tourne","donne","travaille"], answer:"cherche", explain:"Je cherche = ik zoek.", example:"Je cherche la gare." },
      { speaker:"Madame", text:"Allez ___ droit.", options:["tout","trop","très","toute"], answer:"tout", explain:"Tout droit = rechtdoor.", example:"Allez tout droit." },
      { speaker:"Madame", text:"Prenez la première rue à ___ .", options:["gauche","loin","chez","devant"], answer:"gauche", explain:"À gauche = naar links.", example:"Prenez la première rue à gauche." },
      { speaker:"Jij", text:"___ !", options:["Merci","De rien","Excusez-moi","Bonjour"], answer:"Merci", explain:"Jij bedankt: Merci!", example:"Merci !" },
      { speaker:"Madame", text:"___ .", options:["De rien","Merci","Je suis là","C'est trop cher"], answer:"De rien", explain:"De rien = graag gedaan.", example:"De rien." }
    ]
  },
  {
    intro: "Een fan zoekt het voetbalveld.",
    lines: [
      { speaker:"Fan", text:"Excusez-moi, ___ , je cherche le terrain de foot.", options:["Monsieur","Merci","De rien","Tout droit"], answer:"Monsieur", explain:"Je spreekt een man aan: Monsieur.", example:"Excusez-moi, Monsieur." },
      { speaker:"Jij", text:"C'est facile ! Tournez à ___ aux feux.", options:["droite","derrière","chez","dans"], answer:"droite", explain:"À droite = naar rechts.", example:"Tournez à droite aux feux." },
      { speaker:"Jij", text:"Le terrain est à côté ___ école.", options:["de l'","du","des","de la"], answer:"de l'", explain:"'École' begint met een klinker: de l'.", example:"À côté de l'école." },
      { speaker:"Fan", text:"C'est ___ ? — Non, c'est tout près !", options:["loin","joli","fini","froid"], answer:"loin", explain:"Loin = ver. Antwoord: nee, het is heel dichtbij.", example:"Ce n'est pas loin." }
    ]
  },
  {
    intro: "In de metro op weg naar de wedstrijd.",
    lines: [
      { speaker:"Jij", text:"Nous ___ le métro.", options:["prenons","prennent","prends","prenez"], answer:"prenons", explain:"Nous prenons (wij nemen).", example:"Nous prenons le métro." },
      { speaker:"Coach", text:"Je prends la ___ numéro 5.", options:["ligne","rue","place","gomme"], answer:"ligne", explain:"La ligne = de (metro)lijn.", example:"Je prends la ligne numéro 5." },
      { speaker:"Coach", text:"Il y a deux ___ .", options:["arrêts","feux","gares","clubs"], answer:"arrêts", explain:"L'arrêt = de halte.", example:"Il y a deux arrêts." },
      { speaker:"Jij", text:"Je ne ___ pas. Tu peux répéter ?", options:["comprends","tourne","donne","change"], answer:"comprends", explain:"Je ne comprends pas = ik begrijp het niet.", example:"Je ne comprends pas." }
    ]
  }
];

/** Metro-missies (Metro Cup) */
const METRO_MISSIONS = [
  { stops:2, q:"Je hoort: 'Prenez la ligne numéro 5.' Welke lijn neem je?", options:["Lijn 5","Lijn 2","Lijn 9","De bus"], answer:"Lijn 5", explain:"La ligne numéro 5 = lijn nummer 5.", example:"Je prends la ligne numéro 5." },
  { stops:3, q:"'Il y a trois arrêts.' Hoeveel haltes zijn er?", options:["3","2","5","13"], answer:"3", explain:"Trois arrêts = drie haltes.", example:"Il y a trois arrêts." },
  { stops:2, q:"'Je change à Arts-Loi.' Wat doe je in Arts-Loi?", options:["Overstappen","Uitstappen en naar huis gaan","Een ticket kopen","Wachten op de bus"], answer:"Overstappen", explain:"Changer = overstappen (van lijn veranderen).", example:"Je change à Arts-Loi." },
  { stops:2, q:"'J'attends le métro.' Wat doe je?", options:["Ik wacht op de metro","Ik neem de metro","Ik mis de metro","Ik bestuur de metro"], answer:"Ik wacht op de metro", explain:"Attendre = wachten.", example:"J'attends le métro." },
  { stops:3, q:"'Je suis arrivé !' Wat betekent dat?", options:["Ik ben aangekomen!","Ik ben vertrokken!","Ik ben verloren!","Ik ben moe!"], answer:"Ik ben aangekomen!", explain:"Arriver = aankomen.", example:"Je suis arrivé." },
  { stops:2, q:"Welke zin betekent: 'Wij nemen de metro'?", options:["Nous prenons le métro.","Nous prennent le métro.","Je prends le métro.","Vous prenez le métro."], answer:"Nous prenons le métro.", explain:"Nous prenons = wij nemen.", example:"Nous prenons le métro." }
];

/** Match Commentary: commentaarzinnen aanvullen */
const COMMENTARY = [
  ["Il ___ le ballon !", ["prend","prends","prenez","prennent"], "prend", "Il prend = hij neemt.", "Il prend le ballon."],
  ["Il ___ à gauche !", ["tourne","tournes","tournez","tournons"], "tourne", "Il tourne = hij draait.", "Il tourne à gauche."],
  ["Il ___ tout droit !", ["va","vas","vont","allez"], "va", "Il va = hij gaat.", "Il va tout droit."],
  ["Il ___ au stade !", ["arrive","arrives","arrivez","arrivent"], "arrive", "Il arrive = hij komt aan.", "Il arrive au stade."],
  ["Le keeper ___ le ballon à la défense.", ["donne","donnes","donnez","donnent"], "donne", "Il donne = hij geeft.", "Il donne le ballon."],
  ["Les fans ___ le match !", ["attendent","attend","attends","attendez"], "attendent", "Ils attendent = zij wachten.", "Ils attendent le match."]
];

/** Stadium Map Mission: kaartzinnen → waar/niet waar of locatie kiezen */
const MAP_FACTS = [
  { fact:"Le café est à gauche de la gare.", q:"Waar is het café?", options:["Links van het station","Rechts van het station","Achter het station","In het station"], answer:"Links van het station", explain:"À gauche de = links van.", example:"Le café est à gauche de la gare." },
  { fact:"Le terrain de foot est à côté de l'école.", q:"Waar is het voetbalveld?", options:["Naast de school","Ver van de school","Voor het station","In het park"], answer:"Naast de school", explain:"À côté de = naast.", example:"Le terrain de foot est à côté de l'école." },
  { fact:"Le cinéma est loin du supermarché.", q:"Waar is de bioscoop?", options:["Ver van de supermarkt","Naast de supermarkt","In de supermarkt","Dichtbij de supermarkt"], answer:"Ver van de supermarkt", explain:"Loin de = ver van.", example:"Le cinéma est loin du supermarché." },
  { fact:"La poste est devant le parc.", q:"Waar is het postkantoor?", options:["Voor het park","Achter het park","Naast de zoo","Op de rotonde"], answer:"Voor het park", explain:"Devant = voor.", example:"La poste est devant le parc." },
  { fact:"Le chien est derrière la maison.", q:"Waar is de hond?", options:["Achter het huis","Voor het huis","In het huis","Op het dak"], answer:"Achter het huis", explain:"Derrière = achter.", example:"Le chien est derrière la maison." },
  { fact:"Lilou est chez le docteur.", q:"Waar is Lilou?", options:["Bij de dokter","In de winkel","Naast de slagerij","Op school"], answer:"Bij de dokter", explain:"Chez = bij (iemand).", example:"Lilou est chez le docteur." }
];

/** True or False VAR */
const VAR_QUESTIONS = [
  ["« Je vais au bois. »", true,  "Juist! à + le = au.", "Je vais au bois."],
  ["« Je vais à le bois. »", false, "Fout in de zin: à + le wordt altijd au.", "Je vais au bois."],
  ["« J'habite à côté de l'école. »", true, "Juist! Voor een klinker: de l'.", "J'habite à côté de l'école."],
  ["« Elle a mal à les yeux. »", false, "Fout in de zin: à + les wordt aux.", "Elle a mal aux yeux."],
  ["« Nous prenons le métro. »", true, "Juist! Nous prenons.", "Nous prenons le métro."],
  ["« Vous prenez à droite. »", true, "Juist! Vous prenez.", "Vous prenez à droite."],
  ["« Je prends la première rue à gauche. »", true, "Juist! Prendre une rue = een straat nemen.", "Je prends la première rue à gauche."],
  ["« C'est loin de les magasins. »", false, "Fout in de zin: de + les wordt des.", "C'est loin des magasins."],
  ["« Tu habites où ? »", true, "Juist! Zo vraag je waar iemand woont.", "Tu habites où ?"],
  ["« Ils vont au stade. »", true, "Juist! Ils vont (aller).", "Ils vont au stade."],
  ["« Je vas au parc. »", false, "Fout in de zin: het is 'je vais'.", "Je vais au parc."],
  ["« Il fait trop froid. »", true, "Juist! Trop = te.", "Il fait trop froid."]
];

/** Trading game (Transfer/Ruilspel) */
const TRADE_QUESTIONS = [
  ["Je wil een bal. Wat zeg je?", ["Je voudrais avoir un ballon.","Je donne un ballon.","C'est un ballon trop.","J'attends un ballon."], "Je voudrais avoir un ballon.", "Je voudrais avoir = ik zou graag hebben.", "Je voudrais avoir un ballon."],
  ["De verkoper vraagt 100 munten. Dat is te veel! Wat zeg je?", ["C'est trop cher.","C'est tout près.","C'est facile.","De rien."], "C'est trop cher.", "Trop cher = te duur.", "C'est trop cher."],
  ["'Monsieur donne une tomate à Lilou.' Wat gebeurt er?", ["Meneer geeft een tomaat aan Lilou","Lilou geeft een tomaat","Meneer eet een tomaat","Lilou koopt een tomaat"], "Meneer geeft een tomaat aan Lilou", "Donner = geven.", "Monsieur donne une tomate à Lilou."],
  ["Je wil een spel. Wat zeg je?", ["Je voudrais avoir un jeu.","Je tourne un jeu.","Je suis un jeu.","Il y a un jeu."], "Je voudrais avoir un jeu.", "Je voudrais avoir un jeu = ik wil graag een spel.", "Je voudrais avoir un jeu."],
  ["De doos is te zwaar om mee te nemen. Wat zeg je?", ["C'est trop lourd.","C'est trop petit.","C'est trop grand.","C'est fini."], "C'est trop lourd.", "Lourd = zwaar.", "C'est trop lourd."]
];

/* =====================================================================
   LEVELS — 20 levels, verdeeld over 5 competities
   type = welk minigame-mechanisme, goal = leerdoel-sleutel (skills)
   ===================================================================== */
const SKILL_LABELS = {
  vocab:      "Woordenschat",
  directions: "Richtingen",
  places:     "Plaatsen in de stad",
  verbs:      "Werkwoorden",
  grammar_a:  "au / à la / à l' / aux",
  grammar_de: "du / de la / de l' / des",
  dialogue:   "Dialogen",
  metro:      "Metro",
  trop:       "Zinnen met trop",
  wishes:     "j'aimerais / je voudrais"
};

const BADGES = {
  vocab:      { name:"Woordenschatkampioen", ico:"📚" },
  directions: { name:"Richtingenmeester",    ico:"🧭" },
  metro:      { name:"Metro-expert",         ico:"🚇" },
  grammar:    { name:"Grammaticaheld",       ico:"🛡️" },
  penalty:    { name:"Penaltykoning",        ico:"⚽" },
  scout:      { name:"Scoutfavoriet",        ico:"🕵️" }
};

const COMPETITIONS = [
  { id:"street",   name:"Straatvoetbal",     ico:"🏘️", club:"FC Straatkanjers" },
  { id:"prov",     name:"Provinciale Liga",  ico:"🏞️", club:"Prov. United" },
  { id:"nat",      name:"Nationale Liga",    ico:"🏟️", club:"Nationaal SK" },
  { id:"cl",       name:"Champions League",  ico:"⭐",  club:"Euro Stars FC" },
  { id:"wk",       name:"Wereldkampioenschap", ico:"🌍", club:"Les Bleus Juniors" }
];

const LEVELS = [
  // ----- Competitie 1: Straatvoetbal -----
  { id:1,  comp:"street", name:"Voetbalwoorden & voorwerpen", ico:"⚽", type:"penalty",  goal:"vocab",      n:8,  desc:"Penalty's: ken jij de woorden?" },
  { id:2,  comp:"street", name:"Plaatsen in de stad",         ico:"🏙️", type:"quiz",     goal:"places",     n:8,  desc:"Scout Quiz over de stad." },
  { id:3,  comp:"street", name:"Links, rechts, rechtdoor",    ico:"🧭", type:"dribble",  goal:"directions", n:7,  desc:"Dribbel langs verdedigers." },
  { id:4,  comp:"street", name:"Stadium Memory",              ico:"🃏", type:"memory",   goal:"vocab",      n:6,  desc:"Vind de paren Frans–Nederlands." },
  // ----- Competitie 2: Provinciale Liga -----
  { id:5,  comp:"prov", name:"Waar woon je?",                 ico:"🏠", type:"coach",    goal:"dialogue",   n:6,  desc:"Coach drill: zeg het in het Frans." },
  { id:6,  comp:"prov", name:"Werkwoord habiter",             ico:"🎯", type:"freekick", goal:"verbs", verb:"habiter", n:6, desc:"Vrije trappen met habiter." },
  { id:7,  comp:"prov", name:"Werkwoord prendre",             ico:"🎯", type:"freekick", goal:"verbs", verb:"prendre", n:6, desc:"Vrije trappen met prendre." },
  { id:8,  comp:"prov", name:"Kleedkamer sorteren",           ico:"🧺", type:"sort",     goal:"vocab",      n:8,  desc:"Sorteer woorden per categorie." },
  // ----- Competitie 3: Nationale Liga -----
  { id:9,  comp:"nat", name:"De weg vragen",                  ico:"🗣️", type:"dialogue", goal:"dialogue", dlg:0, desc:"Champions Dialogue in de stad." },
  { id:10, comp:"nat", name:"De weg uitleggen",               ico:"🗺️", type:"dialogue", goal:"dialogue", dlg:1, desc:"Help een fan op weg." },
  { id:11, comp:"nat", name:"du / de la / de l' / des",       ico:"🛡️", type:"penalty",  goal:"grammar_de", n:8,  desc:"Penalty's op de grammatica." },
  { id:12, comp:"nat", name:"au / à la / à l' / aux",         ico:"🛡️", type:"freekick", goal:"grammar_a",  n:8,  desc:"Vrije trappen op à + lidwoord." },
  // ----- Competitie 4: Champions League -----
  { id:13, comp:"cl", name:"Metro Cup: instappen",            ico:"🚇", type:"metro",    goal:"metro",      n:5,  desc:"Neem de juiste metro naar het stadion." },
  { id:14, comp:"cl", name:"Metro Cup: overstappen",          ico:"🔁", type:"metro",    goal:"metro",      n:6,  desc:"Changer, attendre, arriver…" },
  { id:15, comp:"cl", name:"Dialogen in de metro",            ico:"💬", type:"dialogue", goal:"metro", dlg:2, desc:"Praat Frans onderweg." },
  { id:16, comp:"cl", name:"Zinnen met trop",                 ico:"⚖️", type:"quiz",     goal:"trop",       n:5,  desc:"Trop lourd, trop cher, trop petit…" },
  // ----- Competitie 5: Wereldkampioenschap -----
  { id:17, comp:"wk", name:"Transfermarkt-ruilspel",          ico:"🤝", type:"quiz", pool:"trade", goal:"wishes", n:5, desc:"Je voudrais… maar is het niet te duur?" },
  { id:18, comp:"wk", name:"VAR: vrai ou faux",               ico:"📺", type:"var",      goal:"grammar_a",  n:8,  desc:"Keurt de VAR de zin goed of af?" },
  { id:19, comp:"wk", name:"Halve finale: commentaar",        ico:"🎙️", type:"quiz", pool:"commentary", goal:"verbs", n:6, desc:"Match commentary: vul de zinnen aan." },
  { id:20, comp:"wk", name:"WK-FINALE!",                      ico:"🏆", type:"final",    goal:"vocab",      n:12, desc:"Alles door elkaar. Word wereldkampioen!" }
];

/** Transfermarkt-items (winkel) */
const SHOP_ITEMS = [
  { id:"boots1",  ico:"👟", name:"Gouden schoenen",   cost:60 },
  { id:"shirt1",  ico:"👕", name:"Frankrijk-shirt",   cost:80 },
  { id:"gloves1", ico:"🧤", name:"Keepershandschoenen", cost:70 },
  { id:"ball1",   ico:"⚽", name:"WK-finalebal",      cost:100 },
  { id:"cup1",    ico:"🏆", name:"Mini-beker",        cost:120 },
  { id:"stad1",   ico:"🏟️", name:"Eigen stadion",     cost:200 }
];

/* =====================================================================
   2. STATE — voortgang, LocalStorage, adaptief leren
   ===================================================================== */

const STORAGE_KEY = "footFrancaisSave_v1";

const State = {
  data: null,

  defaults() {
    return {
      xp: 0,
      level: 1,
      coins: 0,
      trophies: 0,
      // per spel-level: { stars: 0..3, done: bool }
      levels: {},
      // adaptief: per skill { ok: n, fail: n } + per item-id fouten
      skills: {},
      itemErrors: {},     // bv. { "vocab:la gare": 2 }
      badges: [],
      owned: [],
      dailyDate: "",
      dailyDone: false
    };
  },

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      this.data = raw ? Object.assign(this.defaults(), JSON.parse(raw)) : this.defaults();
    } catch (e) {
      this.data = this.defaults();
    }
  },

  save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data)); }
    catch (e) { /* opslag niet beschikbaar: spel blijft speelbaar */ }
  },

  reset() {
    localStorage.removeItem(STORAGE_KEY);
    this.load();
  },

  /* ---- XP & spelersniveau (1 t/m 50) ---- */
  xpForLevel(lv) { return 40 + (lv - 1) * 25; },

  addXp(amount) {
    this.data.xp += amount;
    let leveled = false;
    while (this.data.level < 50 && this.data.xp >= this.xpForLevel(this.data.level)) {
      this.data.xp -= this.xpForLevel(this.data.level);
      this.data.level++;
      leveled = true;
    }
    this.save();
    return leveled;
  },

  /* ---- Adaptief leren ---- */
  skill(goal) {
    if (!this.data.skills[goal]) this.data.skills[goal] = { ok: 0, fail: 0 };
    return this.data.skills[goal];
  },

  registerAnswer(goal, itemKey, correct) {
    const s = this.skill(goal);
    if (correct) {
      s.ok++;
      // bij juist antwoord daalt de foutteller van dit item
      if (this.itemError(itemKey) > 0) this.data.itemErrors[itemKey]--;
    } else {
      s.fail++;
      this.data.itemErrors[itemKey] = this.itemError(itemKey) + 1;
    }
    this.save();
  },

  itemError(key) { return this.data.itemErrors[key] || 0; },

  /** Moeilijkheidsniveau per leerdoel: 1 (makkelijk) → 3 (moeilijk).
   *  Start makkelijk; stijgt automatisch bij goede resultaten. */
  difficulty(goal) {
    const s = this.skill(goal);
    const total = s.ok + s.fail;
    if (total < 6) return 1;
    const ratio = s.ok / total;
    if (ratio > 0.85 && total >= 14) return 3;
    if (ratio > 0.7) return 2;
    return 1;
  },

  skillPercent(goal) {
    const s = this.skill(goal);
    const total = s.ok + s.fail;
    return total === 0 ? 0 : Math.round((s.ok / total) * 100);
  },

  unlockBadge(id) {
    if (!this.data.badges.includes(id)) {
      this.data.badges.push(id);
      this.save();
      return true;
    }
    return false;
  },

  levelResult(levelId) { return this.data.levels[levelId] || { stars: 0, done: false }; },

  setLevelResult(levelId, stars) {
    const cur = this.levelResult(levelId);
    this.data.levels[levelId] = { stars: Math.max(cur.stars, stars), done: true };
    this.save();
  },

  /** Een spel-level is speelbaar als het vorige level voltooid is. */
  isLevelUnlocked(level) {
    const idx = LEVELS.findIndex(l => l.id === level.id);
    if (idx === 0) return true;
    return this.levelResult(LEVELS[idx - 1].id).done;
  },

  isCompUnlocked(compId) {
    const first = LEVELS.find(l => l.comp === compId);
    return first ? this.isLevelUnlocked(first) : false;
  },

  compProgress(compId) {
    const lv = LEVELS.filter(l => l.comp === compId);
    const done = lv.filter(l => this.levelResult(l.id).done).length;
    return { done, total: lv.length };
  },

  currentClub() {
    let club = COMPETITIONS[0].club;
    for (const c of COMPETITIONS) {
      if (this.isCompUnlocked(c.id)) club = c.club;
    }
    return club;
  }
};

/* =====================================================================
   3. AUDIO — korte effecten via WebAudio (geen externe bestanden)
   ===================================================================== */

const Sound = {
  ctx: null,
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    return this.ctx;
  },
  tone(freq, dur, type, gainV, when = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gainV, ctx.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + when);
    o.stop(ctx.currentTime + when + dur);
  },
  good() { this.tone(660, .12, "square", .15); this.tone(880, .2, "square", .15, .12); },
  bad()  { this.tone(220, .25, "sawtooth", .12); this.tone(170, .3, "sawtooth", .12, .15); },
  /** publieksgejuich bij doelpunt: ruis */
  crowd(dur = 1.2) {
    const ctx = this.ensure();
    if (!ctx) return;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const d = buffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const filt = ctx.createBiquadFilter(); filt.type = "bandpass"; filt.frequency.value = 900;
    const g = ctx.createGain(); g.gain.value = .25;
    src.connect(filt).connect(g).connect(ctx.destination);
    src.start();
  },
  levelUp() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .18, "triangle", .18, i * .12)); }
};

/* =====================================================================
   HULPFUNCTIES
   ===================================================================== */

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pick(arr, n) { return shuffle(arr).slice(0, n); }
function el(id) { return document.getElementById(id); }
function html(strings, ...vals) { return strings.raw.join(""); } // alleen leesbaarheid

/** Normaliseer getypte antwoorden: kleine letters, accenten en leestekens soepel */
function normalize(s) {
  return s.toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "'")
    .replace(/[.,!?;:]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/* =====================================================================
   QUESTION FACTORY — bouwt vragenlijsten uit DATA
   Elke vraag: { id, type, goal, instruction, question, options, answer,
                 explain, example, difficulty, input? }
   ===================================================================== */

const QuestionFactory = {

  /** Kies woorden, geef voorrang aan woorden met fouten (adaptief). */
  pickVocab(categories, n, goal) {
    let poolAll = VOCAB.filter(v => categories.includes(v[2]));
    // sorteer: items met fouten eerst, daarna willekeurig
    const withErr = poolAll.filter(v => State.itemError(goal + ":" + v[0]) > 0);
    const rest = shuffle(poolAll.filter(v => !withErr.includes(v)));
    return withErr.concat(rest).slice(0, n);
  },

  vocabQuestion(word, allWords, goal, toFrench) {
    const [fr, nl] = word;
    const distract = pick(allWords.filter(w => w[0] !== fr), 3);
    if (toFrench) {
      return {
        id: goal + ":" + fr, goal,
        question: `Hoe zeg je « ${nl} » in het Frans?`,
        options: shuffle([fr, ...distract.map(w => w[0])]),
        answer: fr,
        explain: `« ${nl} » = ${fr}.`,
        example: fr.charAt(0).toUpperCase() + fr.slice(1) + "."
      };
    }
    return {
      id: goal + ":" + fr, goal,
      question: `Wat betekent « ${fr} »?`,
      options: shuffle([nl, ...distract.map(w => w[1])]),
      answer: nl,
      explain: `${fr} = ${nl}.`,
      example: fr.charAt(0).toUpperCase() + fr.slice(1) + "."
    };
  },

  /** Woordenschatreeks; moeilijkheid bepaalt NL→FR (moeilijker) of FR→NL */
  vocabSet(categories, n, goal) {
    const diff = State.difficulty(goal);
    const words = this.pickVocab(categories, n, goal);
    const all = VOCAB.filter(v => categories.includes(v[2]));
    return words.map((w, i) =>
      this.vocabQuestion(w, all, goal, diff >= 2 || i % 2 === 1));
  },

  fromTuples(tuples, goal, n) {
    // tuples: [vraag, opties, antwoord, uitleg, voorbeeld]
    const withErr = tuples.filter(t => State.itemError(goal + ":" + t[0]) > 0);
    const rest = shuffle(tuples.filter(t => !withErr.includes(t)));
    return withErr.concat(rest).slice(0, n).map(t => ({
      id: goal + ":" + t[0], goal,
      question: t[0],
      options: shuffle(t[1]),
      answer: t[2], explain: t[3], example: t[4]
    }));
  },

  verbSet(verbName, n, goal) {
    const verb = VERBS[verbName];
    const diff = State.difficulty(goal);
    const pronouns = pick(Object.keys(verb.forms), Math.min(n, 6));
    return pronouns.map(p => {
      const correct = verb.forms[p];
      const distract = pick(Object.values(verb.forms).filter(f => f !== correct), 3);
      const subject = (verb.elision && p === "je") ? "j'" : PRONOUN_LABEL[p] + " ";
      const q = `${subject}___ (${verbName} — ${verb.nl})`;
      const base = {
        id: goal + ":" + verbName + ":" + p, goal,
        question: q.charAt(0).toUpperCase() + q.slice(1),
        answer: correct,
        explain: `${subject}${correct} — werkwoord ${verbName} (${verb.nl}).`,
        example: `${subject}${correct} …`.replace(/^./, c => c.toUpperCase())
      };
      // hogere moeilijkheid: typen in plaats van kiezen
      if (diff >= 3) return { ...base, input: true };
      return { ...base, options: shuffle([correct, ...distract]) };
    });
  },

  coachSet(n, goal) {
    const diff = State.difficulty(goal);
    const items = pick(PHRASES, n);
    return items.map(([nl, fr]) => {
      const base = {
        id: goal + ":" + fr, goal,
        question: `Zeg in het Frans: « ${nl} »`,
        answer: fr,
        explain: `« ${nl} » = ${fr}`,
        example: fr
      };
      if (diff >= 2) return { ...base, input: true };
      const distract = pick(PHRASES.filter(p => p[1] !== fr), 3).map(p => p[1]);
      return { ...base, options: shuffle([fr, ...distract]) };
    });
  },

  varSet(n, goal) {
    return pick(VAR_QUESTIONS, n).map(([sentence, isTrue, explain, example]) => ({
      id: goal + ":var:" + sentence, goal,
      question: sentence,
      options: ["✅ Vrai (juist)", "❌ Faux (fout)"],
      answer: isTrue ? "✅ Vrai (juist)" : "❌ Faux (fout)",
      explain, example
    }));
  },

  metroSet(n, goal) {
    return pick(METRO_MISSIONS, n).map(m => ({
      id: goal + ":" + m.q, goal,
      question: m.q, options: shuffle(m.options),
      answer: m.answer, explain: m.explain, example: m.example,
      stops: m.stops
    }));
  },

  mapSet(n, goal) {
    return pick(MAP_FACTS, n).map(m => ({
      id: goal + ":" + m.fact, goal,
      instruction: "Lees de Franse zin op het bord:",
      question: `« ${m.fact} » — ${m.q}`,
      options: shuffle(m.options),
      answer: m.answer, explain: m.explain, example: m.example
    }));
  },

  /** Finale: mix van alles */
  finalSet(n) {
    const parts = [
      ...this.vocabSet(["plaats","voorwerp","richting"], 3, "vocab"),
      ...this.fromTuples(GRAMMAR_A, "grammar_a", 2),
      ...this.fromTuples(GRAMMAR_DE, "grammar_de", 2),
      ...this.verbSet(pick(Object.keys(VERBS), 1)[0], 2, "verbs"),
      ...this.fromTuples(TROP_SENTENCES, "trop", 1),
      ...this.fromTuples(WISH_SENTENCES, "wishes", 1),
      ...this.metroSet(1, "metro")
    ];
    return shuffle(parts).slice(0, n);
  },

  /** Bouw de vragenlijst voor een level */
  build(level) {
    switch (level.type) {
      case "penalty":
        if (level.goal === "grammar_de") return this.fromTuples(GRAMMAR_DE, "grammar_de", level.n);
        return this.vocabSet(["voorwerp","persoon","dier","kleur"], level.n, "vocab");
      case "quiz":
        if (level.pool === "trade")      return this.fromTuples(TRADE_QUESTIONS, "wishes", level.n);
        if (level.pool === "commentary") return this.fromTuples(COMMENTARY, "verbs", level.n);
        if (level.goal === "trop")       return this.fromTuples(TROP_SENTENCES.concat(WISH_SENTENCES), "trop", level.n);
        if (level.goal === "places")     return this.vocabSet(["plaats"], level.n, "places");
        return this.vocabSet(["plaats","voorwerp"], level.n, level.goal);
      case "dribble":   return null; // eigen generator in minigame
      case "memory":    return null;
      case "sort":      return null;
      case "freekick":
        if (level.goal === "grammar_a") return this.fromTuples(GRAMMAR_A, "grammar_a", level.n);
        return this.verbSet(level.verb, level.n, "verbs");
      case "coach":     return this.coachSet(level.n, "dialogue");
      case "dialogue":  return null; // dialoog wordt regel per regel gespeeld
      case "metro":     return this.metroSet(level.n, "metro");
      case "var":       return this.varSet(level.n, "grammar_a");
      case "map":       return this.mapSet(level.n, "directions");
      case "final":     return this.finalSet(level.n);
      default:          return this.vocabSet(["plaats"], level.n || 6, "vocab");
    }
  }
};

/* =====================================================================
   4. UI & ENGINE
   ===================================================================== */

const UI = {
  screens: ["screen-start","screen-howto","screen-campaign","screen-levels","screen-mission","screen-result","screen-profile"],

  show(id) {
    this.screens.forEach(s => el(s).classList.toggle("hidden", s !== id));
    el("hud").classList.toggle("hidden", id === "screen-start" || id === "screen-howto");
    window.scrollTo(0, 0);
  },

  refreshHud() {
    el("hudLevel").textContent = State.data.level;
    el("hudCoins").textContent = State.data.coins;
    el("hudTrophies").textContent = State.data.trophies;
    const need = State.xpForLevel(State.data.level);
    el("hudXp").textContent = `${State.data.xp}/${need}`;
    el("hudXpFill").style.width = Math.min(100, State.data.xp / need * 100) + "%";
  },

  /* ---------- Campagne ---------- */
  renderCampaign() {
    const wrap = el("competitionList");
    wrap.innerHTML = "";
    COMPETITIONS.forEach(c => {
      const unlocked = State.isCompUnlocked(c.id);
      const p = State.compProgress(c.id);
      const btn = document.createElement("button");
      btn.className = "competition" + (unlocked ? "" : " locked");
      btn.innerHTML = `<span class="comp-ico">${c.ico}</span>
        <div><h3>${c.name}</h3><div class="muted">${c.club}</div></div>
        <span class="comp-progress">${unlocked ? p.done + " / " + p.total : "🔒"}</span>`;
      if (unlocked) btn.addEventListener("click", () => this.renderLevels(c));
      wrap.appendChild(btn);
    });
    this.show("screen-campaign");
  },

  renderLevels(comp) {
    el("levelsTitle").textContent = comp.ico + " " + comp.name;
    const wrap = el("levelList");
    wrap.innerHTML = "";
    LEVELS.filter(l => l.comp === comp.id).forEach(l => {
      const unlocked = State.isLevelUnlocked(l);
      const res = State.levelResult(l.id);
      const stars = "★".repeat(res.stars) + "☆".repeat(3 - res.stars);
      const card = document.createElement("button");
      card.className = "level-card" + (unlocked ? "" : " locked");
      card.innerHTML = `<div class="lv-ico">${unlocked ? l.ico : "🔒"}</div>
        <h4>Level ${l.id}: ${l.name}</h4>
        <div class="lv-goal">${l.desc}<br><em>Leerdoel: ${SKILL_LABELS[l.goal] || l.goal}</em></div>
        <div class="lv-stars">${stars}</div>`;
      if (unlocked) card.addEventListener("click", () => Mission.start(l));
      wrap.appendChild(card);
    });
    this.show("screen-levels");
  },

  /* ---------- Profiel ---------- */
  renderProfile() {
    el("playerClub").textContent = State.currentClub();
    el("playerRank").textContent = `Spelersniveau ${State.data.level} / 50 · 🏆 ${State.data.trophies} trofeeën`;
    el("playerKit").textContent = State.data.owned.map(id => {
      const it = SHOP_ITEMS.find(s => s.id === id); return it ? it.ico : "";
    }).join(" ") || "Nog geen uitrusting";

    // badges
    const bl = el("badgeList"); bl.innerHTML = "";
    Object.entries(BADGES).forEach(([id, b]) => {
      const got = State.data.badges.includes(id);
      const chip = document.createElement("span");
      chip.className = "badge-chip" + (got ? "" : " off");
      chip.textContent = `${b.ico} ${b.name}`;
      bl.appendChild(chip);
    });

    // skills
    const sl = el("skillList"); sl.innerHTML = "";
    Object.entries(SKILL_LABELS).forEach(([goal, label]) => {
      const pct = State.skillPercent(goal);
      const row = document.createElement("div");
      row.className = "skill-row";
      row.innerHTML = `<span>${label}</span><span>${pct}%</span>
        <div class="skill-bar"><span style="width:${pct}%"></span></div>`;
      sl.appendChild(row);
    });

    Shop.render();
    this.show("screen-profile");
  }
};

/* =====================================================================
   MISSION ENGINE — speelt een level af
   ===================================================================== */

const Mission = {
  level: null,
  queue: [],          // vragenwachtrij (foute vragen komen terug)
  current: null,
  total: 0,
  answered: 0,
  goals: 0,           // juiste antwoorden bij eerste poging
  streak: 0,
  failsThisMission: {},  // per vraag-id, voor extra uitleg na 3 fouten
  retryMode: false,

  start(level) {
    this.level = level;
    this.answered = 0; this.goals = 0; this.streak = 0;
    this.failsThisMission = {};
    UI.show("screen-mission");
    el("missionGoals").textContent = "0";
    el("missionFill").style.width = "0%";

    // speciale minigames met eigen flow
    if (level.type === "memory")   return MemoryGame.start(level);
    if (level.type === "sort")     return SortGame.start(level);
    if (level.type === "dribble")  return DribbleGame.start(level);
    if (level.type === "dialogue") return DialogueGame.start(level);

    this.queue = QuestionFactory.build(level);
    this.total = this.queue.length;
    Stage.render(level.type);
    this.next();
  },

  next() {
    el("missionFeedback").classList.add("hidden");
    el("btnNextQ").classList.add("hidden");
    if (this.queue.length === 0) return Result.show(this);
    this.current = this.queue.shift();
    this.retryMode = !!this.current._retry;
    Renderer.question(this.current, this.level);
  },

  /** Verwerk een antwoord (gekozen of getypt). */
  answer(given) {
    const q = this.current;
    const correct = q.input
      ? normalize(given) === normalize(q.answer)
      : given === q.answer;

    State.registerAnswer(q.goal, q.id, correct);

    if (correct) {
      if (!this.retryMode) this.goals++;
      this.streak++;
      Sound.good();
      if (this.level.type === "penalty" || this.level.type === "freekick" || this.level.type === "final") {
        Stage.shoot(true);
        Sound.crowd(0.8);
      }
      if (this.level.type === "metro") Stage.metroAdvance();
      Feedback.good(q, this.streak);
    } else {
      this.streak = 0;
      Sound.bad();
      if (this.level.type === "penalty" || this.level.type === "freekick" || this.level.type === "final") Stage.shoot(false);
      this.failsThisMission[q.id] = (this.failsThisMission[q.id] || 0) + 1;
      Feedback.bad(q, this.failsThisMission[q.id]);
      // gelijkaardige oefening opnieuw: zelfde vraag komt later terug
      const retry = { ...q, _retry: true, options: q.options ? shuffle(q.options) : undefined };
      this.queue.push(retry);
      this.total++;
    }

    this.answered++;
    el("missionGoals").textContent = this.goals;
    el("missionFill").style.width = (this.answered / this.total * 100) + "%";

    // Bij een hoge streak (5+) gaat het tempo omhoog: korter wachten
    const fast = this.streak >= 5;
    const delay = correct ? (fast ? 700 : 1300) : 0;
    if (correct && this.queue.length > 0) {
      setTimeout(() => this.next(), delay);
    } else if (correct) {
      setTimeout(() => Result.show(this), delay);
    } else {
      el("btnNextQ").classList.remove("hidden");
    }
  }
};

/* =====================================================================
   RENDERER — toont vragen en antwoorden
   ===================================================================== */

const Renderer = {
  question(q, level) {
    el("missionInstruction").textContent =
      q.instruction || this.defaultInstruction(level.type);
    el("missionQuestion").textContent = q.question;

    const box = el("missionAnswers");
    box.innerHTML = "";

    if (q.input) {
      const wrap = document.createElement("div");
      wrap.className = "answer-input";
      const inp = document.createElement("input");
      inp.type = "text";
      inp.placeholder = "Typ je antwoord in het Frans…";
      inp.autocapitalize = "off"; inp.autocomplete = "off"; inp.spellcheck = false;
      const btn = document.createElement("button");
      btn.className = "btn-big btn-gold"; btn.style.margin = "0";
      btn.textContent = "Schiet! ⚽";
      const submit = () => {
        if (!inp.value.trim()) return;
        inp.disabled = true; btn.disabled = true;
        Mission.answer(inp.value);
      };
      btn.addEventListener("click", submit);
      inp.addEventListener("keydown", e => { if (e.key === "Enter") submit(); });
      wrap.append(inp, btn);
      box.appendChild(wrap);
      inp.focus();
      return;
    }

    q.options.forEach(opt => {
      const b = document.createElement("button");
      b.className = "answer-btn";
      b.textContent = opt;
      b.addEventListener("click", () => {
        [...box.children].forEach(c => c.disabled = true);
        b.classList.add(opt === q.answer ? "correct" : "wrong");
        if (opt !== q.answer) {
          const ok = [...box.children].find(c => c.textContent === q.answer);
          if (ok) ok.classList.add("correct");
        }
        Mission.answer(opt);
      });
      box.appendChild(b);
    });
  },

  defaultInstruction(type) {
    const map = {
      penalty:  "Penalty! Kies het juiste antwoord om te scoren.",
      freekick: "Vrije trap! Vul het juiste woord in.",
      quiz:     "Scout Quiz: de scout kijkt mee. Kies goed!",
      metro:    "Metro Cup: beantwoord de vraag om verder te rijden.",
      var:      "VAR-controle: is deze Franse zin juist of fout?",
      coach:    "Coach drill: zeg het in het Frans.",
      map:      "Stadionkaart: lees de zin en vind de plaats.",
      final:    "DE FINALE! Alles door elkaar. Allez !"
    };
    return map[type] || "Kies het juiste antwoord.";
  }
};

/* =====================================================================
   FEEDBACK — foutenfeedback volgens vast stramien
   ===================================================================== */

const Feedback = {
  good(q, streak) {
    const fb = el("missionFeedback");
    fb.className = "mission-feedback good";
    const cheer = streak >= 5 ? `🔥 ${streak} op rij! Het tempo gaat omhoog!` :
                  streak >= 3 ? `🔥 ${streak} goede antwoorden op rij!` : "";
    fb.innerHTML = `<div class="fb-title">⚽ GOAL ! Très bien !</div>${cheer}
      <div class="fb-example">${q.example || ""}</div>`;
    fb.classList.remove("hidden");
  },

  /** 1: juiste antwoord — 2: korte NL-uitleg — 3: FR-voorbeeldzin — 4: opnieuw proberen */
  bad(q, failCount) {
    const fb = el("missionFeedback");
    fb.className = "mission-feedback bad";
    const extra = failCount >= 3
      ? `<div><strong>Extra uitleg van de coach:</strong> Lees het voorbeeld traag,
         zeg het hardop, en let op het verschil met jouw antwoord. Daarna lukt het zeker!</div>`
      : "";
    fb.innerHTML = `
      <div class="fb-title">🧤 Redding van de keeper…</div>
      <div>✅ Juiste antwoord: <strong>${q.answer}</strong></div>
      <div>💡 ${q.explain || ""}</div>
      <div class="fb-example">🇫🇷 ${q.example || ""}</div>
      ${extra}
      <div class="muted">Deze vraag komt straks nog eens terug. Jij kan dit!</div>`;
    fb.classList.remove("hidden");
  }
};

/* =====================================================================
   STAGE — visuele bovenkant (doel, metro, kleedkamer…)
   ===================================================================== */

const Stage = {
  render(type) {
    const s = el("missionStage");
    if (type === "penalty" || type === "freekick" || type === "final" ||
        type === "quiz" || type === "var" || type === "coach" || type === "map") {
      s.innerHTML = `<div class="goalmouth">
          <div class="goal-frame"></div>
          <div class="keeper" id="stageKeeper">🧤</div>
          <div class="shot-ball" id="stageBall">⚽</div>
        </div>`;
    } else if (type === "metro") {
      this.metroStops = 0;
      s.innerHTML = `<div class="metro-stage">
          <div class="metro-train">🚇💨</div>
          <div class="metro-line" id="metroLine"></div>
          <div class="muted">Rij halte per halte naar het stadion!</div>
        </div>`;
      this.metroTotal = Mission.total;
      const line = el("metroLine");
      for (let i = 0; i < this.metroTotal; i++) {
        const stop = document.createElement("span");
        stop.className = "metro-stop"; stop.dataset.i = i;
        line.appendChild(stop);
        if (i < this.metroTotal - 1) {
          const seg = document.createElement("span");
          seg.className = "metro-seg"; line.appendChild(seg);
        }
      }
      const flag = document.createElement("span");
      flag.textContent = "🏟️"; flag.style.fontSize = "1.8rem";
      line.appendChild(flag);
    }
  },

  shoot(goal) {
    const ball = el("stageBall"), keeper = el("stageKeeper");
    if (!ball || !keeper) return;
    ball.className = "shot-ball"; keeper.className = "keeper";
    void ball.offsetWidth; // reset animatie
    if (goal) {
      const dir = pick(["goal-left","goal-right","goal-top"], 1)[0];
      const dive = dir === "goal-left" ? "dive-right" : dir === "goal-right" ? "dive-left" : "";
      ball.classList.add(dir);
      if (dive) keeper.classList.add(dive);
    } else {
      ball.classList.add("saved");
    }
    setTimeout(() => {
      ball.className = "shot-ball"; keeper.className = "keeper";
    }, 1100);
  },

  metroAdvance() {
    const stops = document.querySelectorAll(".metro-stop");
    if (stops[this.metroStops]) stops[this.metroStops].classList.add("done");
    this.metroStops++;
  }
};

/* =====================================================================
   MINIGAMES MET EIGEN FLOW
   ===================================================================== */

/* ---------- Dribbel Challenge ---------- */
const DribbleGame = {
  steps: [], idx: 0,

  start(level) {
    // richtingsvragen op kruispunten
    const pool = VOCAB.filter(v => v[2] === "richting");
    const items = QuestionFactory.pickVocab(["richting"], level.n, "directions");
    this.steps = items.map(w => QuestionFactory.vocabQuestion(w, pool, "directions",
      State.difficulty("directions") >= 2));
    this.idx = 0;
    Mission.queue = []; Mission.total = this.steps.length;
    el("missionStage").innerHTML = `<div class="dribble-lane">
        <div class="dribble-player" id="dribblePlayer" style="left:4%">🏃⚽</div>
        <div class="dribble-flag">🥅</div>
      </div>`;
    this.placeDefenders();
    this.ask();
  },

  placeDefenders() {
    const lane = document.querySelector(".dribble-lane");
    for (let i = 0; i < this.steps.length; i++) {
      const d = document.createElement("div");
      d.className = "dribble-def"; d.id = "def" + i;
      d.style.left = (12 + (i + 1) * (70 / this.steps.length)) + "%";
      d.textContent = "🧍";
      lane.appendChild(d);
    }
  },

  ask() {
    if (this.idx >= this.steps.length) return Result.show(Mission);
    const q = this.steps[this.idx];
    el("missionFeedback").classList.add("hidden");
    el("btnNextQ").classList.add("hidden");
    el("missionInstruction").textContent =
      "Dribbel Challenge: kies juist en dribbel voorbij de verdediger!";
    Renderer.question(q, { type: "dribble" });

    // overschrijf de antwoord-afhandeling van deze minigame
    const box = el("missionAnswers");
    [...box.children].forEach(b => {
      b.replaceWith(b.cloneNode(true));
    });
    [...box.children].forEach(b => {
      b.addEventListener("click", () => {
        [...box.children].forEach(c => c.disabled = true);
        const correct = b.textContent === q.answer;
        b.classList.add(correct ? "correct" : "wrong");
        State.registerAnswer("directions", q.id, correct);
        Mission.answered++;
        el("missionFill").style.width = ((this.idx + 1) / this.steps.length * 100) + "%";
        if (correct) {
          Sound.good();
          Mission.goals++; el("missionGoals").textContent = Mission.goals;
          const def = el("def" + this.idx);
          if (def) def.textContent = "😵";
          const player = el("dribblePlayer");
          player.style.left = (12 + (this.idx + 1) * (70 / this.steps.length)) + "%";
          Feedback.good(q, ++Mission.streak);
          this.idx++;
          setTimeout(() => this.ask(), 1200);
        } else {
          Sound.bad();
          Mission.streak = 0;
          const ok = [...box.children].find(c => c.textContent === q.answer);
          if (ok) ok.classList.add("correct");
          Feedback.bad(q, 1);
          // botsen tegen verdediger: zelfde kruispunt opnieuw
          el("btnNextQ").classList.remove("hidden");
          el("btnNextQ").onclick = () => { this.ask(); el("btnNextQ").onclick = null; Bind.nextDefault(); };
          Mission.total++;
        }
      });
    });
  }
};

/* ---------- Stadium Memory ---------- */
const MemoryGame = {
  start(level) {
    const pairs = QuestionFactory.pickVocab(["plaats","richting","voorwerp"], level.n, "vocab");
    Mission.total = pairs.length;
    el("missionStage").innerHTML = `<div class="locker-stage">🃏 🏟️ 🃏</div>`;
    el("missionInstruction").textContent =
      "Stadium Memory: vind de paren Frans ↔ Nederlands.";
    el("missionQuestion").textContent = "";

    const cards = shuffle(pairs.flatMap((p, i) => ([
      { key: i, label: p[0], lang: "fr" },
      { key: i, label: p[1], lang: "nl" }
    ])));

    const box = el("missionAnswers");
    box.innerHTML = `<div class="memory-grid" id="memGrid"></div>`;
    const grid = el("memGrid");
    let open = [], matched = 0, lock = false;

    cards.forEach(c => {
      const btn = document.createElement("button");
      btn.className = "memory-card";
      btn.textContent = "⚽";
      btn.addEventListener("click", () => {
        if (lock || btn.classList.contains("flipped") || btn.classList.contains("matched")) return;
        btn.classList.add("flipped");
        btn.textContent = c.label;
        open.push({ btn, c });
        if (open.length === 2) {
          lock = true;
          const [a, b] = open;
          const hit = a.c.key === b.c.key && a.c.lang !== b.c.lang;
          setTimeout(() => {
            if (hit) {
              a.btn.classList.add("matched"); b.btn.classList.add("matched");
              Sound.good();
              matched++;
              Mission.goals++; Mission.answered++;
              State.registerAnswer("vocab", "vocab:" + pairs[a.c.key][0], true);
              el("missionGoals").textContent = Mission.goals;
              el("missionFill").style.width = (matched / pairs.length * 100) + "%";
              if (matched === pairs.length) setTimeout(() => Result.show(Mission), 700);
            } else {
              Sound.bad();
              a.btn.classList.remove("flipped"); b.btn.classList.remove("flipped");
              a.btn.textContent = "⚽"; b.btn.textContent = "⚽";
            }
            open = []; lock = false;
          }, hit ? 350 : 850);
        }
      });
      grid.appendChild(btn);
    });
  }
};

/* ---------- Locker Room Sorting ---------- */
const SortGame = {
  start(level) {
    const cats = { plaats:"🏙️ Plaatsen", persoon:"🧑 Personen", dier:"🐾 Dieren",
                   voorwerp:"🎒 Voorwerpen", richting:"🧭 Richtingen", kleur:"🎨 Kleuren" };
    const words = pick(VOCAB.filter(v => v[2] in cats), level.n);
    let idx = 0;
    Mission.total = words.length;
    el("missionStage").innerHTML = `<div class="locker-stage">🧺 👕 🧺</div>`;

    const ask = () => {
      el("missionFeedback").classList.add("hidden");
      if (idx >= words.length) return Result.show(Mission);
      const [fr, nl, cat] = words[idx];
      el("missionInstruction").textContent =
        "Kleedkamer: sorteer het woord in het juiste vak.";
      el("missionQuestion").innerHTML = "";
      const box = el("missionAnswers");
      box.innerHTML = `<div class="sort-word">« ${fr} »</div>`;
      Object.entries(cats).forEach(([key, label]) => {
        const b = document.createElement("button");
        b.className = "answer-btn"; b.textContent = label;
        b.addEventListener("click", () => {
          [...box.querySelectorAll("button")].forEach(c => c.disabled = true);
          const correct = key === cat;
          b.classList.add(correct ? "correct" : "wrong");
          State.registerAnswer("vocab", "sort:" + fr, correct);
          Mission.answered++;
          el("missionFill").style.width = ((idx + 1) / words.length * 100) + "%";
          if (correct) {
            Sound.good(); Mission.goals++;
            el("missionGoals").textContent = Mission.goals;
            Feedback.good({ example: `${fr} = ${nl}` }, ++Mission.streak);
            idx++;
            setTimeout(ask, 1100);
          } else {
            Sound.bad(); Mission.streak = 0;
            Feedback.bad({ answer: cats[cat], explain: `${fr} betekent « ${nl} ».`, example: fr }, 1);
            el("btnNextQ").classList.remove("hidden");
            el("btnNextQ").onclick = () => {
              el("btnNextQ").classList.add("hidden"); el("btnNextQ").onclick = null;
              Bind.nextDefault(); ask();
            };
          }
        });
        box.appendChild(b);
      });
    };
    ask();
  }
};

/* ---------- Champions Dialogue ---------- */
const DialogueGame = {
  start(level) {
    const dlg = DIALOGUES[level.dlg];
    let idx = 0;
    Mission.total = dlg.lines.length;
    el("missionStage").innerHTML = `<div class="locker-stage">💬 🏙️ 💬</div>`;

    const ask = () => {
      el("missionFeedback").classList.add("hidden");
      if (idx >= dlg.lines.length) return Result.show(Mission);
      const line = dlg.lines[idx];
      el("missionInstruction").textContent = "Champions Dialogue: " + dlg.intro;
      el("missionQuestion").textContent = `${line.speaker}: ${line.text}`;
      const box = el("missionAnswers");
      box.innerHTML = "";
      shuffle(line.options).forEach(opt => {
        const b = document.createElement("button");
        b.className = "answer-btn"; b.textContent = opt;
        b.addEventListener("click", () => {
          [...box.children].forEach(c => c.disabled = true);
          const correct = opt === line.answer;
          b.classList.add(correct ? "correct" : "wrong");
          State.registerAnswer(level.goal, "dlg:" + line.text, correct);
          Mission.answered++;
          el("missionFill").style.width = ((idx + 1) / dlg.lines.length * 100) + "%";
          if (correct) {
            Sound.good(); Mission.goals++;
            el("missionGoals").textContent = Mission.goals;
            Feedback.good({ example: line.example }, ++Mission.streak);
            idx++;
            setTimeout(ask, 1100);
          } else {
            Sound.bad(); Mission.streak = 0;
            const ok = [...box.children].find(c => c.textContent === line.answer);
            if (ok) ok.classList.add("correct");
            Feedback.bad({ answer: line.answer, explain: line.explain, example: line.example }, 1);
            el("btnNextQ").classList.remove("hidden");
            el("btnNextQ").onclick = () => {
              el("btnNextQ").classList.add("hidden"); el("btnNextQ").onclick = null;
              Bind.nextDefault(); ask();
            };
          }
        });
        box.appendChild(b);
      });
    };
    ask();
  }
};

/* =====================================================================
   RESULTAAT, BELONINGEN, BADGES
   ===================================================================== */

const Result = {
  show(mission) {
    const lvl = mission.level;
    const pct = mission.total ? mission.goals / Math.max(lvl.n || mission.total, 1) : 0;
    const ratio = Math.min(1, mission.goals / Math.max(1, (lvl.n || mission.total)));
    const stars = ratio >= 0.95 ? 3 : ratio >= 0.7 ? 2 : ratio > 0 ? 1 : 0;

    const xp = 10 + mission.goals * 8 + stars * 10;
    const coins = 5 + mission.goals * 4 + stars * 5;
    const leveled = State.addXp(xp);
    State.data.coins += coins;
    if (stars >= 2 && !State.levelResult(lvl.id).done) State.data.trophies++;
    State.setLevelResult(lvl.id, stars);

    // badges
    const newBadges = [];
    const award = id => { if (State.unlockBadge(id)) newBadges.push(id); };
    if (stars >= 2) {
      if (lvl.type === "penalty") award("penalty");
      if (lvl.type === "quiz")    award("scout");
      if (lvl.goal === "vocab" || lvl.goal === "places") award("vocab");
      if (lvl.goal === "directions") award("directions");
      if (lvl.goal === "metro")      award("metro");
      if (lvl.goal === "grammar_a" || lvl.goal === "grammar_de") award("grammar");
    }
    State.save();
    UI.refreshHud();

    el("resultTitle").textContent = stars === 3 ? "🏆 Topwedstrijd!" :
      stars === 2 ? "⚽ Goed gespeeld!" : stars === 1 ? "👍 Niet slecht!" : "💪 Blijf trainen!";
    el("resultScore").textContent = `Je scoorde ${mission.goals} doelpunt(en).`;
    el("resultStars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    el("resultRewards").innerHTML = `<span>⚡ +${xp} XP</span><span>🪙 +${coins}</span>` +
      (leveled ? `<span>⭐ LEVEL UP! Niveau ${State.data.level}</span>` : "");
    el("resultBadges").innerHTML = newBadges
      .map(id => `<span class="badge-pop">${BADGES[id].ico} Nieuwe badge: ${BADGES[id].name}!</span>`)
      .join("");

    if (stars >= 2 || leveled) { Confetti.burst(); Sound.levelUp(); Sound.crowd(1.4); }
    UI.show("screen-result");
  }
};

/* =====================================================================
   SHOP — Transfermarkt: munten + een Franse kennisvraag per item
   ===================================================================== */

const Shop = {
  render() {
    const wrap = el("shopList");
    wrap.innerHTML = "";
    SHOP_ITEMS.forEach(item => {
      const owned = State.data.owned.includes(item.id);
      const row = document.createElement("div");
      row.className = "shop-item" + (owned ? " owned" : "");
      row.innerHTML = `<span class="si-ico">${item.ico}</span>
        <span class="si-name">${item.name}</span>
        <strong>${owned ? "✅" : "🪙 " + item.cost}</strong>`;
      if (!owned) {
        const btn = document.createElement("button");
        btn.className = "btn-big btn-gold"; btn.style.width = "auto";
        btn.textContent = "Koop";
        btn.addEventListener("click", () => this.tryBuy(item, row));
        row.appendChild(btn);
      }
      wrap.appendChild(row);
    });
  },

  tryBuy(item, row) {
    if (State.data.coins < item.cost) {
      row.querySelector(".si-name").textContent = item.name + " — C'est trop cher ! (te weinig munten)";
      Sound.bad();
      return;
    }
    // kennisvraag: juiste zin/lidwoord/vertaling kiezen
    const q = pick(TRADE_QUESTIONS.concat(GRAMMAR_A, GRAMMAR_DE), 1)[0];
    const choice = prompt(
      `Om "${item.name}" te kopen, beantwoord deze vraag:\n\n${q[0]}\n\n` +
      q[1].map((o, i) => `${i + 1}. ${o}`).join("\n") + "\n\nTyp het nummer:");
    const picked = q[1][parseInt(choice, 10) - 1];
    if (picked === q[2]) {
      State.data.coins -= item.cost;
      State.data.owned.push(item.id);
      State.save();
      UI.refreshHud();
      Sound.good(); Confetti.burst();
      this.render();
      el("playerKit").textContent = State.data.owned
        .map(id => SHOP_ITEMS.find(s => s.id === id).ico).join(" ");
    } else {
      Sound.bad();
      alert(`Bijna! Het juiste antwoord was: ${q[2]}\n💡 ${q[3]}\nProbeer straks opnieuw.`);
    }
  }
};

/* =====================================================================
   5. CONFETTI
   ===================================================================== */

const Confetti = {
  canvas: null, ctx: null, parts: [], raf: null,

  init() {
    this.canvas = el("confetti");
    this.ctx = this.canvas.getContext("2d");
    const resize = () => {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize); resize();
  },

  burst() {
    const colors = ["#ffc233","#e84545","#38c96f","#7ee0ff","#ffffff"];
    for (let i = 0; i < 120; i++) {
      this.parts.push({
        x: Math.random() * this.canvas.width,
        y: -20 - Math.random() * 80,
        vx: (Math.random() - .5) * 3,
        vy: 2 + Math.random() * 3.5,
        size: 5 + Math.random() * 7,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - .5) * .25,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    if (!this.raf) this.loop();
  },

  loop() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.parts = this.parts.filter(p => p.y < this.canvas.height + 30);
    for (const p of this.parts) {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rot);
      this.ctx.fillStyle = p.color;
      this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * .6);
      this.ctx.restore();
    }
    this.raf = this.parts.length ? requestAnimationFrame(() => this.loop()) : null;
  }
};

/* =====================================================================
   EVENTBINDINGEN & START
   ===================================================================== */

const Bind = {
  nextDefault() {
    el("btnNextQ").onclick = Bind.defaultNextHandler;
  },
  defaultNextHandler() {
    el("btnNextQ").classList.add("hidden");
    Mission.next();
  }
};

function init() {
  State.load();
  Confetti.init();
  UI.refreshHud();

  el("btnStart").addEventListener("click", () => UI.renderCampaign());
  el("btnHowTo").addEventListener("click", () => UI.show("screen-howto"));
  el("btnHowToBack").addEventListener("click", () => UI.show("screen-start"));
  el("btnHome").addEventListener("click", () => UI.renderCampaign());
  el("btnProfile").addEventListener("click", () => UI.renderProfile());
  el("btnBackProfile").addEventListener("click", () => UI.renderCampaign());
  el("btnBackCampaign").addEventListener("click", () => UI.renderCampaign());
  el("btnQuitMission").addEventListener("click", () => UI.renderCampaign());
  Bind.nextDefault();

  el("btnResultNext").addEventListener("click", () => {
    const comp = COMPETITIONS.find(c => c.id === Mission.level.comp);
    UI.renderLevels(comp);
  });
  el("btnResultRetry").addEventListener("click", () => Mission.start(Mission.level));

  // Voortgang wissen (klein, op startscherm; alleen tonen als er een save is)
  const hasSave = !!localStorage.getItem(STORAGE_KEY);
  el("btnReset").classList.toggle("hidden", !hasSave);
  el("btnReset").addEventListener("click", () => {
    if (confirm("Alle voortgang wissen?")) { State.reset(); UI.refreshHud(); location.reload(); }
  });

  UI.show("screen-start");
}

document.addEventListener("DOMContentLoaded", init);
