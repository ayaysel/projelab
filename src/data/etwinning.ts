export interface ETwinningStage {
  key: string;
  order: number;
  title: string;
  description: string;
  guidingQuestions: string[];
  checklist: string[];
}

export const ETWINNING_THEMES = [
  'Dijital vatandaşlık',
  'Güvenli internet',
  'Siber zorbalık',
  'Yapay zekâ okuryazarlığı',
  'Kodlama ve robotik',
  'STEM ve STEAM',
  'Çevre ve iklim değişikliği',
  'Geri dönüşüm',
  'Sıfır atık',
  'Sağlıklı yaşam',
  'Sağlıklı beslenme',
  'Kültürel miras',
  'Sanat ve edebiyat',
  'Yaratıcı yazarlık',
  'Matematik ve bilim',
  'Demokrasi ve insan hakları',
  'Medya okuryazarlığı',
  'Dijital hikâye anlatımı',
  'Oyun tabanlı öğrenme',
  'Sürdürülebilir kalkınma amaçları',
  'Kapsayıcı eğitim',
  'Aile katılımı',
  'Kültürler arası iletişim',
];

export const ETWINNING_BEGINNER_MODULES = [
  { id: 'etw-1', title: 'EU Login Hesabı Oluşturma', summary: 'Avrupa Komisyonu tekil kimlik sistemi EU Login kaydı ve iki adımlı doğrulama kurulumu.', steps: ['webgate.ec.europa.eu adresinden e-posta kaydı', 'Doğrulama bağlantısının onaylanması', 'İki adımlı güvenlik (SMS/uygulama) ayarı'] },
  { id: 'etw-2', title: 'European School Education Platform (ESEP) Kullanımı', summary: 'ESEP arayüzü, eTwinning sekmesi, mesleki gelişim ve grup akışlarının kullanımı.', steps: ['ESEP’e EU Login ile giriş', 'Profil dil ve bildirim tercihlerinin ayarlanması', 'Okul doğrulama süreci (Ulusal Destek Servisi onayı)'] },
  { id: 'etw-3', title: 'eTwinning Kayıt ve Okul Bilgilerinin Tanımlanması', summary: 'Kurum seçimi, branş, öğrenci yaş aralığı ve mesleki tanıtım metni oluşturma.', steps: ['Mevcut okul kaydını arama veya yeni kurum ekleme', 'Öğretmen profiline kısa İngilizce/Türkçe biyografi yazma', 'İş birliği müsaitlik durumunu etkinleştirme'] },
  { id: 'etw-4', title: 'Proje Ortakları Bulma ve Ortak Arama İlanı', summary: 'ESEP Ortak Bulma Forumlarında etkili, güvenli ve yaş grubuna uygun ilan hazırlama.', steps: ['Hedef yaş grubu, dil ve süre bilgilerini netleştirme', 'Eşit sorumluluk vurgusu içeren kısa ilan metni', 'Ulusal ve uluslararası ortak dengesi kurma'] },
  { id: 'etw-5', title: 'Proje Kurucusu, Ortak Roller ve Başvuru Süreci', summary: 'İki kurucu (en az 1 yabancı ortak önerilir) ile proje taslağı oluşturma ve UDS onay süreci.', steps: ['Kurucu ortakla amaç ve takvim üzerinde uzlaşma', 'Başvuru formunun pedagojik ve e-güvenlik bölümlerini doldurma', 'Ulusal Destek Servisi değerlendirme sürecini takip'] },
  { id: 'etw-6', title: 'TwinSpace Çalışma Alanı, Sayfalar ve Öğrenci Katılımı', summary: 'TwinSpace sayfa hiyerarşisi, Materyaller, Forum, Çevrim İçi Toplantılar ve öğrenci hesap güvenliği.', steps: ['Aylık ve tematik TwinSpace sayfaları oluşturma', 'Öğrenci hesaplarını takma ad/baş harf ile güvenli tanımlama', 'Veli izin belgelerini proje öncesi toplama'] },
  { id: 'etw-7', title: 'Proje Sonuçlarını Belgeleme, Kapatma ve Kalite Etiketi', summary: 'Değerlendirme anketleri, yaygınlaştırma kanıtları ve Ulusal Kalite Etiketi başvurusu.', steps: ['Ön/son test verileri ve ortak ürünlerin TwinSpace’te toplanması', 'Öğretmen ve öğrenci yansıtma görüşlerinin belgelenmesi', 'Ulusal Kalite Etiketi başvurusunun güncel takvime göre yapılması'] },
];

