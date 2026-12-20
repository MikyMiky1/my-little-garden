/**
 * The words every flower in this garden is grown from.
 *
 * One sentence, 200 languages, and every flower carries all of them: the
 * number of languages is also the number of voices the counters tick through.
 * Two of the 200 share a phrase with another (Croatian with Bosnian, the two
 * Chamorros with each other), so the list holds 200 languages and 198 distinct
 * sentences. That is deliberate: every language he can reach, not one per
 * alphabet and not one per distinct phrase.
 */

/** [language, the sentence] - alphabetical by nothing in particular, oldest friends first. */
export const I_LOVE_YOU = [
  ["English", "I love you"],
  ["Arabic", "أحبك"],
  ["Spanish", "Te quiero"],
  ["French", "Je t'aime"],
  ["German", "Ich liebe dich"],
  ["Italian", "Ti amo"],
  ["Portuguese", "Eu te amo"],
  ["Russian", "Я тебя люблю"],
  ["Japanese", "愛してる"],
  ["Korean", "사랑해"],
  ["Chinese", "我爱你"],
  ["Cantonese", "我愛你"],
  ["Hindi", "मैं तुमसे प्यार करता हूँ"],
  ["Urdu", "میں تم سے پیار کرتا ہوں"],
  ["Bengali", "আমি তোমাকে ভালোবাসি"],
  ["Assamese", "মই তোমাক ভাল পাঁও"],
  ["Punjabi", "ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ"],
  ["Gujarati", "હું તને પ્રેમ કરું છું"],
  ["Marathi", "मी तुझ्यावर प्रेम करतो"],
  ["Bhojpuri", "हम तोहसे प्यार करीं"],
  ["Tamil", "நான் உன்னை காதலிக்கிறேன்"],
  ["Telugu", "నేను నిన్ను ప్రేమిస్తున్నాను"],
  ["Malayalam", "ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു"],
  ["Kannada", "ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ"],
  ["Nepali", "म तिमीलाई माया गर्छु"],
  ["Sinhala", "මම ඔයාට ආදරෙයි"],
  ["Thai", "ฉันรักคุณ"],
  ["Lao", "ຂ້ອຍຮັກເຈົ້າ"],
  ["Khmer", "ខ្ញុំស្រលាញ់អ្នក"],
  ["Burmese", "ငါ မင်းကို ချစ်တယ်"],
  ["Tibetan", "ང་ཁྱེད་ལ་དགའ་པོ་ཡོད"],
  ["Vietnamese", "Anh yêu em"],
  ["Indonesian", "Aku cinta kamu"],
  ["Malay", "Saya cintakan awak"],
  ["Javanese", "Aku tresna karo kowe"],
  ["Sundanese", "Abdi bogoh ka anjeun"],
  ["Filipino", "Mahal kita"],
  ["Cebuano", "Gihigugma ko ikaw"],
  ["Tok Pisin", "Mi laikim yu"],
  ["Turkish", "Seni seviyorum"],
  ["Azerbaijani", "Səni sevirəm"],
  ["Turkmen", "Men seni söýýärin"],
  ["Kazakh", "Мен сені жақсы көремін"],
  ["Kyrgyz", "Мен сени сүйөм"],
  ["Uzbek", "Men seni sevaman"],
  ["Tajik", "Ман туро дӯст медорам"],
  ["Persian", "دوستت دارم"],
  ["Kurdish", "Ez te hez dikim"],
  ["Pashto", "زه تا سره مينه لرم"],
  ["Uyghur", "مەن سېنى سۆيىمەن"],
  ["Mongolian", "Би чамд хайртай"],
  ["Hebrew", "אני אוהב אותך"],
  ["Yiddish", "איך ליב דיך"],
  ["Greek", "Σ' αγαπώ"],
  ["Georgian", "მიყვარხარ"],
  ["Armenian", "Ես քեզ սիրում եմ"],
  ["Albanian", "Të dua"],
  ["Romanian", "Te iubesc"],
  ["Bulgarian", "Обичам те"],
  ["Macedonian", "Те сакам"],
  ["Serbian", "Волим те"],
  ["Croatian", "Volim te"],
  ["Bosnian", "Volim te"],
  ["Slovenian", "Ljubim te"],
  ["Polish", "Kocham cię"],
  ["Czech", "Miluji tě"],
  ["Slovak", "Ľúbim ťa"],
  ["Hungarian", "Szeretlek"],
  ["Ukrainian", "Я тебе кохаю"],
  ["Belarusian", "Я цябе кахаю"],
  ["Lithuanian", "Aš tave myliu"],
  ["Latvian", "Es tevi mīlu"],
  ["Estonian", "Ma armastan sind"],
  ["Finnish", "Rakastan sinua"],
  ["Swedish", "Jag älskar dig"],
  ["Norwegian", "Jeg elsker deg"],
  ["Danish", "Jeg elsker dig"],
  ["Icelandic", "Ég elska þig"],
  ["Faroese", "Eg elski teg"],
  ["Dutch", "Ik hou van je"],
  ["Flemish", "Ik zie je graag"],
  ["Afrikaans", "Ek is lief vir jou"],
  ["Luxembourgish", "Ech hunn dech gär"],
  ["German Swiss", "Ich ha di lieb"],
  ["Welsh", "Rwy'n dy garu di"],
  ["Irish", "Is breá liom tú"],
  ["Scottish Gaelic", "Tha gaol agam ort"],
  ["Manx", "Ta graih aym ort"],
  ["Cornish", "My a'th kar"],
  ["Breton", "Da garout a ran"],
  ["Basque", "Maite zaitut"],
  ["Catalan", "T'estimo"],
  ["Galician", "Quérote"],
  ["Asturian", "Quiérote"],
  ["Occitan", "T'aimi"],
  ["Corsican", "Ti tengu caru"],
  ["Sardinian", "T'amo"],
  ["Friulian", "Ti ami"],
  ["Romansh", "Jau ta tem"],
  ["Sicilian", "Ti vogghiu beni"],
  ["Neapolitan", "Te voglio bene"],
  ["Venetian", "Te vòjo ben"],
  ["Maltese", "Inħobbok"],
  ["Esperanto", "Mi amas vin"],
  ["Latin", "Te amo"],
  ["Hawaiian", "Aloha au iā ʻoe"],
  ["Māori", "Kei te aroha au ki a koe"],
  ["Samoan", "Ou te alofa ia te oe"],
  ["Tongan", "'Ofa atu"],
  ["Fijian", "Au lomani iko"],
  ["Swahili", "Nakupenda"],
  ["Kinyarwanda", "Ndagukunda"],
  ["Luganda", "Nkwagala"],
  ["Lingala", "Nalingi yo"],
  ["Wolof", "Nob naa la"],
  ["Bambara", "N b'i fɛ"],
  ["Yoruba", "Mo nífẹ̀ẹ́ rẹ"],
  ["Igbo", "Ahụrụ m gị n'anya"],
  ["Hausa", "Ina son ka"],
  ["Somali", "Waan ku jeclahay"],
  ["Oromo", "Sin jaalladha"],
  ["Amharic", "እወድሃለሁ"],
  ["Tigrinya", "እየፈተውኩኻ"],
  ["Zulu", "Ngiyakuthanda"],
  ["Xhosa", "Ndiyakuthanda"],
  ["Shona", "Ndinokuda"],
  ["Chichewa", "Ndimakukonda"],
  ["Sesotho", "Kea u rata"],
  ["Setswana", "Ke a go rata"],
  ["Malagasy", "Tiako ianao"],
  ["Hmong", "Kuv hlub koj"],
  ["Cherokee", "ᎬᎨᏳᎢ"],
  ["Quechua", "Munakuyki"],
  ["Guaraní", "Rohayhu"],
  ["Nahuatl", "Nimitztlazohtla"],
  ["Haitian Creole", "Mwen renmen ou"],

  /* Sourced from Omniglot's "I love you in many languages" table
     (omniglot.com/language/phrases/iloveyou.htm, read 20 Dec 2026). One
     phrase per language, the first form the table gives, with the native
     script kept. Nothing here is machine translated. */
  ["Adyghe", "Сэ шІу усэлъэгъу"],
  ["Aleut", "Txin yaxtakuq"],
  ["Altay", "Мен сени сӱӱп jадым"],
  ["Aragonese", "T'aimo"],
  ["Arapaho", "Biixoo3é3en"],
  ["Aromanian", "Ti voi"],
  ["Aymara", "Munsmawa"],
  ["Bashkir", "мин һине яратам"],
  ["Bavarian", "I liab di"],
  ["Bemba", "Niwe natemwa Nalikutemwa"],
  ["Cayuga", "Go-nóhkwa’"],
  ["Cham (Western)", "Ai ranam dai"],
  ["Chamorro (Guam dialect)", "Hu guiaya hao"],
  ["Chamorro (North Marianas dialect)", "Hu guiaya hao"],
  ["Chechen", "Суна хьо дукха веза"],
  ["Cheyenne", "Nemehotȧtse"],
  ["Choctaw", "Chi hollo li"],
  ["Chuukese", "Ai tong ngonuk"],
  ["Chuvash", "Эпĕ сана юрататăп"],
  ["Cimbrian", "Ich liibe-dich"],
  ["Coastal Kadazan", "Guminavo zou diau"],
  ["Cree", "ᑭᓵᑭᐦᐃᑎᐣ"],
  ["Muscogee (Creek / Seminole)", "Ecenokecis"],
  ["Crow", "Diiawachisshik"],
  ["Dholuo", "Aheri"],
  ["Dungan (Gansu dialect)", "Вә э ни"],
  ["Dungan (Shaanxi dialect)", "Ңə э ни"],
  ["Efik", "Mme ama fi"],
  ["Ewe", "Me lↄ wo"],
  ["Extremaduran", "Te quieru"],
  ["Gallo", "Je la z'aime"],
  ["Gascon", "Que t'aimi"],
  ["Greenlandic", "Asavakkit"],
  ["Gwich'in", "Neet'ihthan"],
  ["Hmar", "Ka hmangai che"],
  ["Iloko", "Ayayatenka Ipatpategka Ikarkarayoka"],
  ["Innu (Montagnais)", "Tshemenuadeden"],
  ["Inuktitut", "ᓇᒡᓕᒋᕙᒋᑦ"],
  ["Jamaican", "Mi luv yuh"],
  ["Jenesch", "Ketta jaan bettu"],
  ["Jèrriais", "J't'aime J't'adouothe"],
  ["Kabardian", "Фӏыуэ узолъагъу"],
  ["Kabyle", "Hemmeleɣ-kem"],
  ["Kalmyk", "Би чамд дуртав"],
  ["Kapampangan", "Kaluguran daka"],
  ["Kaqchikel", "Yatin wajo'"],
  ["Kashubian", "Kuechum ce"],
  ["Kikuyu", "nĩngwendete"],
  ["Kiribati", "I tangiriko"],
  ["Klallam", "Nəsƛ̕éʔ cxʷ"],
  ["Kokborok", "Ang nono hamjakgo"],
  ["Kumyk", "Мен сизин сюемен"],
  ["Kwangali", "Na kuhara"],
  ["Lakota Sioux", "Thečhíȟila Iyótaŋčhila Čhaŋtóčhignake"],
  ["Laz", "მა სი ქყოროფ"],
  ["Lezgi", "Заз вун гзаф кIанда"],
  ["Livvi-Karelian", "Suvaičen sinuu"],
  ["Lozi", "Na ku lata"],
  ["Lule Sámi", "Mån æhtsáv duv"],
  ["Maithili", "हम अहाँ स प्रेम करेछी"],
  ["Manchu", "Bi shimbe hairambi"],
  ["Marshallese", "Ij io̧kwe eok"],
  ["Míkmaq", "Kesalul"],
  ["Mixtec (Alcozauca)", "Ku toulló ñeloosí"],
];

