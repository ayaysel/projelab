export interface ErasmusStage {
  key: string;
  order: number;
  titleTr: string;
  titleEn: string;
  measures: string;
  tips: string;
  sampleStructure: string;
  charLimit: number;
  checklist: string[];
}

export interface MobilityTypeInfo {
  id: string;
  nameTr: string;
  nameEn: string;
  participants: string;
  duration: string;
  purpose: string;
  budgetRules: string;
  learningOutcomes: string;
  requiredDocs: string[];
  samplePlan: string;
}

export const ERASMUS_PRIORITIES = [
  {
    id: 'inclusion',
    titleTr: 'Kapsayıcılık ve Çeşitlilik',
    titleEn: 'Inclusion and Diversity',
    description:
      'Fırsatları kısıtlı katılımcıların programa erişimini kolaylaştırmak, engelleri kaldırmak ve tüm öğrenciler için eşit öğrenme ortamları oluşturmak.',
    keywords: ['özel gereksinimli öğrenciler', 'sosyoekonomik destek', 'kapsayıcı eğitim', 'fırsat eşitliği'],
  },
  {
    id: 'digital',
    titleTr: 'Dijital Dönüşüm',
    titleEn: 'Digital Transformation',
    description:
      'Öğretmen ve öğrencilerin dijital yeterliliklerini, yapay zekâ okuryazarlığını, siber güvenliği ve yenilikçi dijital pedagojileri güçlendirmek.',
    keywords: ['yapay zekâ okuryazarlığı', 'dijital vatandaşlık', 'kodlama', 'siber güvenlik', 'STEM'],
  },
  {
    id: 'environment',
    titleTr: 'Çevre ve İklim Değişikliğiyle Mücadele',
    titleEn: 'Environment and Fight Against Climate Change',
    description:
      'Yeşil becerileri geliştirmek, sürdürülebilir okul uygulamalarını yaygınlaştırmak ve hareketliliklerde yeşil seyahati teşvik etmek.',
    keywords: ['iklim değişikliği', 'yeşil okullar', 'sıfır atık', 'sürdürülebilirlik', 'yeşil seyahat'],
  },
  {
    id: 'democracy',
    titleTr: 'Demokratik Yaşama Katılım, Ortak Değerler ve Sivil Katılım',
    titleEn: 'Participation in Democratic Life, Common Values and Civic Engagement',
    description:
      'Eleştirel düşünme, medya okuryazarlığı, aktif vatandaşlık, kültürel miras ve toplumsal katılım bilincini desteklemek.',
    keywords: ['medya okuryazarlığı', 'kültürel miras', 'aktif vatandaşlık', 'akran zorbalığıyla mücadele'],
  },
];

export const ERASMUS_THEMES = [
  'Yapay zekâ okuryazarlığı',
  'Dijital vatandaşlık',
  'Siber güvenlik',
  'STEM ve STEAM eğitimi',
  'Robotik kodlama',
  'Çevre ve sürdürülebilirlik',
  'İklim değişikliği',
  'Yeşil okullar',
  'Kapsayıcı eğitim',
  'Özel gereksinimli öğrencilerin eğitimi',
  'Akran zorbalığı',
  'Dijital bağımlılık',
  'Okul terkinin önlenmesi',
  'Öğrenci motivasyonu',
  'Öğretmenlerin mesleki gelişimi',
  'Kültürel miras',
  'Avrupa vatandaşlığı',
  'Medya okuryazarlığı',
  'Yabancı dil öğretimi',
  'Oyun tabanlı öğrenme',
  'Yenilikçi öğretim yöntemleri',
  'Öğrenci ve öğretmen iyi oluşu',
];