export const ETWINNING_WIZARD_STAGES: ETwinningStage[] = [
  { key: 'etw_01', order: 1, title: 'Proje Konusu Belirleme', description: 'Öğrencilerin ilgisini çeken ve disiplinler arası çalışmaya uygun temayı seçin.', guidingQuestions: ['Bu konu öğrencilerin günlük yaşamıyla nasıl bağ kuruyor?'], checklist: ['Konu netleştirildi'] },
  { key: 'etw_02', order: 2, title: 'Hedef Yaş Grubunu Seçme', description: 'Öğrencilerin gelişim düzeyine uygun yaş aralığını tanımlayın.', guidingQuestions: ['Tüm ortak okulların öğrenci yaşları birbiriyle uyumlu mu?'], checklist: ['Yaş aralığı belirlendi'] },
  { key: 'etw_03', order: 3, title: 'Proje Süresi', description: 'Başlangıç ve bitiş aylarını okul takvimine göre belirleyin.', guidingQuestions: ['Proje kaç ay sürecek (ör. 4–8 ay)?'], checklist: ['Süre takvimlendi'] },
  { key: 'etw_04', order: 4, title: 'Proje Başlığı', description: 'Türkçe ve İngilizce kısa, özgün ve kapsayıcı bir başlık yazın.', guidingQuestions: ['Başlık projenin pedagojik odağını yansıtıyor mu?'], checklist: ['Başlık oluşturuldu'] },
  { key: 'etw_05', order: 5, title: 'Proje Akronimi', description: 'Ortakların kolay hatırlayacağı anlamlı bir kısaltma belirleyin.', guidingQuestions: ['Akronim telaffuzu kolay mı?'], checklist: ['Akronim seçildi'] },
  { key: 'etw_06', order: 6, title: 'Proje Ortakları', description: 'Kurucu ortaklar ve ulusal/uluslararası katılımcı okulları listeleyin.', guidingQuestions: ['Ortak ülkeler ve okul kademeleri dengeli mi?'], checklist: ['Ortak listesi oluşturuldu'] },
  { key: 'etw_07', order: 7, title: 'Proje Özeti (TR / EN)', description: 'Projenin amacını, yöntemini ve beklenen ortak ürünlerini özetleyin.', guidingQuestions: ['Özet 150–250 kelime arasında açık ve net mi?'], checklist: ['TR ve EN özet yazıldı'] },
  { key: 'etw_08', order: 8, title: 'Proje Amaçları', description: 'Öğrenci merkezli, ulaşılabilir ve yenilikçi proje amaçlarını belirleyin.', guidingQuestions: ['Amaçlar öğrencilerin aktif üretimini merkeze alıyor mu?'], checklist: ['Amaçlar yazıldı'] },
  { key: 'etw_09', order: 9, title: 'Öğrenme Hedefleri', description: 'Öğrencilerin kazanacağı bilgi, beceri ve 21. yüzyıl yetkinliklerini tanımlayın.', guidingQuestions: ['Hangi beceriler gözlemlenebilir biçimde gelişecek?'], checklist: ['Öğrenme hedefleri belirlendi'] },
  { key: 'etw_10', order: 10, title: 'Öğretim Programıyla İlişkilendirme', description: 'Türkiye Yüzyılı Maarif Modeli ve yürürlükteki ders kazanımlarıyla bağlantı kurun.', guidingQuestions: ['Proje etkinlikleri ders içi kazanımları nasıl destekliyor?'], checklist: ['Ders bağlantıları eşleştirildi'] },
  { key: 'etw_11', order: 11, title: 'Disiplinler Arası Bağlantılar', description: 'Fen, matematik, dil, sanat, bilişim veya sosyal bilgiler entegrasyonunu planlayın.', guidingQuestions: ['Hangi dersler birlikte çalışacak?'], checklist: ['Disiplinler arası harita hazır'] },
  { key: 'etw_12', order: 12, title: 'Öğrenci Rolleri', description: 'Öğrencilerin yalnızca uygulayıcı değil, karar verici ve üretici rollerini tanımlayın.', guidingQuestions: ['Öğrenciler hangi aşamalarda söz sahibi olacak?'], checklist: ['Aktif öğrenci rolleri tanımlandı'] },
  { key: 'etw_13', order: 13, title: 'Öğretmen Görev Dağılımı', description: 'Ortak öğretmenler arasında adil liderlik ve koordinasyon paylaşımı yapın.', guidingQuestions: ['Her öğretmenin sorumluluk alanı net mi?'], checklist: ['Görev dağılımı onaylandı'] },
  { key: 'etw_14', order: 14, title: 'Aylık Çalışma Takvimi', description: 'Aylık etkinlik akışını, toplantıları ve dönüm noktalarını sıralayın.', guidingQuestions: ['Takvim yoğunluğu öğrenciler için uygulanabilir mi?'], checklist: ['Aylık plan oluşturuldu'] },
  { key: 'etw_15', order: 15, title: 'Ortak Etkinliklerin Planlanması', description: 'Farklı okulların birbirine bağlı adımlarla ürettiği iş birlikçi etkinlikleri kurgulayın.', guidingQuestions: ['Etkinlikler paralel tekrar yerine gerçek iş birliği içeriyor mu?'], checklist: ['İş birlikçi etkinlikler yazıldı'] },
  { key: 'etw_16', order: 16, title: 'Uluslararası Karma Öğrenci Grupları', description: 'Farklı ülkelerden öğrencilerin karma takımlarda birlikte üretim yapmasını planlayın.', guidingQuestions: ['Karma takımların mentor öğretmenleri ve iletişim kuralları belli mi?'], checklist: ['Karma takımlar planlandı'] },
  { key: 'etw_17', order: 17, title: 'Web 2.0 Araçlarının Belirlenmesi', description: 'Yaşa uygun, güvenli ve pedagojik amaca hizmet eden dijital araçları seçin.', guidingQuestions: ['Seçilen araçların veri gizliliği ve yaş sınırı kontrol edildi mi?'], checklist: ['Araç listesi doğrulandı'] },
  { key: 'etw_18', order: 18, title: 'Ortak Ürünlerin Planlanması', description: 'Ortak dijital kitap, dergi, hikâye, anket raporu, kodlama veya sergi planlayın.', guidingQuestions: ['Her okulun katkısı tek bir bütüncül ortak üründe birleşiyor mu?'], checklist: ['Ortak ürün tasarımı hazır'] },
  { key: 'etw_19', order: 19, title: 'E-Güvenlik ve Dijital Etik', description: 'Veli izinleri, telif hakları, yüz/kimlik gizliliği ve güvenli internet kurallarını oluşturun.', guidingQuestions: ['Veli onamları ve telifsiz görsel kuralları tüm ortaklarla paylaşıldı mı?'], checklist: ['E-güvenlik protokolü tamamlandı'] },
  { key: 'etw_20', order: 20, title: 'Ölçme ve Değerlendirme', description: 'Ön test, son test, rubrik, öğrenci ve öğretmen değerlendirme araçlarını planlayın.', guidingQuestions: ['Projenin öğrenme üzerindeki etkisi nasıl ölçülecek?'], checklist: ['Değerlendirme araçları belirlendi'] },
  { key: 'etw_21', order: 21, title: 'Yaygınlaştırma', description: 'Okul panosu, web sitesi, veli bülteni, ESEP ve yerel paylaşım planını yazın.', guidingQuestions: ['Sonuçlar okul dışındaki paydaşlara nasıl ulaşacak?'], checklist: ['Yaygınlaştırma planı hazır'] },
  { key: 'etw_22', order: 22, title: 'Sürdürülebilirlik', description: 'Ürünlerin proje sonrasında da derslerde kullanılma yollarını belirtin.', guidingQuestions: ['Oluşturulan materyaller gelecek dönemlerde nasıl kullanılacak?'], checklist: ['Sürdürülebilirlik stratejisi yazıldı'] },
  { key: 'etw_23', order: 23, title: 'Proje Sonuçları', description: 'Elde edilen somut çıktıları, anket bulgularını ve TwinSpace kanıtlarını özetleyin.', guidingQuestions: ['Tüm çıktılar TwinSpace’te düzenli belgelendi mi?'], checklist: ['Sonuçlar derlendi'] },
  { key: 'etw_24', order: 24, title: 'Kalite Etiketi Hazırlığı', description: 'Ulusal Kalite Etiketi kriterlerine göre kanıtlarınızı eşleştirin.', guidingQuestions: ['Her kriter için somut TwinSpace sayfa kanıtı var mı?'], checklist: ['Kalite etiketi öz değerlendirmesi yapıldı'] },
  { key: 'etw_25', order: 25, title: 'Proje Kapanış Raporu', description: 'Yansıtma, öğrenilen dersler ve kapanış belgesini tamamlayın.', guidingQuestions: ['Öğrenci ve öğretmen görüşleri rapora eklendi mi?'], checklist: ['Kapanış raporu dışa aktarıldı'] },
];

