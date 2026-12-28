'use strict'; // Words for the pictures in French and Urdu. Corrections are welcome: change one line, then raise VERSION in sw.js.
// English | French | Urdu | Urdu in Devanagari, for phones that only have a Hindi voice | Roman Urdu: the first spelling is shown, others (after commas) only help search
// "a / b" shows both and says the first. "1=un" shows 1 and says un. "watch@thing" is for one kind of square only (action, thing, ...) or one
// group of extra symbols (the first word of its category in more.json). Words that are not listed stay in English.
const WORDS = `
i / me|je / moi|میں|मैं|main, mein
my|mon / ma|میرا / میری|मेरा|mera / meri
we|nous|ہم|हम|hum
washroom|toilettes|باتھ روم|बाथरूम|bathroom
yes|oui|ہاں|हाँ|haan, han
no|non|نہیں|नहीं|nahi, nahin
in|dans|اندر|अंदर|andar
out|dehors|باہر|बाहर|bahar
on|sur|اوپر|ऊपर|upar, oopar
off|éteint|بند|बंद|band
up|en haut|اوپر|ऊपर|upar, oopar
down|en bas|نیچے|नीचे|neeche, niche
you|tu / toi|آپ|आप|aap
they|ils / elles|وہ سب|वो सब|woh sab
want|veux|چاہیے|चाहिए|chahiye
play|jouer|کھیلنا|खेलना|khelna
like|aime|پسند ہے|पसंद है|pasand hai
work|travailler|کام کرنا|काम करना|kaam karna
ask|demander|پوچھنا|पूछना|poochna
feel|ressentir|محسوس کرنا|महसूस करना|mehsoos karna
read|lire|پڑھنا|पढ़ना|parhna
get|prendre|لینا|लेना|lena
fast|vite|تیز|तेज़|tez
slow|lent|آہستہ|आहिस्ता|aahista
it|ça|یہ|ये|yeh
he|il|وہ (لڑکا)=وہ|वो|woh
she|elle|وہ (لڑکی)=وہ|वो|woh
look / see|regarder / voir|دیکھنا|देखना|dekhna
wash|laver|دھونا|धोना|dhona
come|venir|آنا|आना|aana, aao
time|heure|وقت|वक़्त|waqt
do|faire|کرنا|करना|karna
go|aller|جانا|जाना|jana, chalo
stop|arrête|رکو|रुको|ruko, bas
help|aide|مدد|मदद|madad
big|grand|بڑا|बड़ा|bara, bada
little|petit|چھوٹا|छोटा|chota
more|encore|اور|और|aur, mazeed
watch|regarder|دیکھنا|देखना|dekhna
watch@thing|montre|گھڑی|घड़ी|ghari
watch@clothes|montre|گھڑی|घड़ी|ghari
hear|entendre|سننا|सुनना|sunna
think|penser|سوچنا|सोचना|sochna
leave|partir|چلے جانا|चले जाना|chale jana
drive|conduire|گاڑی چلانا|गाड़ी चलाना|gaari chalana
put|mettre|رکھنا|रखना|rakhna
open|ouvrir|کھولنا|खोलना|kholna, kholo
close|fermer|بند کرنا|बंद करना|band karna
good|bon|اچھا|अच्छा|acha, achha
bad|mauvais|برا|बुरा|bura
all done|fini|ختم|ख़त्म|khatam, bas
don't|ne pas|مت کرو|मत करो|mat karo
is / are|est / sont|ہے / ہیں|है|hai / hain
eat|manger|کھانا|खाना|khana
drink|boire|پینا|पीना|peena
find|trouver|ڈھونڈنا|ढूँढना|dhoondna
make|fabriquer|بنانا|बनाना|banana
need|besoin|ضرورت ہے|ज़रूरत है|zaroorat hai
turn|tourner|گھمانا|घुमाना|ghumana
sleep|dormir|سونا|सोना|sona, neend
same|pareil|ایک جیسا|एक जैसा|aik jaisa
different|différent|مختلف|मुख़्तलिफ़|mukhtalif
people|Personnes|لوگ|लोग|log
places|Lieux|جگہیں|जगहें|jaghein
food|Nourriture|کھانا|खाना|khana
play@tab|Jeux|کھیل|खेल|khel
school@tab|École|اسکول|स्कूल|school
feelings|Émotions|احساسات|एहसासात|ehsasaat
body|Corps|جسم|जिस्म|jism
animals|Animaux|جانور|जानवर|janwar
colours & shapes|Couleurs et formes|رنگ اور شکلیں|रंग और शक्लें|rang aur shaklein
clothes & vehicles|Vêtements et véhicules|کپڑے اور گاڑیاں|कपड़े और गाड़ियाँ|kapray aur gaariyan
core words|Mots de base|بنیادی الفاظ|बुनियादी अल्फ़ाज़|bunyadi alfaaz
mom|maman|امی|अम्मी|ammi, mama
dad|papa|ابو|अब्बू|abbu, baba
mamma|maman|ماما|मामा|mama, ammi
baba|papa|بابا|बाबा|baba, abbu
sister|sœur|بہن|बहन|behan, behen
brother|frère|بھائی|भाई|bhai
grandma|grand-maman|دادی / نانی|दादी|dadi / nani
grandpa|grand-papa|دادا / نانا|दादा|dada / nana
aunt|tante|خالہ / پھوپھو|ख़ाला|khala / phuppo, chachi
uncle|oncle|چچا / ماموں|चचा|chacha / mamoo
friend|ami|دوست|दोस्त|dost
boy|garçon|لڑکا|लड़का|larka
girl|fille|لڑکی|लड़की|larki
baby|bébé|بچہ|बच्चा|bacha, baby
family|famille|خاندان|ख़ानदान|khandan
doctor|médecin|ڈاکٹر|डॉक्टर|doctor, daktar
dentist|dentiste|دانتوں کا ڈاکٹر|दाँतों का डॉक्टर|daanton ka doctor
police officer|policier|پولیس والا|पुलिस वाला|police wala
firefighter|pompier|فائر فائٹر|फ़ायर फ़ाइटर|fire fighter
emt|ambulancier|ایمبولینس والا|एम्बुलेंस वाला|ambulance wala
slp|orthophoniste|اسپیچ تھراپسٹ|स्पीच थेरेपिस्ट|speech therapist
ot|ergothérapeute|او ٹی|ओ टी|o t
pt|physiothérapeute|پی ٹی|पी टी|p t
teacher|enseignante|استانی / ٹیچر|उस्तानी|ustani / teacher
ea|aide-enseignante|مددگار ٹیچر|मददगार टीचर|madadgar teacher
principal|directrice|پرنسپل|प्रिंसिपल|principal
bus driver|chauffeur d'autobus|بس ڈرائیور|बस ड्राइवर|bus driver
hair dresser|coiffeuse|نائی|नाई|naai
home|maison|گھر|घर|ghar
bedroom|chambre|سونے کا کمرہ|सोने का कमरा|sone ka kamra
kitchen|cuisine|باورچی خانہ|बावर्ची ख़ाना|bawarchi khana, kitchen
upstairs|en haut|اوپر کی منزل|ऊपर की मंज़िल|upar ki manzil
downstairs|en bas|نیچے کی منزل|नीचे की मंज़िल|neeche ki manzil
backyard|cour|صحن|सहन|sehan
mosque|mosquée|مسجد|मस्जिद|masjid
movie theatre|cinéma|سنیما|सिनेमा|cinema
hospital|hôpital|ہسپتال|अस्पताल|haspatal, hospital
doctor's|chez le médecin|ڈاکٹر کے پاس|डॉक्टर के पास|doctor ke paas
mall|centre commercial|مال|मॉल|mall
store|magasin|دکان|दुकान|dukan
grocery store|épicerie|سودا سلف کی دکان|सौदा सलफ़ की दुकान|sauda salaf ki dukan, sauda dukan
restaurant|restaurant|ریسٹورنٹ|रेस्टोरेंट|restaurant
school|école|اسکول|स्कूल|school
classroom|classe|کلاس روم|क्लासरूम|classroom
office|bureau|دفتر|दफ़्तर|daftar
library|bibliothèque|لائبریری|लाइब्रेरी|library
gym|gymnase|جم|जिम|gym
outside|dehors|باہر|बाहर|bahar
park|parc|پارک|पार्क|park, baagh
park@verb|stationner|گاڑی کھڑی کرنا|गाड़ी खड़ी करना|gaari khari karna
playground|terrain de jeu|کھیل کا میدان|खेल का मैदान|khel ka maidan
pool|piscine|سوئمنگ پول|स्विमिंग पूल|pool
splash pad|jeux d'eau|پانی کے فوارے|पानी के फ़व्वारे|pani ke fawaray
day care|garderie|ڈے کیئر|डे केयर|daycare
garden|jardin|باغ|बाग़|baagh
farm|ferme|فارم|फ़ार्म|farm, khet
zoo|zoo|چڑیا گھر|चिड़ियाघर|chirya ghar
noodles|nouilles|نوڈلز|नूडल्स|noodles
pizza|pizza|پیزا|पीज़ा|pizza
soup|soupe|سوپ|सूप|soup
sandwich|sandwich|سینڈوچ|सैंडविच|sandwich
fries|frites|فرائز|फ़्राइज़|fries, chips
pasta|pâtes|پاستا|पास्ता|pasta
fish|poisson|مچھلی|मछली|machli
fish@sport|pêcher|مچھلی پکڑنا|मछली पकड़ना|machli pakarna
rice|riz|چاول|चावल|chawal
carrots|carottes|گاجر|गाजर|gajar
celery sticks|bâtonnets de céleri|سیلری|सेलरी|celery
cucumbers|concombres|کھیرا|खीरा|kheera
curry|cari|سالن|सालन|salan
yogurt|yogourt|دہی|दही|dahi
roti|roti|روٹی|रोटी|roti
chips|croustilles|چپس|चिप्स|chips
chips@food|frites|فرائز|फ़्राइज़|fries, chips
cake|gâteau|کیک|केक|cake
cookies|biscuits|بسکٹ|बिस्कुट|biscuit
granola bar|barre tendre|گرینولا بار|ग्रेनोला बार|granola bar
ice cream|crème glacée|آئس کریم|आइसक्रीम|ice cream
crackers|craquelins|کریکرز|क्रैकर्स|crackers
cheese|fromage|پنیر|पनीर|paneer
ketchup|ketchup|کیچپ|केचप|ketchup
cereal|céréales|سیریل|सीरियल|cereal
bread|pain|ڈبل روٹی|डबल रोटी|double roti
toast|rôtie|ٹوسٹ|टोस्ट|toast
eggs|œufs|انڈے|अंडे|anday, anda
pancakes|crêpes|پین کیک|पैनकेक|pancake
mango|mangue|آم|आम|aam
jam|confiture|جیم|जैम|jam
chocolate spread|tartinade au chocolat|چاکلیٹ اسپریڈ|चॉकलेट स्प्रेड|chocolate spread
water|eau|پانی|पानी|pani, paani
juice|jus|جوس|जूस|juice
milk|lait|دودھ|दूध|doodh
apple|pomme|سیب|सेब|saib, seb
grapes|raisins|انگور|अंगूर|angoor
orange|orange|مالٹا|माल्टा|malta, santra
orange@describe|orange|نارنجی|नारंगी|narangi
pear|poire|ناشپاتی|नाशपाती|nashpati
avocado|avocat|ایواکاڈو|एवोकाडो|avocado
honeydew|melon miel|خربوزہ|ख़रबूज़ा|kharbooza
strawberries|fraises|اسٹرابیری|स्ट्रॉबेरी|strawberry
banana|banane|کیلا|केला|kela
watermelon|melon d'eau|تربوز|तरबूज़|tarbooz
peaches|pêches|آڑو|आड़ू|aaru
choc milk|lait au chocolat|چاکلیٹ والا دودھ|चॉकलेट वाला दूध|chocolate wala doodh, chocolate doodh
blocks|blocs|بلاکس|ब्लॉक्स|blocks
building bricks|briques|جوڑنے والے بلاکس|जोड़ने वाले ब्लॉक्स|jornay walay blocks
puzzle|casse-tête|پزل|पज़ल|puzzle
game|jeu|کھیل|खेल|khel
puppet|marionnette|کٹھ پتلی|कठपुतली|kathputli
bubbles|bulles|بلبلے|बुलबुले|bulbulay
trains|trains|ریل گاڑیاں|रेलगाड़ियाँ|rail gaariyan, rail gaari
toy cars|petites autos|کھلونا گاڑیاں|खिलौना गाड़ियाँ|khilona gaariyan, khilona gaari
doll|poupée|گڑیا|गुड़िया|guriya
ball|ballon|گیند|गेंद|gend
book|livre|کتاب|किताब|kitab
colour|colorier|رنگ بھرنا|रंग भरना|rang bharna
colour@art|couleur|رنگ|रंग|rang
play dough|pâte à modeler|پلے ڈو|प्ले डो|play dough
paint|peindre|پینٹ کرنا|पेंट करना|paint karna
paint@tools|peinture|پینٹ|पेंट|paint
cut & paste|couper et coller|کاٹنا اور چپکانا|काटना और चिपकाना|kaatna aur chipkana, kaatna chipkana
walk|marcher|چلنا|चलना|chalna
hide and seek|cache-cache|چھپن چھپائی|छुपन छुपाई|chupan chupai
tag|jouer à la tag|پکڑن پکڑائی|पकड़न पकड़ाई|pakran pakrai
dancing|danser|ناچنا|नाचना|naachna
song|chanson|گانا|गाना|gana
abc song|chanson de l'alphabet|اے بی سی والا گانا|ए बी सी वाला गाना|abc wala gana, abc gana
tablet|tablette|ٹیبلٹ|टैबलेट|tablet
watch tv|regarder la télé|ٹی وی دیکھنا|टीवी देखना|tv dekhna
movie|film|فلم|फ़िल्म|film
table|table|میز|मेज़|mez
chair|chaise|کرسی|कुर्सी|kursi
crib|lit de bébé|بچے کا بستر|बच्चे का बिस्तर|bachay ka bistar
pillow cover|taie d'oreiller|تکیے کا غلاف|तकिये का ग़िलाफ़|takiye ka ghilaf, takiya ghilaf
hat|tuque|ٹوپی|टोपी|topi
cubbies|casiers|لاکر|लॉकर|locker
backpack|sac à dos|بستہ|बस्ता|basta, bag
recess|récréation|وقفہ|वक़्फ़ा|waqfa
snack|collation|ہلکا کھانا / اسنیک|हल्का खाना|halka khana / snack, halka khana
lunch|dîner|دوپہر کا کھانا|दोपहर का खाना|dopehar ka khana
water bottle|bouteille d'eau|پانی کی بوتل|पानी की बोतल|pani ki botal
sleeping mat|matelas de sieste|سونے کی چٹائی|सोने की चटाई|sone ki chatai
garbage|poubelle|کوڑا دان|कूड़ादान|koora daan
carpet|tapis|قالین|क़ालीन|qaleen
circle time|temps du cercle|سرکل ٹائم|सर्कल टाइम|circle time
play kitchen|cuisine jouet|کھلونا باورچی خانہ|खिलौना बावर्ची ख़ाना|khilona bawarchi khana, khilona kitchen
drama centre|coin théâtre|ڈرامے کی جگہ|ड्रामे की जगह|dramay ki jagah, drama
sand table|table à sable|ریت کی میز|रेत की मेज़|ret ki mez
water table|table à eau|پانی کی میز|पानी की मेज़|pani ki mez
bins / toys|bacs à jouets|کھلونوں کے ڈبے|खिलौनों के डिब्बे|khilonon ke dabbay, khilone
books / shelf|livres / étagère|کتابیں|किताबें|kitabein
numbers|chiffres|نمبر|नंबर|number, ginti
reading|lecture|پڑھائی|पढ़ाई|parhai
music|musique|موسیقی|मौसीक़ी|mausiqi, music
letters|lettres|حروف|हुरूफ़|huroof
art|arts plastiques|آرٹ|आर्ट|art
clean up|ranger|صفائی کرنا|सफ़ाई करना|safai karna
happy|content|خوش|ख़ुश|khush
sad|triste|اداس|उदास|udaas
angry|fâché|غصہ|ग़ुस्सा|ghussa
scared|peur|ڈر لگ رہا ہے|डर लग रहा है|dar lag raha hai
tired|fatigué|تھکن ہے|थकन है|thakan hai, thaka
excited|excité|پرجوش|पुरजोश|purjosh
surprised|surpris|حیران|हैरान|hairan
worried|inquiet|پریشان|परेशान|pareshan
confused|mêlé|الجھن ہے|उलझन है|uljhan hai
calm|calme|پرسکون|पुरसुकून|pursukoon
silly|drôle|شرارتی|शरारती|shararti
hungry|faim|بھوک لگی ہے|भूख लगी है|bhook lagi hai
thirsty|soif|پیاس لگی ہے|प्यास लगी है|pyaas lagi hai
hot|chaud|گرم|गर्म|garam
cold|froid|ٹھنڈا|ठंडा|thanda
sick|malade|بیمار|बीमार|beemar
hurt|blessé|چوٹ لگی ہے|चोट लगी है|chot lagi hai, dard
wet|mouillé|گیلا|गीला|geela
dry|sec|خشک|ख़ुश्क|khushk, sookha
dirty|sale|گندا|गंदा|ganda
clean|propre|صاف|साफ़|saaf
too loud|trop fort|بہت شور ہے|बहुत शोर है|bohat shor hai
yummy|délicieux|مزیدار|मज़ेदार|mazedar
yucky|dégoûtant|بدمزہ|बदमज़ा|badmaza
soft|doux|نرم|नर्म|naram
hard|dur|سخت|सख़्त|sakht
sticky|collant|چپچپا|चिपचिपा|chipchipa
heavy|lourd|بھاری|भारी|bhaari
light|léger|ہلکا|हल्का|halka
full|plein|بھرا ہوا|भरा हुआ|bhara hua
empty|vide|خالی|ख़ाली|khaali
new|nouveau|نیا|नया|naya
broken|brisé|ٹوٹا ہوا|टूटा हुआ|toota hua
hug|câlin|گلے لگانا|गले लगाना|galay lagana
tickle|chatouiller|گدگدی کرنا|गुदगुदी करना|gudgudi karna
quiet|silencieux|خاموش|ख़ामोश|khamosh
break|pause=j'ai besoin d'une pause|وقفہ=مجھے وقفہ چاہیے|मुझे वक़्फ़ा चाहिए|waqfa
break@descriptive|brisé|ٹوٹا ہوا|टूटा हुआ|toota hua
wait|attendre|انتظار کرو|इंतज़ार करो|intezar karo
my turn|mon tour|میری باری|मेरी बारी|meri baari
hello|bonjour|السلام علیکم|अस्सलामु अलैकुम|assalam o alaikum, salam
goodbye|au revoir|خدا حافظ|ख़ुदा हाफ़िज़|khuda hafiz
please|s'il te plaît|براہ مہربانی / پلیز|बराए मेहरबानी|meharbani / please
thank you|merci|شکریہ|शुक्रिया|shukriya
something else|autre chose|کچھ اور|कुछ और|kuch aur
head|tête|سر|सर|sar
hair|cheveux|بال|बाल|baal
eyes|yeux|آنکھیں|आँखें|aankhein, aankh
ears|oreilles|کان|कान|kaan
nose|nez|ناک|नाक|naak
mouth|bouche|منہ|मुँह|munh
teeth|dents|دانت|दाँत|daant
tongue|langue|زبان|ज़बान|zaban
neck|cou|گردن|गर्दन|gardan
tummy|ventre|پیٹ|पेट|pait, pet
back|dos|کمر|कमर|kamar
arm|bras|بازو|बाज़ू|bazu
hand|main|ہاتھ|हाथ|haath
fingers|doigts|انگلیاں|उँगलियाँ|ungliyan
leg|jambe|ٹانگ|टाँग|taang
knee|genou|گھٹنا|घुटना|ghutna
foot|pied|پاؤں|पाँव|paon
it hurts|ça fait mal|درد ہو رہا ہے|दर्द हो रहा है|dard ho raha hai
headache|mal de tête|سر میں درد|सर में दर्द|sar mein dard, sar dard
tummy ache|mal de ventre|پیٹ میں درد|पेट में दर्द|pait mein dard, pait dard
toothache|mal de dents|دانت میں درد|दाँत में दर्द|daant mein dard, daant dard
brush teeth|brosser les dents|دانت صاف کرنا|दाँत साफ़ करना|daant saaf karna
brush hair|brosser les cheveux|بال بنانا|बाल बनाना|baal banana
bath|bain|نہانا|नहाना|nahana
shower|douche|شاور|शॉवर|shower
wash hands|laver les mains|ہاتھ دھونا|हाथ धोना|haath dhona
get dressed|s'habiller|کپڑے پہننا|कपड़े पहनना|kapray pehnna
flush|tirer la chasse|فلش کرنا|फ़्लश करना|flush karna
diaper|couche|ڈائپر|डायपर|diaper
potty|petit pot|پوٹی|पॉटी|potty
toilet paper|papier de toilette|ٹوائلٹ پیپر|टॉयलेट पेपर|toilet paper
tissue|mouchoir|ٹشو|टिशू|tissue
soap|savon|صابن|साबुन|sabun
towel|serviette|تولیہ|तौलिया|toliya
toothbrush|brosse à dents|ٹوتھ برش|टूथब्रश|toothbrush
toothpaste|dentifrice|ٹوتھ پیسٹ|टूथपेस्ट|toothpaste
medicine|médicament|دوائی|दवाई|dawai
bandage|pansement|پٹی|पट्टी|patti
thermometer|thermomètre|تھرمامیٹر|थर्मामीटर|thermometer
cat|chat|بلی|बिल्ली|billi
dog|chien|کتا|कुत्ता|kutta
bird|oiseau|چڑیا / پرندہ|चिड़िया|chirya / parinda
rabbit|lapin|خرگوش|ख़रगोश|khargosh
hamster|hamster|ہیمسٹر|हैम्स्टर|hamster
mouse|souris|چوہا|चूहा|chooha
turtle|tortue|کچھوا|कछुआ|kachua
frog|grenouille|مینڈک|मेंढक|maindak
snake|serpent|سانپ|साँप|saanp
lizard|lézard|چھپکلی|छिपकली|chipkali
cow|vache|گائے|गाय|gaye, gai
horse|cheval|گھوڑا|घोड़ा|ghora
sheep|mouton|بھیڑ|भेड़|bher
goat|chèvre|بکری|बकरी|bakri
chicken|poulet|مرغی|मुर्ग़ी|murghi
rooster|coq|مرغا|मुर्ग़ा|murgha
duck|canard|بطخ|बत्तख़|batakh
donkey|âne|گدھا|गधा|gadha
camel|chameau|اونٹ|ऊँट|oont
turkey|dinde|ٹرکی|टर्की|turkey
goose|oie|ہنس|हंस|hans
lion|lion|شیر|शेर|sher
tiger|tigre|ٹائیگر|टाइगर|tiger, sher
elephant|éléphant|ہاتھی|हाथी|haathi
giraffe|girafe|زرافہ|ज़राफ़ा|zarafa
monkey|singe|بندر|बंदर|bandar
zebra|zèbre|زیبرا|ज़ेबरा|zebra
bear|ours|بھالو|भालू|bhalu, reech
panda|panda|پانڈا|पांडा|panda
kangaroo|kangourou|کینگرو|कंगारू|kangaroo
hippo|hippopotame|دریائی گھوڑا|दरियाई घोड़ा|daryai ghora
crocodile|crocodile|مگرمچھ|मगरमच्छ|magarmach
butterfly|papillon|تتلی|तितली|titli
bee|abeille|شہد کی مکھی|शहद की मक्खी|shehad ki makkhi, shehad ki makhi
ladybug|coccinelle|لیڈی بگ|लेडी बग|ladybug
spider|araignée|مکڑی|मकड़ी|makri
ant|fourmi|چیونٹی|चींटी|cheenti
dolphin|dauphin|ڈولفن|डॉल्फ़िन|dolphin
whale|baleine|وہیل مچھلی|व्हेल मछली|whale machli
shark|requin|شارک|शार्क|shark
octopus|pieuvre|آکٹوپس|ऑक्टोपस|octopus
penguin|pingouin|پینگوئن|पेंगुइन|penguin
dinosaur|dinosaure|ڈائنوسار|डायनासोर|dinosaur
red|rouge|لال|लाल|laal, surkh
yellow|jaune|پیلا|पीला|peela
green|vert|ہرا|हरा|hara, sabz
blue|bleu|نیلا|नीला|neela
purple|mauve|جامنی|जामुनी|jamni
pink|rose|گلابی|गुलाबी|gulabi
brown|brun|بھورا|भूरा|bhoora
black|noir|کالا|काला|kala
white|blanc|سفید|सफ़ेद|safaid
grey|gris|سرمئی|सुरमई|surmai
circle|cercle|دائرہ / گول|दायरा|daira / gol
square|carré|چوکور|चौकोर|chokor
triangle|triangle|تکون|तिकोन|tikon
rectangle|rectangle|مستطیل|मुस्ततील|mustateel
star|étoile|ستارہ|सितारा|sitara, tara
heart|cœur|دل|दिल|dil
oval|ovale|بیضوی|बैज़वी|baizvi
diamond|losange|ہیرا|हीरा|heera
1|1=un|1=ایک|एक|aik, ek
2|2=deux|2=دو|दो|do
3|3=trois|3=تین|तीन|teen
4|4=quatre|4=چار|चार|chaar
5|5=cinq|5=پانچ|पाँच|paanch
6|6=six|6=چھ|छह|chay, che
7|7=sept|7=سات|सात|saat
8|8=huit|8=آٹھ|आठ|aath
9|9=neuf|9=نو|नौ|nau
10|10=dix|10=دس|दस|das
shirt|chandail|قمیض|क़मीज़|qameez
pants|pantalon|پتلون|पतलून|patloon
pants@clothes|culotte|انڈرویئر|अंडरवियर|underwear
dress|robe|فراک|फ़्रॉक|frock
skirt|jupe|اسکرٹ|स्कर्ट|skirt
sweater|chandail chaud|سویٹر|स्वेटर|sweater
coat|manteau|کوٹ|कोट|coat
pyjamas|pyjama|رات کے کپڑے|रात के कपड़े|raat ke kapray
underwear|sous-vêtements|انڈرویئر|अंडरवियर|underwear
socks|bas|موزے|मोज़े|mozay
shoes|souliers|جوتے|जूते|jootay, jootey
boots|bottes|بوٹ|बूट|boot
mittens|mitaines|دستانے|दस्ताने|dastanay
scarf|foulard|مفلر|मफ़लर|muffler
glasses|lunettes|عینک|ऐनक|ainak
raincoat|imperméable|برساتی|बरसाती|barsati
swimsuit|maillot de bain|تیراکی کا لباس|तैराकी का लिबास|tairaki ka libas, swimsuit
umbrella|parapluie|چھتری|छतरी|chatri
sandals|sandales|سینڈل|सैंडल|sandal, chappal
car|auto|گاڑی|गाड़ी|gaari, gari
van|fourgonnette|وین|वैन|van
bus|autobus|بس|बस|bus
train|train|ریل گاڑی|रेलगाड़ी|rail gaari
plane|avion|ہوائی جہاز|हवाई जहाज़|hawai jahaz
plane@tools|rabot|رندہ|रंदा|randa
truck|camion|ٹرک|ट्रक|truck
boat|bateau|کشتی|कश्ती|kashti
bike|vélo|سائیکل|साइकिल|cycle
helicopter|hélicoptère|ہیلی کاپٹر|हेलीकॉप्टर|helicopter
fire truck|camion de pompiers|فائر ٹرک|फ़ायर ट्रक|fire truck
ambulance|ambulance|ایمبولینس|एम्बुलेंस|ambulance
police car|auto de police|پولیس کی گاڑی|पुलिस की गाड़ी|police ki gaari, police gaari
school bus|autobus scolaire|اسکول بس|स्कूल बस|school bus
garbage truck|camion à ordures|کوڑے والا ٹرک|कूड़े वाला ट्रक|kooray wala truck, koora truck
tractor|tracteur|ٹریکٹر|ट्रैक्टर|tractor
motorcycle|moto|موٹر سائیکل|मोटरसाइकिल|motorcycle
rocket|fusée|راکٹ|रॉकेट|rocket
stroller|poussette|اسٹرولر|स्ट्रोलर|stroller
car seat|siège d'auto|کار سیٹ|कार सीट|car seat
above|au-dessus|اوپر|ऊपर|upar
add|ajouter|جمع کرنا|जमा करना|jama karna
aeroplane|avion|ہوائی جہاز|हवाई जहाज़|hawai jahaz
after|après|بعد میں|बाद में|baad mein
afternoon|après-midi|دوپہر|दोपहर|dopehar
almond|amande|بادام|बादाम|badam
angry lady|fâchée|غصہ|ग़ुस्सा|ghussa
answer|réponse|جواب|जवाब|jawab
apple juice|jus de pomme|سیب کا جوس|सेब का जूस|saib ka juice, saib juice
autumn|automne|خزاں|ख़िज़ाँ|khizan
awake|réveillé|جاگا ہوا|जागा हुआ|jaga hua
away|loin|دور|दूर|door
balloon|ballon gonflable|غبارہ|ग़ुब्बारा|ghubbara
basket|panier|ٹوکری|टोकरी|tokri
beach|plage|ساحل|साहिल|sahil
bed time|heure du dodo|سونے کا وقت|सोने का वक़्त|sone ka waqt
before|avant|پہلے|पहले|pehle
behind|derrière|پیچھے|पीछे|peeche
bell|cloche|گھنٹی|घंटी|ghanti
below|en dessous|نیچے|नीचे|neeche
belt|ceinture|بیلٹ|बेल्ट|belt
between|entre|درمیان میں|दरमियान में|darmiyan
bicycle|vélo|سائیکل|साइकिल|cycle
birthday cake|gâteau d'anniversaire|سالگرہ کا کیک|सालगिरह का केक|salgirah ka cake, salgirah cake
birthday card|carte d'anniversaire|سالگرہ کا کارڈ|सालगिरह का कार्ड|salgirah ka card, salgirah card
biscuits|biscuits|بسکٹ|बिस्कुट|biscuit
bite|mordre|کاٹنا|काटना|kaatna
blanket|couverture|کمبل|कंबल|kambal
blow|souffler|پھونک مارنا|फूँक मारना|phoonk marna
bone|os|ہڈی|हड्डी|haddi
both|les deux|دونوں|दोनों|dono
bowl|bol|پیالہ|प्याला|pyala
box|boîte|ڈبہ|डिब्बा|dabba
breakfast|déjeuner|ناشتہ|नाश्ता|nashta
bring|apporter|لانا|लाना|lana
broccoli|brocoli|بروکلی|ब्रोकली|broccoli
bucket|seau|بالٹی|बाल्टी|balti
build|construire|بنانا|बनाना|banana
busy|occupé|مصروف|मसरूफ़|masroof
butter|beurre|مکھن|मक्खन|makhan
button|bouton|بٹن|बटन|button
cabbage|chou|بند گوبھی|बंद गोभी|band gobhi
calendar|calendrier|کیلنڈر|कैलेंडर|calendar
camera|appareil photo|کیمرہ|कैमरा|camera
candle|bougie|موم بتی|मोमबत्ती|mombatti
carrot|carotte|گاجر|गाजर|gajar
carry|porter|اٹھانا|उठाना|uthana
castle|château|قلعہ|क़िला|qila
catch|attraper|پکڑنا|पकड़ना|pakarna
cauliflower|chou-fleur|گوبھی|गोभी|gobhi
celebrate|fêter|جشن منانا|जश्न मनाना|jashan manana
change|changer|بدلنا|बदलना|badalna
change clothes|changer de vêtements|کپڑے بدلنا|कपड़े बदलना|kapray badalna
change nappy|changer la couche|ڈائپر بدلنا|डायपर बदलना|diaper badalna
chapatti|chapati|چپاتی|चपाती|chapati, roti
cherry|cerise|چیری|चेरी|cherry
chew|mâcher|چبانا|चबाना|chabana
chocolate|chocolat|چاکلیٹ|चॉकलेट|chocolate
clap hands|taper des mains|تالی بجانا|ताली बजाना|taali bajana
class room|classe|کلاس روم|क्लासरूम|classroom
clock|horloge|گھڑی|घड़ी|ghari
closed|fermé|بند|बंद|band
cloudy|nuageux|بادل|बादल|badal
coconut|noix de coco|ناریل|नारियल|nariyal
coffee|café|کافی|कॉफ़ी|coffee
comb|peigne|کنگھی|कंघी|kanghi
computer|ordinateur|کمپیوٹر|कंप्यूटर|computer
cook|cuisiner|پکانا|पकाना|pakana
corner cabinet|armoire de coin|کونے کی الماری|कोने की अलमारी|konay ki almari
count|compter|گننا|गिनना|ginna
crawl|ramper|رینگنا|रेंगना|reengna
crayon|crayon de cire|کریان|क्रेयॉन|crayon
cream|crème|کریم|क्रीम|cream, malai
cucumber|concombre|کھیرا|खीरा|kheera
cupboard|armoire|الماری|अलमारी|almari
curtains|rideaux|پردے|परदे|parday
cushion|coussin|کشن|कुशन|cushion
cut|couper|کاٹنا|काटना|kaatna
cut@healthcare|coupure|زخم|ज़ख़्म|zakham
dance|danser|ناچنا|नाचना|naachna
dates|dattes|کھجور|खजूर|khajoor
daughter|fille|بیٹی|बेटी|beti
day|jour|دن|दिन|din
deer|cerf|ہرن|हिरन|hiran
desk|pupitre|ڈیسک|डेस्क|desk
dessert|dessert|میٹھا|मीठा|meetha
dig|creuser|کھودنا|खोदना|khodna
dinner|souper|رات کا کھانا|रात का खाना|raat ka khana
door|porte|دروازہ|दरवाज़ा|darwaza
doughnut|beigne|ڈونٹ|डोनट|donut
draw|dessiner|تصویر بنانا|तस्वीर बनाना|tasveer banana
dream|rêver|خواب دیکھنا|ख़्वाब देखना|khwab dekhna
drum|tambour|ڈھول|ढोल|dhol
ear|oreille|کان|कान|kaan
egg|œuf|انڈا|अंडा|anda
eight|huit|آٹھ|आठ|aath
eleven|onze|گیارہ|ग्यारह|gyarah
enough|assez|کافی ہے|काफ़ी है|kaafi hai
exercise|exercice|ورزش|वर्ज़िश|warzish
eye|œil|آنکھ|आँख|aankh
fall over|tomber|گر جانا|गिर जाना|gir jana, girna
favourite|préféré|سب سے پسندیدہ|सबसे पसंदीदा|sab se pasandeeda
feather|plume|پر|पर|par
feet|pieds|پاؤں|पाँव|paon
finger|doigt|انگلی|उँगली|ungli
fire|feu|آگ|आग|aag
fire engine|camion de pompiers|فائر ٹرک|फ़ायर ट्रक|fire truck
first|premier|پہلا|पहला|pehla
five|cinq|پانچ|पाँच|paanch
floor|plancher|فرش|फ़र्श|farsh
flower|fleur|پھول|फूल|phool
fly|mouche|مکھی|मक्खी|makkhi
football|soccer|فٹ بال|फ़ुटबॉल|football
fork|fourchette|کانٹا|काँटा|kaanta
four|quatre|چار|चार|chaar
fox|renard|لومڑی|लोमड़ी|lomri
fridge|frigo|فریج|फ़्रिज|fridge
fruit|fruit|پھل|फल|phal
garlic|ail|لہسن|लहसुन|lehsan
get up|se lever|اٹھنا|उठना|uthna
give|donner|دینا|देना|dena, do
glass|verre|گلاس|गिलास|glass
gloves|gants|دستانے|दस्ताने|dastanay
glue|colle|گوند|गोंद|gond
go outside|aller dehors|باہر جانا|बाहर जाना|bahar jana
grandfather|grand-père|دادا / نانا|दादा|dada / nana
grandmother|grand-mère|دادی / نانی|दादी|dadi / nani
grass|gazon|گھاس|घास|ghaas
guitar|guitare|گٹار|गिटार|guitar
haircut|coupe de cheveux|بال کٹوانا|बाल कटवाना|baal katwana
half|moitié|آدھا|आधा|aadha
hamburger|hamburger|برگر|बर्गर|burger
hammer|marteau|ہتھوڑا|हथौड़ा|hathora
happy lady|contente|خوش|ख़ुश|khush
happy man|content|خوش|ख़ुश|khush
healthy|en santé|صحت مند|सेहतमंद|sehatmand
high|haut|اونچا|ऊँचा|ooncha
hold hands|se tenir la main|ہاتھ پکڑنا|हाथ पकड़ना|haath pakarna
honey|miel|شہد|शहद|shehad
hot dog|hot-dog|ہاٹ ڈاگ|हॉट डॉग|hot dog
house|maison|گھر|घर|ghar
how|comment|کیسے|कैसे|kaise
how many|combien|کتنے|कितने|kitne
husband|mari|شوہر|शौहर|shohar
jacket|veste|جیکٹ|जैकेट|jacket
jeans|jeans|جینز|जींस|jeans
jump|sauter|کودنا|कूदना|koodna
kebab|kebab|کباب|कबाब|kabab
key|clé|چابی|चाबी|chaabi
kick ball|botter le ballon|گیند کو لات مارنا|गेंद को लात मारना|gend ko laat marna, laat marna
kite|cerf-volant|پتنگ|पतंग|patang
kiwi|kiwi|کیوی|कीवी|kiwi
knife|couteau|چھری|छुरी|churi
knock|frapper|کھٹکھٹانا|खटखटाना|khatkhatana
lamb|agneau|میمنا|मेमना|memna
lamb@food|agneau|دنبے کا گوشت|दुम्बे का गोश्त|dumbay ka gosht
lamp|lampe|لیمپ|लैंप|lamp
large|grand|بڑا|बड़ा|bara
last|dernier|آخری|आख़िरी|aakhri
leaf|feuille|پتا|पत्ता|patta
left|gauche|بائیں|बाएँ|baayen
lemon|citron|لیموں|नींबू|leemu, nimbu
lentils|lentilles|دال|दाल|daal
letter|lettre|خط|ख़त|khat
lift|ascenseur|لفٹ|लिफ़्ट|lift
lips|lèvres|ہونٹ|होंठ|hont
long|long|لمبا|लंबा|lamba
look|regarder|دیکھنا|देखना|dekhna
lost|perdu|کھو گیا|खो गया|kho gaya
loud|fort|اونچی آواز|ऊँची आवाज़|oonchi awaz
lunch time|heure du dîner|دوپہر کے کھانے کا وقت|दोपहर के खाने का वक़्त|dopehar ke khanay ka waqt, lunch
make the bed|faire le lit|بستر ٹھیک کرنا|बिस्तर ठीक करना|bistar theek karna
meat|viande|گوشت|गोश्त|gosht
melon|melon|خربوزہ|ख़रबूज़ा|kharbooza
milkshake|lait frappé|ملک شیک|मिल्कशेक|milkshake
mirror|miroir|آئینہ|आईना|aaina, sheesha
money|argent|پیسے|पैसे|paisay
monster|monstre|بھوت|भूत|bhoot
moon|lune|چاند|चाँद|chaand
morning|matin|صبح|सुबह|subah
mountains|montagnes|پہاڑ|पहाड़|pahar
move|bouger|ہلنا|हिलना|hilna
mug|tasse|مگ|मग|mug
mushroom|champignon|کھمبی / مشروم|खुंबी|khumbi / mushroom
nappy|couche|ڈائپر|डायपर|diaper
need toilet|besoin d'aller aux toilettes|باتھ روم جانا ہے|बाथरूम जाना है|bathroom jana hai
nest|nid|گھونسلا|घोंसला|ghonsla
next|prochain|اگلا|अगला|agla
night|nuit|رات|रात|raat
nine|neuf|نو|नौ|nau
now|maintenant|ابھی|अभी|abhi
nurse|infirmière|نرس|नर्स|nurse
nuts|noix|میوے|मेवे|maiway
one|un|ایک|एक|aik, ek
onion|oignon|پیاز|प्याज़|pyaz
orange juice|jus d'orange|مالٹے کا جوس|माल्टे का जूस|maltay ka juice, malta juice
over|par-dessus|اوپر سے|ऊपर से|upar se
owl|hibou|الو|उल्लू|ullu
paper|papier|کاغذ|काग़ज़|kaghaz
parents|parents|والدین|वालिदैन|walidain, maa baap
parrot|perroquet|طوطا|तोता|tota
peach|pêche|آڑو|आड़ू|aaru
peas|pois|مٹر|मटर|matar
pen|stylo|قلم|क़लम|qalam
pencil|crayon|پنسل|पेंसिल|pencil
pepper|poivron|شملہ مرچ|शिमला मिर्च|shimla mirch
picnic|pique-nique|پکنک|पिकनिक|picnic
picture|image|تصویر|तस्वीर|tasveer
pineapple|ananas|انناس|अनानास|ananas
plant|plante|پودا|पौधा|poda
plant@verb|planter|پودا لگانا|पौधा लगाना|poda lagana
plate|assiette|پلیٹ|प्लेट|plate
play area|aire de jeu|کھیلنے کی جگہ|खेलने की जगह|khelne ki jagah
plum|prune|آلو بخارا|आलू बुख़ारा|aaloo bukhara
pocket|poche|جیب|जेब|jeb
point|pointer|اشارہ کرنا|इशारा करना|ishara karna
police|police|پولیس|पुलिस|police
potato|pomme de terre|آلو|आलू|aaloo
pour|verser|ڈالنا|डालना|daalna
pray|prier|نماز پڑھنا / دعا کرنا|नमाज़ पढ़ना|namaz parhna / dua karna
prayer|prière|نماز / دعا|नमाज़|namaz / dua
present|cadeau|تحفہ|तोहफ़ा|tohfa
pretty|joli|خوبصورت|ख़ूबसूरत|khoobsurat
pull|tirer|کھینچنا|खींचना|kheenchna
pumpkin|citrouille|کدو|कद्दू|kaddu
purse|porte-monnaie|بٹوا|बटुआ|batwa
push|pousser|دھکا دینا|धक्का देना|dhakka dena
put away|ranger|سنبھال کر رکھنا|संभाल कर रखना|sambhaal kar rakhna
put on coat|mettre le manteau|کوٹ پہننا|कोट पहनना|coat pehnna
rain|pluie|بارش|बारिश|barish
rainbow|arc-en-ciel|قوس قزح|क़ौस-ए-क़ुज़ह|qaus e qaza
raisin|raisin sec|کشمش|किशमिश|kishmish
read book|lire un livre|کتاب پڑھنا|किताब पढ़ना|kitab parhna
ready|prêt|تیار|तैयार|tayyar
relax|relaxer|آرام کرنا|आराम करना|aaram karna
rest|se reposer|آرام کرنا|आराम करना|aaram karna
right|droite|دائیں|दाएँ|daayen
ring|bague|انگوٹھی|अँगूठी|angoothi
road|rue|سڑک|सड़क|sarak
room|chambre|کمرہ|कमरा|kamra
rose|rose|گلاب|गुलाब|gulab
rug|tapis|قالین|क़ालीन|qaleen
run|courir|دوڑنا|दौड़ना|daurna, bhaagna
sad lady|triste|اداس|उदास|udaas
sad man|triste|اداس|उदास|udaas
salad|salade|سلاد|सलाद|salad
salt|sel|نمک|नमक|namak
sand pit|carré de sable|ریت کا گڑھا|रेत का गड्ढा|ret ka garha
sausages|saucisses|ساسیج|सॉसेज|sausage
scary|effrayant|ڈراؤنا|डरावना|daraona
school bag|sac d'école|بستہ|बस्ता|basta
scissors|ciseaux|قینچی|क़ैंची|qainchi
seeds|graines|بیج|बीज|beej
seven|sept|سات|सात|saat
shampoo|shampooing|شیمپو|शैम्पू|shampoo
shapes|formes|شکلیں|शक्लें|shaklein
share|partager|بانٹنا|बाँटना|baantna
shop|magasin|دکان|दुकान|dukan
short|court|چھوٹا|छोटा|chota
shorts|shorts|نیکر|नेकर|nikkar
shoulder|épaule|کندھا|कंधा|kandha
shout|crier|چلانا|चिल्लाना|chillana
show me|montre-moi|مجھے دکھاؤ|मुझे दिखाओ|mujhe dikhao
silence|silence|خاموشی|ख़ामोशी|khamoshi
sing|chanter|گانا|गाना|gaana
sit|s'asseoir|بیٹھنا|बैठना|baithna
six|six|چھ|छह|chay, che
skin|peau|جلد|जिल्द|jild
slide|glissade|سلائیڈ|स्लाइड|slide
slide@verb|glisser|پھسلنا|फिसलना|phisalna
slippers|pantoufles|چپل|चप्पल|chappal
smile|sourire|مسکرانا|मुस्कुराना|muskurana
snow|neige|برف|बर्फ़|barf
some|un peu|تھوڑا سا|थोड़ा सा|thora sa
son|fils|بیٹا|बेटा|beta
spaghetti|spaghetti|اسپیگیٹی|स्पेगेटी|spaghetti
spicy|épicé|مرچ والا|मिर्च वाला|mirch wala
spill|renverser|گرانا|गिराना|girana
spin|tourner|گھومنا|घूमना|ghoomna
spinach|épinards|پالک|पालक|palak
spoon|cuillère|چمچ|चम्मच|chamach
spring|printemps|بہار|बहार|bahar
squirrel|écureuil|گلہری|गिलहरी|gilehri
stairs|escalier|سیڑھیاں|सीढ़ियाँ|seerhiyan
stand|debout|کھڑے ہونا|खड़े होना|kharay hona
stickers|autocollants|اسٹیکر|स्टिकर|sticker
stomach|ventre|پیٹ|पेट|pait
stomach ache|mal de ventre|پیٹ میں درد|पेट में दर्द|pait mein dard, pait dard
straw|paille|اسٹرا|स्ट्रॉ|straw
strawberry|fraise|اسٹرابیری|स्ट्रॉबेरी|strawberry
summer|été|گرمیاں|गर्मियाँ|garmiyan
sun|soleil|سورج|सूरज|sooraj
swim|nager|تیرنا|तैरना|tairna
swing|balançoire|جھولا|झूला|jhoola
t-shirt|t-shirt|ٹی شرٹ|टी-शर्ट|t shirt
take|prendre|لینا|लेना|lena
talk|parler|بات کرنا|बात करना|baat karna
tall|grand|لمبا|लंबा|lamba
taxi|taxi|ٹیکسی|टैक्सी|taxi
tea|thé|چائے|चाय|chai
tea time|heure du thé|چائے کا وقت|चाय का वक़्त|chai ka waqt
teddy bear|ourson|ٹیڈی بیئر|टेडी बेयर|teddy bear, bhalu
telephone|téléphone|فون|फ़ोन|phone
ten|dix|دس|दस|das
three|trois|تین|तीन|teen
throat|gorge|گلا|गला|gala
through|à travers|بیچ میں سے|बीच में से|beech mein se
throw away|jeter|پھینکنا|फेंकना|phenkna
thumb|pouce|انگوٹھا|अँगूठा|angootha
tidy up|ranger|صفائی کرنا|सफ़ाई करना|safai karna
tissues|mouchoirs|ٹشو|टिशू|tissue
today|aujourd'hui|آج|आज|aaj
toilet|toilette|ٹوائلٹ|टॉयलेट|toilet
tomato|tomate|ٹماٹر|टमाटर|tamatar
tomorrow|demain|کل (آنے والا)=کل|कल|kal
tooth|dent|دانت|दाँत|daant
touch|toucher|چھونا|छूना|choona
toy box|coffre à jouets|کھلونوں کا ڈبہ|खिलौनों का डिब्बा|khilonon ka dabba, khilona dabba
toy car|petite auto|کھلونا گاڑی|खिलौना गाड़ी|khilona gaari
toys|jouets|کھلونے|खिलौने|khilonay
trampoline|trampoline|ٹرامپولین|ट्रैम्पोलिन|trampoline
tree|arbre|درخت|दरख़्त|darakht
trousers|pantalon|پتلون|पतलून|patloon
turn off|éteindre|بند کرنا|बंद करना|band karna
turn on|allumer|چلانا|चलाना|chalana
two|deux|دو|दो|do
under|sous|نیچے|नीचे|neeche
vegetables|légumes|سبزیاں|सब्ज़ियाँ|sabzi
visit|visiter|ملنے جانا|मिलने जाना|milne jana, milna
vomit|vomir|الٹی|उल्टी|ulti
wake up|se réveiller|جاگنا|जागना|jaagna
wall|mur|دیوار|दीवार|deewar
wash clothes|laver les vêtements|کپڑے دھونا|कपड़े धोना|kapray dhona
wash face|laver le visage|منہ دھونا|मुँह धोना|munh dhona
week|semaine|ہفتہ|हफ़्ता|hafta
weekend|fin de semaine|ویک اینڈ|वीकेंड|weekend
what|quoi|کیا|क्या|kya
wheelchair|fauteuil roulant|وہیل چیئر|व्हीलचेयर|wheelchair
when|quand|کب|कब|kab
where|où|کہاں|कहाँ|kahan
which|lequel|کون سا|कौन सा|kaun sa
whisper|chuchoter|سرگوشی|सरगोशी|sargoshi
who|qui|کون|कौन|kaun
why|pourquoi|کیوں|क्यों|kyun
wife|épouse|بیوی|बीवी|biwi
window|fenêtre|کھڑکی|खिड़की|khirki
winter|hiver|سردیاں|सर्दियाँ|sardiyan
wolf|loup|بھیڑیا|भेड़िया|bheriya
world|monde|دنیا|दुनिया|dunya
write|écrire|لکھنا|लिखना|likhna
yawn|bâiller|جمائی|जमाई|jamai
yesterday|hier|کل (گزرا ہوا)=کل|कल|kal
young|jeune|چھوٹی عمر|छोटी उम्र|choti umar
allah|Allah|اللہ|अल्लाह|Allah
muhammad saw|Muhammad SAW=Mouhammad, sallallahou alayhi wa sallam|محمد ﷺ=محمد صلی اللہ علیہ وسلم|मुहम्मद सल्लल्लाहु अलैहि वसल्लम|Muhammad SAW, muhammad
kalima|Chahada=La ilaha illallah, Mouhammadour rassouloullah|کلمہ=لا الہ الا اللہ محمد رسول اللہ|ला इलाहा इल्लल्लाह, मुहम्मदुर रसूलुल्लाह|Kalma, kalima, shahada
dua before sleeping|Doua avant de dormir|سونے کی دعا|सोने की दुआ|Sone ki dua
dua waking up|Doua au réveil|جاگنے کی دعا|जागने की दुआ|Jaagne ki dua
dua entering washroom|Doua en entrant aux toilettes|واش روم جانے کی دعا|वॉशरूम जाने की दुआ|Washroom jaane ki dua
dua leaving washroom|Doua en sortant des toilettes|واش روم سے نکلنے کی دعا|वॉशरूम से निकलने की दुआ|Washroom se nikalne ki dua
dua getting dressed|Doua en s’habillant|کپڑے پہننے کی دعا|कपड़े पहनने की दुआ|Kapray pehnne ki dua
dua new clothes|Doua pour un vêtement neuf|نئے کپڑوں کی دعا|नए कपड़ों की दुआ|Naye kapron ki dua
dua before eating|Doua avant de manger|کھانے سے پہلے کی دعا|खाने से पहले की दुआ|Khane se pehle ki dua
dua after eating|Doua après avoir mangé|کھانے کے بعد کی دعا|खाने के बाद की दुआ|Khane ke baad ki dua
dua leaving home|Doua en sortant de la maison|گھر سے نکلنے کی دعا|घर से निकलने की दुआ|Ghar se nikalne ki dua
dua entering home|Doua en entrant à la maison|گھر آنے کی دعا|घर आने की दुआ|Ghar aane ki dua
dua entering mosque|Doua en entrant à la mosquée|مسجد میں جانے کی دعا|मस्जिद में जाने की दुआ|Masjid mein jaane ki dua
dua leaving mosque|Doua en sortant de la mosquée|مسجد سے نکلنے کی دعا|मस्जिद से निकलने की दुआ|Masjid se nikalne ki dua
dua for travel|Doua du voyage|سفر کی دعا|सफ़र की दुआ|Safar ki dua
dua looking in mirror|Doua devant le miroir|آئینہ دیکھنے کی دعا|आईना देखने की दुआ|Aaina dekhne ki dua
`;
// Said in Arabic whatever language is showing, when the device has an Arabic voice: [Arabic, spelling for an English voice when it has none]
const ARABIC = {
  allah: ['الله', 'Allah'],
  'muhammad saw': ['محمد صلى الله عليه وسلم', 'Muhammad, sallallahu alayhi wa sallam'],
  kalima: ['لا إله إلا الله، محمد رسول الله', 'La ilaha illallah, Muhammadur rasulullah'],
  // each dua is worded as in the source named beside it
  'dua before sleeping': ['اللَّهُمَّ بِاسْمِكَ أَمُوتُ وَأَحْيَا', 'Allahumma bismika amootu wa ahya'], // Bukhari 6314
  'dua waking up': ['الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', 'Alhamdu lillahil-lathee ahyana baada ma amatana wa ilayhin-nushoor'], // Bukhari 6314
  'dua entering washroom': ['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ', 'Allahumma innee aoothu bika minal khubuthi wal khabaa-ith'], // Bukhari 142
  'dua leaving washroom': ['غُفْرَانَكَ', 'Ghufraanak'], // Abu Dawud 30
  'dua getting dressed': ['الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ', 'Alhamdu lillahil-lathee kasaanee haatha wa razaqaneehi min ghayri hawlin minnee wa la quwwah'], // a printed dua book, as in Abu Dawud 4023 without 'ath-thawb'
  'dua new clothes': ['اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ كَسَوْتَنِيهِ أَسْأَلُكَ مِنْ خَيْرِهِ وَخَيْرِ مَا صُنِعَ لَهُ وَأَعُوذُ بِكَ مِنْ شَرِّهِ وَشَرِّ مَا صُنِعَ لَهُ', 'Allahumma lakal hamdu anta kasawtaneeh, as-aluka min khayrihi wa khayri ma sunia lah, wa aoothu bika min sharrihi wa sharri ma sunia lah'], // Abu Dawud 4020
  'dua before eating': ['بِسْمِ اللَّهِ', 'Bismillah'], // Tirmidhi 1858
  'dua after eating': ['الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مِنَ الْمُسْلِمِينَ', 'Alhamdu lillahil-lathee at-amanaa wa saqaanaa wa ja-alanaa minal muslimeen'], // a printed dua book (Al-Hisn al-Haseen)
  'dua leaving home': ['بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 'Bismillah, tawakkaltu alallah, la hawla wa la quwwata illa billah'], // Abu Dawud 5095
  'dua entering home': ['اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ الْمَوْلَجِ وَخَيْرَ الْمَخْرَجِ بِسْمِ اللَّهِ وَلَجْنَا وَبِسْمِ اللَّهِ خَرَجْنَا وَعَلَى اللَّهِ رَبِّنَا تَوَكَّلْنَا', 'Allahumma innee as-aluka khayral mawlaji wa khayral makhraj, bismillahi walajna, wa bismillahi kharajna, wa alallahi rabbina tawakkalna'], // a printed dua book, as in Abu Dawud 5096
  'dua entering mosque': ['اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ', 'Allahummaf-tah lee abwaaba rahmatik'], // Muslim 713
  'dua leaving mosque': ['اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ', 'Allahumma innee as-aluka min fadlik'], // Muslim 713
  'dua for travel': ['سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ', 'Subhaanal-lathee sakhkhara lana haatha wa ma kunna lahu muqrineen, wa inna ila rabbina lamunqaliboon'], // Muslim 1342, Quran 43:13-14
  'dua looking in mirror': ['اللَّهُمَّ أَنْتَ حَسَّنْتَ خَلْقِي فَحَسِّنْ خُلُقِي', 'Allahumma anta hassanta khalqee fahassin khuluqee'], // a printed dua book (Al-Hisn al-Haseen)
};