export const KA122_MOBILITY_TYPES: MobilityTypeInfo[] = [
  {
    id: 'job_shadowing',
    nameTr: 'İşbaşı Gözlem Faaliyetleri (Job Shadowing)',
    nameEn: 'Job Shadowing',
    participants: 'Öğretmenler, okul yöneticileri ve eğitim personeli',
    duration: '2 – 60 gün (seyahat günleri hariç)',
    purpose: 'Ev sahibi bir Avrupa okulunda iyi uygulamaları yerinde gözlemlemek ve kurumsal gelişim sağlamak.',
    budgetRules: 'Seyahat desteği (mesafe bandı) + Bireysel destek (ülke grubu günlük oranı) + Kurumsal destek.',
    learningOutcomes: 'Yeni sınıf içi yöntemler, kapsayıcı ders tasarımı ve okul yönetim uygulamalarını kuruma uyarlama.',
    requiredDocs: ['Öğrenme Anlaşması (Learning Agreement)', 'Katılım Sertifikası', 'Europass Hareketlilik Belgesi'],
    samplePlan: '1. Gün: Kurum tanıtımı ve müfredat inceleme · 2–4. Gün: Ders gözlemleri ve zümre paylaşımı · 5. Gün: Değerlendirme ve eylem planı.',
  },
  {
    id: 'teaching_assignments',
    nameTr: 'Öğretme veya Eğitim Görevlendirmeleri',
    nameEn: 'Teaching or Training Assignments',
    participants: 'Öğretmenler ve uzman eğitim personeli',
    duration: '2 – 365 gün',
    purpose: 'Ortak bir okulda ders vererek karşılıklı pedagojik deneyim paylaşımı yapmak.',
    budgetRules: 'Seyahat desteği + Bireysel destek + Kurumsal destek.',
    learningOutcomes: 'Kültürler arası sınıf yönetimi ve çok dilli öğretim deneyimi.',
    requiredDocs: ['Öğrenme Anlaşması', 'Ders Programı Kanıtı', 'Katılım Belgesi'],
    samplePlan: 'Ortak zümre ile eş-ders hazırlığı, uygulama dersleri ve öğrenci geri bildirim toplantısı.',
  },
  {
    id: 'courses_training',
    nameTr: 'Kurslar ve Eğitim Faaliyetleri',
    nameEn: 'Courses and Training',
    participants: 'Öğretmenler ve okul personeli',
    duration: '2 – 30 gün (kurs ücreti desteği en fazla 10 gün)',
    purpose: 'Yapılandırılmış bir eğitim programında belirli bir yetkinlik alanında (STEM, kapsayıcılık, dijital araçlar vb.) uzmanlaşmak.',
    budgetRules: 'Seyahat desteği + Bireysel destek + Kurs ücreti (günlük birim maliyet, maks. 10 gün) + Kurumsal destek.',
    learningOutcomes: 'Doğrudan ders içi kullanılabilecek sertifikalı yöntem ve araç yetkinliği.',
    requiredDocs: ['Kurs Kayıt ve Programı', 'Kalite Standartları Uygunluğu', 'Katılım Sertifikası'],
    samplePlan: '5 günlük atölye temelli yapılandırılmış eğitim ve kurum içi yaygınlaştırma semineri.',
  },
  {
    id: 'group_pupil',
    nameTr: 'Öğrenci Grup Hareketliliği',
    nameEn: 'Group Mobility of School Pupils',
    participants: 'Okul öğrencileri (en az 2 öğrenci) + refakatçi öğretmenler',
    duration: '2 – 30 gün',
    purpose: 'Ev sahibi okulun öğrencileriyle birlikte ortak öğrenme faaliyetleri yürütmek.',
    budgetRules: 'Seyahat desteği + Bireysel destek (öğrenci ve refakatçiler) + Kurumsal destek.',
    learningOutcomes: 'Yabancı dil pratiği, takım çalışması, kültürler arası farkındalık ve tematik proje çıktısı.',
    requiredDocs: ['Veli İzin Belgesi', 'Ortak Öğrenme Programı', 'Refakatçi Görevlendirme', 'Sağlık/Seyahat Sigortası'],
    samplePlan: 'Ortak tema etrafında 5 günlük karma öğrenci atölyeleri, kültürel inceleme ve ortak sunum.',
  },
  {
    id: 'short_pupil',
    nameTr: 'Kısa Dönemli Bireysel Öğrenci Hareketliliği',
    nameEn: 'Short-term Learning Mobility of Pupils',
    participants: 'Bireysel öğrenciler (gerekirse refakatçi destekli)',
    duration: '10 – 29 gün',
    purpose: 'Öğrencinin bireysel öğrenme planı doğrultusunda ev sahibi okulda eğitimine devam etmesi.',
    budgetRules: 'Seyahat + Bireysel destek + Kurumsal destek + gerekirse dil/kapsayıcılık desteği.',
    learningOutcomes: 'Özerk öğrenme, akademik dil becerisi ve özgüven gelişimi.',
    requiredDocs: ['Bireysel Öğrenme Anlaşması', 'Veli Muvafakatnamesi', 'Kayıt/Tanınma Belgesi'],
    samplePlan: '2–4 haftalık bireysel ders takibi, mentor öğretmen görüşmeleri ve öğrenme günlüğü.',
  },
  {
    id: 'long_pupil',
    nameTr: 'Uzun Dönemli Bireysel Öğrenci Hareketliliği',
    nameEn: 'Long-term Learning Mobility of Pupils',
    participants: '14 yaş ve üzeri öğrenciler (güncel rehber şartlarına göre)',
    duration: '30 – 365 gün',
    purpose: 'Uzun süreli akademik ve kültürel daldırma yoluyla derin öğrenme çıktıları kazanmak.',
    budgetRules: 'Seyahat + Uzun dönem bireysel destek + Kurumsal destek + Dil desteği.',
    learningOutcomes: 'İleri düzey dil yeterliliği, bağımsız yaşam ve akademik uyum.',
    requiredDocs: ['Kapsamlı Öğrenme Anlaşması', 'Denklik/Tanınma Planı', 'Veli ve Okul Onayları'],
    samplePlan: 'Dönemlik ders programı, aylık izleme raporları ve dönem sonu tanınma belgesi.',
  },
  {
    id: 'invited_experts',
    nameTr: 'Davetli Uzman Faaliyetleri',
    nameEn: 'Invited Experts',
    participants: 'Yurt dışından davet edilen eğitim uzmanları / eğitmenler',
    duration: '2 – 60 gün',
    purpose: 'Yurt dışından bir uzmanı okula davet ederek tüm öğretmen kadrosuna yerinde eğitim/danışmanlık sağlamak.',
    budgetRules: 'Uzman seyahat ve bireysel desteği + Kurumsal destek.',
    learningOutcomes: 'Okul genelinde yüksek erişimli kurumsal kapasite artışı.',
    requiredDocs: ['Davet Mektubu', 'Eğitim Programı', 'Katılımcı İmza Listeleri'],
    samplePlan: '3 günlük okul temelli çalıştay, sınıf içi koçluk ve değerlendirme toplantısı.',
  },
  {
    id: 'hosting_teachers',
    nameTr: 'Öğretmen ve Eğitimci Adaylarının Kabul Edilmesi',
    nameEn: 'Hosting Teachers and Educators in Training',
    participants: 'Yurt dışından stajyer öğretmen/eğitimci adayları',
    duration: '10 – 365 gün',
    purpose: 'Ev sahibi okul olarak uluslararası aday öğretmenlere uygulama deneyimi sunmak.',
    budgetRules: 'Ev sahibi kurum için kurumsal destek (adayın seyahati gönderen yükseköğretim kurumunca desteklenebilir).',
    learningOutcomes: 'Okulda uluslararası atmosfer ve yenilikçi öğretim yaklaşımları paylaşımı.',
    requiredDocs: ['Ev Sahipliği Anlaşması', 'Mentorluk Planı'],
    samplePlan: 'Mentor öğretmen eşliğinde ders gözlemi ve yardımcı öğretim haftaları.',
  },
  {
    id: 'prep_visits',
    nameTr: 'Hazırlık Ziyaretleri',
    nameEn: 'Preparatory Visits',
    participants: 'Proje koordinatörleri / öğretmenler (genellikle maks. 3 kişi)',
    duration: 'Genellikle 1–3 gün (güncel program rehberine göre)',
    purpose: 'Özellikle öğrenci hareketliliği veya fırsatları kısıtlı katılımcılar öncesi ev sahibi kurumu ve güvenlik koşullarını yerinde planlamak.',
    budgetRules: 'Güncel program rehberindeki sabit birim maliyet (katılımcı başına).',
    learningOutcomes: 'Güvenli, iyi planlanmış hareketlilik programı ve ortaklık netliği.',
    requiredDocs: ['Ziyaret Gündemi', 'Ortaklık Toplantı Tutanağı'],
    samplePlan: 'Okul ziyareti, konaklama/güvenlik kontrolü ve detaylı faaliyet takvimi onayı.',
  },
];