export const ETWINNING_QUALITY_CRITERIA = [
  {
    id: 'ql_collab',
    name: 'Ortak Okullar Arasındaki İş Birliği',
    description: 'Ortakların yalnızca paralel bireysel etkinlikler yapması değil; iletişim kurarak, sorumluluk paylaşarak ve karma öğrenci takımlarıyla ortak ürünler üretmesi.',
    evidences: ['TwinSpace Forum tartışmaları', 'Karma takım görev tablosu', 'Çevrim içi toplantı ekran görüntüleri (izinsiz yüz olmadan)', 'Ortak üretilen e-kitap/dergi/araştırma'],
    selfQuestions: ['Öğrenciler diğer okullardaki akranlarıyla doğrudan iş birliği yaptı mı?', 'Ortak ürün tek bir okul tarafından mı yoksa gerçek paylaşım ile mi üretildi?'],
  },
  {
    id: 'ql_tech',
    name: 'Teknolojinin Uygun ve Güvenli Kullanımı',
    description: 'Web 2.0 araçlarının amaçlı seçimi, TwinSpace’in düzenli kullanımı, e-güvenlik, telif hakları ve veri gizliliği standartlarına uyum.',
    evidences: ['Veli izin belgeleri (kişisel veriler gizlenerek onay beyanı)', 'Telif/Creative Commons bilgilendirme sayfası', 'Çeşitli ve pedagojik araç kullanımı'],
    selfQuestions: ['Tüm araçlar yaş grubuna ve gizlilik kurallarına uygun mu?', 'TwinSpace sayfaları ziyaretçiler için anlaşılır mı?'],
  },
  {
    id: 'ql_pedagogy',
    name: 'Pedagojik Yaklaşımlar',
    description: 'Öğrenci merkezli, sorgulamaya dayalı, yaratıcı, problem çözme ve iş birlikli öğrenme yöntemlerinin aktif kullanımı.',
    evidences: ['Öğrenci karar alma süreçleri', 'Proje/problem temelli etkinlik tasarımları', 'Farklılaştırılmış kapsayıcı görevler'],
    selfQuestions: ['Öğrenciler etkinlikleri tasarlarken söz sahibi oldu mu?', 'Farklı öğrenme stillerine yer verildi mi?'],
  },
  {
    id: 'ql_curriculum',
    name: 'Öğretim Programıyla Bütünleşme',
    description: 'Proje etkinliklerinin yürürlükteki ders kazanımları, disiplinler arası bağlantılar ve 21. yüzyıl becerileriyle organik bütünleşmesi.',
    evidences: ['Ders kazanım eşleştirme tablosu', 'Disiplinler arası ders planları', 'Sınıf içi uygulama örnekleri'],
    selfQuestions: ['Etkinlikler ders dışı ek yük yerine öğretim programının doğal parçası mı?'],
  },
  {
    id: 'ql_results',
    name: 'Proje Sonuçları, Belgeleme ve Değerlendirme',
    description: 'Proje amaçlarına ulaşma düzeyi, etki değerlendirmesi (ön/son değerlendirme), yaygınlaştırma ve şeffaf belgeleme.',
    evidences: ['Ön/son değerlendirme analiz grafikleri', 'Öğrenci ve öğretmen yansıtma görüşleri', 'Yaygınlaştırma bağlantıları ve portfolyo'],
    selfQuestions: ['Projenin öğrenci ve okul üzerindeki etkisi somut verilerle gösterildi mi?'],
  },
];

