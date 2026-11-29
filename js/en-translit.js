// תעתיק עברי למילים באנגלית שמופיעות במשפטים (בנוסף לתעתיק של מילות הקורס עצמן)
const D = `a=אַ about=אַבַּאוּט after=אַפְטֶר always=אוֹלְוֵויז am=אֶם an=אֶן and=אֶנְד any=אֶנִי anything=אֶנִיתִ'ינְג are=אָר at=אֶט
aviv=אָבִיב awesome=אוֹסַם b=בִּי be=בִּי bedrooms=בֶּדְרוּמְז ben=בֶּן berachot=בְּרָכוֹת bigger=בִּיגֶר boarding=בּוֹרְדִינְג boston=בּוֹסְטֶן
bought=בּוֹט brings=בְּרִינְגְז brooklyn=בְּרוּקְלִין brothers=בְּרַאדֶ'רְז bus=בַּאס but=בַּאט by=בַּאי cakes=קֵייקְס can=קֶן can't=קֶנְט
car=קַאר card=קַארְד care=קֵר carry=קֶרִי chabad=חַבַּ"ד chavrusa=חַבְרוּתָא check=צֶ'ק checking=צֶ'קִינְג city=סִיטִי cooks=קוּקְס cool=קוּל
course=קוֹרְס credit=קְרֶדִיט daughters=דוֹטֶרְז david=דֵיוִויד day=דֵיי days=דֵייז degrees=דִיגְרִיז did=דִיד do=דוּ doctor=דוֹקְטֶר
does=דַאז doesn't=דַאזֶנְט doing=דוּאִינְג dollars=דוֹלֶרְז don't=דוֹנְט downtown=דַאוּנְטַאוּן dressed=דְרֶסְט drink=דְרִינְק eat=אִיט
eggs=אֶגְז else=אֶלְס english=אִינְגְלִישׁ enjoy=אֶנְג'וֹי every=אֶבְרִי everyone=אֶבְרִיוַואן everything=אֶבְרִיתִ'ינְג excuse=אֶקְסְקְיוּז
feel=פִיל find=פַיינְד fine=פַיין fit=פִיט fits=פִיטְס fitting=פִיטִינְג floor=פְלוֹר flying=פְלַאיִינְג for=פוֹר forty=פוֹרְטִי
fresh=פְרֶשׁ from=פְרוֹם gemara=גְּמָרָא get=גֶט girls=גֶרְלְז glass=גְלַאס goes=גוֹאוּז going=גוֹאִינְג grab=גְרֶבּ grilled=גְרִילְד
guys=גַאיְז half=הַאף has=הֶז hat=הֶט have=הֶב he=הִי he's=הִיז heavy=הֶבִי hebrew=הִיבְּרוּ her=הֶר here=הִיר here's=הִירְז
hey=הֵיי him=הִים home=הוֹם hours=אַאוּאֶרְז how=הַאוּ how's=הַאוּז hurry=הַרִי i=אַיי i'd=אַייד i'll=אַייל i'm=אַיים in=אִין
included=אִינְקְלוּדֶד is=אִיז israel=אִיזְרָאֵל it=אִיט it'll=אִיטֶל it's=אִיטְס jerusalem=גֶ'רוּסָלֶם jfk=גֵ'יי-אֶף-קֵיי join=גְ'וֹין
just=גְ'אסְט keep=קִיפּ keys=קִיז larger=לַארְגֶ'ר last=לַאסְט learning=לֶרְנִינְג let=לֶט let's=לֶטְס light=לַייט little=לִיטֶל
live=לִיב lives=לִיבְז living=לִיבִינְג london=לַנְדֶן long=לוֹנְג looking=לוּקִינְג lot=לוֹט love=לַאב makes=מֵייקְס many=מֶנִי
maybe=מֵייבִּי me=מִי mean=מִין medium=מִידִיאֶם meet=מִיט mincha=מִנְחָה minute=מִינִיט minutes=מִינִיטְס months=מַאנְתְ'ס much=מַאץ'
museum=מְיוּזִיאֶם my=מַאי name=נֵיים nearby=נִירְבַּאי new=נְיוּ news=נְיוּז next=נֶקְסְט nice=נַייס nights=נַייטְס not=נוֹט
nothing=נַאתִ'ינְג number=נַאמְבֶּר of=אוֹב off=אוֹף okay=אוֹקֵיי older=אוֹלְדֶר on=אוֹן opens=אוֹפֶּנְז or=אוֹר orange=אוֹרֶנְג'
order=אוֹרְדֶר our=אַאוּאֶר own=אוֹאוּן pass=פַּאס past=פַּאסְט pay=פֵּיי people=פִּיפֶּל percent=פֶּרְסֶנְט perfect=פֶּרְפֶקְט
phone=פוֹן pretty=פְּרִיטִי put=פּוּט quickly=קְוִויקְלִי rabbi=רַבַּאי rachel=רֵייצֶ'ל ready=רֶדִי really=רִילִי restaurant=רֶסְטוֹרַנְט
rice=רַייס salad=סַלַד sam=סֶם sandwich=סֶנְדְוִויץ' sarah=סֵרָה saw=סוֹ shabbat=שַׁבָּת shabbos=שַׁבָּס shalom=שָׁלוֹם she=שִׁי
she's=שִׁיז show=שׁוֹאוּ shower=שַׁאוּאֶר sir=סֶר sisters=סִיסְטֶרְז sit=סִיט sky=סְקַאי sleeping=סְלִיפִּינְג so=סוֹאוּ some=סַאם
something=סַאמְתִ'ינְג sometimes=סַאמְטַיימְז sons=סַאנְז soon=סוּן sounds=סַאוּנְדְז special=סְפֶּשֶׁל spend=סְפֶּנְד start=סְטַארְט
station=סְטֵיישֶׁן stay=סְטֵיי staying=סְטֵייאִינְג stop=סְטוֹפּ student=סְטוּדֶנְט sure=שׁוּר take=טֵייק talking=טוֹקִינְג
teacher=טִיצֶ'ר tefillin=תְּפִלִּין tel=תֵּל than=דֶ'ן thank=תֶ'נְק that=דֶ'ט that's=דֶ'טְס the=דֶ'ה their=דֶ'ר then=דֶ'ן there=דֶ'ר
these=דִ'יז this=דִ'יס tickets=טִיקֶטְס time=טַיים to=טוּ together=טוּגֶדֶ'ר tonight=טוּנַייט too=טוּ tractate=טְרַקְטֵייט
traffic=טְרַפִיק train=טְרֵיין turn=טֶרְן up=אַפּ us=אַס vacation=וֵוקֵיישֶׁן wake=וֵייק was=וַוז we=וִוי we're=וִויר weather=וֶדֶ'ר
weekend=וִויקֶנְד weeks=וִויקְס well=וֶל went=וֶנְט what=ווֹט what's=ווֹטְס where=וֶור where's=וֶורְז who=הוּ why=וַואי with=וִויד'
works=וֶורְקְס would=ווּד years=יִירְז york=יוֹרְק you=יוּ you're=יוֹר your=יוֹר yourself=יוֹרְסֶלְף`;
export const EN_DICT = Object.fromEntries(D.split(/\s+/).filter(Boolean).map(p => { const i = p.indexOf('='); return [p.slice(0, i), p.slice(i + 1)]; }));