export const KA122_STAGES: ErasmusStage[] = [
  { key: 'k122_01', order: 1, titleTr: 'Başvuru Yılı ve Çağrı Dönemi', titleEn: 'Call Year & Round', measures: 'Çağrı dönemi ve son başvuru tarihi uyumu.', tips: 'Güncel Ulusal Ajans çağrı yılını ve Brüksel saati son teslim zamanını doğrulayın.', sampleStructure: '2026 Çağrı Yılı – 1. Başvuru Dönemi (KA122-SCH).', charLimit: 500, checklist: ['Çağrı yılı seçildi', 'Son başvuru tarihi kontrol edildi'] },
  { key: 'k122_02', order: 2, titleTr: 'Kurum Bilgileri', titleEn: 'Applicant Organisation Details', measures: 'Kurumun yasal statüsü, öğrenci ve personel profili.', tips: 'Gerçek öğrenci/öğretmen sayıları ve okul türünü eksiksiz girin.', sampleStructure: 'Okulumuz ... ilinde bulunan, ... öğrenci ve ... öğretmene sahip bir devlet/özel ortaokuludur.', charLimit: 1500, checklist: ['Kurum türü ve kademesi yazıldı'] },
  { key: 'k122_03', order: 3, titleTr: 'OID Numarası ve Kurum Kayıt Rehberi', titleEn: 'OID & Organisation Registration', measures: 'ORS (Organisation Registration System) kayıt doğruluğu.', tips: 'OID numaranızı (E10XXXXXX) EU Login üzerinden doğrulayın ve yasal temsilci belgelerini güncelleyin.', sampleStructure: 'OID doğrulama durumu, yasal temsilci ve irtibat kişisi bilgileri.', charLimit: 800, checklist: ['OID numarası doğrulandı', 'ORS belgeleri güncel'] },
  { key: 'k122_04', order: 4, titleTr: 'Kurumun Eğitim Faaliyetleri', titleEn: 'Background & Activities', measures: 'Kurumun günlük eğitim-öğretim yapısı ve güçlü yönleri.', tips: 'Okulun vizyonu, yürüttüğü ulusal projeler ve öğrenci profilini somutlaştırın.', sampleStructure: 'Kurumumuzda STEM atölyeleri, rehberlik çalışmaları ve kapsayıcı eğitim destek odası yürütülmektedir.', charLimit: 3000, checklist: ['Eğitim profili tanımlandı'] },
  { key: 'k122_05', order: 5, titleTr: 'Mevcut Durum Analizi', titleEn: 'Current Situation Analysis', measures: 'Kurumun başlangıç noktasının gerçekçi resmi.', tips: 'SWOT ve öz değerlendirme bulgularını sayısal ve gözlemsel verilerle sunun.', sampleStructure: 'Son yıl yapılan kurum öz değerlendirmesinde tespit edilen güçlü yönler ve gelişim alanları...', charLimit: 3000, checklist: ['Mevcut durum verileri girildi'] },
  { key: 'k122_06', order: 6, titleTr: 'Kurumun İhtiyaçlarının Belirlenmesi', titleEn: 'Needs Analysis', measures: 'Projenin gerçek ve acil kurumsal ihtiyaçlara dayanması.', tips: 'Genel ifadeler yerine kurumunuza özgü 2–4 net ihtiyaca odaklanın.', sampleStructure: 'İhtiyaç 1: Dijital pedagoji entegrasyonu · İhtiyaç 2: Kapsayıcı sınıf uygulamaları...', charLimit: 3000, checklist: ['İhtiyaçlar netleştirildi'] },
  { key: 'k122_07', order: 7, titleTr: 'İhtiyaç Analizi Kanıtları', titleEn: 'Evidence of Needs', measures: 'İhtiyaçların anket, kurul kararı veya raporlarla desteklenmesi.', tips: 'Gerçekleştirilmiş öğretmen/öğrenci anketi veya stratejik plan verilerini belirtin (sahte veri üretmeyin).', sampleStructure: 'Öğretmenler kurulu toplantı tutanağı, kurum içi anket sonuçları ve e-Okul/gözlem analizleri.', charLimit: 2000, checklist: ['Kanıt kaynakları listelendi'] },
  { key: 'k122_08', order: 8, titleTr: 'Kurumsal Gelişim Hedefleri', titleEn: 'Institutional Development Goals', measures: 'Avrupa Gelişim Planı ile uzun vadeli kurumsal vizyon uyumu.', tips: 'Projenin okulun 2–3 yıllık gelişim stratejisine nasıl bağlandığını açıklayın.', sampleStructure: 'Okulumuzun uluslararasılaşma ve dijital dönüşüm stratejik hedefleri...', charLimit: 2500, checklist: ['Kurumsal stratejiyle bağ kuruldu'] },
  { key: 'k122_09', order: 9, titleTr: 'Proje Başlığı ve Akronim', titleEn: 'Project Title & Acronym', measures: 'Projenin odağını yansıtan açık, akılda kalıcı başlık.', tips: 'Hem Türkçe hem İngilizce net, kısa ve kapsayıcı bir başlık yazın.', sampleStructure: 'Örnek yapı: [Odak Alanı] İçin [Yöntem]: [Kurum Hedefi] (AKRONİM).', charLimit: 300, checklist: ['TR/EN başlık oluşturuldu'] },
  { key: 'k122_10', order: 10, titleTr: 'Proje Amaçları', titleEn: 'Project Objectives', measures: 'İhtiyaçlarla birebir örtüşen, ulaşılabilir amaçlar.', tips: 'KA122-SCH kısa dönemli bir projedir (6–18 ay); 2–4 somut amaca odaklanın.', sampleStructure: 'Amaç 1: ... · Amaç 2: ... · Amaç 3: ...', charLimit: 3000, checklist: ['Amaçlar ihtiyaçlarla eşleşti'] },
  { key: 'k122_11', order: 11, titleTr: 'SMART Hedefler', titleEn: 'SMART Objectives', measures: 'Özgül, Ölçülebilir, Ulaşılabilir, İlgili ve Zamanlı hedefler.', tips: 'Her hedefte sayı, hedef grup ve zaman çerçevesi bulunsun.', sampleStructure: 'Projenin 12. ayına kadar en az 10 öğretmenin dijital değerlendirme araçlarını derslerinin %50’sinde kullanması.', charLimit: 2500, checklist: ['Her hedef SMART kriterlerini karşılıyor'] },
  { key: 'k122_12', order: 12, titleTr: 'Ölçülebilir Başarı Göstergeleri', titleEn: 'Measurable Success Indicators', measures: 'Hedeflere ulaşıldığını kanıtlayacak nicel/nitel göstergeler.', tips: 'Ön test-son test, ders planı sayısı, gözlem rubriği gibi ölçüm araçlarını tanımlayın.', sampleStructure: 'Gösterge 1: Hazırlanan açık erişimli ders planı sayısı · Gösterge 2: Ön/son yeterlilik anket değişimi.', charLimit: 2000, checklist: ['Göstergeler ve ölçüm araçları yazıldı'] },
  { key: 'k122_13', order: 13, titleTr: 'Hareketlilik Türlerinin Seçimi', titleEn: 'Selection of Mobility Activities', measures: 'Faaliyetlerin hedeflerle doğrudan bağlantısı.', tips: 'İşbaşı gözlem, kurs, öğrenci grup hareketliliği veya davetli uzman seçimini gerekçelendirin.', sampleStructure: 'Hedef 1 için İşbaşı Gözlem (4 öğretmen), Hedef 2 için Yapılandırılmış Kurs (3 öğretmen)...', charLimit: 2500, checklist: ['Hareketlilik türleri hedeflerle eşleşti'] },
  { key: 'k122_14', order: 14, titleTr: 'Ev Sahibi Kurumların Belirlenmesi', titleEn: 'Hosting Organisations', measures: 'Ev sahibi okul veya kurs sağlayıcıların kalite uygunluğu.', tips: 'Kurs sağlayıcıların Erasmus Kalite Standartlarına uygunluğunu ve okul ortaklık uyumunu açıklayın.', sampleStructure: 'Ev sahibi kurum seçimi kriterleri, ESEP üzerinden yapılan incelemeler ve ön iletişim durumu.', charLimit: 2500, checklist: ['Ev sahibi kurum kriterleri belirlendi'] },
  { key: 'k122_15', order: 15, titleTr: 'Katılımcı Seçim Kriterleri', titleEn: 'Participant Selection Criteria', measures: 'Şeffaf, adil, kapsayıcı ve belgelenebilir seçim süreci.', tips: 'Seçim komisyonu, puanlama kriterleri ve fırsatları kısıtlı katılımcılara öncelik mekanizmasını yazın.', sampleStructure: 'Şeffaf duyuru, yazılı başvuru, objektif rubrik (yabancı dil, ihtiyaç uyumu, yaygınlaştırma taahhüdü)...', charLimit: 2500, checklist: ['Adil seçim kriterleri ve duyuru süreci tanımlandı'] },
  { key: 'k122_16', order: 16, titleTr: 'Katılımcı Hazırlık Süreci', titleEn: 'Preparation of Participants', measures: 'Dil, kültürel, pedagojik ve güvenlik hazırlığı.', tips: 'OLS (Online Language Support), kültürel oryantasyon, veli bilgilendirmesi ve acil durum planını açıklayın.', sampleStructure: 'Hareketlilikten 2 ay önce başlayan dil, görev ve güvenlik hazırlık takvimi...', charLimit: 2500, checklist: ['Dil/kültürel/güvenlik hazırlığı planlandı'] },
  { key: 'k122_17', order: 17, titleTr: 'Hareketlilik Faaliyetlerinin Planlanması', titleEn: 'Activity Planning & Schedule', measures: 'Akış, tarih aralığı ve lojistik gerçekçilik.', tips: 'Okul takvimiyle çakışmayan, öğrenme akışı net günlük programlar kurgulayın.', sampleStructure: '1. Akış (Ekim): İşbaşı Gözlem · 2. Akış (Nisan): Öğrenci Grup Hareketliliği...', charLimit: 3000, checklist: ['Faaliyet takvimi oluşturuldu'] },
  { key: 'k122_18', order: 18, titleTr: 'Öğrenme Çıktılarının Belirlenmesi', titleEn: 'Expected Learning Outcomes', measures: 'Bilgi, beceri ve tutum kazanımlarının açıklığı.', tips: 'Katılımcıların hareketlilik sonunda somut olarak neyi yapabilir hâle geleceğini tanımlayın.', sampleStructure: 'Katılımcılar kapsayıcı ders tasarım çerçevesini uygulayabilecek ve dijital değerlendirme aracı geliştirebilecek...', charLimit: 2500, checklist: ['Öğrenme çıktıları somutlaştırıldı'] },
  { key: 'k122_19', order: 19, titleTr: 'Öğrenme Çıktılarının Tanınması ve Değerlendirilmesi', titleEn: 'Recognition & Assessment', measures: 'Europass, Öğrenme Anlaşması ve kurumsal tanınma.', tips: 'Europass Hareketlilik Belgesi ve okul içi resmi tanınma yöntemlerini belirtin.', sampleStructure: 'Europass Mobility belgesi, Öğrenme Anlaşması doğrulaması ve portfolyo değerlendirmesi.', charLimit: 2000, checklist: ['Tanınma araçları seçildi'] },
  { key: 'k122_20', order: 20, titleTr: 'Bütçe Planlaması', titleEn: 'Budget Planning', measures: 'Birim maliyet doğruluğu, yeşil seyahat ve kapsayıcılık desteği.', tips: 'Erasmus+ Bütçe Hesaplayıcı aracını kullanarak mesafe bandı ve bireysel destekleri doğrulayın.', sampleStructure: 'Faaliyet bazlı seyahat, bireysel destek, kurs ücreti ve kurumsal destek özeti.', charLimit: 2000, checklist: ['Bütçe hesaplayıcı ile kontrol edildi'] },
  { key: 'k122_21', order: 21, titleTr: 'Erasmus Kalite Standartlarına Uyum', titleEn: 'Erasmus Quality Standards', measures: 'Kapsayıcılık, çevresel sürdürülebilirlik, dijital eğitim ve aktif katılım.', tips: 'Yeşil seyahat tercihi, eTwinning ön/son hazırlığı ve şeffaf yönetim ilkelerini somutlaştırın.', sampleStructure: 'Kurumumuzun 4 temel Erasmus Kalite Standardına yönelik somut taahhütleri...', charLimit: 2500, checklist: ['Tüm kalite standartları ele alındı'] },
  { key: 'k122_22', order: 22, titleTr: 'Risk Yönetimi', titleEn: 'Risk Management', measures: 'Vize, sağlık, bütçe, iptal ve güvenlik risklerine karşı önlemler.', tips: 'Yedek katılımcı listesi, seyahat sigortası, veli onam ve çevrim içi B-planını yazın.', sampleStructure: 'Risk 1: Vize gecikmesi -> Önlem: 3 ay önceden başvuru ve yedek tarih planı...', charLimit: 2000, checklist: ['Riskler ve B-planları yazıldı'] },
  { key: 'k122_23', order: 23, titleTr: 'Proje Ekibi ve Görev Dağılımı', titleEn: 'Project Team & Roles', measures: 'Görev paylaşımı, iş sürekliliği ve kurumsal sahiplenme.', tips: 'Koordinatör ayrılırsa projenin nasıl kesintisiz süreceğini (devir planı) mutlaka açıklayın.', sampleStructure: 'Proje Koordinatörü, Mali İşler Sorumlusu, Yaygınlaştırma Sorumlusu ve yedekleme planı.', charLimit: 2000, checklist: ['Görev dağılımı ve süreklilik planı hazır'] },
  { key: 'k122_24', order: 24, titleTr: 'Hareketlilik Sonrası Takip', titleEn: 'Follow-up Activities', measures: 'Öğrenilenlerin hemen uygulamaya geçirilmesi.', tips: 'Dönüş sonrası ilk 30 günde yapılacak kurum içi çalıştay ve pilot dersleri planlayın.', sampleStructure: 'Hareketlilik sonrası paylaşım semineri, pilot sınıf uygulamaları ve akran gözlemi.', charLimit: 2500, checklist: ['Takip faaliyetleri takvimlendi'] },
  { key: 'k122_25', order: 25, titleTr: 'Kurumun Eğitim Faaliyetlerine Entegrasyon', titleEn: 'Integration into Regular Work', measures: 'Projenin bireysel deneyimde kalmayıp okul kültürüne yerleşmesi.', tips: 'Zümre kararları, yıllık ders planları ve okul rehberlerine nasıl ekleneceğini anlatın.', sampleStructure: 'Geliştirilen ders modüllerinin tüm zümre yıllık planlarına ve okul dijital kütüphanesine eklenmesi.', charLimit: 2500, checklist: ['Kurumsal entegrasyon adımları yazıldı'] },
  { key: 'k122_26', order: 26, titleTr: 'Yaygınlaştırma Çalışmaları', titleEn: 'Dissemination Plan', measures: 'Yerel, bölgesel, ulusal ve Avrupa düzeyinde paylaşım.', tips: 'Okul web sitesi, ESEP/eTwinning, ilçe çalıştayı, yerel basın ve AB görünürlük kurallarını belirtin.', sampleStructure: 'Hedef kitlelere göre kanal, zamanlama ve ölçülebilir erişim hedefleri.', charLimit: 2500, checklist: ['AB görünürlük kuralları eklendi', 'Yaygınlaştırma kanalları belirlendi'] },
  { key: 'k122_27', order: 27, titleTr: 'Sürdürülebilirlik', titleEn: 'Sustainability', measures: 'Hibe bittikten sonra sonuçların ve ortaklıkların devamı.', tips: 'Açık lisanslı materyaller, devam eden eTwinning projeleri ve akreditasyon vizyonunu açıklayın.', sampleStructure: 'Hibe dönemi sonrası 3 yıllık kullanım ve yeni öğretmenlere aktarım mekanizması.', charLimit: 2000, checklist: ['Proje sonrası devam planı oluşturuldu'] },
  { key: 'k122_28', order: 28, titleTr: 'Proje Özeti (TR / EN)', titleEn: 'Project Summary', measures: 'Bağlam, amaçlar, katılımcılar, faaliyetler ve beklenen etki.', tips: 'Hem Türkçe hem İngilizce net, teknik jargon yerine anlaşılır kurumsal dil kullanın.', sampleStructure: '1) Bağlam ve ihtiyaçlar 2) Amaçlar 3) Katılımcı ve faaliyetler 4) Beklenen sonuç ve etki.', charLimit: 3000, checklist: ['Türkçe özet tamamlandı', 'İngilizce özet hazırlandı'] },
  { key: 'k122_29', order: 29, titleTr: 'Başvuru Öncesi Kontrol', titleEn: 'Pre-Submission Check', measures: 'Tutarlılık, karakter sınırları ve zorunlu ekler.', tips: 'Tüm bölümlerdeki katılımcı sayıları ve bütçe kalemlerinin birbiriyle tutarlı olduğunu doğrulayın.', sampleStructure: 'Onay Beyanı (Declaration on Honour) imzası, OID kontrolü ve resmî portal yükleme kontrolü.', charLimit: 1000, checklist: ['Karakter sınırları uygun', 'Resmî portaldan başvuru yapılacağı teyit edildi'] },
  { key: 'k122_30', order: 30, titleTr: 'Uzman Değerlendirme Simülasyonu', titleEn: 'Virtual Evaluator Simulation', measures: 'Uygunluk, Proje Tasarımı ve Takip Eylemleri rubriğine göre ön inceleme.', tips: 'Sanal Uzman Değerlendirme aracıyla güçlü/zayıf yönleri gözden geçirin (resmî UA sonucu değildir).', sampleStructure: 'Simülasyon geri bildirimlerine göre yapılan son iyileştirmeler.', charLimit: 1500, checklist: ['Sanal uzman incelemesi tamamlandı'] },
];