export interface Web2ToolItem {
  id: string;
  name: string;
  category: string;
  purpose: string;
  ageNote: string;
  pricing: string;
  accountRequired: string;
  studentSuitability: string;
  privacyNote: string;
  url: string;
  sampleActivity: string;
}

export const WEB2_TOOLS_LIBRARY: Web2ToolItem[] = [
  {
    id: 'w1',
    name: 'Canva for Education',
    category: 'Dijital poster tasarımı',
    purpose: 'Poster, afiş, infografik, sunum ve proje logosu tasarlama.',
    ageNote: 'Öğretmen gözetiminde okul/sınıf hesabı önerilir (güncel yaş şartlarını doğrulayınız).',
    pricing: 'Doğrulanmış öğretmen ve okullar için ücretsiz eğitim sürümü',
    accountRequired: 'Öğretmen hesabı + sınıf davet bağlantısı',
    studentSuitability: 'Eğitim sürümünde öğretmen denetimiyle yüksek uygunluk',
    privacyNote: 'Kullanım öncesi güncel gizlilik politikası ve okul veli onamı kontrol edilmelidir.',
    url: 'https://www.canva.com/education/',
    sampleActivity: 'Uluslararası karma takımların ortak proje afişi ve e-güvenlik infografiği tasarlaması.',
  },
  {
    id: 'w2',
    name: 'Book Creator',
    category: 'E-kitap hazırlama',
    purpose: 'Sesli, görselli ve etkileşimli ortak dijital kitap oluşturma.',
    ageNote: 'İlkokul–Lise (öğretmen kütüphane koduyla katılım, güncel koşulları kontrol ediniz).',
    pricing: 'Ücretsiz başlangıç planı / ücretli genişletme',
    accountRequired: 'Öğretmen hesabı (öğrenciler davet koduyla katılabilir)',
    studentSuitability: 'Öğrenci verisi toplamadan takma adla kullanım imkânı',
    privacyNote: 'Kitap paylaşım ayarlarını yayın öncesi gizli/bağlantı ile erişilebilir tutun.',
    url: 'https://bookcreator.com/',
    sampleActivity: 'Her ortak okulun bir bölüm yazdığı çok dilli “Geleceğin Yeşil Şehri” ortak dijital kitabı.',
  },
  {
    id: 'w3',
    name: 'Padlet',
    category: 'Ortak çalışma panoları',
    purpose: 'Harita, zaman çizelgesi, duvar ve sütun biçiminde ortak fikir paylaşımı.',
    ageNote: 'Öğretmen moderasyonu açık kullanılmalıdır (güncel yaş koşullarını doğrulayınız).',
    pricing: 'Sınırlı ücretsiz pano / ücretli planlar',
    accountRequired: 'Öğretmen hesabı (öğrenciler hesap açmadan takma adla yazabilir)',
    studentSuitability: 'Moderasyon ve şifre koruması açıldığında güvenli',
    privacyNote: '“Onay gerektir” (Require approval) ve gizli bağlantı ayarını mutlaka etkinleştirin.',
    url: 'https://padlet.com/',
    sampleActivity: 'Ortak okulların şehirlerini harita üzerinde tanıttığı kültürler arası tanışma panosu.',
  },
  {
    id: 'w4',
    name: 'Scratch',
    category: 'Kodlama',
    purpose: 'Blok tabanlı kodlama ile animasyon, oyun ve etkileşimli hikâye geliştirme.',
    ageNote: '8–16 yaş için tasarlanmıştır (ScratchJr 5–7 yaş).',
    pricing: 'Tamamen ücretsiz (MIT Media Lab)',
    accountRequired: 'Çevrim dışı/çevrim içi editörde isteğe bağlı; öğretmen sınıf hesabı mevcut',
    studentSuitability: 'Çocuk dostu topluluk kuralları ve öğretmen sınıf yönetimi',
    privacyNote: 'Öğrenci projelerinde gerçek ad veya fotoğraf paylaşmamaya özen gösterin.',
    url: 'https://scratch.mit.edu/',
    sampleActivity: 'Karma takımların sıfır atık bilinci kazandıran eğitsel mini oyun geliştirmesi.',
  },
  {
    id: 'w5',
    name: 'LearningApps',
    category: 'Eğitsel oyun',
    purpose: 'Eşleştirme, bulmaca, zaman doğrusu ve bilgi yarışması etkinlikleri üretme.',
    ageNote: 'Tüm yaş grupları (öğretmen bağlantısıyla doğrudan oynanabilir).',
    pricing: 'Ücretsiz (kâr amacı gütmeyen eğitim platformu)',
    accountRequired: 'Oluşturma için öğretmen hesabı; çözmek için hesap gerekmez',
    studentSuitability: 'Hesapsız etkinlik çözümü sayesinde veri güvenliği dostu',
    privacyNote: 'Etkinlik içine öğrenci kişisel bilgisi eklemeyin.',
    url: 'https://learningapps.org/',
    sampleActivity: 'Proje terimleri ve çok dilli sözlük eşleştirme oyunu.',
  },
  {
    id: 'w6',
    name: 'Genially',
    category: 'Etkileşimli içerik oluşturma',
    purpose: 'Etkileşimli sunum, kaçış oyunu (escape room), infografik ve dijital sergi.',
    ageNote: 'Öğretmen düzenlemesi veya üst kademe rehberli çalışma (güncel şartları doğrulayınız).',
    pricing: 'Ücretsiz temel sürüm / eğitim planları',
    accountRequired: 'Evet (oluşturma için)',
    studentSuitability: 'Görüntüleme için hesap gerekmez',
    privacyNote: 'Paylaşım gizliliği ve yaş koşullarını kullanım öncesi kontrol ediniz.',
    url: 'https://genially.com/',
    sampleActivity: 'Sürdürülebilir Kalkınma Amaçları temalı etkileşimli dijital kaçış odası.',
  },
  {
    id: 'w7',
    name: 'Mentimeter',
    category: 'Anket ve değerlendirme',
    purpose: 'Canlı kelime bulutu, anket, ön test ve yansıtma ölçümü.',
    ageNote: 'Tüm yaş grupları (katılım kodla, hesap açmadan).',
    pricing: 'Ücretsiz temel sürüm / eğitim planları',
    accountRequired: 'Yalnızca öğretmen için; öğrenciler kodla anonim katılır',
    studentSuitability: 'Anonim yanıt özelliği ile çocuk gizliliğine uygun',
    privacyNote: 'Açık uçlu yanıtları ekrana yansıtmadan önce moderasyon filtresini açın.',
    url: 'https://www.mentimeter.com/',
    sampleActivity: 'Çevrim içi öğrenci toplantısında “Güvenli İnternet” canlı kelime bulutu.',
  },
  {
    id: 'w8',
    name: 'Artsteps',
    category: 'Dijital sergi',
    purpose: '3 boyutlu sanal sergi ve dijital müze oluşturma.',
    ageNote: 'Sergi gezisi tüm yaşlar; tasarım öğretmen/lise rehberliğinde (güncel şartları kontrol ediniz).',
    pricing: 'Ücretsiz temel özellikler',
    accountRequired: 'Tasarım için öğretmen hesabı; gezmek için hesap gerekmez',
    studentSuitability: 'Öğrenci eserlerinin telif ve izinle sergilenmesi için ideal',
    privacyNote: 'Öğrenci yüz fotoğrafları yerine yalnızca eser görselleri ve takma ad kullanın.',
    url: 'https://www.artsteps.com/',
    sampleActivity: 'Proje kapanışında tüm ortak okulların resim ve posterlerinden oluşan 3B sanal sergi.',
  },
  {
    id: 'w9',
    name: 'Coggle / MindMeister',
    category: 'Zihin haritası',
    purpose: 'Ortak kavram haritası ve beyin fırtınası şeması hazırlama.',
    ageNote: 'Ortaokul ve lise rehberli kullanım (güncel kullanım şartlarını doğrulayınız).',
    pricing: 'Ücretsiz başlangıç planı / ücretli',
    accountRequired: 'Evet (düzenleme için)',
    studentSuitability: 'ProjeLab’ın kendi yerleşik Zihin Haritası aracı hesapsız güvenli alternatiftir',
    privacyNote: 'Harici araçlarda veli onamı ve yaş koşullarını kontrol ediniz.',
    url: 'https://coggle.it/',
    sampleActivity: 'Proje başlangıcında iklim değişikliği neden-sonuç zihin haritası.',
  },
  {
    id: 'w10',
    name: 'Audacity / Vocaroo',
    category: 'Podcast ve ses kaydı',
    purpose: 'Öğrenci radyo yayını, sesli hikâye ve çok dilli telaffuz kaydı.',
    ageNote: 'Öğretmen gözetiminde tüm kademeler (güncel gizlilik koşullarını doğrulayınız).',
    pricing: 'Ücretsiz',
    accountRequired: 'Gerekmez (Audacity masaüstü açık kaynak)',
    studentSuitability: 'Yüz görüntüsü gerektirmediği için gizlilik dostu sesli üretim',
    privacyNote: 'Kayıtlarda öğrenci soyadı veya okul/adres bilgisi geçmemesine dikkat edin.',
    url: 'https://www.audacityteam.org/',
    sampleActivity: 'Ortak ülkelerin geleneksel masallarını seslendiren uluslararası öğrenci podcast serisi.',
  },
];

export const MAARIF_SKILLS = [
  'Dijital okuryazarlık',
  'Bilgi okuryazarlığı',
  'Bilimsel düşünme',
  'Problem çözme',
  'Eleştirel düşünme',
  'Yaratıcılık',
  'İş birliği',
  'İletişim',
  'Sosyal-duygusal öğrenme',
  'Kültürel farkındalık',
  'Çevre okuryazarlığı',
  'Algoritmik düşünme',
];

export const COLLABORATION_TYPES = [
  'Uluslararası karma öğrenci takımları',
  'Ortak hikâye yazma',
  'Ortak dijital kitap',
  'Ortak bilimsel araştırma',
  'Ortak anket ve veri analizi',
  'Ortak poster',
  'Ortak dijital dergi',
  'Ortak kodlama projesi',
  'Ortak çevre etkinliği',
  'Ortak sanat çalışması',
  'Ortak oyun tasarımı',
  'Ortak video senaryosu',
  'Ortak podcast',
  'Kültürel karşılaştırma etkinlikleri',
  'Çevrim içi öğrenci toplantıları',
];
