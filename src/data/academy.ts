export interface AcademyModule {
  id: string;
  track: 'student' | 'teacher';
  title: string;
  category: string;
  duration: string;
  level: string;
  summary: string;
  lessons: Array<{ id: string; title: string; content: string; example: string }>;
  task: string;
  quiz: Array<{ question: string; options: string[]; correctIndex: number }>;
}

export const STUDENT_ACADEMY_MODULES: AcademyModule[] = [
  {
    id: 'st-bilimsel-yontem',
    track: 'student',
    title: 'Bilimsel Araştırma Yöntemleri',
    category: 'Bilimsel Düşünme',
    duration: '25 dk',
    level: 'Tüm Kademeler',
    summary: 'Gözlem yapma, araştırma sorusu kurma, değişkenleri kontrol etme ve kanıta dayalı sonuç çıkarma.',
    lessons: [
      {
        id: 'l1',
        title: 'Gözlemden Problem Cümlesine',
        content: 'Bilimsel araştırma meraklı bir gözlemle başlar. İyi bir problem cümlesi açık, sınırları belli ve ölçülebilir olmalıdır.',
        example: 'Belirsiz: "Su israfı kötüdür." -> Güçlü: "Okul lavabolarında fotoselli musluk kullanımı haftalık su tüketimini nasıl etkiler?"',
      },
      {
        id: 'l2',
        title: 'Bağımsız, Bağımlı ve Kontrol Değişkenleri',
        content: 'Deneyde senin değiştirdiğin etken bağımsız değişken, ölçtüğün sonuç bağımlı değişken, sabit tuttuğun her şey kontrol değişkenidir.',
        example: 'Bitki büyümesi deneyinde ışık rengi (bağımsız), boy uzaması (bağımlı), su miktarı ve toprak türü (kontrol) olur.',
      },
    ],
    task: 'Kendi proje fikrindeki bağımsız, bağımlı ve en az 2 kontrol değişkenini belirleyip Proje Atölyesi > Yöntem aşamasına kaydet.',
    quiz: [
      {
        question: 'Bir deneyde araştırmacının bilerek değiştirdiği değişkene ne ad verilir?',
        options: ['Bağımlı değişken', 'Bağımsız değişken', 'Kontrol değişkeni', 'Rastgele hata'],
        correctIndex: 1,
      },
      {
        question: 'Hangisi bilimsel etik açısından kesinlikle yasaktır?',
        options: ['Deneyi 3 kez tekrarlamak', 'Beklenmeyen sonucu dürüstçe raporlamak', 'Eksik ölçümleri tahminle uydurmak', 'Danışmandan geri bildirim almak'],
        correctIndex: 2,
      },
    ],
  },
  {
    id: 'st-problem-cozme',
    track: 'student',
    title: 'Problem Çözme ve Tasarım Odaklı Düşünme',
    category: 'İnovasyon',
    duration: '20 dk',
    level: '7–19 Yaş',
    summary: 'Empati kurma, 5 Neden analizi, sorun ağacı, fikir üretme ve hızlı prototipleme adımları.',
    lessons: [
      {
        id: 'l1',
        title: 'Empati ve Gerçek İhtiyaç Keşfi',
        content: 'Çözüm üretmeden önce sorunu yaşayan kişiyi dinlemek gerekir. Tasarım odaklı düşünme; Empati, Tanımlama, Fikir Üretme, Prototip ve Test adımlarından oluşur.',
        example: 'Okul çantası ağırlığı için çözüm tasarlamadan önce 20 öğrenciyle ağırlık ölçümü ve kısa görüşme yapmak.',
      },
      {
        id: 'l2',
        title: '5 Neden ve SCAMPER Tekniği',
        content: 'Bir soruna beş kez "Neden?" sorarak kök nedene inebilir; SCAMPER sorularıyla mevcut bir fikri özgünleştirebilirsin.',
        example: 'Kantin sırası neden uzun? -> Ödeme yavaş -> Bozuk para beklemek zaman alıyor -> Temassız/ön sipariş çözümü.',
      },
    ],
    task: 'Dijital Araçlar bölümündeki 5 Neden veya SCAMPER aracını kullanarak kendi problemin için bir analiz kaydet.',
    quiz: [
      {
        question: 'Tasarım odaklı düşünmenin ilk adımı hangisidir?',
        options: ['Hemen pahalı prototip üretmek', 'Kullanıcıyla empati kurmak', 'Poster basmak', 'Yarışma ödülünü hesaplamak'],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'st-kodlama-algoritma',
    track: 'student',
    title: 'Algoritmik Düşünme, Scratch, Python ve Arduino',
    category: 'Kodlama & Robotik',
    duration: '35 dk',
    level: 'İlkokul – Lise',
    summary: 'Akış şemaları, Scratch blokları, Python veri analizi, Arduino sensör bağlantıları ve devre güvenliği.',
    lessons: [
      {
        id: 'l1',
        title: 'Algoritma ve Akış Şeması',
        content: 'Karmaşık bir problemi küçük, sıralı ve tekrarlanabilir adımlara bölmek algoritmik düşünmenin temelidir.',
        example: 'Akıllı sulama akışı: Sensörü oku -> Nem < %35 mi? -> Evet ise pompayı 5 sn çalıştır -> 10 dk bekle.',
      },
      {
        id: 'l2',
        title: 'Arduino, IoT ve Elektronik Güvenlik',
        content: 'Düşük voltajlı (3.3V–5V) devrelerde bile kısa devre, pil ısınması ve lehimleme risklerine karşı mutlaka yetişkin/öğretmen gözetiminde çalışılmalıdır.',
        example: 'LED bağlantısında her zaman uygun direnç (ör. 220Ω) kullanmak ve güç vermeden önce devreyi danışmana kontrol ettirmek.',
      },
    ],
    task: 'Dijital Araçlar > Kod Deneme Alanında basit bir sensör eşik karar algoritması yaz ve çalıştır.',
    quiz: [
      {
        question: 'Elektronik prototip kurarken güç vermeden önce ne yapılmalıdır?',
        options: ['Doğrudan yüksek voltaj bağlanmalıdır', 'Devre bağlantıları kısa devreye karşı danışmanla kontrol edilmelidir', 'Dirençler çıkarılmalıdır', 'Kablolar açık bırakılmalıdır'],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'st-yapay-zeka',
    track: 'student',
    title: 'Yapay Zekâ, Makine Öğrenmesi ve Veri Analizi',
    category: 'Yapay Zekâ & Veri',
    duration: '30 dk',
    level: 'Ortaokul – Lise',
    summary: 'Veri toplama, veri temizleme, temel istatistik, grafik yorumlama ve sorumlu yapay zekâ kullanımı.',
    lessons: [
      {
        id: 'l1',
        title: 'Veri Kalitesi ve Grafik Seçimi',
        content: 'Zaman içindeki değişimler için çizgi grafiği, kategorileri karşılaştırmak için sütun grafiği, iki sayısal değişkenin ilişkisi için dağılım grafiği seçilir.',
        example: '7 günlük okul elektrik tüketimi -> Çizgi grafiği; Sınıflara göre geri dönüşüm miktarı -> Sütun grafiği.',
      },
      {
        id: 'l2',
        title: 'Etik ve Güvenilir Yapay Zekâ',
        content: 'Yapay zekâ modelleri yanılabilir (halüsinasyon üretebilir). Akademik kaynakları ve verileri her zaman birincil kaynaklardan doğrulamalısın.',
        example: 'Yapay zekâdan yöntemini eleştirmesini isteyebilirsin, ancak yapmadığın bir deneyin verisini üretmesini asla istememelisin.',
      },
    ],
    task: 'Dijital Araçlar > Grafik Oluşturucu ile kendi örnek ölçüm tablonu grafiğe dönüştür.',
    quiz: [
      {
        question: 'Zaman içindeki sıcaklık değişimini göstermek için en uygun grafik hangisidir?',
        options: ['Çizgi grafiği', 'Pasta grafiği', 'Kelime bulutu', 'Akış şeması'],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'st-akademik-etik',
    track: 'student',
    title: 'Akademik Kaynak Tarama, APA 7 ve Bilimsel Etik',
    category: 'Raporlama & Etik',
    duration: '25 dk',
    level: 'Ortaokul – Lise',
    summary: 'DergiPark, Google Akademik ve YÖK Tez taraması, APA 7 kaynakça yazımı ve intihalden kaçınma.',
    lessons: [
      {
        id: 'l1',
        title: 'Güvenilir Kaynak Seçimi',
        content: 'Hakemli dergiler (DergiPark, TR Dizin), üniversite tezleri (YÖK Ulusal Tez Merkezi) ve resmî kurum raporları (TÜBİTAK, NASA, MEB) güvenilir bilgi kaynaklarıdır.',
        example: 'Anonim blog yazıları yerine hakemli makale ve resmî kurum istatistiklerini kaynak göstermek.',
      },
      {
        id: 'l2',
        title: 'APA 7 Temel Kuralı',
        content: 'Metin içinde (Yazar, Yıl) biçiminde atıf yapılır ve kaynakçada yazar soyadı, ad baş harfi, yıl, başlık ve kaynak bilgisi alfabetik sıralanır.',
        example: 'Yılmaz, A. (2025). Ortaokul öğrencilerinde su okuryazarlığı. Eğitim Bilimleri Dergisi, 12(2), 45-60.',
      },
    ],
    task: 'Dijital Araçlar > APA 7 Kaynakça Oluşturucu ile projen için en az 2 gerçek kaynak künyesi oluştur.',
    quiz: [
      {
        question: 'Başka bir yazarın cümlesini kaynak göstermeden rapora kopyalamak nedir?',
        options: ['Özgün değer', 'İntihal (etik ihlal)', 'Hipotez', 'Bulgular'],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'st-rapor-sunum',
    track: 'student',
    title: 'Proje Raporu, Poster, Sunum ve Sürdürülebilir Kalkınma',
    category: 'Sunum & İnovasyon',
    duration: '25 dk',
    level: 'Tüm Kademeler',
    summary: 'Etkili proje raporu yazımı, görsel poster kuralları, 5 dakikalık jüri sunumu ve BM Sürdürülebilir Kalkınma Amaçları.',
    lessons: [
      {
        id: 'l1',
        title: 'Etkili Poster ve Jüri Sunumu',
        content: 'Posterde uzun paragraflar yerine büyük başlıklar, net grafikler ve kısa maddeler kullan. Sunumda problem, özgün çözüm, kanıt ve toplumsal etkiye odaklan.',
        example: '5 dakikalık sunum dağılımı: 1 dk Problem, 1 dk Çözüm/Yöntem, 2 dk Bulgular/Prototip, 1 dk Sonuç ve Etki.',
      },
      {
        id: 'l2',
        title: '3B Modelleme, Girişimcilik ve SKA Bağlantısı',
        content: 'Projeni Birleşmiş Milletler’in 17 Sürdürülebilir Kalkınma Amacından (ör. Temiz Su, İklim Eylemi, Nitelikli Eğitim) biriyle ilişkilendirmek etkisini güçlendirir.',
        example: 'Güneş enerjili sulama modeli -> SKA 6 (Temiz Su) ve SKA 7 (Erişilebilir Temiz Enerji).',
      },
    ],
    task: 'Dijital Araçlar > Poster Tasarım Aracı ile proje posterinin taslağını hazırla ve PNG olarak indir.',
    quiz: [
      {
        question: 'İyi bir yarışma posterinde hangisi tercih edilmelidir?',
        options: ['Çok küçük puntolu uzun paragraflar', 'Okunaklı başlıklar, grafikler ve özlü maddeler', 'Kaynakçasız görseller', 'Sadece başlık'],
        correctIndex: 1,
      },
    ],
  },
];

export const TEACHER_ACADEMY_MODULES: AcademyModule[] = [
  {
    id: 'tr-tubitak-danismanlik',
    track: 'teacher',
    title: 'TÜBİTAK 2204-A/B Proje Danışmanlığı ve Bilimsel Yöntem',
    category: 'Ulusal Proje Danışmanlığı',
    duration: '40 dk',
    level: 'Öğretmen / Danışman',
    summary: 'Nicel, nitel ve karma araştırma desenleri, evren-örneklem, geçerlik-güvenirlik, etik izinler ve öğrenci sahipliğini koruyan danışmanlık.',
    lessons: [
      {
        id: 't1',
        title: 'Danışman Öğretmenin Etik Sınırları',
        content: 'Danışman öğretmen projeyi öğrencinin yerine yazmaz; metodoloji, kaynak tarama, deney güvenliği ve bilimsel raporlama standartlarında rehberlik eder.',
        example: 'Öğrencinin metnini doğrudan silmek yerine ProjeLab ortak alanında "Düzenleme Önerisi" ve yönlendirici sorular bırakmak.',
      },
      {
        id: 't2',
        title: 'Araştırma Deseni Seçimi (Nicel / Nitel / Karma / Tasarım)',
        content: 'Deneysel araştırmalarda değişken kontrolü, tarama çalışmalarında ölçek güvenirliği, tasarım projelerinde ise performans doğrulama testleri kritik öneme sahiptir.',
        example: 'Anket çalışmalarında geçerlik-güvenirlik çalışması yapılmış izinli ölçek kullanımı ve kurum/veli onamı.',
      },
    ],
    task: 'Öğretmen Panelinden bir öğrencinin projesine yönlendirici geri bildirim ve düzenleme önerisi ekleyin.',
    quiz: [
      {
        question: 'TÜBİTAK proje danışmanlığında temel etik ilke hangisidir?',
        options: ['Raporu danışmanın yazması', 'Öğrencinin özgün katkısını ve bilimsel dürüstlüğü korumak', 'Veri yetersizse tahmin eklemek', 'Kaynakları gizlemek'],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'tr-teknofest-yonetim',
    track: 'teacher',
    title: 'TEKNOFEST Takım Yönetimi ve Mühendislik Tasarım Süreci',
    category: 'TEKNOFEST & STEM',
    duration: '35 dk',
    level: 'Öğretmen / Danışman',
    summary: 'Kategori şartname analizi, görev dağılımı, ÖTR/KTR rapor yapısı, prototip güvenliği ve jüri provası yönetimi.',
    lessons: [
      {
        id: 't1',
        title: 'Kategoriye Özel Raporlama Disiplini',
        content: 'Her TEKNOFEST yarışmasının rapor aşamaları farklıdır. Eğitim Teknolojilerinde pedagojik uyum öne çıkarken, Akıllı Ulaşım/Tarım kategorilerinde ÖTR-KTR mühendislik doğrulamaları gerekir.',
        example: 'Yarışma şartnamesindeki puanlama ağırlıklarına göre iş paketlerini Gantt şemasına dağıtmak.',
      },
      {
        id: 't2',
        title: 'Atölye ve Prototip Güvenliği',
        content: 'LiPo bataryalar, lehimleme, 3B yazıcı sıcak uçları ve hareketli mekanizmalarda koruyucu donanım ve yetişkin gözetimi zorunludur.',
        example: 'Test öncesi güvenlik kontrol listesi oluşturmak ve hata kayıt defteri (bug/issue log) tutmak.',
      },
    ],
    task: 'TEKNOFEST Mühendislik Atölyesinde bir takım için teknik gereksinim ve risk matrisi oluşturun.',
    quiz: [
      {
        question: 'TEKNOFEST raporlamasında neden tek bir sabit şablon kullanılmamalıdır?',
        options: ['Her kategorinin güncel şartname aşamaları ve rubrik ağırlıkları farklıdır', 'Rapor gerekmediği için', 'Yalnızca afiş istendiği için', 'Bütçe istenmediği için'],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'tr-erasmus-yazma',
    track: 'teacher',
    title: 'Erasmus+ KA122-SCH ve KA210-SCH Proje Yazma Akademisi',
    category: 'Uluslararası Projeler',
    duration: '45 dk',
    level: 'Öğretmen / Koordinatör',
    summary: 'İhtiyaç analizi, SMART hedefler, Avrupa katma değeri, KA122 birim maliyet vs KA210 götürü hibe modeli, kalite standartları ve değerlendirici bakış açısı.',
    lessons: [
      {
        id: 't1',
        title: 'KA122-SCH ve KA210-SCH Temel Ayrımı',
        content: 'KA122-SCH kurumsal kapasite ve öğrenme hareketliliğine (birim maliyet) odaklanır; KA210-SCH ise en az 2 ülkeden ortakların götürü hibeyle (30.000 €/60.000 €) ortak ürün ve iş birliği üretmesine odaklanır.',
        example: 'Öğretmenlerin yurt dışında işbaşı gözlemi -> KA122-SCH · 3 ülkenin ortak dijital kapsayıcılık rehberi üretmesi -> KA210-SCH.',
      },
      {
        id: 't2',
        title: 'Değerlendiricilerin Aradığı Mantıksal Tutarlılık',
        content: 'İhtiyaç Analizi -> SMART Hedefler -> Faaliyetler -> Bütçe -> Ölçülebilir Etki -> Sürdürülebilirlik zinciri kopukluk olmadan bağlanmalıdır.',
        example: 'İhtiyaç analizinde tespit edilmemiş bir konuda yurt dışı kurs talep etmek puan kaybına yol açar.',
      },
    ],
    task: 'Erasmus+ Karar Destek Sihirbazını tamamlayıp kurumunuz için uygun çağrı türünü belirleyin.',
    quiz: [
      {
        question: 'KA210-SCH projelerinin finansman modeli hangisidir?',
        options: ['Yalnızca günlük harcırah', 'Götürü hibe (Lump Sum) modeli', 'Kredi finansmanı', 'Bireysel burs'],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'tr-etwinning-kalite',
    track: 'teacher',
    title: 'eTwinning Proje Geliştirme, Maarif Modeli ve Kalite Etiketi',
    category: 'eTwinning & Pedagoji',
    duration: '35 dk',
    level: 'Öğretmen',
    summary: 'Gerçek uluslararası öğrenci iş birliği, karma takımlar, e-güvenlik, öğretim programı entegrasyonu ve Ulusal/Avrupa Kalite Etiketi farkı.',
    lessons: [
      {
        id: 't1',
        title: 'Paralel Çalışma Yerine Gerçek İş Birliği',
        content: 'Kaliteli bir eTwinning projesinde her okul kendi etkinliğini ayrı ayrı yüklemekle kalmaz; uluslararası karma öğrenci grupları birbirlerinin çıktısı üzerine ekleme yaparak ortak ürün üretir.',
        example: 'Karma takımların ortak hikâyenin ardışık bölümlerini yazması veya farklı ülkelerden toplanan su verilerini tek grafikte birleştirmesi.',
      },
      {
        id: 't2',
        title: 'Ulusal ve Avrupa Kalite Etiketi Ayrımı',
        content: 'Öğretmenler önce Ulusal Kalite Etiketi’ne başvurur; Avrupa Kalite Etiketi ayrı bir başvuruyla değil, ilgili ülkelerin Ulusal Destek Servislerinin aday göstermesi ve ortaklık şartlarının sağlanmasıyla verilir.',
        example: 'TwinSpace’te e-güvenlik, veli izin beyanı, kazanım eşleştirmesi ve değerlendirme kanıtlarını düzenli arşivlemek.',
      },
    ],
    task: 'eTwinning Kalite Etiketi Hazırlık Merkezinde 5 temel kriter için öz değerlendirme yapın.',
    quiz: [
      {
        question: 'Avrupa Kalite Etiketi nasıl alınır?',
        options: ['Doğrudan ücret ödeyerek', 'Ulusal Kalite Etiketi sonrasında ilgili UDS adaylığı ve uluslararası kriterlerle', 'Proje başlamadan önce', 'Yalnızca tek okulla'],
        correctIndex: 1,
      },
    ],
  },
  {
    id: 'tr-yapay-zeka-pedagoji',
    track: 'teacher',
    title: 'Eğitimde Yapay Zekâ, Veri Analizi ve Dijital Güvenlik',
    category: 'Dijital Pedagoji',
    duration: '30 dk',
    level: 'Öğretmen / Yönetici',
    summary: 'Proje tabanlı öğrenmede sorumlu yapay zekâ, KVKK çocuk veri güvenliği, rubrik tabanlı ölçme ve anket verisi yorumlama.',
    lessons: [
      {
        id: 't1',
        title: 'KVKK ve Öğrenci Verilerinin Anonimleştirilmesi',
        content: 'Proje belgeleri veya yapay zekâ incelemelerinde öğrencilerin T.C. kimlik numarası, telefonu, açık adresi veya izinsiz yüz fotoğrafı asla paylaşılmamalıdır.',
        example: 'Proje galerisinde veya sanal sergide öğrenci adları yerine takma ad kullanmak ve veli-öğretmen-öğrenci üçlü onayı almak.',
      },
    ],
    task: 'Öğretmen Panelinde rubrik tabanlı öğrenci gelişim değerlendirmesi oluşturun.',
    quiz: [
      {
        question: 'Yapay zekâ araçlarına proje belgesi yüklerken hangi önlem alınmalıdır?',
        options: ['Tüm öğrenci telefonları eklenmelidir', 'Kişisel veriler anonimleştirilmelidir', 'Şifreler paylaşılmalıdır', 'İzin gerekmez'],
        correctIndex: 1,
      },
    ],
  },
];

export interface OfficialResourceItem {
  id: string;
  title: string;
  organization: string;
  program: string;
  type: string;
  ageGroup: string;
  year: string;
  version: string;
  lastChecked: string;
  freshness: 'Güncel' | 'Kontrol Önerilir';
  url: string;
  description: string;
  isOfficialTemplate: boolean;
}

export const RESOURCE_LIBRARY: OfficialResourceItem[] = [
  { id: 'r1', title: 'TÜBİTAK 2204-A Lise Araştırma Projeleri Rehberi', organization: 'TÜBİTAK', program: 'TÜBİTAK 2204-A', type: 'Yarışma Rehberi', ageGroup: '14-16 / 17-19', year: '2026', version: 'Güncel Kılavuz', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://www.tubitak.gov.tr/', description: 'Başvuru koşulları, ana ve tematik alanlar, rapor yazım kuralları ve değerlendirme ölçütleri.', isOfficialTemplate: true },
  { id: 'r2', title: 'TÜBİTAK 2204-B Ortaokul Araştırma Projeleri Rehberi', organization: 'TÜBİTAK', program: 'TÜBİTAK 2204-B', type: 'Yarışma Rehberi', ageGroup: '11-13', year: '2026', version: 'Güncel Kılavuz', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://www.tubitak.gov.tr/', description: 'Ortaokul proje başvuruları, bilimsel etik kuralları ve rapor şablonu bağlantıları.', isOfficialTemplate: true },
  { id: 'r3', title: 'TEKNOFEST Yarışma Şartnameleri Merkezi', organization: 'TEKNOFEST / T3 Vakfı', program: 'TEKNOFEST', type: 'Yarışma Şartnamesi', ageGroup: '7-19', year: '2026', version: 'Güncel Şartnameler', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://www.teknofest.org/tr/yarismalar/', description: 'Tüm eğitim kademelerine yönelik güncel TEKNOFEST kategori şartnameleri ve rapor takvimleri.', isOfficialTemplate: true },
  { id: 'r4', title: 'DergiPark Akademik Makale Arşivi', organization: 'TÜBİTAK ULAKBİM', program: 'Tüm Programlar', type: 'Bilimsel Makale', ageGroup: '14-19 / Öğretmen', year: '2026', version: 'Açık Erişim', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://dergipark.org.tr/', description: 'Türkiye’de yayımlanan hakemli akademik dergilere ücretsiz tam metin erişim.', isOfficialTemplate: false },
  { id: 'r5', title: 'Google Akademik (Google Scholar)', organization: 'Google', program: 'Tüm Programlar', type: 'Bilimsel Makale', ageGroup: '14-19 / Öğretmen', year: '2026', version: 'Arama Motoru', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://scholar.google.com/', description: 'Ulusal ve uluslararası akademik literatür taraması ve atıf inceleme.', isOfficialTemplate: false },
  { id: 'r6', title: 'YÖK Ulusal Tez Merkezi', organization: 'YÖK', program: 'TÜBİTAK / Öğretmen', type: 'Açık Erişimli Tez', ageGroup: '14-19 / Öğretmen', year: '2026', version: 'Resmî Arşiv', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://tez.yok.gov.tr/', description: 'Yüksek lisans ve doktora tezlerinde literatür taraması ve araştırma yöntemi incelemesi.', isOfficialTemplate: false },
  { id: 'r7', title: 'TR Dizin', organization: 'TÜBİTAK ULAKBİM', program: 'TÜBİTAK / Öğretmen', type: 'Bilimsel Makale', ageGroup: '14-19 / Öğretmen', year: '2026', version: 'Ulusal Dizin', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://trdizin.gov.tr/', description: 'Fen ve sosyal bilimlerde güvenilir ulusal hakemli yayın tarama platformu.', isOfficialTemplate: false },
  { id: 'r8', title: 'NASA STEM Engagement & Uzay Kaynakları', organization: 'NASA', program: 'TÜBİTAK / TEKNOFEST', type: 'Deney Kılavuzu', ageGroup: '7-19', year: '2026', version: 'Açık Kaynak', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://www.nasa.gov/learning-resources/', description: 'Uzay, havacılık, dünya gözlemi ve STEM etkinlik rehberleri.', isOfficialTemplate: false },
  { id: 'r9', title: 'CERN Eğitim ve Parçacık Fiziği Kaynakları', organization: 'CERN', program: 'TÜBİTAK 2204-A', type: 'Eğitim Materyali', ageGroup: '14-19 / Öğretmen', year: '2026', version: 'Açık Eğitim', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://home.cern/resources', description: 'Modern fizik, açık veri setleri ve öğretmen çalışma materyalleri.', isOfficialTemplate: false },
  { id: 'r10', title: 'ESA Eğitim (Avrupa Uzay Ajansı)', organization: 'ESA', program: 'TÜBİTAK / TEKNOFEST / eTwinning', type: 'Deney Kılavuzu', ageGroup: '7-19', year: '2026', version: 'ESA Education', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://www.esa.int/Education', description: 'İklim dedektifleri, Astro Pi ve uzay teknolojileri eğitim projeleri.', isOfficialTemplate: false },
  { id: 'r11', title: 'MEB Öğretim Programları & Türkiye Yüzyılı Maarif Modeli', organization: 'MEB', program: 'Tüm Programlar', type: 'Öğretim Programı', ageGroup: 'Öğretmen', year: '2026', version: 'Yürürlükteki Müfredat', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://mufredat.meb.gov.tr/', description: 'Güncel ders kazanımları ve öğrenme çıktılarının resmî kaynağı.', isOfficialTemplate: true },
  { id: 'r12', title: 'EBA (Eğitim Bilişim Ağı)', organization: 'MEB YEĞİTEK', program: 'Öğrenci / Öğretmen', type: 'Eğitim Videoları', ageGroup: '7-19', year: '2026', version: 'Resmî Portal', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://www.eba.gov.tr/', description: 'Ders içerikleri, etkileşimli deneyler ve eğitim videoları.', isOfficialTemplate: true },
  { id: 'r13', title: 'Scientix Avrupa STEM Topluluğu', organization: 'European Schoolnet', program: 'eTwinning / Erasmus+', type: 'Deney Kılavuzu', ageGroup: 'Öğretmen', year: '2026', version: 'STEM Portal', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://www.scientix.eu/', description: 'Avrupa genelinde açık erişimli STEM ders planları ve laboratuvar etkinlikleri.', isOfficialTemplate: false },
  { id: 'r14', title: 'BM Sürdürülebilir Kalkınma Amaçları (SKA)', organization: 'Birleşmiş Milletler', program: 'Tüm Programlar', type: 'Tematik Rehber', ageGroup: '7-19 / Öğretmen', year: '2026', version: '17 Amaç', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://sdgs.un.org/goals', description: 'İklim, temiz su, nitelikli eğitim ve sürdürülebilir şehirler için küresel proje hedefleri.', isOfficialTemplate: true },
  { id: 'r15', title: 'Türkiye Ulusal Ajansı Erasmus+ Rehberleri', organization: 'Türkiye Ulusal Ajansı', program: 'Erasmus+ KA122 / KA210', type: 'Yarışma Rehberi', ageGroup: 'Öğretmen', year: '2026', version: 'Resmî Kılavuz', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://www.ua.gov.tr/', description: 'Ulusal çağrı duyuruları, başvuru formları ve değerlendirme kılavuzları.', isOfficialTemplate: true },
  { id: 'r16', title: 'European School Education Platform (ESEP) & eTwinning', organization: 'Avrupa Komisyonu', program: 'eTwinning / Erasmus+', type: 'Resmî Platform', ageGroup: 'Öğretmen', year: '2026', version: 'ESEP', lastChecked: '2026-12-01', freshness: 'Güncel', url: 'https://school-education.ec.europa.eu/', description: 'TwinSpace çalışma alanı, ortak bulma ve Avrupa eğitim topluluğu.', isOfficialTemplate: true },
];

export const CALENDAR_EVENTS = [
  { id: 'ev-1', title: 'TÜBİTAK 2204-A Proje Başvuru Hazırlık Dönemi', date: '2027-01-22', program: 'TÜBİTAK 2204-A', category: 'Başvuru Son Tarihi (Tahmini/Kontrol Ediniz)', audience: 'Lise & Öğretmen', officialUrl: 'https://www.tubitak.gov.tr/' },
  { id: 'ev-2', title: 'TÜBİTAK 2204-B Ortaokul Proje Başvuru Dönemi', date: '2027-02-12', program: 'TÜBİTAK 2204-B', category: 'Başvuru Son Tarihi (Tahmini/Kontrol Ediniz)', audience: 'Ortaokul & Öğretmen', officialUrl: 'https://www.tubitak.gov.tr/' },
  { id: 'ev-3', title: 'TEKNOFEST Yarışma Takım Başvuruları', date: '2027-02-20', program: 'TEKNOFEST', category: 'Başvuru Son Tarihi', audience: 'İlkokul–Üniversite', officialUrl: 'https://www.teknofest.org/tr/yarismalar/' },
  { id: 'ev-4', title: 'Erasmus+ KA122-SCH (1. Çağrı) Başvuru Dönemi', date: '2027-02-23', program: 'Erasmus+ KA122-SCH', category: 'AB Çağrısı (Brüksel Saati)', audience: 'Öğretmen & Kurum', officialUrl: 'https://www.ua.gov.tr/' },
  { id: 'ev-5', title: 'Erasmus+ KA210-SCH (1. Çağrı) Başvuru Dönemi', date: '2027-03-05', program: 'Erasmus+ KA210-SCH', category: 'AB Çağrısı (Brüksel Saati)', audience: 'Öğretmen & Kurum', officialUrl: 'https://www.ua.gov.tr/' },
  { id: 'ev-6', title: '14 Mart Dünya Pi Günü Bilim ve Matematik Etkinliği', date: '2027-03-14', program: 'Bilimsel Özel Gün', category: 'Bilim Şenliği', audience: 'Tüm Kullanıcılar', officialUrl: 'https://www.unesco.org/' },
  { id: 'ev-7', title: '9 Mayıs eTwinning Günü & Avrupa Günü Çevrim İçi Şenliği', date: '2027-05-09', program: 'eTwinning', category: 'Uluslararası Etkinlik', audience: 'Öğretmen & Öğrenci', officialUrl: 'https://school-education.ec.europa.eu/' },
  { id: 'ev-8', title: 'eTwinning Ulusal Kalite Etiketi Başvuru Hazırlığı', date: '2027-06-15', program: 'eTwinning', category: 'Kalite Etiketi', audience: 'Öğretmen', officialUrl: 'https://school-education.ec.europa.eu/' },
];

export const BADGE_CATALOG = [
  { id: 'Meraklı Kâşif', description: 'ProjeLab’a katıldın ve ilk bilimsel adımını attın.', xp: 50 },
  { id: 'Problem Avcısı', description: 'Gerçek bir yaşam problemini tanımlayıp analiz ettin.', xp: 100 },
  { id: 'Fikir Mimarı', description: 'Özgün proje fikrini ve hedeflerini oluşturdun.', xp: 150 },
  { id: 'Genç Araştırmacı', description: 'Literatür taraması ve yöntem aşamasını tamamladın.', xp: 200 },
  { id: 'Kodlama Ustası', description: 'Kod deneme veya algoritma araçlarını aktif kullandın.', xp: 150 },
  { id: 'Veri Dedektifi', description: 'Veri tablosu, istatistik veya grafik oluşturucu kullandın.', xp: 150 },
  { id: 'Çevre Kahramanı', description: 'Sürdürülebilirlik ve çevre odaklı bir proje başlattın.', xp: 150 },
  { id: 'Prototip Tasarımcısı', description: 'Prototip veya deney tasarımını tamamladın.', xp: 200 },
  { id: 'Bilimsel Etik Elçisi', description: 'Risk analizi ve bilimsel etik kontrolünü eksiksiz geçtin.', xp: 200 },
  { id: 'Genç Mucit', description: 'Bir projede %75 üzeri ilerlemeye ulaştın.', xp: 300 },
  { id: 'Sunum Ustası', description: 'Poster, sunum veya sanal jüri provasını tamamladın.', xp: 250 },
];

export const DAILY_FACTS = [
  'Bal arıları karmaşık geometrik açıları ölçmeden, en az balmumuyla en fazla alan kaplayan altıgen petekler örer.',
  'Güneş ışığının Dünya’ya ulaşması yaklaşık 8 dakika 20 saniye sürer.',
  'Bir litre atık kızartma yağı, lavaboya döküldüğünde yaklaşık bir milyon litre temiz suyu kirletebilir.',
  'İnsan beyni yaklaşık 86 milyar nöron içerir ve öğrenme sırasında sürekli yeni bağlantılar kurar.',
];

export const MOTIVATION_QUOTES = [
  '“Hayatta en hakiki mürşit ilimdir.” — Mustafa Kemal Atatürk',
  '“Merak, bilimsel keşfin ilk kıvılcımıdır; soru sormaktan asla vazgeçme.”',
  '“Her büyük icat, küçük bir gözlem ve sabırlı bir denemeyle başladı.”',
  '“Birlikte düşünen ve paylaşan öğrenciler, daha sürdürülebilir bir gelecek kurar.”',
];

export const WEEKLY_SCIENCE_CHALLENGE = {
  question: 'Okul bahçesinde yaz aylarında asfalt zemin ile çim alan arasında neden büyük bir sıcaklık farkı oluşur ve bunu ölçmek için nasıl bir deney kurarsın?',
  hint: 'Yüzeylerin güneş ışığını yansıtma oranı (albedo) ve terleme/buharlaşma etkisini düşünerek kontrol değişkenlerini belirle.',
};

export const WEEKLY_SCIENTIST = {
  name: 'Prof. Dr. Aziz Sancar',
  field: 'Biyokimya ve Moleküler Biyoloji',
  highlight: 'Hücrelerin hasarlı DNA’yı nasıl onardığını haritalayan çalışmalarıyla 2015 Nobel Kimya Ödülü’nü kazanmıştır.',
  lesson: 'Disiplinli çalışma, sabırlı deney tekrarı ve bilimsel merakın en güçlü örneklerinden biridir.',
};

export const FAQ_ITEMS = [
  {
    q: 'Öğrenciler kayıt olurken gerçek ad ve soyad veya T.C. kimlik numarası girmek zorunda mı?',
    a: 'Hayır. KVKK ve çocuk veri güvenliği ilkeleri gereği öğrenciler yalnızca takma ad, yaş aralığı, eğitim kademesi ve avatar seçerek kayıt olur. T.C. kimlik numarası, telefon numarası, açık adres veya gerçek profil fotoğrafı istenmez.',
  },
  {
    q: 'Proje Asistanım benim yerime bütün proje raporunu yazar mı?',
    a: 'Hayır. Proje Asistanım eğitsel bir rehberdir; seni düşündüren sorular sorar, yöntemini ve metnini iyileştirmene yardımcı olur ama bilimsel etik gereği projeyi senin yerine yazmaz ve sahte veri/kaynak üretmez.',
  },
  {
    q: 'ProjeLab üzerinden yapılan başvurular doğrudan TÜBİTAK, TEKNOFEST veya Ulusal Ajans’a gider mi?',
    a: 'Hayır. ProjeLab bir proje hazırlama, planlama ve geliştirme atölyesidir. Hazırladığınız raporları ve başvuru metinlerini dışa aktardıktan sonra resmî başvuru işlemini ilgili kurumun kendi resmî portalından tamamlamalısınız.',
  },
  {
    q: 'Sanal Jüri ve Erasmus+ Sanal Uzman Değerlendirme puanları kesin sonucu gösterir mi?',
    a: 'Hayır. Yapay zekâ değerlendirmeleri projenizdeki eksikleri ve tutarsızlıkları önceden görmenize yardımcı olan eğitsel bir simülasyondur; resmî yarışma sonucu veya hibe garantisi değildir.',
  },
  {
    q: 'Öğretmen hesabı ile hem öğrenci projelerine danışmanlık yapıp hem Erasmus+/eTwinning projesi hazırlayabilir miyim?',
    a: 'Evet. Öğretmen Proje Akademisi tek çatı altında TÜBİTAK 2204-A/B, TEKNOFEST, Erasmus+ KA122-SCH, KA210-SCH ve eTwinning çalışma alanlarını ayrı iş akışlarıyla yönetmenizi sağlar.',
  },
];