export const KA210_STAGES: ErasmusStage[] = [
  { key: 'k210_01', order: 1, titleTr: 'Başvuru Yılı ve Çağrı Dönemi', titleEn: 'Call Year & Round', measures: 'Çağrı dönemi ve hibe seçimi uyumu.', tips: 'KA210-SCH için geçerli götürü hibe seçeneklerini (30.000 € veya 60.000 €) çağrı rehberinden doğrulayın.', sampleStructure: '2026 Çağrı Yılı – KA210-SCH Küçük Ölçekli Ortaklıklar.', charLimit: 500, checklist: ['Çağrı yılı ve götürü hibe tutarı seçildi'] },
  { key: 'k210_02', order: 2, titleTr: 'Proje Konusu ve Kapsamı', titleEn: 'Project Topic & Scope', measures: 'Konunun okul eğitimi alanındaki güncelliği.', tips: 'Küçük ölçekli ortaklıklara uygun, odaklı ve yüksek etkili bir tema seçin.', sampleStructure: 'Proje konusu, akronimi ve 6–24 ay arası öngörülen süre.', charLimit: 1500, checklist: ['Konu ve süre belirlendi'] },
  { key: 'k210_03', order: 3, titleTr: 'Koordinatör Kurum Bilgileri', titleEn: 'Coordinator Organisation', measures: 'Koordinatörün deneyim ve idari kapasitesi.', tips: 'Yeni başvuran kuruluşlar (newcomers) için KA210-SCH özel erişim fırsatlarını vurgulayın.', sampleStructure: 'Koordinatör kurum profili, OID numarası ve önceki deneyim özeti.', charLimit: 2000, checklist: ['Koordinatör profili tamamlandı'] },
  { key: 'k210_04', order: 4, titleTr: 'Ortak Kurumların Tanımlanması', titleEn: 'Partner Organisations', measures: 'En az 2 farklı program ülkesinden tamamlayıcı ortaklar.', tips: 'Her ortağın uzmanlık alanını, öğrenci profilini ve projeye benzersiz katkısını belirtin.', sampleStructure: 'Ortak 1 (Ülke, OID, uzmanlık) · Ortak 2 (Ülke, OID, uzmanlık)...', charLimit: 3000, checklist: ['En az 2 farklı program ülkesi sağlandı'] },
  { key: 'k210_05', order: 5, titleTr: 'Kurumların Bireysel İhtiyaç Analizleri', titleEn: 'Individual Partner Needs', measures: 'Her ortağın kendi yerel ihtiyacının belgelenmesi.', tips: 'Sadece koordinatörün değil, her ortağın yerel verilerle desteklenen ihtiyacını yazın.', sampleStructure: 'Koordinatör kurum ihtiyacı ve her bir ortak kurumun yerel ihtiyaç özeti.', charLimit: 3000, checklist: ['Tüm ortakların ihtiyaçları analiz edildi'] },
  { key: 'k210_06', order: 6, titleTr: 'Ortak İhtiyaçların Belirlenmesi', titleEn: 'Shared Needs', measures: 'Ortaklığı bir araya getiren kesişim noktası.', tips: 'Farklı ülkelerdeki kurumların bu sorunu neden birlikte çözmesi gerektiğini ortaya koyun.', sampleStructure: 'Tüm ortaklarda gözlemlenen ortak eğitim zorlukları ve kesişen gelişim alanları.', charLimit: 2500, checklist: ['Ortak ihtiyaç matrisi oluşturuldu'] },
  { key: 'k210_07', order: 7, titleTr: 'Hedef Grupların Tanımlanması', titleEn: 'Target Groups', measures: 'Doğrudan ve dolaylı faydalanıcıların netliği.', tips: 'Özellikle fırsatları kısıtlı öğrencilerin projeye nasıl dahil edileceğini açıklayın.', sampleStructure: 'Doğrudan hedef grup (öğretmen/öğrenci sayısı) ve dolaylı hedef grup (veliler, yerel okullar).', charLimit: 2000, checklist: ['Doğrudan ve dolaylı hedef gruplar ayrıldı'] },
  { key: 'k210_08', order: 8, titleTr: 'Avrupa Birliği Önceliklerinin Seçimi', titleEn: 'EU Horizontal & Sectoral Priorities', measures: 'En fazla 3 ilgili yatay/sektörel öncelikle güçlü bağlantı.', tips: 'Seçtiğiniz her önceliğin hangi somut faaliyetle hayata geçirileceğini gerekçelendirin.', sampleStructure: '1 Ana Öncelik + en fazla 2 ikincil öncelik ve faaliyet eşleştirmesi.', charLimit: 2500, checklist: ['Öncelikler faaliyetlerle gerekçelendirildi'] },
  { key: 'k210_09', order: 9, titleTr: 'Proje Gerekçesi', titleEn: 'Project Rationale', measures: 'Projenin neden şimdi ve bu ortaklıkla yapılmasının mantığı.', tips: 'Avrupa ve ulusal eğitim verilerine (ör. Eurydice/Eurostat) dayanarak gerekçeyi güçlendirin.', sampleStructure: 'Sorunun mevcut boyutu, politika bağlamı ve çözüm önerisinin aciliyeti.', charLimit: 3000, checklist: ['Gerekçe doğrulanabilir kaynaklarla güçlendirildi'] },
  { key: 'k210_10', order: 10, titleTr: 'Proje Amaçları', titleEn: 'Project Objectives', measures: 'Gerçekçi ve bütçeyle orantılı proje amaçları.', tips: '30.000 € veya 60.000 € bütçeyle gerçekten ulaşılabilecek 3–4 net amaç belirleyin.', sampleStructure: 'Projenin genel amacı ve somut alt amaçları.', charLimit: 2500, checklist: ['Amaçlar bütçe ve süreyle uyumlu'] },
  { key: 'k210_11', order: 11, titleTr: 'SMART Hedefler', titleEn: 'SMART Targets', measures: 'Ölçülebilir, zamana bağlı hedef göstergeleri.', tips: 'Her hedef için sayısal gösterge ve doğrulama kaynağı yazın.', sampleStructure: 'Örn. 3 ortak okulda 120 öğrenciyle pilotlanan açık erişimli 12 disiplinler arası etkinlik rehberi.', charLimit: 2500, checklist: ['SMART hedefler tanımlandı'] },
  { key: 'k210_12', order: 12, titleTr: 'Uluslararası İş Birliğinin Gerekçelendirilmesi', titleEn: 'Why Transnational Cooperation', measures: 'Projenin neden tek bir ülkede yapılamayacağı.', tips: 'Karşılıklı öğrenme, kültürler arası karşılaştırma ve ortak ürün üretiminin gerekliliğini gösterin.', sampleStructure: 'Tek ulusal düzeyde ulaşılamayacak deneyimsel ve metodolojik kazanımlar.', charLimit: 2500, checklist: ['Ulusötesi gereklilik açıklandı'] },
  { key: 'k210_13', order: 13, titleTr: 'Avrupa Düzeyinde Katma Değer', titleEn: 'European Added Value', measures: 'AB değerlerine, çok dilliliğe ve ortak standartlara katkı.', tips: 'Sonuçların Avrupa genelinde ESEP ve Erasmus+ Project Results Platform üzerinden nasıl yeniden kullanılabileceğini yazın.', sampleStructure: 'Çok dilli açık eğitim kaynakları ve farklı Avrupa okul sistemlerine uyarlanabilirlik.', charLimit: 2500, checklist: ['Avrupa katma değeri somutlaştırıldı'] },
  { key: 'k210_14', order: 14, titleTr: 'Ortaklık Yapısı', titleEn: 'Partnership Composition', measures: 'Ortakların dengeli ve tamamlayıcı seçimi.', tips: 'Her ortağın farklı güçlü yönlerinin bir yapboz gibi birbirini nasıl tamamladığını anlatın.', sampleStructure: 'Ortaklık uygunluk özeti ve iş birliği geçmişi/yeni ortak dengesi.', charLimit: 2500, checklist: ['Tamamlayıcılık gösterildi'] },
  { key: 'k210_15', order: 15, titleTr: 'Ortakların Güçlü Yönleri', titleEn: 'Partners’ Strengths', measures: 'Uzmanlık alanlarının faaliyetlere katkısı.', tips: 'Her kurumun teknik, pedagojik veya yaygınlaştırma kapasitesini ayrı ayrı belirtin.', sampleStructure: 'Kurum bazlı uzmanlık matrisi.', charLimit: 2000, checklist: ['Güçlü yönler belgelendi'] },
  { key: 'k210_16', order: 16, titleTr: 'Görev ve Sorumluluk Dağılımı', titleEn: 'Division of Tasks', measures: 'Dengeli iş yükü ve net liderlik.', tips: 'Tüm yükü tek bir kuruma yığmayın; her ortağın liderlik ettiği bir faaliyet olsun.', sampleStructure: 'Faaliyet liderlikleri ve destekleyici ortak görevleri.', charLimit: 2500, checklist: ['Dengeli görev paylaşımı sağlandı'] },
  { key: 'k210_17', order: 17, titleTr: 'Proje Faaliyetlerinin Oluşturulması', titleEn: 'Project Activities', measures: 'Götürü hibe bütçesiyle eşleşen somut faaliyet paketleri.', tips: 'Aşağıdaki etkileşimli Faaliyet ve Bütçe Planlayıcıyı kullanarak her faaliyeti bütçesiyle eşleştirin.', sampleStructure: 'A1: Proje Yönetimi · A2: İhtiyaç Analizi ve Eğitim Modülü · A3: Uluslararası Atölye · A4: Yaygınlaştırma.', charLimit: 3000, checklist: ['Faaliyetler ve bütçe gerekçeleri girildi'] },
  { key: 'k210_18', order: 18, titleTr: 'Faaliyet Takvimi', titleEn: 'Activity Timeline', measures: 'Gerçekçi zamanlama ve kilometre taşları.', tips: 'Okul tatillerini ve sınav dönemlerini dikkate alarak aylık zaman akışı oluşturun.', sampleStructure: 'Ay 1–3: Hazırlık · Ay 4–9: Geliştirme ve Pilotlama · Ay 10–12: Değerlendirme ve Yaygınlaştırma.', charLimit: 2000, checklist: ['Takvim okul dönemleriyle uyumlu'] },
  { key: 'k210_19', order: 19, titleTr: 'Uluslararası ve Yerel Etkinlikler', titleEn: 'Transnational & Local Events', measures: 'Karma öğrenme, yerel uygulama ve ulusötesi toplantı dengesi.', tips: 'Her fiziksel buluşmanın neden yüz yüze yapılması gerektiğini gerekçelendirin.', sampleStructure: 'Yüz yüze çalıştaylar ile her okulda eş zamanlı yerel uygulama günleri.', charLimit: 2500, checklist: ['Yerel ve uluslararası denge kuruldu'] },
  { key: 'k210_20', order: 20, titleTr: 'Dijital İş Birliği Faaliyetleri', titleEn: 'Digital Collaboration', measures: 'eTwinning/ESEP ve çevrim içi araçların etkin kullanımı.', tips: 'Düzenli çevrim içi ortak toplantıları ve öğrenci dijital iş birliği alanlarını tanımlayın.', sampleStructure: 'Aylık koordinasyon toplantıları, ortak dijital çalışma alanı ve çevrim içi öğrenci sergisi.', charLimit: 2000, checklist: ['Dijital iş birliği araçları planlandı'] },
  { key: 'k210_21', order: 21, titleTr: 'Beklenen Proje Sonuçları ve Ürünleri', titleEn: 'Expected Results & Outputs', measures: 'Somut, açık erişimli ve yeniden kullanılabilir çıktılar.', tips: 'E-kitap, rehber, ders planı seti, video serisi gibi açık lisanslı (CC BY) ürünleri listeleyin.', sampleStructure: 'Çıktı 1: Çok dilli uygulama rehberi · Çıktı 2: Açık erişimli etkinlik havuzu...', charLimit: 2500, checklist: ['Somut çıktılar ve açık lisans belirtildi'] },
  { key: 'k210_22', order: 22, titleTr: 'Götürü Hibe ve Faaliyet Bütçesi', titleEn: 'Lump Sum Budget Allocation', measures: 'Faaliyet bütçelerinin seçilen götürü hibe (30.000 €/60.000 €) ile tam uyumu.', tips: 'KA210-SCH birim maliyetle değil, faaliyet bazlı götürü hibe dağılımı ve gerekçesiyle planlanır.', sampleStructure: 'Faaliyet bazlı bütçe tablosu ve maliyet etkinliği gerekçesi.', charLimit: 2500, checklist: ['Faaliyet toplamı seçilen hibe tutarına tam eşit'] },
  { key: 'k210_23', order: 23, titleTr: 'Kalite Güvence Sistemi', titleEn: 'Quality Assurance', measures: 'Çıktı kalitesi, akran değerlendirmesi ve standart kontrolü.', tips: 'Her ürün için gözden geçirme rubriği ve ortak geri bildirim döngüsü tanımlayın.', sampleStructure: 'Kalite kontrol ekibi, kontrol listeleri ve ara değerlendirme dönüm noktaları.', charLimit: 2000, checklist: ['Kalite güvence mekanizması yazıldı'] },
  { key: 'k210_24', order: 24, titleTr: 'Proje Yönetimi ve İletişim Planı', titleEn: 'Management & Communication', measures: 'Karar alma, çatışma çözümü ve düzenli iletişim ritmi.', tips: 'Ortaklar arası iletişim kanalları, toplantı sıklığı ve karar alma usulünü açıklayın.', sampleStructure: 'Aylık çevrim içi yönetim kurulu, ortak bulut klasörü ve yazılı anlaşma protokolü.', charLimit: 2000, checklist: ['Yönetim ve iletişim planı net'] },
  { key: 'k210_25', order: 25, titleTr: 'Risk Analizi', titleEn: 'Risk Analysis', measures: 'Ortak ayrılması, gecikme, katılım düşüşü ve teknik risklere önlem.', tips: 'Olası riskleri olasılık/etki düzeyine göre sınıflandırıp acil eylem planı yazın.', sampleStructure: 'Risk tablosu ve önleyici tedbirler.', charLimit: 2000, checklist: ['Risk azaltma planı hazır'] },
  { key: 'k210_26', order: 26, titleTr: 'İzleme ve Değerlendirme', titleEn: 'Monitoring & Evaluation', measures: 'Süreç içi izleme ve son değerlendirme araçları.', tips: 'Ön test-son test, odak grup görüşmeleri ve etkinlik değerlendirme anketlerini planlayın.', sampleStructure: 'Ara değerlendirme (6. ay) ve kapanış değerlendirme raporu araçları.', charLimit: 2000, checklist: ['İzleme araçları tanımlandı'] },
  { key: 'k210_27', order: 27, titleTr: 'Etki Analizi', titleEn: 'Impact Analysis', measures: 'Katılımcı, kurum ve yerel/Avrupa topluluğu üzerindeki değişim.', tips: 'Kısa, orta ve uzun vadeli etkiyi hedef gruplara göre ayrı ayrı açıklayın.', sampleStructure: 'Öğrenci, öğretmen, okul ve yerel topluluk düzeyinde beklenen etki matrisi.', charLimit: 2500, checklist: ['Çok düzeyli etki analizi yazıldı'] },
  { key: 'k210_28', order: 28, titleTr: 'Yaygınlaştırma Planı', titleEn: 'Dissemination Plan', measures: 'Proje sonuçlarının geniş kitlelere ulaştırılması.', tips: 'Erasmus+ Project Results Platform, ESEP, yerel seminerler, sosyal medya ve AB logo görünürlüğünü ekleyin.', sampleStructure: 'Kanal bazlı yaygınlaştırma takvimi ve ölçülebilir erişim hedefleri.', charLimit: 2500, checklist: ['Yaygınlaştırma ve görünürlük planlandı'] },
  { key: 'k210_29', order: 29, titleTr: 'Sürdürülebilirlik', titleEn: 'Sustainability', measures: 'Hibe sonrasında çıktıların yaşamaya devam etmesi.', tips: 'Web sitesi/ESEP barındırma, okul müfredatına entegrasyon ve yeni ortaklıklara açılımı yazın.', sampleStructure: 'Proje sonrası 3 yıllık bakım ve kullanım taahhüdü.', charLimit: 2000, checklist: ['Sürdürülebilirlik planı yazıldı'] },
  { key: 'k210_30', order: 30, titleTr: 'Proje Özeti (TR / EN)', titleEn: 'Project Summary', measures: 'Projenin açık, ikna edici ve tutarlı özeti.', tips: 'Bağlam, amaçlar, faaliyetler, ortaklar ve somut çıktıları netleştirin.', sampleStructure: 'Türkçe ve İngilizce başvuru özeti.', charLimit: 3000, checklist: ['TR/EN özet hazır'] },
  { key: 'k210_31', order: 31, titleTr: 'Başvuru Öncesi Kontrol', titleEn: 'Pre-Submission Check', measures: 'Bütçe eşitliği, ortak OID doğruluğu ve resmi portal kontrolü.', tips: 'Resmî başvuru yalnızca Avrupa Komisyonu başvuru portalı üzerinden yapılır.', sampleStructure: 'Son kontrol listesi ve zorunlu eklerin doğrulanması.', charLimit: 1000, checklist: ['Bütçe toplamı doğrulandı', 'Tüm ortak OID’leri geçerli'] },
  { key: 'k210_32', order: 32, titleTr: 'Uzman Değerlendirme Simülasyonu', titleEn: 'Virtual Evaluator Simulation', measures: 'Uygunluk (30), Tasarım (30), Ortaklık (20), Etki (20) rubrik kontrolü.', tips: 'Sanal uzman incelemesi bilgilendirme amaçlıdır; resmî Ulusal Ajans değerlendirmesi yerine geçmez.', sampleStructure: 'Değerlendirme notları ve iyileştirme aksiyonları.', charLimit: 1500, checklist: ['Simülasyon incelemesi tamamlandı'] },
];

