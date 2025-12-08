"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Copy, Check, BookOpen, BookOpenText, Search, ChevronDown, X, Sparkles, Library, Filter } from "lucide-react";

interface Category {
  id: number;
  title: string;
  hadeeths_count: number;
}

interface Hadith {
  id: string;
  title: string;
  hadeeth: string;
  attribution: string;
  grade: string;
  explanation: string;
  hints: string[];
  words_meanings: { word: string; meaning: string; }[];
  category_id: number;
}

const styles = {
  container: {
    minHeight: '100dvh',
    background: 'linear-gradient(180deg, #0a1f1a 0%, #051510 50%, #030d0a 100%)',
  },
  content: {
    padding: 'clamp(16px, 4vw, 24px)',
    paddingTop: 'max(env(safe-area-inset-top), 20px)',
    paddingBottom: 'calc(100px + env(safe-area-inset-bottom))',
    maxWidth: '700px',
    margin: '0 auto',
  },
  header: {
    textAlign: 'center' as const,
    marginBottom: '20px',
  },
  title: {
    fontSize: 'clamp(26px, 6vw, 32px)',
    fontWeight: '700',
    background: 'linear-gradient(135deg, #10b981 0%, #34d399 50%, #6ee7b7 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '6px',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: '14px',
  },
  categorySelector: {
    background: 'rgba(16, 185, 129, 0.1)',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    borderRadius: '16px',
    padding: '14px 18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    cursor: 'pointer',
    marginBottom: '16px',
    transition: 'all 0.3s ease',
  },
  searchBar: {
    position: 'relative' as const,
    marginBottom: '20px',
  },
  searchInput: {
    width: '100%',
    padding: '14px 48px 14px 16px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '14px',
    color: 'white',
    fontSize: '16px',
    outline: 'none',
  },
  searchIcon: {
    position: 'absolute' as const,
    right: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
  },
  statsBar: {
    display: 'flex',
    gap: '12px',
    marginBottom: '20px',
  },
  statCard: {
    flex: 1,
    background: 'rgba(16, 185, 129, 0.1)',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    borderRadius: '14px',
    padding: '14px',
    textAlign: 'center' as const,
  },
  hadithCard: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '20px',
    marginBottom: '16px',
    overflow: 'hidden',
  },
  hadithHeader: {
    padding: '18px 20px',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '12px',
  },
  hadithTitle: {
    fontSize: 'clamp(16px, 4vw, 20px)',
    fontWeight: '700',
    color: 'white',
    lineHeight: 1.4,
  },
  copyBtn: (copied: boolean) => ({
    width: '44px',
    height: '44px',
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: copied ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.08)',
    flexShrink: 0,
    transition: 'all 0.2s ease',
  }),
  hadithBody: {
    padding: '20px',
  },
  hadithText: {
    fontSize: 'clamp(17px, 4.5vw, 20px)',
    fontWeight: '500',
    color: 'white',
    lineHeight: '2',
    marginBottom: '16px',
  },
  badgeRow: {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: '8px',
    marginBottom: '16px',
  },
  badge: (color: string) => ({
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
    background: `${color}20`,
    color: color,
    border: `1px solid ${color}30`,
  }),
  explanationBox: {
    background: 'rgba(16, 185, 129, 0.08)',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    borderRadius: '16px',
    padding: '16px',
    marginBottom: '16px',
  },
  explanationTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '10px',
    fontSize: '15px',
    fontWeight: '600',
    color: '#10b981',
  },
  explanationText: {
    fontSize: '14px',
    color: 'rgba(255,255,255,0.8)',
    lineHeight: '1.8',
  },
  wordsBox: {
    background: 'rgba(6, 182, 212, 0.08)',
    border: '1px solid rgba(6, 182, 212, 0.2)',
    borderRadius: '16px',
    padding: '16px',
    marginBottom: '16px',
  },
  hintsBox: {
    background: 'rgba(139, 92, 246, 0.08)',
    border: '1px solid rgba(139, 92, 246, 0.2)',
    borderRadius: '16px',
    padding: '16px',
  },
  hintItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    marginBottom: '8px',
    fontSize: '14px',
    color: 'rgba(255,255,255,0.8)',
    lineHeight: '1.6',
  },
  modal: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.8)',
    backdropFilter: 'blur(10px)',
    zIndex: 100,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  },
  modalContent: {
    background: 'linear-gradient(180deg, #0a1f1a, #051510)',
    border: '1px solid rgba(16, 185, 129, 0.3)',
    borderRadius: '24px',
    width: '100%',
    maxWidth: '500px',
    maxHeight: '80vh',
    overflow: 'hidden',
  },
  modalHeader: {
    padding: '20px',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalBody: {
    padding: '16px',
    maxHeight: 'calc(80vh - 140px)',
    overflowY: 'auto' as const,
  },
  categoryItem: (active: boolean) => ({
    padding: '14px 16px',
    borderRadius: '14px',
    marginBottom: '8px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: active ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255,255,255,0.03)',
    border: active ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid rgba(255,255,255,0.05)',
    transition: 'all 0.2s ease',
  }),
  loadingCard: {
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '20px',
    padding: '24px',
    marginBottom: '16px',
  },
  skeleton: {
    background: 'rgba(16, 185, 129, 0.1)',
    borderRadius: '8px',
    animation: 'pulse 1.5s ease-in-out infinite',
  },
};

