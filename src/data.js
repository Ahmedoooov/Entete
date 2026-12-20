/* Données de l'application : ministères, académies, directions provinciales.
   Noms des ministères : gouvernement nommé le 16 octobre 2026.
   Tout est modifiable dans l'application. */

const ROYAUME = {
  ar: "المملكة المغربية",
  fr: "Royaume du Maroc",
  tz: "ⵜⴰⴳⵍⴷⵉⵜ ⵏ ⵍⵎⵖⵔⵉⴱ",
};

/* ar / fr / tz : listes de lignes. Une seule ligne = découpage automatique. */
const MINISTERES = [
  {
    id: "education",
    ar: ["وزارة التربية الوطنية والتعليم", "الأولي والتكوين المهني والتأهيل"],
    fr: ["Ministère de l’Éducation Nationale,", "du Préscolaire, de la Formation", "Professionnelle et de la Qualification"],
    tz: ["ⵜⴰⵎⴰⵡⴰⵙⵜ ⵏ ⵓⵙⴳⵎⵉ ⴰⵏⴰⵎⵓⵔ ⴷ ⵓⵙⵍⵎⴷ", "ⴰⵎⵣⵡⴰⵔⵓ ⴷ ⵓⵙⵎⵓⵜⵜⴳ ⴰⵣⵣⵓⵍⴰⵏ ⴷ ⵓⵙⵖⵔⵜ"],
  },
  { id: "sup", ar: ["وزارة التعليم العالي والبحث العلمي والابتكار"], fr: ["Ministère de l’Enseignement Supérieur, de la Recherche Scientifique et de l’Innovation"] },
  { id: "interieur", ar: ["وزارة الداخلية"], fr: ["Ministère de l’Intérieur"] },
  { id: "affaires-etrangeres", ar: ["وزارة الشؤون الخارجية والتعاون الإفريقي والمغاربة المقيمين بالخارج"], fr: ["Ministère des Affaires Étrangères, de la Coopération Africaine et des Marocains Résidant à l’Étranger"] },
  { id: "justice", ar: ["وزارة العدل"], fr: ["Ministère de la Justice"] },
  { id: "habous", ar: ["وزارة الأوقاف والشؤون الإسلامية"], fr: ["Ministère des Habous et des Affaires Islamiques"] },
  { id: "finances", ar: ["وزارة الاقتصاد والمالية والنجاعة العمومية"], fr: ["Ministère de l’Économie, des Finances et de la Performance Publique"] },
  { id: "equipement", ar: ["وزارة التجهيز والماء والغابات"], fr: ["Ministère de l’Équipement, de l’Eau et des Forêts"] },
  { id: "sante", ar: ["وزارة الصحة والحماية الاجتماعية"], fr: ["Ministère de la Santé et de la Protection Sociale"] },
  { id: "agriculture", ar: ["وزارة الفلاحة والصيد البحري والسيادة الغذائية"], fr: ["Ministère de l’Agriculture, de la Pêche Maritime et de la Souveraineté Alimentaire"] },
  { id: "famille", ar: ["وزارة الأسرة والتنمية الاجتماعية والمساواة"], fr: ["Ministère de la Famille, du Développement Social et de l’Égalité"] },
  { id: "industrie", ar: ["وزارة الصناعة والتجارة والاستثمار والإدماج الاقتصادي"], fr: ["Ministère de l’Industrie, du Commerce, de l’Investissement et de l’Inclusion Économique"] },
  { id: "jeunesse", ar: ["وزارة الشباب والثقافة والرياضة"], fr: ["Ministère de la Jeunesse, de la Culture et des Sports"] },
  { id: "transport", ar: ["وزارة النقل واللوجيستيك"], fr: ["Ministère du Transport et de la Logistique"] },
  { id: "energie", ar: ["وزارة الطاقة والمعادن والتنمية المستدامة"], fr: ["Ministère de l’Énergie, des Mines et du Développement Durable"] },
  { id: "emploi", ar: ["وزارة التشغيل والحوار الاجتماعي"], fr: ["Ministère de l’Emploi et du Dialogue Social"] },
  { id: "amenagement", ar: ["وزارة إعداد التراب الوطني والتعمير والإسكان وسياسة المدينة"], fr: ["Ministère de l’Aménagement du Territoire National, de l’Urbanisme, de l’Habitat et de la Politique de la Ville"] },
  { id: "ia", ar: ["وزارة الذكاء الاصطناعي والتحول الرقمي وإصلاح الإدارة"], fr: ["Ministère de l’Intelligence Artificielle, de la Transformation Numérique et de la Réforme de l’Administration"] },
  { id: "tourisme", ar: ["وزارة السياحة والصناعة التقليدية والاقتصاد التضامني"], fr: ["Ministère du Tourisme, de l’Artisanat et de l’Économie Solidaire"] },
  { id: "autre", ar: ["وزارة ..."], fr: ["Ministère de ..."], label: "Autre (saisie libre)" },
];