/** The same sentence, ready for the renderer: { lang, text }. */
export const phrases = (list = I_LOVE_YOU) => list.map(([lang, text]) => ({ lang, text }));

/** An evenly spaced pick of n languages, so a small flower still spans the world. */
export function sample(n, list = I_LOVE_YOU) {
  if (n >= list.length) return phrases(list);
  const out = [];
  for (let i = 0; i < n; i++) out.push(list[Math.round((i * (list.length - 1)) / (n - 1))]);
  return phrases(out);
}


/**
 * The garden's voice set.
 *
 * Every language, on every flower. The earlier set was cut to one language per
 * distinct script so that no two cards in one flower were the same picture
 * written twice; he overruled that, by voice note, in favour of more: every
 * language the garden can reach, duplicates by script and all. So the set is
 * simply the whole list, and a flower carries all of it.
 */
export const VOICES = I_LOVE_YOU.map(([lang]) => lang);

/** The voice set, ready for the renderer. */
export const voices = () => phrases();

/** A named few, when a flower wants the languages to mean something. */
export const HANDFUL = ['English', 'Arabic', 'Spanish', 'French', 'Japanese', 'Korean', 'Hindi', 'Swahili'];

export function named(names, list = I_LOVE_YOU) {
  const map = new Map(list);
  return names.filter((n) => map.has(n)).map((n) => ({ lang: n, text: map.get(n) }));
}
