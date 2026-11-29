// תוכנית לימוד: אנגלית מדוברת דרך עברית
export default {
  code: 'en', name: 'אנגלית', native: 'English', flag: 'EN', tts: 'en-US', asr: 'en-US', dir: 'ltr',
  tagline: 'אנגלית מדוברת לשיחות אמיתיות',
  pronLabel: 'תעתיק',
  alphabetTitle: 'האותיות והצלילים באנגלית',
  alphabetIntro: '26 אותיות ועוד צירופים חשובים. לכל אות יש שם (A נקראת אֵיי) וגם צליל במילים (A ב-apple נשמעת אֶ). באנגלית הכתיב לא תמיד כמו ההגייה – לכן ליד כל מילה יש תעתיק.',
  alphabet: [
    ['A a','אֵיי · במילים לרוב אֶ או אֵיי','apple','תפוח','אֶפֶּל'],['B b','בִּי · ב','ball','כדור','בּוֹל'],['C c','סִי · ק (cat) או ס (city)','cat','חתול','קֶט'],
    ['D d','דִי · ד','dog','כלב','דוֹג'],['E e','אִי · אֶ או אִי','egg','ביצה','אֶג'],['F f','אֶף · פ','fish','דג','פִישׁ'],
    ['G g','גִ\'י · ג (go) או ג\' (gym)','good','טוב','גוּד'],['H h','אֵייץ\' · ה','house','בית','הַאוּס'],['I i','אַיי · אִ או אַיי','in','בתוך','אִין'],
    ['J j','גֵ\'יי · ג\'','job','עבודה','גְ\'וֹבּ'],['K k','קֵיי · ק','key','מפתח','קִי'],['L l','אֶל · ל','love','אהבה','לַאב'],
    ['M m','אֶם · מ','milk','חלב','מִילְק'],['N n','אֶן · נ','name','שם','נֵיים'],['O o','אוֹאוּ · אוֹ או אָ','orange','תפוז','אוֹרֶנְג\''],
    ['P p','פִּי · פּ','pen','עט','פֶּן'],['Q q','קְיוּ · קְוו (תמיד עם u)','queen','מלכה','קְוִוין'],['R r','אַר · ר אנגלית, בלי גלגול','red','אדום','רֶד'],
    ['S s','אֶס · ס','sun','שמש','סַאן'],['T t','טִי · ט','table','שולחן','טֵייבֶּל'],['U u','יוּ · אַ (up) או יוּ (use)','up','למעלה','אַפּ'],
    ['V v','וִוי · ו (שיניים על השפה)','very','מאוד','וֶרִי'],['W w','דַאבֶּל-יוּ · וּו מהירה (שפתיים עגולות)','water','מים','ווֹטֶר'],['X x','אֶקְס · קס','box','קופסה','בּוֹקְס'],
    ['Y y','וַואי · י','yes','כן','יֶס'],['Z z','זִי · ז','zoo','גן חיות','זוּ'],
    ['th','ת\' – לשון בין השיניים, בלי קול','think','לחשוב','תִ\'ינְק'],['th','ד\' – לשון בין השיניים, עם קול','this','זה','דִ\'יס'],
    ['sh','ש','shop','חנות','שׁוֹפּ'],['ch','צ\'','chair','כיסא','צֶ\'ר'],['ee','אִי ארוכה','see','לראות','סִי'],
    ['oo','אוּ ארוכה','food','אוכל','פוּד'],['ng','נ אפית, בלי ג ברורה בסוף','sing','לשיר','סִינְג']
  ],
  units: [
    {
      id: 1, title: 'שלום והיכרות', level: 'A1', desc: 'ברכות, היכרות ושיחת חולין',
      grammar: { title: 'to be: am / is / are', body: 'I am (I\'m), you are (you\'re), he/she/it is (he\'s), we are, they are. בשאלה מקדימים את הפועל: Are you from Israel? Is she your sister?' },
      words: `hello | הֶלוֹ | שלום | Hello, how are you? | שלום, מה שלומך?
hi | הַאי | היי | Hi, I'm David. | היי, אני דוד.
good morning | גוּד מוֹרְנִינְג | בוקר טוב | Good morning, everyone! | בוקר טוב לכולם!
good afternoon | גוּד אַפְטֶרְנוּן | צהריים טובים | Good afternoon, sir. | צהריים טובים, אדוני.
good evening | גוּד אִיבְנִינְג | ערב טוב | Good evening and welcome. | ערב טוב וברוכים הבאים.
good night | גוּד נַייט | לילה טוב | Good night, sleep well. | לילה טוב, תישן טוב.
goodbye | גוּדְבַּאי | להתראות | Goodbye, see you soon. | להתראות, נתראה בקרוב.
bye | בַּאי | ביי | Bye! Take care. | ביי! שמור על עצמך.
see you later | סִי יוּ לֵייטֶר | נתראה אחר כך | See you later, guys. | נתראה אחר כך, חבר׳ה.
thank you | תֶ'נְק יוּ | תודה | Thank you very much. | תודה רבה.
thanks | תֶ'נְקְס | תודה (לא רשמי) | Thanks a lot! | תודה רבה!
you're welcome | יוֹר וֶלְקַם | בבקשה (בתגובה לתודה) | Thanks! — You're welcome. | תודה! — בבקשה.
please | פְּלִיז | בבקשה (בבקשה ממך) | Coffee, please. | קפה, בבקשה.
sorry | סוֹרִי | סליחה (התנצלות) | Sorry, I'm late. | סליחה שאיחרתי.
excuse me | אֶקְסְקְיוּז מִי | סליחה (פנייה) | Excuse me, where is the bus stop? | סליחה, איפה תחנת האוטובוס?
yes | יֶס | כן | Yes, of course. | כן, בטח.
no | נוֹאוּ | לא | No, thank you. | לא, תודה.
how are you? | הַאוּ אָר יוּ | מה שלומך? | Hi Sam, how are you? | היי סאם, מה שלומך?
I'm fine | אַיים פַיין | אני בסדר | I'm fine, thanks. And you? | אני בסדר, תודה. ואתה?
what's your name? | ווֹטְס יוֹר נֵיים | איך קוראים לך? | Hi, what's your name? | היי, איך קוראים לך?
my name is | מַאי נֵיים אִיז | קוראים לי | My name is Sarah. | קוראים לי שרה.
nice to meet you | נַייס טוּ מִיט יוּ | נעים להכיר | Nice to meet you, Sarah. | נעים להכיר, שרה.
where are you from? | ווֶר אָר יוּ פְרוֹם | מאיפה אתה? | Where are you from? — I'm from Israel. | מאיפה אתה? — אני מישראל.
I'm from | אַיים פְרוֹם | אני מ... | I'm from Jerusalem. | אני מירושלים.
how's it going? | הַאוּז אִיט גוֹאִינְג | מה נשמע? | Hey, how's it going? | היי, מה נשמע?
not bad | נוֹט בֶּד | לא רע | Not bad, thanks. | לא רע, תודה.
welcome | וֶלְקַם | ברוך הבא | Welcome to New York! | ברוך הבא לניו יורק!
friend | פְרֶנְד | חבר | This is my friend, Ben. | זה החבר שלי, בן.`,
      sentences: `Hi, my name is David. | היי, קוראים לי דוד.
Nice to meet you! | נעים להכיר! | נחמד לפגוש אותך!
Where are you from? | מאיפה אתה?
I'm from Israel. | אני מישראל.
How are you? — I'm fine, thanks. | מה שלומך? — אני בסדר, תודה.
Excuse me, do you speak Hebrew? | סליחה, אתה מדבר עברית?
See you later! | נתראה אחר כך! | (אני) רואה אותך אחר כך!
This is my friend. | זה החבר שלי.`
    },
    {
      id: 2, title: 'מספרים, גיל ומחירים', level: 'A1', desc: 'ספירה, גיל ומספרי טלפון',
      grammar: { title: 'גיל באנגלית', body: 'באנגלית "אני" ולא "יש לי": I am 25 (years old). שואלים: How old are you? שימו לב: thirteen (13) מול thirty (30) – ההדגשה שונה: thir-TEEN מול THIR-ty.' },
      words: `zero | זִירוֹ | אפס | Zero degrees. | אפס מעלות.
one | וַואן | אחד | One coffee, please. | קפה אחד, בבקשה.
two | טוּ | שתיים | Two tickets. | שני כרטיסים.
three | תְ'רִי | שלוש | Three days. | שלושה ימים.
four | פוֹר | ארבע | Four people. | ארבעה אנשים.
five | פַייב | חמש | Five minutes. | חמש דקות.
six | סִיקְס | שש | Six o'clock. | השעה שש.
seven | סֶבֶן | שבע | Seven days a week. | שבעה ימים בשבוע.
eight | אֵייט | שמונה | Eight hours. | שמונה שעות.
nine | נַיין | תשע | Nine dollars. | תשעה דולר.
ten | טֶן | עשר | Ten minutes. | עשר דקות.
eleven | אִילֶבֶן | אחת עשרה | Eleven years old. | בן אחת עשרה.
twelve | טְוֶולְב | שתים עשרה | Twelve months. | שנים עשר חודשים.
thirteen | תֶ'רְטִין | שלוש עשרה | She's thirteen. | היא בת שלוש עשרה.
fifteen | פִיפְטִין | חמש עשרה | Fifteen dollars. | חמישה עשר דולר.
twenty | טְוֶונְטִי | עשרים | I'm twenty. | אני בן עשרים.
thirty | תֶ'רְטִי | שלושים | Thirty minutes. | חצי שעה (30 דקות).
fifty | פִיפְטִי | חמישים | Fifty percent. | חמישים אחוז.
hundred | הַנְדְרֶד | מאה | A hundred dollars. | מאה דולר.
thousand | תַ'אוּזֶנְד | אלף | A thousand people. | אלף אנשים.
how many? | הַאוּ מֶנִי | כמה? (נספר) | How many kids do you have? | כמה ילדים יש לך?
how much? | הַאוּ מַאץ׳ | כמה? (כמות/מחיר) | How much is it? | כמה זה עולה?
how old are you? | הַאוּ אוֹלְד אָר יוּ | בן כמה אתה? | How old are you? — I'm 30. | בן כמה אתה? — אני בן 30.
years old | יִירְז אוֹלְד | בן ... שנים | He's five years old. | הוא בן חמש.
phone number | פוֹן נַאמְבֶּר | מספר טלפון | What's your phone number? | מה מספר הטלפון שלך?
dollar | דוֹלֶר | דולר | It's ten dollars. | זה עשרה דולר.
first | פֶרְסְט | ראשון | My first time here. | הפעם הראשונה שלי כאן.
second | סֶקֶנְד | שני | The second floor. | הקומה השנייה.`,
      sentences: `How much is this? | כמה זה עולה? | כמה זה?
It's twenty dollars. | זה עשרים דולר.
How old are you? | בן כמה אתה? | כמה זקן אתה?
I'm thirty years old. | אני בן שלושים. | אני בן שלושים שנה.
What's your phone number? | מה מספר הטלפון שלך?
I have two brothers. | יש לי שני אחים.
It's my first time in New York. | זו הפעם הראשונה שלי בניו יורק.`
    },
    {
      id: 3, title: 'משפחה ואנשים', level: 'A1', desc: 'בני משפחה, have ותיאור אנשים',
      grammar: { title: 'have / has', body: 'I have, you have, we have, they have – אבל he/she has. בשאלה: Do you have kids? Does she have a car? בשלילה: I don\'t have, she doesn\'t have.' },
      words: `family | פֶמִילִי | משפחה | I have a big family. | יש לי משפחה גדולה.
mother | מַאדֶ'ר | אם | My mother is a teacher. | אמא שלי מורה.
father | פָאדֶ'ר | אב | My father works a lot. | אבא שלי עובד הרבה.
mom | מוֹם | אמא | Hi Mom! | היי אמא!
dad | דֶד | אבא | Dad, can you help me? | אבא, אתה יכול לעזור לי?
parents | פֶּרֶנְטְס | הורים | My parents live in Brooklyn. | ההורים שלי גרים בברוקלין.
brother | בְּרַאדֶ'ר | אח | I have one brother. | יש לי אח אחד.
sister | סִיסְטֶר | אחות | My sister is older than me. | אחותי מבוגרת ממני.
son | סַאן | בן | Their son is a student. | הבן שלהם סטודנט.
daughter | דוֹטֶר | בת | She has two daughters. | יש לה שתי בנות.
children / kids | צִ׳ילְדְרֶן / קִידְז | ילדים | Do you have kids? | יש לך ילדים?
baby | בֵּייבִּי | תינוק | The baby is sleeping. | התינוק ישן.
grandmother | גְרֶנְדְמַאדֶ'ר | סבתא | My grandmother is 90. | סבתא שלי בת 90.
grandfather | גְרֶנְדְפָאדֶ'ר | סבא | My grandfather was a rabbi. | סבא שלי היה רב.
husband | הַאזְבֶּנְד | בעל | Her husband is a doctor. | בעלה רופא.
wife | וַוייף | אישה (רעיה) | This is my wife, Rachel. | זאת אשתי, רחל.
uncle | אַנְקֶל | דוד | My uncle lives in London. | הדוד שלי גר בלונדון.
aunt | אֶנְט | דודה | My aunt makes great cakes. | הדודה שלי מכינה עוגות מעולות.
cousin | קַאזֶן | בן/בת דוד | He's my cousin. | הוא בן הדוד שלי.
married | מֶרִיד | נשוי | Are you married? | אתה נשוי?
single | סִינְגֶל | רווק | I'm single. | אני רווק.
man | מֶן | גבר | A tall man. | גבר גבוה.
woman | ווּמֶן | אישה | A nice woman. | אישה נחמדה.
boy | בּוֹי | ילד, בן | A little boy. | ילד קטן.
girl | גֶרְל | ילדה, בת | Two girls. | שתי בנות.
tall | טוֹל | גבוה | My brother is very tall. | אחי גבוה מאוד.
young | יַאנְג | צעיר | She's young. | היא צעירה.
old | אוֹלְד | זקן, ישן | An old man. | איש זקן.`,
      sentences: `Do you have kids? | יש לך ילדים?
I have two sons and a daughter. | יש לי שני בנים ובת.
My parents live in Brooklyn. | ההורים שלי גרים בברוקלין.
Are you married? — Yes, I am. | אתה נשוי? — כן. | אתה נשוי? — כן, אני (נשוי).
This is my wife. | זאת אשתי.
She doesn't have a brother. | אין לה אח.`
    },
    {
      id: 4, title: 'אוכל ומסעדה', level: 'A1', desc: 'מאכלים, הזמנה במסעדה ובבית קפה',
      grammar: { title: 'בקשה מנומסת', body: 'במסעדה לא אומרים "I want". אומרים: I\'d like a coffee (הייתי רוצה), Can I have the menu? (אפשר לקבל...?), Could we get the check? (אפשר לקבל את החשבון?).' },
      words: `food | פוּד | אוכל | The food is great. | האוכל מעולה.
water | ווֹטֶר | מים | A glass of water, please. | כוס מים, בבקשה.
coffee | קוֹפִי | קפה | A black coffee. | קפה שחור.
tea | טִי | תה | Tea with milk. | תה עם חלב.
milk | מִילְק | חלב | No milk, thanks. | בלי חלב, תודה.
juice | גְ׳וּס | מיץ | Orange juice. | מיץ תפוזים.
bread | בְּרֶד | לחם | Fresh bread. | לחם טרי.
meat | מִיט | בשר | I don't eat meat. | אני לא אוכל בשר.
chicken | צִ׳יקֶן | עוף | Chicken and rice. | עוף ואורז.
fish | פִישׁ | דג | Grilled fish. | דג על הגריל.
egg | אֶג | ביצה | Two eggs, please. | שתי ביצים, בבקשה.
cheese | צִ׳יז | גבינה | A cheese sandwich. | כריך גבינה.
vegetables | וֶג׳טַבֶּלְז | ירקות | Fresh vegetables. | ירקות טריים.
fruit | פְרוּט | פרי, פירות | I love fruit. | אני אוהב פירות.
breakfast | בְּרֶקְפַסְט | ארוחת בוקר | Breakfast is ready. | ארוחת הבוקר מוכנה.
lunch | לַאנְץ׳ | ארוחת צהריים | Let's have lunch. | בוא נאכל צהריים.
dinner | דִינֶר | ארוחת ערב | Dinner at seven. | ארוחת ערב בשבע.
hungry | הַאנְגְרִי | רעב | I'm hungry. | אני רעב.
thirsty | תֶ'רְסְטִי | צמא | Are you thirsty? | אתה צמא?
delicious | דִילִישֶׁס | טעים | This is delicious! | זה טעים!
menu | מֶנְיוּ | תפריט | Can I see the menu? | אפשר לראות את התפריט?
I'd like | אַייד לַייק | הייתי רוצה | I'd like a salad. | הייתי רוצה סלט.
can I have...? | קֶן אַיי הֶב | אפשר לקבל...? | Can I have some water? | אפשר לקבל מים?
the check | דֶ'ה צֶ׳ק | החשבון | Can we have the check, please? | אפשר את החשבון, בבקשה?
table for two | טֵייבֶּל פוֹר טוּ | שולחן לשניים | A table for two, please. | שולחן לשניים, בבקשה.
kosher | קוֹשֶׁר | כשר | Is this restaurant kosher? | המסעדה הזאת כשרה?
to go | טוּ גוֹאוּ | לקחת (טייק אווי) | For here or to go? | לשבת כאן או לקחת?
tip | טִיפּ | טיפ | Is the tip included? | הטיפ כלול?`,
      sentences: `A table for two, please. | שולחן לשניים, בבקשה.
Can I see the menu? | אפשר לראות את התפריט?
I'd like a coffee with milk. | הייתי רוצה קפה עם חלב. | הייתי רוצה קפה עם חלב.
Is this restaurant kosher? | המסעדה הזאת כשרה?
This is delicious! | זה טעים!
Can we have the check, please? | אפשר את החשבון, בבקשה? | אנחנו יכולים לקבל את החשבון, בבקשה?
For here or to go? — To go. | לשבת כאן או לקחת? — לקחת. | בשביל כאן או ללכת? — ללכת.`
    },
    {
      id: 5, title: 'הבית והיום-יום', level: 'A1', desc: 'חדרים, חפצים ושגרת בוקר',
      grammar: { title: 'Present Simple – הרגלים', body: 'לשגרה משתמשים בהווה פשוט: I wake up at seven. אחרי he/she/it מוסיפים s: She wakes up at six. He goes to work.' },
      words: `house | הַאוּס | בית | A big house. | בית גדול.
apartment | אַפַּרְטְמֶנְט | דירה | My apartment is small. | הדירה שלי קטנה.
room | רוּם | חדר | My room. | החדר שלי.
kitchen | קִיצֶ׳ן | מטבח | Mom is in the kitchen. | אמא במטבח.
bedroom | בֶּדְרוּם | חדר שינה | Two bedrooms. | שני חדרי שינה.
bathroom | בָּאתְ'רוּם | חדר רחצה, שירותים | Where's the bathroom? | איפה השירותים?
living room | לִיבִינְג רוּם | סלון | We sit in the living room. | אנחנו יושבים בסלון.
door | דוֹר | דלת | Close the door, please. | סגור את הדלת, בבקשה.
window | וִינְדוֹאוּ | חלון | Open the window. | פתח את החלון.
table | טֵייבֶּל | שולחן | On the table. | על השולחן.
chair | צֶ׳ר | כיסא | Take a chair. | קח כיסא.
bed | בֶּד | מיטה | Go to bed! | לך לישון!
couch | קַאוּץ׳ | ספה | He's sleeping on the couch. | הוא ישן על הספה.
fridge | פְרִידְג׳ | מקרר | The milk is in the fridge. | החלב במקרר.
key | קִי | מפתח | I lost my key. | איבדתי את המפתח.
wake up | וֵייק אַפּ | להתעורר | I wake up at seven. | אני מתעורר בשבע.
get up | גֶט אַפּ | לקום | Get up, it's late! | קום, מאוחר!
take a shower | טֵייק אַ שַׁאוּאֶר | להתקלח | I take a shower in the morning. | אני מתקלח בבוקר.
get dressed | גֶט דְרֶסְט | להתלבש | Get dressed quickly. | תתלבש מהר.
go to work | גוֹאוּ טוּ וֶורְק | ללכת לעבודה | I go to work by bus. | אני נוסע לעבודה באוטובוס.
come home | קַאם הוֹם | לחזור הביתה | I come home at six. | אני חוזר הביתה בשש.
cook | קוּק | לבשל | Who cooks tonight? | מי מבשל הערב?
clean | קְלִין | לנקות | I clean the house on Friday. | אני מנקה את הבית ביום שישי.
sleep | סְלִיפּ | לישון | I sleep eight hours. | אני ישן שמונה שעות.
at home | אֶט הוֹם | בבית | I'm at home. | אני בבית.
upstairs | אַפְּסְטֶרְז | למעלה | My room is upstairs. | החדר שלי למעלה.
downstairs | דַאוּנְסְטֶרְז | למטה | The kitchen is downstairs. | המטבח למטה.
neighbor | נֵייבֶּר | שכן | Our neighbor is very nice. | השכן שלנו נחמד מאוד.`,
      sentences: `Where's the bathroom? | איפה השירותים?
I wake up at seven every day. | אני מתעורר בשבע כל יום.
She goes to work by train. | היא נוסעת לעבודה ברכבת.
The milk is in the fridge. | החלב במקרר.
I'm at home now. | אני בבית עכשיו.
I lost my keys. | איבדתי את המפתחות.`
    },
    {
      id: 6, title: 'זמן ותוכניות', level: 'A1', desc: 'ימים, שעות וקביעת פגישה',
      grammar: { title: 'on / at / in בזמנים', body: 'on + יום: on Monday. at + שעה: at 5 o\'clock. in + חודש/שנה/חלק של יום: in May, in the morning (אבל at night). לתוכנית עתידית: I\'m going to... או I\'m meeting him tomorrow.' },
      words: `Monday | מַאנְדֵיי | יום שני | See you on Monday. | נתראה ביום שני.
Tuesday | טְיוּזְדֵיי | יום שלישי | On Tuesday I'm busy. | ביום שלישי אני עסוק.
Wednesday | וֶנְזְדֵיי | יום רביעי | Wednesday is fine. | יום רביעי מתאים. | ה-d הראשונה לא נהגית
Thursday | תֶ'רְזְדֵיי | יום חמישי | Thursday night. | ליל חמישי.
Friday | פְרַיידֵיי | יום שישי | On Friday I go home early. | ביום שישי אני הולך הביתה מוקדם.
Saturday | סֶטֶרְדֵיי | שבת | On Saturday it's Shabbos. | בשבת זה שבת.
Sunday | סַאנְדֵיי | יום ראשון | Sunday morning. | יום ראשון בבוקר.
today | טוּדֵיי | היום | What are you doing today? | מה אתה עושה היום?
tomorrow | טוּמוֹרוֹאוּ | מחר | See you tomorrow. | נתראה מחר.
yesterday | יֶסְטֶרְדֵיי | אתמול | I saw him yesterday. | ראיתי אותו אתמול.
now | נַאוּ | עכשיו | I'm busy now. | אני עסוק עכשיו.
later | לֵייטֶר | אחר כך | Call me later. | תתקשר אליי אחר כך.
week | וִויק | שבוע | Next week. | בשבוע הבא.
month | מַאנְתְ' | חודש | Last month. | בחודש שעבר.
year | יִיר | שנה | Happy New Year! | שנה טובה!
morning | מוֹרְנִינְג | בוקר | In the morning. | בבוקר.
afternoon | אַפְטֶרְנוּן | אחר הצהריים | This afternoon. | היום אחר הצהריים.
evening | אִיבְנִינְג | ערב | In the evening. | בערב.
night | נַייט | לילה | At night. | בלילה.
what time is it? | ווֹט טַיים אִיז אִיט | מה השעה? | Excuse me, what time is it? | סליחה, מה השעה?
o'clock | אוֹקְלוֹק | בדיוק (שעה עגולה) | It's three o'clock. | השעה שלוש.
half past | הַאף פַּסְט | וחצי | Half past six. | שש וחצי.
when? | וֶון | מתי? | When is the meeting? | מתי הפגישה?
early | אֶרְלִי | מוקדם | I get up early. | אני קם מוקדם.
late | לֵייט | מאוחר | Sorry I'm late. | סליחה שאיחרתי.
busy | בִּיזִי | עסוק | Are you busy? | אתה עסוק?
free | פְרִי | פנוי; חינם | Are you free tomorrow? | אתה פנוי מחר?
meeting | מִיטִינְג | פגישה | I have a meeting at ten. | יש לי פגישה בעשר.`,
      sentences: `What time is it? | מה השעה?
It's half past five. | השעה חמש וחצי. | זה חצי אחרי חמש.
Are you free tomorrow? | אתה פנוי מחר?
Let's meet on Sunday at ten. | בוא ניפגש ביום ראשון בעשר.
I'm busy now, call me later. | אני עסוק עכשיו, תתקשר אחר כך.
See you next week! | נתראה בשבוע הבא!
Sorry I'm late. | סליחה שאיחרתי. | סליחה, אני מאחר.`
    },
    {
      id: 7, title: 'תיאורים ורגשות', level: 'A1–A2', desc: 'צבעים, תארים ואיך אני מרגיש',
      grammar: { title: 'שם תואר לפני שם העצם', body: 'באנגלית שם התואר בא לפני שם העצם ולא משתנה: a red car, red cars. השוואה: big → bigger → the biggest; beautiful → more beautiful → the most beautiful.' },
      words: `red | רֶד | אדום | A red car. | מכונית אדומה.
blue | בְּלוּ | כחול | Blue sky. | שמיים כחולים.
green | גְרִין | ירוק | Green light. | אור ירוק.
yellow | יֶלוֹאוּ | צהוב | A yellow taxi. | מונית צהובה.
black | בְּלֶק | שחור | A black hat. | כובע שחור.
white | וַוייט | לבן | A white shirt. | חולצה לבנה.
big | בִּיג | גדול | A big city. | עיר גדולה.
small | סְמוֹל | קטן | A small room. | חדר קטן.
good | גוּד | טוב | Good job! | עבודה טובה! / כל הכבוד!
bad | בֶּד | רע | Bad weather. | מזג אוויר רע.
beautiful | בְּיוּטִיפוּל | יפה | What a beautiful day! | איזה יום יפה!
expensive | אֶקְסְפֶּנְסִיב | יקר | It's too expensive. | זה יקר מדי.
cheap | צִ׳יפּ | זול | That's cheap. | זה זול.
hot | הוֹט | חם | It's hot today. | חם היום.
cold | קוֹלְד | קר | I'm cold. | קר לי.
easy | אִיזִי | קל | That's easy. | זה קל.
hard / difficult | הַארְד / דִיפִיקַלְט | קשה | English is not so hard. | אנגלית לא כל כך קשה.
happy | הֶפִּי | שמח | I'm so happy for you. | אני כל כך שמח בשבילך.
sad | סֶד | עצוב | Why are you sad? | למה אתה עצוב?
tired | טַאיֶרְד | עייף | I'm really tired. | אני ממש עייף.
angry | אֶנְגְרִי | כועס | Don't be angry. | אל תכעס.
worried | וַורִיד | מודאג | I'm worried about him. | אני מודאג לגביו.
excited | אֶקְסַייטֶד | נרגש, מתלהב | I'm excited! | אני מתרגש!
bored | בּוֹרְד | משועמם | I'm bored. | משעמם לי.
sick | סִיק | חולה | I feel sick. | אני מרגיש חולה.
great | גְרֵייט | מעולה | That sounds great! | זה נשמע מעולה!
interesting | אִינְטְרֶסְטִינְג | מעניין | That's interesting. | זה מעניין.
very | וֶרִי | מאוד | Very good. | טוב מאוד.`,
      sentences: `I'm really tired today. | אני ממש עייף היום.
What a beautiful day! | איזה יום יפה!
It's too expensive for me. | זה יקר מדי בשבילי.
Why are you sad? | למה אתה עצוב?
That sounds great! | זה נשמע מעולה!
This city is bigger than Tel Aviv. | העיר הזאת גדולה יותר מתל אביב.`
    },
    {
      id: 8, title: 'פעלים ושיחה', level: 'A2', desc: 'פעלים נפוצים, שאלות ועבר פשוט',
      grammar: { title: 'Past Simple – עבר', body: 'פעלים רגילים מקבלים ed: work → worked. פעלים חריגים נפוצים: go → went, see → saw, eat → ate, have → had, say → said. שאלה ושלילה בעבר עם did: Did you see him? I didn\'t go.' },
      words: `speak | סְפִּיק | לדבר (שפה) | Do you speak English? | אתה מדבר אנגלית?
understand | אַנְדֶרְסְטֶנְד | להבין | I don't understand. | אני לא מבין.
know | נוֹאוּ | לדעת, להכיר | I don't know. | אני לא יודע. | ה-k לא נהגית
say | סֵיי | לומר | What did he say? | מה הוא אמר?
tell | טֶל | לספר, להגיד ל... | Tell me about yourself. | ספר לי על עצמך.
ask | אַסְק | לשאול, לבקש | Can I ask you something? | אפשר לשאול אותך משהו?
want | וַונְט | לרצות | What do you want? | מה אתה רוצה?
need | נִיד | להיות צריך | I need help. | אני צריך עזרה.
go | גוֹאוּ | ללכת, לנסוע | Let's go! | בוא נלך!
come | קַאם | לבוא | Come here, please. | בוא לכאן, בבקשה.
see | סִי | לראות | I see. | אני מבין. / אני רואה.
look | לוּק | להסתכל | Look at this! | תסתכל על זה!
hear | הִיר | לשמוע | I can't hear you. | אני לא שומע אותך.
think | תִ'ינְק | לחשוב | I think so. | אני חושב שכן.
like | לַייק | לחבב, לאהוב | I like it. | אני אוהב את זה.
work | וֶורְק | לעבוד | Where do you work? | איפה אתה עובד?
learn | לֶרְן | ללמוד | I'm learning English. | אני לומד אנגלית.
help | הֶלְפּ | לעזור | Can you help me? | אתה יכול לעזור לי?
buy | בַּאי | לקנות | I bought a new phone. | קניתי טלפון חדש.
call | קוֹל | להתקשר | I'll call you tonight. | אתקשר אליך הערב.
wait | וֵייט | לחכות | Wait a minute. | חכה רגע.
try | טְרַאי | לנסות | Let me try. | תן לי לנסות.
remember | רִימֶמְבֶּר | לזכור | Do you remember me? | אתה זוכר אותי?
forget | פוֹרְגֶט | לשכוח | Don't forget! | אל תשכח!
repeat | רִיפִּיט | לחזור על | Can you repeat that? | אתה יכול לחזור על זה?
slowly | סְלוֹאוּלִי | לאט | Please speak slowly. | דבר לאט בבקשה.
what does ... mean? | ווֹט דַאז ... מִין | מה פירוש...? | What does "busy" mean? | מה פירוש "busy"?
how do you say...? | הַאוּ דוּ יוּ סֵיי | איך אומרים...? | How do you say "תודה" in English? | איך אומרים "תודה" באנגלית?`,
      sentences: `Can you speak slowly, please? | אתה יכול לדבר לאט, בבקשה?
I don't understand. Can you repeat that? | אני לא מבין. אתה יכול לחזור על זה?
How do you say "שולחן" in English? | איך אומרים "שולחן" באנגלית?
I went to the store yesterday. | הלכתי לחנות אתמול.
Did you see the news? | ראית את החדשות?
I think so. | אני חושב שכן.
Can I ask you something? | אפשר לשאול אותך משהו?`
    },
    {
      id: 9, title: 'נסיעות ושדה תעופה', level: 'A2', desc: 'טיסה, מלון, מונית והתמצאות',
      grammar: { title: 'Where is / How do I get to', body: 'שאלת כיוון: Where is the gate? How do I get to Times Square? תשובה: Go straight, turn left, it\'s on your right. בקשה: Could you take me to...?' },
      words: `airport | אֶרְפּוֹרְט | שדה תעופה | Take me to the airport, please. | קח אותי לשדה התעופה, בבקשה.
flight | פְלַייט | טיסה | My flight is at nine. | הטיסה שלי בתשע.
passport | פַּסְפּוֹרְט | דרכון | Your passport, please. | הדרכון שלך, בבקשה.
ticket | טִיקֶט | כרטיס | One ticket to Boston. | כרטיס אחד לבוסטון.
luggage / bags | לַאגֶג׳ / בֶּגְז | מזוודות | Where can I get my bags? | איפה אני מקבל את המזוודות?
gate | גֵייט | שער (עלייה למטוס) | Gate number twelve. | שער מספר שתים עשרה.
check in | צֶ׳ק אִין | צ׳ק אין, רישום | Where do I check in? | איפה עושים צ׳ק אין?
delayed | דִילֵייד | מתעכב | The flight is delayed. | הטיסה מתעכבת.
hotel | הוֹטֶל | מלון | I have a reservation at this hotel. | יש לי הזמנה במלון הזה.
reservation | רֶזֶרְבֵיישֶׁן | הזמנה מראש | A reservation for two nights. | הזמנה לשני לילות.
taxi / cab | טֶקְסִי / קֶב | מונית | Let's take a cab. | בוא ניקח מונית.
bus stop | בַּאס סְטוֹפּ | תחנת אוטובוס | Where's the bus stop? | איפה תחנת האוטובוס?
train station | טְרֵיין סְטֵיישֶׁן | תחנת רכבת | Is the train station far? | תחנת הרכבת רחוקה?
subway | סַאבְּוֵיי | רכבת תחתית | Take the subway. | קח את הרכבת התחתית.
street | סְטְרִיט | רחוב | What street is it on? | באיזה רחוב זה?
left | לֶפְט | שמאל | Turn left. | פנה שמאלה.
right | רַייט | ימין; נכון | It's on your right. | זה מימינך.
straight | סְטְרֵייט | ישר | Go straight. | סע/לך ישר.
corner | קוֹרְנֶר | פינה | On the corner. | בפינה.
near / close | נִיר / קְלוֹאוּס | קרוב | Is it near here? | זה קרוב לכאן?
far | פָאר | רחוק | It's not far. | זה לא רחוק.
map | מֶפּ | מפה | Can you show me on the map? | אתה יכול להראות לי במפה?
lost | לוֹסְט | אבוד | I'm lost. | הלכתי לאיבוד.
how do I get to...? | הַאוּ דוּ אַיי גֶט טוּ | איך מגיעים ל...? | How do I get to the museum? | איך מגיעים למוזיאון?
take me to | טֵייק מִי טוּ | קח אותי ל... | Take me to this address, please. | קח אותי לכתובת הזאת, בבקשה.
address | אַדְרֶס | כתובת | What's the address? | מה הכתובת?
stop here | סְטוֹפּ הִיר | עצור כאן | You can stop here. | אפשר לעצור כאן.
trip | טְרִיפּ | טיול, נסיעה | Have a nice trip! | נסיעה טובה!`,
      sentences: `Where do I check in? | איפה עושים צ׳ק אין? | איפה אני עושה צ׳ק אין?
My flight is delayed. | הטיסה שלי מתעכבת.
Take me to this address, please. | קח אותי לכתובת הזאת, בבקשה.
Excuse me, how do I get to the train station? | סליחה, איך מגיעים לתחנת הרכבת?
Go straight and turn left. | לך ישר ופנה שמאלה.
I have a reservation for two nights. | יש לי הזמנה לשני לילות.
I'm lost. Can you help me? | הלכתי לאיבוד. אתה יכול לעזור לי? | אני אבוד. אתה יכול לעזור לי?`
    },
    {
      id: 10, title: 'קניות ועבודה', level: 'A2', desc: 'בחנות, מידות, תשלום ושיחה על עבודה',
      grammar: { title: 'Can I...? / Do you have...?', body: 'בחנות: Do you have this in a larger size? Can I try it on? Can I pay by card? על עבודה: What do you do? (במה אתה עוסק?) – I\'m a teacher / I work in sales.' },
      words: `store / shop | סְטוֹר / שׁוֹפּ | חנות | The store opens at nine. | החנות נפתחת בתשע.
price | פְּרַייס | מחיר | What's the price? | מה המחיר?
sale | סֵייל | מבצע | Is this on sale? | זה במבצע?
cash | קֶשׁ | מזומן | Cash or card? | מזומן או כרטיס?
credit card | קְרֶדִיט קַארְד | כרטיס אשראי | Can I pay by credit card? | אפשר לשלם בכרטיס אשראי?
receipt | רִיסִיט | קבלה | Can I have a receipt? | אפשר קבלה? | ה-p לא נהגית
change | צֵ׳ינְג׳ | עודף; לשנות | Keep the change. | תשאיר את העודף.
size | סַייז | מידה | What size are you? | מה המידה שלך?
try on | טְרַאי אוֹן | למדוד (בגד) | Can I try this on? | אפשר למדוד את זה?
bag | בֶּג | שקית, תיק | Do you need a bag? | אתה צריך שקית?
clothes | קְלוֹאוּז | בגדים | I need new clothes. | אני צריך בגדים חדשים.
shirt | שֶׁרְט | חולצה | A white shirt. | חולצה לבנה.
pants | פֶּנְטְס | מכנסיים | Black pants. | מכנסיים שחורים.
shoes | שׁוּז | נעליים | New shoes. | נעליים חדשות.
open | אוֹפֶּן | פתוח | Are you open on Sunday? | אתם פתוחים ביום ראשון?
closed | קְלוֹאוּזְד | סגור | Sorry, we're closed. | סליחה, אנחנו סגורים.
just looking | גְ׳אסְט לוּקִינְג | רק מסתכל | I'm just looking, thanks. | אני רק מסתכל, תודה.
I'll take it | אַייל טֵייק אִיט | אני אקח את זה | It's perfect, I'll take it. | זה מושלם, אני אקח את זה.
job | גְ׳וֹבּ | עבודה, משרה | I have a new job. | יש לי עבודה חדשה.
work | וֶורְק | עבודה (מקום/פעילות) | I'm at work. | אני בעבודה.
office | אוֹפִיס | משרד | My office is downtown. | המשרד שלי במרכז העיר.
boss | בּוֹס | בוס, מנהל | My boss is nice. | הבוס שלי נחמד.
business | בִּיזְנֶס | עסק | I have my own business. | יש לי עסק משלי.
customer | קַאסְטַמֶר | לקוח | The customer is always right. | הלקוח תמיד צודק.
what do you do? | ווֹט דוּ יוּ דוּ | במה אתה עובד? | So, what do you do? | אז במה אתה עוסק?
salary | סֶלֶרִי | משכורת | A good salary. | משכורת טובה.
day off | דֵיי אוֹף | יום חופש | Tomorrow is my day off. | מחר יום החופש שלי.
deal | דִיל | עסקה; סגרנו | It's a deal! | סגרנו! / עשינו עסקה!`,
      sentences: `Can I try this on? | אפשר למדוד את זה?
Do you have this in a larger size? | יש לכם את זה במידה גדולה יותר?
Can I pay by credit card? | אפשר לשלם בכרטיס אשראי?
I'm just looking, thanks. | אני רק מסתכל, תודה.
What do you do? — I'm a teacher. | במה אתה עוסק? — אני מורה. | מה אתה עושה? — אני מורה.
Tomorrow is my day off. | מחר יום החופש שלי.
It's perfect, I'll take it. | זה מושלם, אני אקח את זה.`
    }
  ]
};