/* Académies régionales (AREF) et leurs directions provinciales : [arabe, français] */
const ACADEMIES = [
  { ar: "طنجة تطوان الحسيمة", fr: "Tanger-Tétouan-Al Hoceïma", dp: [
    ["طنجة أصيلة", "Tanger-Assilah"], ["المضيق الفنيدق", "M’diq-Fnideq"], ["تطوان", "Tétouan"], ["الفحص أنجرة", "Fahs-Anjra"],
    ["العرائش", "Larache"], ["الحسيمة", "Al Hoceïma"], ["شفشاون", "Chefchaouen"], ["وزان", "Ouezzane"] ] },
  { ar: "الشرق", fr: "l’Oriental", dp: [
    ["وجدة أنكاد", "Oujda-Angad"], ["الناظور", "Nador"], ["الدريوش", "Driouch"], ["جرادة", "Jerada"], ["بركان", "Berkane"],
    ["تاوريرت", "Taourirt"], ["جرسيف", "Guercif"], ["فجيج", "Figuig"] ] },
  { ar: "فاس مكناس", fr: "Fès-Meknès", dp: [
    ["فاس", "Fès"], ["مكناس", "Meknès"], ["الحاجب", "El Hajeb"], ["إفران", "Ifrane"], ["مولاي يعقوب", "Moulay Yacoub"],
    ["صفرو", "Sefrou"], ["بولمان", "Boulemane"], ["تاونات", "Taounate"], ["تازة", "Taza"] ] },
  { ar: "الرباط سلا القنيطرة", fr: "Rabat-Salé-Kénitra", dp: [
    ["الرباط", "Rabat"], ["سلا", "Salé"], ["الصخيرات تمارة", "Skhirate-Témara"], ["القنيطرة", "Kénitra"], ["الخميسات", "Khémisset"],
    ["سيدي قاسم", "Sidi Kacem"], ["سيدي سليمان", "Sidi Slimane"] ] },
  { ar: "بني ملال خنيفرة", fr: "Béni Mellal-Khénifra", dp: [
    ["بني ملال", "Béni Mellal"], ["أزيلال", "Azilal"], ["الفقيه بن صالح", "Fquih Ben Salah"], ["خنيفرة", "Khénifra"], ["خريبكة", "Khouribga"] ] },
  { ar: "الدار البيضاء سطات", fr: "Casablanca-Settat", dp: [
    ["أنفا", "Anfa"], ["الفداء مرس السلطان", "Al Fida-Mers Sultan"], ["عين السبع الحي المحمدي", "Aïn Sebaâ-Hay Mohammadi"],
    ["الحي الحسني", "Hay Hassani"], ["عين الشق", "Aïn Chock"], ["سيدي البرنوصي", "Sidi Bernoussi"], ["ابن مسيك", "Ben M’Sick"],
    ["مولاي رشيد", "Moulay Rachid"], ["المحمدية", "Mohammedia"], ["النواصر", "Nouaceur"], ["مديونة", "Médiouna"],
    ["الجديدة", "El Jadida"], ["سيدي بنور", "Sidi Bennour"], ["سطات", "Settat"], ["برشيد", "Berrechid"], ["بنسليمان", "Benslimane"] ] },
  { ar: "مراكش آسفي", fr: "Marrakech-Safi", dp: [
    ["مراكش", "Marrakech"], ["شيشاوة", "Chichaoua"], ["الحوز", "Al Haouz"], ["قلعة السراغنة", "El Kelâa des Sraghna"],
    ["الصويرة", "Essaouira"], ["الرحامنة", "Rehamna"], ["آسفي", "Safi"], ["اليوسفية", "Youssoufia"] ] },
  { ar: "درعة تافيلالت", fr: "Drâa-Tafilalet", dp: [
    ["الرشيدية", "Errachidia"], ["ورزازات", "Ouarzazate"], ["ميدلت", "Midelt"], ["تنغير", "Tinghir"], ["زاكورة", "Zagora"] ] },
  { ar: "سوس ماسة", fr: "Souss-Massa", dp: [
    ["أكادير إداوتنان", "Agadir Ida-Outanane"], ["إنزكان أيت ملول", "Inezgane-Aït Melloul"], ["اشتوكة أيت باها", "Chtouka-Aït Baha"],
    ["تارودانت", "Taroudant"], ["تزنيت", "Tiznit"], ["طاطا", "Tata"] ] },
  { ar: "كلميم واد نون", fr: "Guelmim-Oued Noun", dp: [
    ["كلميم", "Guelmim"], ["أسا الزاك", "Assa-Zag"], ["طانطان", "Tan-Tan"], ["سيدي إفني", "Sidi Ifni"] ] },
  { ar: "العيون الساقية الحمراء", fr: "Laâyoune-Sakia El Hamra", dp: [
    ["العيون", "Laâyoune"], ["بوجدور", "Boujdour"], ["طرفاية", "Tarfaya"], ["السمارة", "Es-Semara"] ] },
  { ar: "الداخلة وادي الذهب", fr: "Dakhla-Oued Ed-Dahab", dp: [
    ["وادي الذهب", "Oued Ed-Dahab"], ["أوسرد", "Aousserd"] ] },
];

/* Types d'établissement : [arabe, français] */
const TYPES = [
  { id: "primaire", ar: "مدرسة", fr: "École primaire", label: "École primaire — مدرسة ابتدائية" },
  { id: "groupe", ar: "مجموعة مدارس", fr: "Groupe scolaire", label: "Groupe scolaire — مجموعة مدارس" },
  { id: "communautaire", ar: "المدرسة الجماعاتية", fr: "École communautaire", label: "École communautaire — مدرسة جماعاتية" },
  { id: "college", ar: "الثانوية الإعدادية", fr: "Collège", label: "Collège — ثانوية إعدادية" },
  { id: "lycee", ar: "الثانوية التأهيلية", fr: "Lycée qualifiant", label: "Lycée qualifiant — ثانوية تأهيلية" },
  { id: "aucun", ar: "", fr: "", label: "Autre (je tape le nom complet)" },
];
