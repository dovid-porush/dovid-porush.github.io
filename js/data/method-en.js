// שיטת הלימוד – אנגלית: לכל שיעור דיאלוג (שמע), תבנית (הבן) ומשפטים לדיבור (דבר)
// דיאלוג: "דובר: טקסט | תרגום"  ·  שורה שמתחילה ב-* היא הערת מעבר
// משפטים לדיבור: "עברית | יעד ; חלופה ; חלופה"
export default {
  1: {
    goal: 'לברך לפי שעות היום, להציג את עצמך, לשאול לשלום ולשאול מאיפה מישהו.',
    lessons: [
      {
        title: 'ברכות לאורך היום',
        scene: 'בוקר, במעלית בבניין בניו יורק. דוד פוגש את השכן, מר בראון, ואחר כך את החבר שלו, ג׳ייק.',
        dialogue: `מר בראון: Good morning, David! | בוקר טוב, דוד!
דוד: Good morning, Mr. Brown! | בוקר טוב, מר בראון!
ג׳ייק: Hi, David! | היי, דוד!
דוד: Hi, Jake! Goodbye, Mr. Brown! | היי, ג׳ייק! להתראות, מר בראון!
* בערב, בדרך הביתה
מר בראון: Good evening, David! | ערב טוב, דוד!
דוד: Good evening! Good night! | ערב טוב! לילה טוב!`,
        pattern: {
          title: 'ברכה לפי השעה',
          body: 'באנגלית בוחרים ברכה לפי שעות היום: Good morning – עד הצהריים, Good afternoon – מהצהריים עד הערב, Good evening – בערב. Good night אומרים רק בפרידה, לפני השינה – לא כשנפגשים! Hello מתאים תמיד, ו-Hi לחברים.',
          ex: `Good morning! | בוקר טוב!
Good evening! | ערב טוב! (כשנפגשים)
Good night! | לילה טוב! (רק בפרידה)`
        },
        say: `בוקר טוב! | Good morning!
היי, ג׳ייק! | Hi, Jake!
ערב טוב! | Good evening!
לילה טוב, אמא! | Good night, Mom!
להתראות! | Goodbye!
צהריים טובים! | Good afternoon!`
      },
      {
        title: 'תודה, בבקשה, סליחה',
        scene: 'בבית קפה בברוקלין. דוד מזמין קפה.',
        dialogue: `מלצרית: Hi! What can I get you? | היי! מה להביא לך?
דוד: A coffee, please. | קפה, בבקשה.
מלצרית: Here you go. | הנה, בבקשה.
דוד: Thank you! | תודה!
מלצרית: You're welcome! | על לא דבר!
דוד: Thanks! See you later! | תודה! נתראה!
מלצרית: Bye! | ביי!`,
        pattern: {
          title: 'שלוש מילים ל"בבקשה"',
          body: 'בעברית "בבקשה" משמש לכל דבר, באנגלית לא: please – כשמבקשים (A coffee, please). Here you go – כשנותנים משהו. You\'re welcome – כתשובה ל"תודה". טעות נפוצה של ישראלים: לענות please על thank you.',
          ex: `A coffee, please. | קפה, בבקשה.
Here you go. | הנה, בבקשה.
Thank you! — You're welcome! | תודה! — על לא דבר!`
        },
        say: `קפה, בבקשה. | A coffee, please. ; Coffee, please.
תודה! | Thank you! ; Thanks!
על לא דבר. | You're welcome.
סליחה! (התנצלות) | Sorry!
נתראה אחר כך! | See you later!
תודה רבה! | Thank you very much! ; Thanks a lot!`
      },
      {
        title: 'מה שלומך ואיך קוראים לך',
        scene: 'בבית הכנסת בקראון הייטס, אחרי התפילה. דוד פוגש בחור חדש.',
        dialogue: `דוד: Hi! How are you? | היי! מה שלומך?
מייק: I'm fine, thanks. And you? | אני בסדר, תודה. ואתה?
דוד: I'm fine. My name is David. What's your name? | אני בסדר. קוראים לי דוד. איך קוראים לך?
מייק: My name is Mike. | קוראים לי מייק.
דוד: Nice to meet you, Mike! | נעים להכיר, מייק!`,
        pattern: {
          title: 'קוראים לי = My name is',
          body: 'באנגלית אומרים My name is David – "השם שלי הוא דוד", או בקצרה I\'m David – "אני דוד" (I\'m = I am). שואלים: What\'s your name? ועוד הבדל חשוב: Excuse me – כדי לפנות למישהו ("סליחה, אפשר שאלה?"), Sorry – כשמתנצלים.',
          ex: `My name is David. | קוראים לי דוד.
I'm David. | אני דוד.
What's your name? | איך קוראים לך?
Excuse me! | סליחה! (פנייה)`
        },
        say: `קוראים לי דוד. | My name is David. ; I'm David.
איך קוראים לך? | What's your name? ; What is your name?
מה שלומך? | How are you?
אני בסדר, תודה. | I'm fine, thanks. ; I'm fine, thank you.
סליחה! (כדי לפנות למישהו) | Excuse me!
כן, תודה. | Yes, thank you. ; Yes, thanks.`
      },
      {
        title: 'מאיפה אתה?',
        scene: 'בשדה התעופה JFK. אישה ליד דוד שומעת אותו מדבר עברית.',
        dialogue: `אמילי: Excuse me, where are you from? | סליחה, מאיפה אתה?
דוד: I'm from Israel. And you? | אני מישראל. ואת?
אמילי: I'm from Chicago. This is my friend, Tom. | אני משיקגו. זה החבר שלי, טום.
טום: Nice to meet you! Welcome to America! | נעים להכיר! ברוך הבא לאמריקה!
דוד: Thank you! Nice to meet you too. | תודה! גם לי נעים להכיר.`,
        pattern: {
          title: 'אני מ... = I\'m from',
          body: 'כדי לומר מאיפה אתה: I\'m from Israel. לשאול: Where are you from? – שים לב שה-from בא בסוף השאלה. ו"זה החבר שלי" = This is my friend – באנגלית חייבים את is באמצע, בניגוד לעברית.',
          ex: `I'm from Israel. | אני מישראל.
Where are you from? | מאיפה אתה?
This is my friend. | זה החבר שלי.`
        },
        say: `מאיפה אתה? | Where are you from?
אני מישראל. | I'm from Israel. ; I am from Israel.
זה החבר שלי. | This is my friend.
נעים להכיר! | Nice to meet you!
ברוך הבא! | Welcome!
מה נשמע? | How's it going? ; How is it going?`
      }
    ]
  },
  2: {
    goal: 'לספור, להגיד גיל, לשאול כמה משהו עולה ולמסור מספר טלפון.',
    lessons: [
      {
        title: 'סופרים בשוק',
        scene: 'בשוק האיכרים. דוד קונה תפוחים ולימונים.',
        dialogue: `דוד: Hi! Three apples, please. | היי! שלושה תפוחים, בבקשה.
מוכרת: Three? Not five? | שלושה? לא חמישה?
דוד: No, three. And two lemons. | לא, שלושה. ושני לימונים.
מוכרת: Here you go. One, two, three apples. | הנה. אחד, שתיים, שלושה תפוחים.
דוד: Thank you! | תודה!`,
        pattern: {
          title: 'ספירה ורבים',
          body: 'המספרים 1–6: one, two, three, four, five, six. כשיש יותר מאחד מוסיפים s לסוף המילה: one apple, two apples. באנגלית המספר לא משתנה לפי זכר ונקבה – הרבה יותר קל מבעברית!',
          ex: `One apple. | תפוח אחד.
Two apples. | שני תפוחים.
Three, please. | שלושה, בבקשה.`
        },
        say: `אחת, שתיים, שלוש | One, two, three
ארבע, חמש, שש | Four, five, six
שלושה תפוחים, בבקשה. | Three apples, please.
אפס | Zero
לא, חמש. | No, five.
שניים, בבקשה. | Two, please.`
      },
      {
        title: 'באיזה אוטובוס?',
        scene: 'בתחנת אוטובוס. דוד שואל איזה קו מגיע לשוק.',
        dialogue: `דוד: Excuse me, which bus goes to the market? | סליחה, איזה אוטובוס נוסע לשוק?
אישה: Bus seven or bus nine. | אוטובוס שבע או אוטובוס תשע.
דוד: Seven? Thank you. How many minutes? | שבע? תודה. כמה דקות?
אישה: Ten... maybe twelve. | עשר... אולי שתים עשרה.
דוד: Thanks a lot! | תודה רבה!`,
        pattern: {
          title: '13–19 = teen',
          body: 'מ-13 עד 19 המספרים נגמרים ב-teen: thirteen (13), fourteen (14), fifteen (15). 11 ו-12 יוצאי דופן: eleven, twelve. טיפ: ב-thirteen ההדגשה בסוף (ת׳ר־טין), וב-thirty בהתחלה (ת׳ר־טי) – כך מבדילים בין 13 ל-30.',
          ex: `Eleven, twelve. | אחת עשרה, שתים עשרה.
Thirteen. | שלוש עשרה.
Fifteen. | חמש עשרה.`
        },
        say: `שבע | Seven
שמונה, תשע, עשר | Eight, nine, ten
אחת עשרה | Eleven
שתים עשרה | Twelve
שלוש עשרה | Thirteen
איזה אוטובוס? | Which bus?`
      },
      {
        title: 'כמה זה עולה?',
        scene: 'בחנות מזכרות בניו יורק.',
        dialogue: `דוד: Hi! How much is this? | היי! כמה זה עולה?
מוכר: Twenty dollars. | עשרים דולר.
דוד: Twenty? And this? | עשרים? וזה?
מוכר: Fifteen. | חמש עשרה.
דוד: OK, this one, please. | בסדר, את זה, בבקשה.`,
        pattern: {
          title: 'How much או How many?',
          body: 'שתי דרכים לשאול "כמה": How much – על מחיר ועל דברים שלא סופרים (How much is this? = כמה זה עולה?). How many – על דברים שסופרים אחד־אחד (How many kids? = כמה ילדים?). העשרות נגמרות ב-ty: twenty, thirty, forty, fifty. ו-25 = twenty-five.',
          ex: `How much is this? | כמה זה עולה?
How many kids? | כמה ילדים?
Twenty-five. | עשרים וחמש.`
        },
        say: `כמה זה עולה? | How much is this? ; How much is it?
עשרים דולר | Twenty dollars
שלושים וחמש | Thirty-five ; Thirty five
חמישים | Fifty
מאה | One hundred ; A hundred ; Hundred
כמה ילדים? | How many kids? ; How many children?`
      },
      {
        title: 'גיל ומספר טלפון',
        scene: 'דוד ממלא טופס במרפאה. הפקידה שואלת אותו כמה שאלות.',
        dialogue: `פקידה: What's your name? | איך קוראים לך?
דוד: My name is David. | קוראים לי דוד.
פקידה: How old are you? | בן כמה אתה?
דוד: I'm thirty years old. | אני בן שלושים.
פקידה: What's your phone number? | מה מספר הטלפון שלך?
דוד: Zero five four, one two three... | אפס חמש ארבע, אחת שתיים שלוש...
פקידה: Thank you. You're first. | תודה. אתה ראשון.`,
        pattern: {
          title: 'גיל: I\'m 30 years old',
          body: 'באנגלית אומרים I\'m thirty years old – מילולית "אני שלושים שנים זקן". בקיצור אפשר גם רק I\'m thirty. שואלים: How old are you? מספר טלפון אומרים ספרה אחרי ספרה, ואת 0 קוראים הרבה פעמים "oh" (או).',
          ex: `I'm thirty years old. | אני בן שלושים.
How old are you? | בן כמה אתה?
What's your phone number? | מה מספר הטלפון שלך?`
        },
        say: `בן כמה אתה? | How old are you?
אני בן שלושים. | I'm thirty years old. ; I'm thirty. ; I am thirty years old.
אני בן עשרים וחמש. | I'm twenty-five years old. ; I'm twenty-five. ; I'm twenty five.
מה מספר הטלפון שלך? | What's your phone number? ; What is your phone number?
זו הפעם הראשונה שלי. | It's my first time. ; This is my first time.
אתה ראשון. | You're first. ; You are first.`
      }
    ]
  },
  3: {
    goal: 'לספר על המשפחה שלך: מי יש לך, מה שלומם ומי נשוי.',
    lessons: [
      {
        title: 'זאת המשפחה שלי',
        scene: 'דוד מראה לחבר, ג׳ייק, תמונה בטלפון.',
        dialogue: `ג׳ייק: Who is this? | מי זה?
דוד: This is my family. This is my mom, and this is my dad. | זאת המשפחה שלי. זאת אמא שלי, וזה אבא שלי.
ג׳ייק: And who is this? | ומי זה?
דוד: This is my brother, Yossi. | זה אח שלי, יוסי.
ג׳ייק: Nice family! | משפחה יפה!`,
        pattern: {
          title: 'This is my... = זה ה...שלי',
          body: 'כדי להציג מישהו: This is + my + המילה: This is my mom (זאת אמא שלי). this מתאים לזכר ולנקבה. "שלי" (my) בא לפני המילה, לא אחריה כמו בעברית. ברבים: These are my parents (אלה ההורים שלי).',
          ex: `Who is this? | מי זה?
This is my mom. | זאת אמא שלי.
These are my parents. | אלה ההורים שלי.`
        },
        say: `מי זה? | Who is this? ; Who's this?
זאת המשפחה שלי. | This is my family.
זאת אמא שלי. | This is my mom. ; This is my mother.
וזה אבא שלי. | And this is my dad. ; And this is my father.
זה אח שלי. | This is my brother.
אלה ההורים שלי. | These are my parents.`
      },
      {
        title: 'שיחה עם סבתא',
        scene: 'שיחת וידאו עם סבתא בפלורידה. היא שואלת על הילדים.',
        dialogue: `דוד: Hi, Grandma! How are you? | היי, סבתא! מה שלומך?
סבתא: I'm fine! How are the kids? | אני בסדר! מה שלום הילדים?
דוד: Good! My son is at school, and my daughter is at home. | טוב! הבן שלי בבית הספר, והבת שלי בבית.
סבתא: And the baby? | והתינוק?
דוד: The baby is sleeping. | התינוק ישן.
סבתא: Grandpa says hi! | סבא שולח ד״ש!`,
        pattern: {
          title: 'is – המילה שאין בעברית',
          body: 'בעברית אומרים "הבן שלי בבית". באנגלית כמעט כל משפט צריך פועל, ולכן מוסיפים is באמצע: My son is at home. עם "אני" – am (I am), עם "אתה" ורבים – are (You are, The kids are). בקיצור: I\'m, you\'re, he\'s, she\'s.',
          ex: `My son is at school. | הבן שלי בבית הספר.
My daughter is at home. | הבת שלי בבית.
The kids are fine. | הילדים בסדר.`
        },
        say: `הבן שלי בבית. | My son is at home.
הבת שלי בבית הספר. | My daughter is at school.
מה שלום הילדים? | How are the kids? ; How are the children?
היי, סבתא! | Hi, Grandma!
התינוק ישן. | The baby is sleeping.
אחות שלי בסדר. | My sister is fine.`
      },
      {
        title: 'בחתונה של בן הדוד',
        scene: 'בחתונה. דוד מציג את אשתו לדודה שלו.',
        dialogue: `דוד: Hi, Aunt Linda! This is my wife, Rachel. | היי, דודה לינדה! זאת אשתי, רחל.
דודה: Nice to meet you, Rachel! | נעים להכיר, רחל!
רחל: Nice to meet you too! | גם לי נעים להכיר!
דודה: This is my husband, Uncle Bob. | זה בעלי, הדוד בוב.
דוד: Hi, Uncle Bob! Is your son married? | היי, דוד בוב! הבן שלך נשוי?
בוב: No, he's single! | לא, הוא רווק!`,
        pattern: {
          title: 'שאלה: מקדימים את is / are',
          body: 'כדי להפוך משפט לשאלה מעבירים את is או are להתחלה: He is married (הוא נשוי) → Is he married? (הוא נשוי?). You are single → Are you single? תשובה קצרה: Yes, I am / No, I\'m not.',
          ex: `Are you married? | אתה נשוי?
Yes, I am. | כן.
Is he single? | הוא רווק?`
        },
        say: `זאת אשתי. | This is my wife.
זה בעלי. | This is my husband.
אתה נשוי? | Are you married?
כן, אני נשוי. | Yes, I'm married. ; Yes, I am married. ; Yes, I am.
הוא רווק. | He's single. ; He is single.
זה הדוד שלי. | This is my uncle.`
      },
      {
        title: 'יש לי – אין לי',
        scene: 'בהפסקת קפה בעבודה. עמיתה שואלת את דוד על המשפחה.',
        dialogue: `שרה: David, do you have kids? | דוד, יש לך ילדים?
דוד: Yes, I have a boy and a girl. | כן, יש לי ילד וילדה.
שרה: How old are they? | בני כמה הם?
דוד: The boy is ten, and the girl is six. And you? | הילד בן עשר, והילדה בת שש. ואת?
שרה: I don't have kids yet. | עוד אין לי ילדים.`,
        pattern: {
          title: 'יש לי = I have',
          body: 'באנגלית אין "יש לי", אלא פועל: I have – "אני מחזיק". I have a brother = יש לי אח. עם he/she – has: She has a son. שאלה: Do you have...? (יש לך...?). שלילה: I don\'t have... (אין לי...).',
          ex: `I have a brother. | יש לי אח.
Do you have kids? | יש לך ילדים?
She has a son. | יש לה בן.
I don't have a sister. | אין לי אחות.`
        },
        say: `יש לי אח. | I have a brother.
יש לך ילדים? | Do you have kids? ; Do you have children?
אין לי אחות. | I don't have a sister. ; I do not have a sister.
יש לה בן. | She has a son.
יש לי ילד וילדה. | I have a boy and a girl.
הוא גבוה. | He's tall. ; He is tall.`
      }
    ]
  }
};