const HadithSection = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [hadiths, setHadiths] = useState<Hadith[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [hadithSearchQuery, setHadithSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Hadith[]>([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    setIsOnline(navigator.onLine);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const setupDB = async () => {
      const request = indexedDB.open('HadithDB', 1);
      request.onupgradeneeded = (event: any) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('categories')) db.createObjectStore('categories', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('hadiths')) db.createObjectStore('hadiths', { keyPath: 'id' });
      };
    };
    setupDB();
  }, []);

  const saveToIndexedDB = async (storeName: string, data: any) => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('HadithDB', 1);
      request.onsuccess = (event: any) => {
        const db = event.target.result;
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        if (Array.isArray(data)) data.forEach(item => store.put(item));
        else store.put(data);
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(false);
      };
    });
  };

  const loadFromIndexedDB = async (storeName: string): Promise<any[]> => {
    return new Promise((resolve) => {
      const request = indexedDB.open('HadithDB', 1);
      request.onsuccess = (event: any) => {
        const db = event.target.result;
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const getAllRequest = store.getAll();
        getAllRequest.onsuccess = () => resolve(getAllRequest.result);
        getAllRequest.onerror = () => resolve([]);
      };
    });
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      if (isOnline) {
        const response = await fetch("https://hadeethenc.com/api/v1/categories/list/?language=ar");
        if (!response.ok) throw new Error('Network error');
        const data = await response.json();
        await saveToIndexedDB('categories', data);
        setCategories(data);
        if (data.length > 0) {
          setSelectedCategory(data[0].id);
          fetchHadiths(data[0].id, 1);
        }
      } else {
        const localData = await loadFromIndexedDB('categories');
        if (localData.length > 0) {
          setCategories(localData);
          setSelectedCategory(localData[0].id);
          fetchHadiths(localData[0].id, 1);
        }
      }
    } catch (error) {
      setError("حدث خطأ أثناء تحميل التصنيفات");
    } finally {
      setLoading(false);
    }
  };

  const fetchHadiths = useCallback(async (categoryId: number, pageToFetch: number) => {
    if (!categoryId || loadingMoreRef.current) return;
    loadingMoreRef.current = true;
    try {
      setLoading(true);
      if (isOnline) {
        const response = await fetch(`https://hadeethenc.com/api/v1/hadeeths/list/?language=ar&category_id=${categoryId}&page=${pageToFetch}&per_page=20`);
        if (!response.ok) throw new Error('Network error');
        const data = await response.json();
        if (data?.data?.length > 0) {
          const hadithPromises = data.data.map(async (hadith: any) => {
            const detailResponse = await fetch(`https://hadeethenc.com/api/v1/hadeeths/one/?language=ar&id=${hadith.id}`);
            const detailData = await detailResponse.json();
            return { ...detailData, category_id: categoryId };
          });
          const detailedHadiths = await Promise.all(hadithPromises);
          await saveToIndexedDB('hadiths', detailedHadiths);
          setHadiths(prev => [...prev, ...detailedHadiths]);
          setHasMore(data.meta.current_page < data.meta.last_page);
          setPage(data.meta.current_page + 1);
        } else {
          setHasMore(false);
        }
      } else {
        const localHadiths = await loadFromIndexedDB('hadiths');
        setHadiths(localHadiths.filter((h: Hadith) => h.category_id === categoryId));
        setHasMore(false);
      }
    } catch (error) {
      setError("حدث خطأ أثناء تحميل الأحاديث");
      setHasMore(false);
    } finally {
      setLoading(false);
      loadingMoreRef.current = false;
    }
  }, [isOnline]);

  const searchHadithsLocally = useCallback((query: string) => {
    if (!query.trim()) { setSearchResults([]); return; }
    const results = hadiths.filter(h => `${h.title} ${h.hadeeth} ${h.attribution}`.toLowerCase().includes(query.toLowerCase()));
    setSearchResults(results);
  }, [hadiths]);

  useEffect(() => { searchHadithsLocally(hadithSearchQuery); }, [hadithSearchQuery, searchHadithsLocally]);

  const handleCategoryChange = async (categoryId: number) => {
    setSelectedCategory(categoryId);
    setShowCategoryModal(false);
    setHadithSearchQuery("");
    setSearchResults([]);
    setHadiths([]);
    setPage(1);
    setHasMore(true);
    fetchHadiths(categoryId, 1);
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) { console.error("Failed to copy:", err); }
  };

  useEffect(() => {
    if (categories.length === 0 && !loading && !error) fetchCategories();
  }, [categories.length, loading, error]);

  useEffect(() => {
    const handleScroll = () => {
      if (!hasMore || loading || loadingMoreRef.current || !selectedCategory) return;
      if (document.documentElement.scrollHeight - document.documentElement.scrollTop <= document.documentElement.clientHeight + 200) {
        fetchHadiths(selectedCategory, page);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, fetchHadiths, loading, selectedCategory, page]);

  const filteredCategories = categories.filter(c => c.title.includes(categorySearch));
  const currentCategory = categories.find(c => c.id === selectedCategory);
  const displayHadiths = hadithSearchQuery ? searchResults : hadiths;

  if (error) {
    return (
      <div style={{ ...styles.container, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '24px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '16px' }}>
          <p style={{ color: '#f87171' }}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>📜 الأحاديث النبوية</h1>
          <p style={styles.subtitle}>من كنوز السنة المطهرة</p>
        </div>

        {/* Category Selector */}
        <div style={styles.categorySelector} onClick={() => setShowCategoryModal(true)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Library size={20} color="#10b981" />
            <span style={{ color: 'white', fontWeight: '600' }}>
              {currentCategory?.title || 'اختر التصنيف'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {currentCategory && (
              <span style={{ fontSize: '13px', color: '#10b981', background: 'rgba(16, 185, 129, 0.2)', padding: '4px 10px', borderRadius: '8px' }}>
                {currentCategory.hadeeths_count} حديث
              </span>
            )}
            <ChevronDown size={18} color="rgba(255,255,255,0.5)" />
          </div>
        </div>

        {/* Search Bar */}
        <div style={styles.searchBar}>
          <input
            type="text"
            placeholder="بحث في الأحاديث..."
            style={styles.searchInput}
            value={hadithSearchQuery}
            onChange={(e) => setHadithSearchQuery(e.target.value)}
          />
          <Search size={20} color="rgba(255,255,255,0.4)" style={styles.searchIcon} />
          {hadithSearchQuery && (
            <button
              onClick={() => { setHadithSearchQuery(""); setSearchResults([]); }}
              style={{ position: 'absolute', left: '48px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <X size={18} color="rgba(255,255,255,0.5)" />
            </button>
          )}
        </div>

        {/* Hadiths List */}
        {loading && hadiths.length === 0 ? (
          <div>
            {[1, 2, 3].map(i => (
              <div key={i} style={styles.loadingCard}>
                <div style={{ ...styles.skeleton, height: '24px', width: '60%', marginBottom: '16px' }} />
                <div style={{ ...styles.skeleton, height: '80px', width: '100%', marginBottom: '12px' }} />
                <div style={{ ...styles.skeleton, height: '20px', width: '40%' }} />
              </div>
            ))}
          </div>
        ) : (
          <div>
            {displayHadiths.map((hadith) => (
              <div key={hadith.id} style={styles.hadithCard}>
                <div style={styles.hadithHeader}>
                  <h3 style={styles.hadithTitle}>{hadith.title}</h3>
                  <button style={styles.copyBtn(copiedId === hadith.id)} onClick={() => copyToClipboard(hadith.hadeeth, hadith.id)}>
                    {copiedId === hadith.id ? <Check size={18} color="#10b981" /> : <Copy size={18} color="rgba(255,255,255,0.6)" />}
                  </button>
                </div>

                <div style={styles.hadithBody}>
                  <p style={styles.hadithText}>{hadith.hadeeth}</p>

                  <div style={styles.badgeRow}>
                    <span style={styles.badge('#10b981')}>{hadith.attribution}</span>
                    <span style={styles.badge('#8b5cf6')}>{hadith.grade}</span>
                  </div>

                  {hadith.explanation && (
                    <div style={styles.explanationBox}>
                      <div style={styles.explanationTitle}>
                        <BookOpen size={16} />
                        شرح الحديث
                      </div>
                      <p style={styles.explanationText}>{hadith.explanation}</p>
                    </div>
                  )}

                  {hadith.words_meanings?.length > 0 && (
                    <div style={styles.wordsBox}>
                      <div style={{ ...styles.explanationTitle, color: '#06b6d4' }}>
                        <BookOpenText size={16} />
                        معاني المفردات
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' }}>
                        {hadith.words_meanings.map((item, idx) => (
                          <div key={idx} style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)' }}>
                            <span style={{ color: '#06b6d4', fontWeight: '600' }}>{item.word}:</span> {item.meaning}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {hadith.hints?.length > 0 && (
                    <div style={styles.hintsBox}>
                      <div style={{ ...styles.explanationTitle, color: '#8b5cf6' }}>
                        <Sparkles size={16} />
                        الفوائد والمستفاد
                      </div>
                      {hadith.hints.map((hint, idx) => (
                        <div key={idx} style={styles.hintItem}>
                          <span style={{ color: '#8b5cf6' }}>•</span>
                          {hint}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {!hasMore && hadiths.length > 0 && !hadithSearchQuery && (
              <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '20px' }}>لا يوجد المزيد من الأحاديث</p>
            )}

            {hadithSearchQuery && searchResults.length === 0 && (
              <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', padding: '40px' }}>لا توجد نتائج مطابقة</p>
            )}
          </div>
        )}
      </div>

      {/* Category Modal */}
      {showCategoryModal && (
        <div style={styles.modal} onClick={() => setShowCategoryModal(false)}>
          <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={{ color: 'white', fontSize: '18px', fontWeight: '700' }}>اختر تصنيف الحديث</h2>
              <button onClick={() => setShowCategoryModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={22} color="rgba(255,255,255,0.6)" />
              </button>
            </div>

            <div style={{ padding: '12px 16px' }}>
              <input
                type="text"
                placeholder="بحث عن تصنيف..."
                style={{ ...styles.searchInput, padding: '12px 16px' }}
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
              />
            </div>

            <div style={styles.modalBody}>
              {filteredCategories.map((category) => (
                <div
                  key={category.id}
                  style={styles.categoryItem(selectedCategory === category.id)}
                  onClick={() => handleCategoryChange(category.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {selectedCategory === category.id && <Check size={16} color="#10b981" />}
                    <span style={{ color: 'white', fontWeight: '500' }}>{category.title}</span>
                  </div>
                  <span style={{ fontSize: '12px', color: '#10b981', background: 'rgba(16, 185, 129, 0.15)', padding: '4px 10px', borderRadius: '8px' }}>
                    {category.hadeeths_count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes pulse { 0%, 100% { opacity: 0.4; } 50% { opacity: 0.8; } }`}</style>
    </div>
  );
};

export default HadithSection;