export const ERASMUS_OFFICIAL_RESOURCES = [
  { name: 'Türkiye Ulusal Ajansı', url: 'https://www.ua.gov.tr/', program: 'Erasmus+ Genel', year: '2026', version: 'Güncel Portal', lastChecked: '2026-12-01' },
  { name: 'Erasmus+ Avrupa Komisyonu', url: 'https://erasmus-plus.ec.europa.eu/', program: 'Erasmus+ Genel', year: '2026', version: 'Resmî Portal', lastChecked: '2026-12-01' },
  { name: 'Erasmus+ Program Rehberi', url: 'https://erasmus-plus.ec.europa.eu/programme-guide', program: 'KA122-SCH / KA210-SCH', year: '2026', version: 'Programme Guide', lastChecked: '2026-12-01' },
  { name: 'Erasmus+ Belge ve Başvuru Şablonları', url: 'https://erasmus-plus.ec.europa.eu/resources-and-tools/documents-and-guidelines', program: 'KA122-SCH / KA210-SCH', year: '2026', version: 'Resmî Belgeler', lastChecked: '2026-12-01' },
  { name: 'Erasmus+ ve ESC Başvuru Portalı', url: 'https://webgate.ec.europa.eu/erasmus-esc/', program: 'Resmî Başvuru Sistemi', year: '2026', version: 'Webgate', lastChecked: '2026-12-01' },
  { name: 'Erasmus+ Mesafe Hesaplayıcı (Distance Calculator)', url: 'https://erasmus-plus.ec.europa.eu/resources-and-tools/distance-calculator', program: 'KA122-SCH Bütçe', year: '2026', version: 'Resmî Araç', lastChecked: '2026-12-01' },
  { name: 'Erasmus+ Project Results Platform', url: 'https://erasmus-plus.ec.europa.eu/projects', program: 'Örnek Projeler', year: '2026', version: 'EPRP', lastChecked: '2026-12-01' },
  { name: 'European School Education Platform (ESEP)', url: 'https://school-education.ec.europa.eu/', program: 'Erasmus+ & eTwinning', year: '2026', version: 'ESEP', lastChecked: '2026-12-01' },
  { name: 'Europass', url: 'https://europass.europa.eu/', program: 'Öğrenme Çıktısı Tanınma', year: '2026', version: 'AB Portalı', lastChecked: '2026-12-01' },
  { name: 'Eurostat', url: 'https://ec.europa.eu/eurostat/', program: 'İstatistik & Gerekçe', year: '2026', version: 'AB Verileri', lastChecked: '2026-12-01' },
  { name: 'Eurydice', url: 'https://eurydice.eacea.ec.europa.eu/', program: 'Eğitim Sistemleri Analizi', year: '2026', version: 'AB Raporları', lastChecked: '2026-12-01' },
];

