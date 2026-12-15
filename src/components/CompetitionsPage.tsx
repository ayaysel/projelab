import { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, Filter, Rocket, ShieldAlert } from 'lucide-react';
import { COMPETITIONS, type CompetitionInfo, type ProgramType } from '../data/programs.ts';

interface CompetitionsPageProps {
  onStartProjectForProgram: (programType: ProgramType, category?: string) => void;
  onOpenTeacherAcademy: () => void;
}

export function CompetitionsPage({
  onStartProjectForProgram,
  onOpenTeacherAcademy,
}: CompetitionsPageProps) {
  const [levelFilter, setLevelFilter] = useState('Tümü');
  const [typeFilter, setTypeFilter] = useState('Tümü');
  const [participationFilter, setParticipationFilter] = useState('Tümü');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(COMPETITIONS[0].id);

  const filtered = useMemo(() => {
    return COMPETITIONS.filter((c) => {
      if (levelFilter !== 'Tümü' && !c.educationLevels.includes(levelFilter)) return false;
      if (typeFilter !== 'Tümü' && !c.projectTypes.includes(typeFilter)) return false;
      if (participationFilter !== 'Tümü' && c.participation !== participationFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${c.name} ${c.mainAreas.join(' ')} ${c.thematicAreas.join(' ')} ${c.purpose}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [levelFilter, typeFilter, participationFilter, search]);

  const selected: CompetitionInfo =
    filtered.find((c) => c.id === selectedId) ?? filtered[0] ?? COMPETITIONS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
            Resmî Kaynaklara Dayalı Yarışma Bilgi Merkezi
          </div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Yarışmalar ve Proje Programları
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            TÜBİTAK 2204-A, TÜBİTAK 2204-B ve tüm eğitim kademelerine açık TEKNOFEST kategorilerini güncel başvuru koşullarıyla inceleyin.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenTeacherAcademy}
          className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-teal-700 text-white text-sm font-semibold hover:opacity-95 whitespace-nowrap cursor-pointer"
        >
          Erasmus+ ve eTwinning Programlarına Git
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="lg:col-span-2">
          <label className="block text-xs font-medium text-slate-500 mb-1">Alan veya Anahtar Kelime Ara</label>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Biyoloji, Yapay Zekâ, Enerji, Sağlık..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Eğitim Kademesi</label>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
          >
            <option value="Tümü">Tüm Kademeler</option>
            <option value="İlkokul">İlkokul</option>
            <option value="Ortaokul">Ortaokul</option>
            <option value="Lise">Lise</option>
            <option value="Üniversite">Üniversite</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Proje Türü</label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
          >
            <option value="Tümü">Tüm Türler</option>
            <option value="Araştırma">Araştırma</option>
            <option value="Yazılım">Yazılım</option>
            <option value="Mühendislik">Mühendislik</option>
            <option value="Tasarım">Tasarım</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Katılım Şekli</label>
          <select
            value={participationFilter}
            onChange={(e) => setParticipationFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
          >
            <option value="Tümü">Tümü</option>
            <option value="Bireysel veya Takım">Bireysel veya Takım</option>
            <option value="Takım">Takım</option>
          </select>
        </div>
      </div>

      {/* Master-Detail Layout */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <Filter className="w-8 h-8 mx-auto text-slate-400" />
          <p className="text-sm text-slate-600 dark:text-slate-300">Seçtiğiniz filtrelere uygun yarışma bulunamadı.</p>
          <button
            type="button"
            onClick={() => {
              setLevelFilter('Tümü');
              setTypeFilter('Tümü');
              setParticipationFilter('Tümü');
              setSearch('');
            }}
            className="px-4 py-2 rounded-xl bg-blue-700 text-white text-sm font-semibold cursor-pointer"
          >
            Filtreleri Sıfırla
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Competition List */}
          <div className="lg:col-span-4 space-y-3">
            {filtered.map((comp) => (
              <button
                key={comp.id}
                type="button"
                onClick={() => setSelectedId(comp.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer ${
                  selected.id === comp.id
                    ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-600'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="text-xs text-slate-500">
                  {comp.organizer} · {comp.year} · {comp.participation}
                </div>
                <div className="font-display font-bold text-slate-900 dark:text-white mt-1">
                  {comp.shortName}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Kademeler: {comp.educationLevels.join(', ')}
                </div>
                <div className="text-[11px] font-mono-tabular text-orange-700 dark:text-orange-400 mt-1.5">
                  Hedef Son Tarih: {comp.deadline}
                </div>
              </button>
            ))}
          </div>

          {/* Competition Detail */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
              <div className="space-y-1.5">
                <div className="text-xs text-slate-500">
                  {selected.organizer} · Çağrı Yılı: {selected.year} · Son Kontrol: {selected.lastChecked}
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {selected.name}
                </h2>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  Durum: <strong>{selected.status}</strong> · Kademeler: {selected.educationLevels.join(', ')}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onStartProjectForProgram(selected.programType, selected.mainAreas[0])}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Rocket className="w-4 h-4" />
                Bu Yarışmada Proje Başlat
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-slate-900 dark:text-white">Yarışmanın Amacı</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{selected.purpose}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <h3 className="font-semibold text-slate-900 dark:text-white">Başvuru ve Uygunluk Koşulları</h3>
                <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {selected.eligibility.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold text-slate-900 dark:text-white">Rapor ve Teslim Aşamaları</h3>
                <ol className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-decimal list-inside">
                  {selected.reportStages.map((st, i) => (
                    <li key={i}>{st}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <h3 className="font-semibold text-slate-900 dark:text-white">Ana Alanlar / Alt Kategoriler</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selected.mainAreas.join(' · ')}
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold text-slate-900 dark:text-white">Öne Çıkan Tematik Alanlar</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selected.thematicAreas.join(' · ')}
                </p>
              </div>
            </div>

            {/* Evaluation Criteria Table */}
            <div className="space-y-2">
              <h3 className="font-semibold text-slate-900 dark:text-white">Değerlendirme Ölçütleri (Genel Çerçeve)</h3>
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-left text-xs text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Kriter</th>
                      <th className="px-4 py-2.5">Açıklama</th>
                      <th className="px-4 py-2.5 text-right">Yaklaşık Ağırlık</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {selected.evaluationCriteria.map((ec, i) => (
                      <tr key={i}>
                        <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{ec.criterion}</td>
                        <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{ec.description}</td>
                        <td className="px-4 py-2.5 text-right font-mono-tabular font-semibold text-blue-700 dark:text-blue-400">
                          %{ec.weight}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Scientific Ethics */}
            <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2">
              <div className="text-sm font-semibold text-amber-950 dark:text-amber-200 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4" />
                Bilimsel Etik ve Güvenlik Kuralları
              </div>
              <ul className="space-y-1 text-xs text-amber-900 dark:text-amber-200 list-disc list-inside">
                {selected.ethicsRules.map((rule, i) => (
                  <li key={i}>{rule}</li>
                ))}
              </ul>
            </div>

            {/* Official Source Verification */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <span>
                Not: Yarışma tarih ve şartnameleri resmî kurumlarca güncellenebilir. Kesin başvuru öncesi resmî bağlantıyı kontrol ediniz.
              </span>
              <a
                href={selected.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Resmî Başvuru ve Rehber Sayfası
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
