
import React, { useState, useMemo, useEffect } from 'react';
import { Article } from './types';
import { INITIAL_ARTICLES, generateArticle } from './constants';
import ArticleCard from './components/ArticleCard';
import ChatInterface from './components/ChatInterface';
import { geminiService } from './services/geminiService';

const CATEGORIES = ['الكل', 'تكنولوجيا', 'فضاء', 'تاريخ', 'علم نفس'];

const App: React.FC = () => {
  const [articles, setArticles] = useState<Article[]>(INITIAL_ARTICLES);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('الكل');
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Debounce mechanism for open search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleArticleClick = (article: Article) => {
    setSelectedArticle(article);
    geminiService.initChatForArticle(article);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loadMoreArticles = () => {
    setIsLoadingMore(true);
    setTimeout(() => {
      const nextIdBase = articles.length + 1;
      const newBatch = Array.from({ length: 15 }, (_, i) => generateArticle((nextIdBase + i).toString()));
      setArticles(prev => [...prev, ...newBatch]);
      setIsLoadingMore(false);
    }, 700);
  };

  const filteredArticles = useMemo(() => {
    return articles.filter(art => {
      const searchStr = debouncedSearchTerm.toLowerCase();
      const matchesSearch = 
        art.title.toLowerCase().includes(searchStr) ||
        art.summary.toLowerCase().includes(searchStr) ||
        art.category.toLowerCase().includes(searchStr) ||
        art.content.toLowerCase().includes(searchStr); // البحث داخل المحتوى أيضاً
      
      const matchesCategory = activeCategory === 'الكل' || art.category === activeCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [articles, debouncedSearchTerm, activeCategory]);

  const headings = useMemo(() => {
    if (!selectedArticle) return [];
    return selectedArticle.content.split('\n')
      .filter(line => line.startsWith('## '))
      .map(line => ({
        text: line.replace('## ', '').trim(),
        id: line.replace('## ', '').trim().replace(/\s+/g, '-').toLowerCase()
      }));
  }, [selectedArticle]);

  const renderContent = (content: string) => {
    return content.split('\n\n').map((block, i) => {
      if (block.startsWith('## ')) {
        const title = block.replace('## ', '').trim();
        const id = title.replace(/\s+/g, '-').toLowerCase();
        return (
          <h2 key={i} id={id} className="text-3xl font-black text-slate-900 mt-12 mb-6 border-r-8 border-blue-700 pr-6 scroll-mt-24 tracking-tight">
            {title}
          </h2>
        );
      }
      return <p key={i} className="mb-8 whitespace-pre-wrap text-slate-700 leading-relaxed text-xl font-medium">{block}</p>;
    });
  };

  return (
    <div className="min-h-screen flex flex-col font-['Cairo'] bg-slate-50 selection:bg-blue-100 selection:text-blue-900">
      {/* Header - Open Source Brand */}
      <header className="bg-white/95 backdrop-blur-xl sticky top-0 z-50 border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-8 h-24 flex items-center justify-between">
          <div 
            className="flex items-center gap-4 cursor-pointer group"
            onClick={() => { setSelectedArticle(null); setActiveCategory('الكل'); setSearchTerm(''); }}
          >
            <div className="w-14 h-14 bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-blue-200 group-hover:rotate-6 transition-all duration-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path><path d="M2 12h20"></path></svg>
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tighter leading-none">موسوعة المعرفة المفتوحة</h1>
              <p className="text-[10px] text-blue-600 font-black uppercase tracking-[0.2em] mt-1.5 opacity-80">Open Source Knowledge Hub</p>
            </div>
          </div>

          {!selectedArticle && (
            <div className="hidden lg:block flex-grow max-w-2xl mx-12">
              <div className="relative group">
                <input 
                  type="text" 
                  placeholder="ابحث في أكبر مكتبة مفتوحة المصدر..."
                  className="w-full bg-slate-100 border-2 border-transparent rounded-[20px] px-16 py-4 text-lg font-bold focus:ring-8 focus:ring-blue-50 focus:bg-white focus:border-blue-600 transition-all outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <svg className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <div className="absolute left-6 top-1/2 -translate-y-1/2 bg-blue-100 text-blue-700 px-3 py-1 rounded-lg text-[10px] font-black uppercase">Search API v1</div>
              </div>
            </div>
          )}

          <nav className="flex items-center gap-8 text-sm font-black text-slate-600">
            <button onClick={() => setSelectedArticle(null)} className="hover:text-blue-700 transition-colors hidden sm:block">المقالات</button>
            <div className="hidden md:flex items-center gap-3 text-blue-800 bg-blue-50 px-5 py-2.5 rounded-2xl border border-blue-100">
              <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-pulse shadow-[0_0_10px_rgba(37,99,235,0.5)]"></div>
              <span className="text-xs uppercase tracking-widest font-black">AI Analysis Online</span>
            </div>
          </nav>
        </div>
      </header>

      <main className="flex-grow max-w-[1440px] mx-auto px-8 py-12 w-full">
        {selectedArticle ? (
          <div className="animate-in fade-in slide-in-from-bottom-12 duration-1000">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-16">
              {/* Table of Contents Side bar */}
              <div className="lg:col-span-1 hidden lg:block">
                <div className="sticky top-32 space-y-10">
                  <div className="bg-white rounded-[32px] border border-slate-200 p-10 shadow-xl shadow-slate-100/50">
                    <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line></svg>
                      خارطة المقال
                    </h3>
                    <nav className="flex flex-col gap-5">
                      {headings.map((heading, i) => (
                        <a 
                          key={i} 
                          href={`#${heading.id}`}
                          className="text-base text-slate-500 hover:text-blue-700 hover:translate-x-[-8px] transition-all flex items-center gap-4 group font-bold"
                          onClick={(e) => {
                            e.preventDefault();
                            document.getElementById(heading.id)?.scrollIntoView({ behavior: 'smooth' });
                          }}
                        >
                          <span className="w-2 h-2 bg-slate-200 rounded-full group-hover:bg-blue-600 transition-colors shrink-0"></span>
                          {heading.text}
                        </a>
                      ))}
                    </nav>
                  </div>
                  
                  <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[32px] p-8 text-white shadow-2xl">
                    <h4 className="text-lg font-black mb-4">ترخيص المحتوى</h4>
                    <p className="text-sm text-slate-400 leading-relaxed font-bold">
                      هذا المقال متاح بموجب رخصة المشاع الإبداعي. يمكنك الاقتباس والمشاركة مع ذكر المصدر.
                    </p>
                    <div className="mt-6 pt-6 border-t border-white/10 flex gap-4">
                       <span className="text-[10px] bg-white/10 px-2 py-1 rounded">BY</span>
                       <span className="text-[10px] bg-white/10 px-2 py-1 rounded">NC</span>
                       <span className="text-[10px] bg-white/10 px-2 py-1 rounded">SA</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Research Article Content */}
              <div className="lg:col-span-3 space-y-12">
                <button 
                  onClick={() => setSelectedArticle(null)}
                  className="inline-flex items-center gap-4 text-blue-700 hover:bg-blue-50 px-6 py-3 rounded-2xl text-base font-black transition-all mb-4 border-2 border-transparent hover:border-blue-100"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                  الرجوع لقائمة الأبحاث
                </button>
                
                <div className="relative h-[600px] rounded-[48px] overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.3)] group">
                  <img 
                    src={selectedArticle.imageUrl} 
                    alt={selectedArticle.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2000ms]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent"></div>
                  <div className="absolute bottom-16 right-16 left-16 text-white max-w-4xl">
                    <div className="flex gap-4 mb-8">
                      <span className="bg-blue-600 px-6 py-2 rounded-xl text-xs font-black uppercase tracking-[0.3em] shadow-2xl">
                        {selectedArticle.category}
                      </span>
                      <span className="bg-white/10 backdrop-blur-md px-6 py-2 rounded-xl text-xs font-black uppercase tracking-[0.3em] border border-white/20">
                        Open Access Research
                      </span>
                    </div>
                    <h2 className="text-5xl md:text-7xl font-black leading-[1.05] drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)] tracking-tighter">
                      {selectedArticle.title}
                    </h2>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-12 py-10 border-b border-slate-200">
                  <div className="flex items-center gap-5">
                    <div className="w-16 h-16 rounded-[24px] bg-slate-900 flex items-center justify-center text-white shadow-xl text-2xl font-black">
                      {selectedArticle.author.charAt(0)}
                    </div>
                    <div>
                      <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">كبير الباحثين</p>
                      <p className="text-slate-900 text-xl font-black">{selectedArticle.author}</p>
                    </div>
                  </div>
                  <div className="h-12 w-px bg-slate-200 hidden md:block"></div>
                  <div>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">آخر تحديث</p>
                    <p className="text-slate-900 text-lg font-bold">{selectedArticle.date}</p>
                  </div>
                  <div className="h-12 w-px bg-slate-200 hidden md:block"></div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                    </div>
                    <span className="text-slate-900 font-black">بيانات موثقة</span>
                  </div>
                </div>

                <article className="prose prose-slate prose-2xl max-w-none prose-headings:font-black prose-p:font-medium">
                  {renderContent(selectedArticle.content)}
                </article>

                {/* Interaction Threshold */}
                <div className="py-24 flex flex-col items-center gap-8">
                  <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent"></div>
                  <div className="bg-white px-8 py-3 rounded-full border border-slate-200 shadow-sm text-slate-400 font-black text-sm uppercase tracking-widest">
                    Interactive Knowledge Interface
                  </div>
                </div>

                {/* Horizontal AI Chat - Below Content */}
                <div id="ai-chat" className="max-w-5xl mx-auto mb-32 w-full">
                  <div className="mb-10 text-center space-y-3">
                    <h3 className="text-4xl font-black text-slate-900">حوار ذكي حول البحث</h3>
                    <p className="text-slate-500 text-xl font-medium">اسأل عن أي تفاصيل تقنية أو اطلب ملخصاً تنفيذياً للمقال.</p>
                  </div>
                  <ChatInterface articleTitle={selectedArticle.title} />
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Main Explorer - Open Source Index */
          <div className="space-y-20">
            <div className="text-center space-y-8 py-10">
              <div className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-full text-xs font-black uppercase tracking-[0.4em] mb-4 animate-pulse">
                New Knowledge Released
              </div>
              <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-[-0.04em] leading-[1.1] text-balance">
                المصدر العالمي <span className="text-blue-700">للمعرفة الحرة</span>
              </h2>
              <p className="text-slate-500 max-w-3xl mx-auto text-2xl font-medium leading-relaxed">
                مستودع أبحاث مفتوح المصدر يجمع بين المحتوى المعمق والذكاء الاصطناعي لتوفير تجربة تعليمية فريدة.
              </p>
            </div>

            {/* Filter Hub */}
            <div className="flex flex-wrap justify-center gap-4">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-10 py-4 rounded-[22px] text-base font-black transition-all border-2 ${
                    activeCategory === cat 
                      ? 'bg-slate-900 border-slate-900 text-white shadow-2xl shadow-slate-200 scale-105' 
                      : 'bg-white border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Grid of Articles */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-12">
              {filteredArticles.length > 0 ? (
                filteredArticles.map((article) => (
                  <ArticleCard 
                    key={article.id} 
                    article={article} 
                    onClick={handleArticleClick} 
                  />
                ))
              ) : (
                <div className="col-span-full py-40 text-center space-y-6 bg-white rounded-[60px] border-4 border-dashed border-slate-100">
                  <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                  </div>
                  <p className="text-3xl font-black text-slate-800 tracking-tight">قاعدة البيانات لا تحتوي على نتائج</p>
                  <p className="text-slate-400 text-xl font-bold">حاول تغيير معايير البحث أو تصفح كافة الفئات.</p>
                  <button 
                    onClick={() => { setSearchTerm(''); setActiveCategory('الكل'); }}
                    className="text-blue-600 font-black text-lg underline hover:text-blue-800"
                  >
                    إعادة ضبط البحث
                  </button>
                </div>
              )}
            </div>

            {/* Pagination / Load More */}
            {!searchTerm && activeCategory === 'الكل' && (
              <div className="flex justify-center pt-10">
                <button 
                  onClick={loadMoreArticles}
                  disabled={isLoadingMore}
                  className="group relative bg-blue-700 text-white px-20 py-7 rounded-[32px] font-black text-xl hover:bg-slate-900 transition-all shadow-[0_30px_60px_-15px_rgba(37,99,235,0.4)] disabled:opacity-50 flex items-center gap-6 active:scale-95"
                >
                  {isLoadingMore ? (
                    <>
                      <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                      جاري استخراج البيانات...
                    </>
                  ) : (
                    <>
                      تحميل المزيد من الأبحاث
                      <svg className="group-hover:translate-y-2 transition-transform" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="7 13 12 18 17 13"></polyline><polyline points="7 6 12 11 17 6"></polyline></svg>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modern Footer */}
      <footer className="bg-slate-950 text-slate-400 py-24 mt-20 border-t border-white/5">
        <div className="max-w-[1440px] mx-auto px-8 grid grid-cols-1 md:grid-cols-12 gap-16">
          <div className="md:col-span-5 space-y-8">
            <div className="flex items-center gap-4 text-white">
               <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path><path d="M2 12h20"></path></svg>
               <span className="text-4xl font-black tracking-tighter">الموسوعة المفتوحة</span>
            </div>
            <p className="text-xl leading-relaxed font-medium">
              نحن مجتمع عالمي يسعى لدمقرطة المعرفة وتوفير أبحاث عالية الجودة لكل إنسان على كوكب الأرض، مجاناً وبلا حدود.
            </p>
            <div className="flex gap-6">
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path></svg>
              </div>
            </div>
          </div>
          
          <div className="md:col-span-3 space-y-6">
            <h4 className="text-white font-black text-2xl">الأقسام العلمية</h4>
            <ul className="space-y-4 text-lg font-bold">
              <li><a href="#" className="hover:text-blue-500 transition-colors">مختبر التكنولوجيا</a></li>
              <li><a href="#" className="hover:text-blue-500 transition-colors">أبحاث الفضاء والكون</a></li>
              <li><a href="#" className="hover:text-blue-500 transition-colors">الأرشيف التاريخي</a></li>
              <li><a href="#" className="hover:text-blue-500 transition-colors">الدراسات النفسية</a></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-8">
            <h4 className="text-white font-black text-2xl">النشرة البريدية الحرة</h4>
            <p className="text-lg font-medium">اشترك لتصلك أحدث الأبحاث العلمية المفتوحة المصدر أسبوعياً.</p>
            <div className="flex gap-3">
              <input type="email" placeholder="بريدك الإلكتروني" className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 flex-grow focus:ring-4 focus:ring-blue-600/20 outline-none text-white font-bold" />
              <button className="bg-white text-slate-950 px-8 py-4 rounded-2xl font-black hover:bg-blue-600 hover:text-white transition-all shadow-xl">انضمام</button>
            </div>
          </div>
        </div>
        <div className="max-w-[1440px] mx-auto px-8 mt-20 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-sm font-black uppercase tracking-widest opacity-40">Open Source Engine v2.4.0 &copy; 2024</p>
          <div className="flex gap-8 text-sm font-black uppercase tracking-widest opacity-40">
            <a href="#" className="hover:opacity-100 transition-opacity">Privacy Architecture</a>
            <a href="#" className="hover:opacity-100 transition-opacity">Data Transparency</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