export const ERASMUS_GLOSSARY = [
  { term: 'OID (Organisation ID)', en: 'Organisation Identifier', tr: 'Avrupa Komisyonu sisteminde her kurumu tekil olarak tanımlayan E10 ile başlayan kurumsal kimlik numarası.' },
  { term: 'KA122-SCH', en: 'Short-term Projects for Mobility of Learners and Staff in School Education', tr: 'Akredite olmayan okullar için 6–18 ay süreli öğrenci ve personel hareketliliği projesi.' },
  { term: 'KA210-SCH', en: 'Small-scale Partnerships in School Education', tr: 'En az 2 farklı program ülkesinden kuruluşların 30.000 € veya 60.000 € götürü hibeyle yürüttüğü küçük ölçekli iş birliği projesi.' },
  { term: 'Götürü Hibe (Lump Sum)', en: 'Lump Sum Funding Model', tr: 'KA210 projelerinde birim maliyet yerine faaliyetlerin tamamlanmasına dayalı sabit hibe modeli.' },
  { term: 'Yeşil Seyahat', en: 'Green Travel', tr: 'Seyahatin ana kısmında tren, otobüs veya araç paylaşımı gibi düşük emisyonlu ulaşım araçlarının kullanılması.' },
  { term: 'Europass Mobility', en: 'Europass Mobility Document', tr: 'Yurt dışı öğrenme hareketliliğinde kazanılan bilgi ve becerileri belgeleyen resmi Avrupa belgesi.' },
  { term: 'OLS', en: 'Online Language Support', tr: 'Erasmus+ katılımcılarına sunulan ücretsiz çevrim içi dil öğrenme platformu.' },
  { term: 'PIF', en: 'Partner Information Form', tr: 'Kurumun OID, deneyim, uzmanlık ve iletişim özetini içeren ortak tanıtım belgesi.' },
  { term: 'EPRP', en: 'Erasmus+ Project Results Platform', tr: 'Tamamlanmış ve devam eden tüm AB destekli Erasmus+ projelerinin ve sonuçlarının yayımlandığı resmî veri tabanı.' },
  { term: 'ESEP', en: 'European School Education Platform', tr: 'eTwinning, ortak arama ve Avrupa okul eğitimi topluluğunu birleştiren resmî AB platformu.' },
];

export const ERASMUS_SAMPLE_PROJECTS = [
  {
    id: 'eprp-ex-1',
    code: 'ÖRNEK-KA122-01',
    type: 'KA122-SCH',
    year: '2025',
    country: 'Türkiye – Finlandiya / Portekiz',
    level: 'Ortaokul',
    topic: 'Yeşil Okullar ve İklim Okuryazarlığı',
    priority: 'Çevre ve iklim değişikliğiyle mücadele',
    partnersCount: 2,
    duration: '12 Ay',
    summary: 'Örnek yapı incelemesi: Öğretmenlerin işbaşı gözlem ve çevre eğitimi kursu yoluyla okul içi sürdürülebilirlik modülleri geliştirmesi.',
    outcomes: 'Açık erişimli ekoloji etkinlik kılavuzu, okul geri dönüşüm komitesi ve eTwinning devam projesi.',
    officialLink: 'https://erasmus-plus.ec.europa.eu/projects',
    isExample: true,
  },
  {
    id: 'eprp-ex-2',
    code: 'ÖRNEK-KA210-02',
    type: 'KA210-SCH',
    year: '2025',
    country: 'Türkiye – İtalya – Polonya',
    level: 'Lise',
    topic: 'Yapay Zekâ Okuryazarlığı ve Dijital Etik',
    priority: 'Dijital dönüşüm',
    partnersCount: 3,
    duration: '18 Ay',
    summary: 'Örnek yapı incelemesi: 3 ortak okulun lise öğrencileri için etik yapay zekâ kullanım senaryoları ve öğretmen kılavuzu üretmesi (60.000 € götürü hibe).',
    outcomes: '4 dilde dijital el kitabı, 15 etkileşimli ders senaryosu ve çevrim içi öğrenci konferansı.',
    officialLink: 'https://erasmus-plus.ec.europa.eu/projects',
    isExample: true,
  },
  {
    id: 'eprp-ex-3',
    code: 'ÖRNEK-KA210-03',
    type: 'KA210-SCH',
    year: '2024',
    country: 'Türkiye – İspanya',
    level: 'İlkokul',
    topic: 'Kapsayıcı Oyun Tabanlı Öğrenme',
    priority: 'Kapsayıcılık ve çeşitlilik',
    partnersCount: 2,
    duration: '12 Ay',
    summary: 'Örnek yapı incelemesi: Özel gereksinimli ve akran öğrencilerin birlikte katılımını artıran eğitsel kutu ve dijital oyunlar geliştirilmesi (30.000 € götürü hibe).',
    outcomes: 'Açık lisanslı oyun kartları seti, veli rehberi ve iki ülkede pilot uygulama raporu.',
    officialLink: 'https://erasmus-plus.ec.europa.eu/projects',
    isExample: true,
  },
];

export const ERASMUS_PROMPT_BUTTONS = [
  'Kurumuma uygun bir Erasmus+ proje konusu bulalım.',
  'Bu proje KA122-SCH için uygun mu?',
  'Bu proje KA210-SCH için uygun mu?',
  'İhtiyaç analizimi değerlendir.',
  'Proje hedeflerimi SMART hedeflere dönüştürmeme yardımcı ol.',
  'Projemi Erasmus+ öncelikleri açısından incele.',
  'Bu metni başvuru diline uygun düzenle.',
  'Metnimi İngilizceye çevir.',
  'Karakter sınırına uygun şekilde kısalt.',
  'Projemin zayıf yönlerini belirle.',
  'Bir Erasmus+ değerlendiricisi gibi projemi incele.',
  'Faaliyetlerim ile hedeflerim arasındaki uyumu kontrol et.',
  'Yaygınlaştırma planımı geliştir.',
  'Projemin sürdürülebilirliğini değerlendir.',
];
