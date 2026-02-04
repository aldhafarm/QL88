import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';

/* =============================================================================
   المكتبة العلمية v7.0 - Scientific Library (Enhanced Edition)
   
   ✅ المكتبة الأساسية:
      - عرض صور الغلاف للمصادر
      - عرض PDF باستخدام PDF.js
      - استخراج الغلاف تلقائياً من PDF
      - تصنيفات متعددة للمرجع الواحد
   
   ✅ صفحة المطالعة المتقدمة:
      - التنقل بين الصفحات
      - عرض صفحة/صفحتين
      - عرض طولي/عرضي
      - شريط المصغرات والفهرس
      - 9 ألوان تظليل
      - اختصارات لوحة المفاتيح (H, S, C, 1-9, D, B, Esc)
      - تصنيف الملف من القارئ (🏛️)
      - تصدير (Markdown, HTML)
      - الوضع الداكن
      - ملاحظات عامة على الملف
   
   ✅ نظام Zettelkasten المتقدم:
      - صندوق الوارد (Inbox) - تجميع التظليلات
      - تحويل تلقائي للتظليلات إلى بطاقات
      - شبكة الروابط (Graph View) - عرض دائري
      - ترقيم Folgezettel (1, 1a, 1a1, 1b...)
      - Hub Notes + Structure Notes
      - اقتراحات روابط ذكية (TF-IDF similarity)
      - ربط بالمشاريع (P1-P5)
   
   ✅ لوحة المعلومات:
      - إحصائيات حسب النوع والتصنيف
      - حالات النمو
      - البطاقات اليتيمة
   
   ✅ دعم ثنائي اللغة (عربي/إنجليزي)
   
   ✅ إضافات v7.0:
      - قائمة منبثقة لتعديل ألوان التظليل وتسمية كل لون بدلالته
      - حفظ تلقائي للتعليقات مع علامة ✓ مصغرة
      - تبويب تعديل معلومات الملف (DOI, ISBN, المؤلفين...)
      - خاصية اقتباسات بأنظمة متعددة (APA, MLA, Chicago, Harvard, IEEE, Vancouver)
      - صورة الغلاف والمؤلفين الثابتة في أعلى اللوحة الجانبية
      - قائمة المراجع المستخدمة في المصدر
      - قائمة مصادر متعلقة بالمؤلف
      - قائمة مصادر ذات علاقة بالموضوع
      - تنسيق ألوان محسّن مع تباين عالي
   
   ✅ إضافات v7.0 - نظامي التكويد المتكاملين:
      
      📚 نظام تكويد المصادر (Al Dhafar Classification):
      ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
      الصيغة: [الفئة الرئيسية][الفئة الفرعية].[رقم تسلسلي]
      أمثلة:
        • A1.001 → العلوم التطبيقية > الزراعة > المرجع #1
        • B3.042 → العلوم الأساسية > الكيمياء > المرجع #42
        • H2.015 → الإنسانيات > اللغة والأدب > المرجع #15
      
      الفئات الرئيسية:
        A - العلوم التطبيقية (Applied Sciences) 🔬
        B - العلوم الأساسية (Basic Sciences) 🧬
        C - العلوم الاجتماعية (Social Sciences) 👥
        H - الإنسانيات (Humanities) 📖
        P - المشاريع (Projects) 🎯
        Q - جودة الحياة (Quality of Life) ⚖️
      
      🧠 نظام Zettelkasten (Folgezettel Numbering):
      ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
      ترقيم يعكس مسار التفكير وليس الموضوع:
        1     → أول فكرة رئيسية
        1a    → استمرار/تطوير للفكرة 1
        1a1   → تعليق/تعمق في 1a
        1a1a  → تفرع أعمق من 1a1
        1b    → فكرة بديلة/مختلفة بعد 1a
        2     → موضوع/فكرة جديدة تماماً
      
      أنواع البطاقات:
        ⚡ عابرة (Fleeting) - أفكار سريعة للحفظ المؤقت
        📚 أدبية (Literature) - ملخصات من المصادر
        💎 دائمة (Permanent) - أفكار مكتملة بكلماتك
        🎯 مشروع (Project) - مرتبطة بمشروع نشط
        🔗 محور (Hub) - تربط عدة أفكار
        🏗️ هيكلية (Structure) - فهرس لموضوع
      
      حالات النمو:
        🌱 بذرة (Seedling) - 25%
        🌿 برعم (Budding) - 50%
        🌸 مزهر (Blooming) - 75%
        🌳 مثمر (Evergreen) - 100%
   ============================================================================= */

// =============================================================================
// PDF.js Configuration
// =============================================================================

const loadPdfJs = () => {
  return new Promise((resolve, reject) => {
    if (window.pdfjsLib) {
      resolve(window.pdfjsLib);
      return;
    }
    
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      resolve(window.pdfjsLib);
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

// =============================================================================
// نظام الظفر للتصنيف
// =============================================================================

const alDhafarSystem = {
  A: {
    nameAr: 'العلوم التطبيقية', nameEn: 'Applied Sciences', icon: '🔬', color: '#22c55e',
    subs: {
      A1: { nameAr: 'الزراعة', nameEn: 'Agriculture' },
      A2: { nameAr: 'وقاية النبات', nameEn: 'Plant Protection' },
      A3: { nameAr: 'الصحة والسموم', nameEn: 'Health & Toxicology' },
      A4: { nameAr: 'البيئة والميدان', nameEn: 'Ecology & Fieldwork' },
      A5: { nameAr: 'الهندسة والتقنية', nameEn: 'Engineering & Tech' },
    }
  },
  B: {
    nameAr: 'العلوم الأساسية', nameEn: 'Basic Sciences', icon: '🧬', color: '#3b82f6',
    subs: {
      B1: { nameAr: 'علوم النبات', nameEn: 'Plant Science' },
      B2: { nameAr: 'علم الحيوان', nameEn: 'Zoology' },
      B3: { nameAr: 'الكيمياء', nameEn: 'Chemistry' },
      B4: { nameAr: 'الفيزياء', nameEn: 'Physics' },
      B5: { nameAr: 'الرياضيات والحاسوب', nameEn: 'Math & CS' },
    }
  },
  C: {
    nameAr: 'العلوم الاجتماعية', nameEn: 'Social Sciences', icon: '👥', color: '#ef4444',
    subs: {
      C1: { nameAr: 'التاريخ والجغرافيا', nameEn: 'History & Geography' },
      C2: { nameAr: 'علم النفس', nameEn: 'Psychology' },
      C3: { nameAr: 'الاقتصاد والإدارة', nameEn: 'Economics & Management' },
      C4: { nameAr: 'التربية والتعليم', nameEn: 'Education' },
      C5: { nameAr: 'الإعلام والاتصال', nameEn: 'Media & Communication' },
    }
  },
  H: {
    nameAr: 'العلوم الإنسانية', nameEn: 'Humanities', icon: '📖', color: '#a855f7',
    subs: {
      H1: { nameAr: 'الفلسفة والدين', nameEn: 'Philosophy & Religion' },
      H2: { nameAr: 'اللغة والأدب', nameEn: 'Language & Literature' },
      H3: { nameAr: 'الفنون والتصميم', nameEn: 'Arts & Design' },
      H4: { nameAr: 'الموسيقى', nameEn: 'Music' },
      H5: { nameAr: 'الثقافة الغذائية', nameEn: 'Food Culture' },
    }
  },
  P: {
    nameAr: 'المشاريع', nameEn: 'Projects', icon: '🎯', color: '#f97316',
    subs: {
      P1: { nameAr: 'مشاريع العمل', nameEn: 'Work Projects' },
      P2: { nameAr: 'مشاريع جانبية', nameEn: 'Side Projects' },
      P3: { nameAr: 'مشاريع شخصية', nameEn: 'Personal Projects' },
      P4: { nameAr: 'ملاحظات ومسودات', nameEn: 'Notes & Drafts' },
      P5: { nameAr: 'الأرشيف', nameEn: 'Archive' },
    }
  },
  Q: {
    nameAr: 'جودة الحياة', nameEn: 'Quality of Life', icon: '⚖️', color: '#06b6d4',
    subs: {
      Q1: { nameAr: 'الأساس الداخلي', nameEn: 'Internal Foundation' },
      Q2: { nameAr: 'الحيوية والعقل', nameEn: 'Vitality & Mind' },
      Q3: { nameAr: 'المساحة الشخصية', nameEn: 'Personal Space' },
      Q4: { nameAr: 'العلاقات', nameEn: 'Relationships' },
      Q5: { nameAr: 'النجاح', nameEn: 'Success' },
    }
  },
};

// أنواع المراجع
const refTypes = {
  book: { icon: '📕', label: 'كتاب', color: '#f59e0b' },
  paper: { icon: '📄', label: 'ورقة بحثية', color: '#3b82f6' },
  article: { icon: '📰', label: 'مقالة', color: '#10b981' },
  thesis: { icon: '🎓', label: 'رسالة علمية', color: '#ef4444' },
  report: { icon: '📊', label: 'تقرير', color: '#8b5cf6' },
  link: { icon: '🔗', label: 'رابط', color: '#06b6d4' },
  // v7: أنواع جديدة
  video: { icon: '🎬', label: 'فيديو', color: '#ef4444' },
  audio: { icon: '🎧', label: 'صوتي', color: '#f97316' },
  post: { icon: '📱', label: 'منشور', color: '#1d9bf0' },
  podcast: { icon: '🎙️', label: 'بودكاست', color: '#9333ea' },
  course: { icon: '🎓', label: 'دورة', color: '#10b981' },
};

// v7: قواعد تصنيف الروابط حسب المنصة
const platformPatterns = {
  // فيديو
  video: [
    { pattern: /youtube\.com|youtu\.be/i, platform: 'YouTube', icon: '▶️' },
    { pattern: /vimeo\.com/i, platform: 'Vimeo', icon: '🎬' },
    { pattern: /dailymotion\.com/i, platform: 'Dailymotion', icon: '🎬' },
    { pattern: /twitch\.tv/i, platform: 'Twitch', icon: '🎮' },
    { pattern: /tiktok\.com/i, platform: 'TikTok', icon: '🎵' },
    { pattern: /bilibili\.com/i, platform: 'Bilibili', icon: '📺' },
  ],
  // صوتي
  audio: [
    { pattern: /spotify\.com/i, platform: 'Spotify', icon: '🎵' },
    { pattern: /soundcloud\.com/i, platform: 'SoundCloud', icon: '☁️' },
    { pattern: /audible\.com|audible\./i, platform: 'Audible', icon: '📚' },
    { pattern: /podcasts\.apple\.com|apple\.com\/podcast/i, platform: 'Apple Podcasts', icon: '🎙️' },
    { pattern: /podcasts\.google\.com/i, platform: 'Google Podcasts', icon: '🎙️' },
    { pattern: /anchor\.fm/i, platform: 'Anchor', icon: '⚓' },
    { pattern: /deezer\.com/i, platform: 'Deezer', icon: '🎶' },
    { pattern: /music\.youtube\.com/i, platform: 'YouTube Music', icon: '🎵' },
  ],
  // بودكاست
  podcast: [
    { pattern: /podcasts?\./i, platform: 'Podcast', icon: '🎙️' },
    { pattern: /pod\.link/i, platform: 'Podlink', icon: '🎙️' },
    { pattern: /overcast\.fm/i, platform: 'Overcast', icon: '🎙️' },
    { pattern: /pocketcasts\.com/i, platform: 'Pocket Casts', icon: '🎙️' },
  ],
  // منشورات سوشال ميديا
  post: [
    { pattern: /twitter\.com|x\.com/i, platform: 'X/Twitter', icon: '𝕏' },
    { pattern: /facebook\.com|fb\.com/i, platform: 'Facebook', icon: '📘' },
    { pattern: /instagram\.com/i, platform: 'Instagram', icon: '📷' },
    { pattern: /linkedin\.com/i, platform: 'LinkedIn', icon: '💼' },
    { pattern: /reddit\.com/i, platform: 'Reddit', icon: '🤖' },
    { pattern: /threads\.net/i, platform: 'Threads', icon: '🧵' },
    { pattern: /mastodon\.|mstdn\./i, platform: 'Mastodon', icon: '🐘' },
    { pattern: /bsky\.app|bluesky/i, platform: 'Bluesky', icon: '🦋' },
    { pattern: /t\.me|telegram\./i, platform: 'Telegram', icon: '✈️' },
  ],
  // دورات تعليمية
  course: [
    { pattern: /udemy\.com/i, platform: 'Udemy', icon: '🎓' },
    { pattern: /coursera\.org/i, platform: 'Coursera', icon: '🎓' },
    { pattern: /edx\.org/i, platform: 'edX', icon: '🎓' },
    { pattern: /skillshare\.com/i, platform: 'Skillshare', icon: '🎨' },
    { pattern: /linkedin\.com\/learning|lynda\.com/i, platform: 'LinkedIn Learning', icon: '💼' },
    { pattern: /pluralsight\.com/i, platform: 'Pluralsight', icon: '📚' },
    { pattern: /khanacademy\.org/i, platform: 'Khan Academy', icon: '🎓' },
    { pattern: /masterclass\.com/i, platform: 'MasterClass', icon: '⭐' },
  ],
  // أوراق بحثية
  paper: [
    { pattern: /doi\.org/i, platform: 'DOI', icon: '📄' },
    { pattern: /researchgate\.net/i, platform: 'ResearchGate', icon: '🔬' },
    { pattern: /scholar\.google/i, platform: 'Google Scholar', icon: '🎓' },
    { pattern: /pubmed\.|ncbi\.nlm\.nih/i, platform: 'PubMed', icon: '🏥' },
    { pattern: /sciencedirect\.com/i, platform: 'ScienceDirect', icon: '🔬' },
    { pattern: /springer\.com|link\.springer/i, platform: 'Springer', icon: '📚' },
    { pattern: /wiley\.com|onlinelibrary\.wiley/i, platform: 'Wiley', icon: '📚' },
    { pattern: /arxiv\.org/i, platform: 'arXiv', icon: '📜' },
    { pattern: /jstor\.org/i, platform: 'JSTOR', icon: '📚' },
    { pattern: /ieee\.org|ieeexplore/i, platform: 'IEEE', icon: '⚡' },
    { pattern: /nature\.com/i, platform: 'Nature', icon: '🌿' },
    { pattern: /science\.org|sciencemag/i, platform: 'Science', icon: '🔬' },
    { pattern: /semanticscholar\.org/i, platform: 'Semantic Scholar', icon: '🤖' },
    { pattern: /academia\.edu/i, platform: 'Academia', icon: '🎓' },
  ],
  // مقالات
  article: [
    { pattern: /medium\.com/i, platform: 'Medium', icon: '📝' },
    { pattern: /dev\.to/i, platform: 'Dev.to', icon: '👨‍💻' },
    { pattern: /hashnode\./i, platform: 'Hashnode', icon: '📝' },
    { pattern: /substack\.com/i, platform: 'Substack', icon: '📧' },
    { pattern: /notion\.so|notion\.site/i, platform: 'Notion', icon: '📓' },
    { pattern: /github\.com.*readme|github\.io/i, platform: 'GitHub', icon: '🐙' },
    { pattern: /blog\./i, platform: 'Blog', icon: '📝' },
  ],
};

// دالة لتحديد نوع ومنصة الرابط
const detectLinkType = (url) => {
  const lowerUrl = url.toLowerCase();
  
  // البحث في كل فئة
  for (const [type, patterns] of Object.entries(platformPatterns)) {
    for (const { pattern, platform, icon } of patterns) {
      if (pattern.test(lowerUrl)) {
        return { type, platform, platformIcon: icon };
      }
    }
  }
  
  // فحص امتدادات الملفات
  if (/\.(mp4|webm|mov|avi|mkv)(\?|$)/i.test(lowerUrl)) {
    return { type: 'video', platform: 'Video File', platformIcon: '🎬' };
  }
  if (/\.(mp3|wav|ogg|m4a|flac|aac)(\?|$)/i.test(lowerUrl)) {
    return { type: 'audio', platform: 'Audio File', platformIcon: '🎧' };
  }
  if (/\.pdf(\?|$)/i.test(lowerUrl)) {
    return { type: 'paper', platform: 'PDF', platformIcon: '📄' };
  }
  
  // افتراضي
  return { type: 'link', platform: null, platformIcon: '🔗' };
};

// أنواع ملاحظات Zettelkasten - محسّن مع Hub و Structure
const noteTypes = {
  fleeting: { icon: '⚡', label: 'عابرة', labelEn: 'Fleeting', color: '#f59e0b', bg: '#2d2a1f', desc: 'أفكار سريعة للحفظ المؤقت', nameAr: 'عابرة' },
  literature: { icon: '📚', label: 'أدبية', labelEn: 'Literature', color: '#6366f1', bg: '#1a1f2d', desc: 'ملخصات من المصادر', nameAr: 'أدبية' },
  permanent: { icon: '💎', label: 'دائمة', labelEn: 'Permanent', color: '#10b981', bg: '#1a2e1a', desc: 'أفكار مكتملة بكلماتك', nameAr: 'دائمة' },
  project: { icon: '🎯', label: 'مشروع', labelEn: 'Project', color: '#ec4899', bg: '#2a1f2d', desc: 'مرتبطة بمشروع نشط', nameAr: 'مشروع' },
  hub: { icon: '🔗', label: 'محور', labelEn: 'Hub', color: '#8b5cf6', bg: '#2d1f3a', desc: 'تربط عدة أفكار متشابهة', nameAr: 'محور' },
  structure: { icon: '🏗️', label: 'هيكلية', labelEn: 'Structure', color: '#06b6d4', bg: '#1a2a2d', desc: 'فهرس لموضوع كامل', nameAr: 'هيكلية' },
  visual: { icon: '🖼️', label: 'بصرية', labelEn: 'Visual', color: '#f97316', bg: '#2d2318', desc: 'أشكال وصور من المصادر', nameAr: 'بصرية' },
};

// حالات النمو
const growthStates = {
  seedling: { icon: '🌱', label: 'بذرة', nameAr: 'بذرة', progress: 25, color: '#84cc16' },
  budding: { icon: '🌿', label: 'برعم', nameAr: 'برعم', progress: 50, color: '#22c55e' },
  blooming: { icon: '🌸', label: 'مزهر', nameAr: 'مزهر', progress: 75, color: '#ec4899' },
  evergreen: { icon: '🌳', label: 'مثمر', nameAr: 'مثمر', progress: 100, color: '#10b981' },
};

// ألوان التظليل الافتراضية (9 ألوان) - قابلة للتعديل من المستخدم
const DEFAULT_highlightColors = [
  { id: 'yellow', color: '#fef08a', label: 'أصفر', meaning: 'مهم' },
  { id: 'green', color: '#bbf7d0', label: 'أخضر', meaning: 'مفهوم' },
  { id: 'blue', color: '#bfdbfe', label: 'أزرق', meaning: 'تعريف' },
  { id: 'pink', color: '#fbcfe8', label: 'وردي', meaning: 'سؤال' },
  { id: 'orange', color: '#fed7aa', label: 'برتقالي', meaning: 'مثال' },
  { id: 'purple', color: '#ddd6fe', label: 'بنفسجي', meaning: 'ربط' },
  { id: 'red', color: '#fecaca', label: 'أحمر', meaning: 'خطأ' },
  { id: 'cyan', color: '#a5f3fc', label: 'سماوي', meaning: 'اقتباس' },
  { id: 'gray', color: '#e5e7eb', label: 'رمادي', meaning: 'ملاحظة' },
];

// أنماط الاقتباسات العلمية
const CITATION_STYLES = [
  { id: 'apa', name: 'APA 7th', label: 'APA (الإصدار السابع)' },
  { id: 'mla', name: 'MLA 9th', label: 'MLA (الإصدار التاسع)' },
  { id: 'chicago', name: 'Chicago 17th', label: 'Chicago (الإصدار السابع عشر)' },
  { id: 'harvard', name: 'Harvard', label: 'Harvard' },
  { id: 'ieee', name: 'IEEE', label: 'IEEE' },
  { id: 'vancouver', name: 'Vancouver', label: 'Vancouver' },
];

// القوالب الافتراضية للبطاقات
// أيقونات القوالب للاختيار
const TEMPLATE_ICONS = [
  // المستندات والكتابة
  { category: 'مستندات', icons: ['📄', '📝', '📃', '📋', '📑', '🗒️', '🗓️', '📰', '🗞️', '📓', '📔', '📒', '📕', '📗', '📘', '📙', '📚', '📖'] },
  // الأفكار والإبداع
  { category: 'أفكار', icons: ['💡', '✨', '⭐', '🌟', '💫', '🔮', '🎯', '🎨', '🖼️', '🎭', '🎪', '🎬', '🎥', '📸', '🔍', '🔎'] },
  // العلوم والبحث
  { category: 'علوم', icons: ['🔬', '🧪', '⚗️', '🧫', '🧬', '🔭', '📡', '🛰️', '🌍', '🌎', '🌏', '🧮', '📐', '📏', '🧲', '⚙️'] },
  // التعلم والتعليم
  { category: 'تعلم', icons: ['🎓', '🏫', '📚', '✏️', '🖊️', '🖋️', '✒️', '📌', '📍', '🔖', '🏷️', '💼', '🎒', '👨‍🏫', '👩‍🏫', '👨‍🎓'] },
  // التواصل والاقتباس
  { category: 'تواصل', icons: ['💬', '💭', '🗯️', '📢', '📣', '🔔', '🔊', '📞', '📧', '✉️', '📨', '📩', '📮', '🗣️', '👥', '🤝'] },
  // المشاريع والعمل
  { category: 'مشاريع', icons: ['🎯', '🚀', '⚡', '🔥', '💪', '🏆', '🥇', '📊', '📈', '📉', '💰', '💵', '🏗️', '🔧', '🔨', '⚒️'] },
  // الطبيعة والنمو
  { category: 'طبيعة', icons: ['🌱', '🌿', '🍀', '🌸', '🌺', '🌻', '🌳', '🌲', '🌴', '🍃', '🍂', '🌾', '🦋', '🐝', '🌈', '☀️'] },
  // الوقت والتنظيم
  { category: 'تنظيم', icons: ['⏰', '⏱️', '⏳', '📅', '🗓️', '📆', '🔄', '🔁', '⬆️', '⬇️', '➡️', '⬅️', '✅', '☑️', '❌', '❓'] },
  // القلوب والمشاعر
  { category: 'مشاعر', icons: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '💖', '💝', '💗', '💓', '💕', '💞', '💘', '😊'] },
  // رموز متنوعة
  { category: 'متنوعة', icons: ['🎁', '🎀', '🎈', '🎉', '🎊', '🏠', '🏡', '🌐', '🗺️', '🧭', '🔑', '🗝️', '🔐', '🔒', '💎', '👑'] },
];

const DEFAULT_TEMPLATES = [
  {
    id: 'book-summary',
    icon: '📖',
    name: 'ملخص كتاب',
    nameEn: 'Book Summary',
    type: 'literature',
    isDefault: true,
    template: {
      title: '📖 ملخص: [عنوان الكتاب]',
      content: `## الفكرة الرئيسية
[اكتب الفكرة الرئيسية للكتاب]

## النقاط المهمة
- 
- 
- 

## اقتباسات مميزة
> "[اقتباس]" - صفحة X

## كيف أطبق هذا؟
[أفكار للتطبيق العملي]

## روابط بأفكار أخرى
- `,
      tags: ['كتاب', 'ملخص']
    }
  },
  {
    id: 'research-idea',
    icon: '🔬',
    name: 'فكرة بحثية',
    nameEn: 'Research Idea',
    type: 'permanent',
    isDefault: true,
    template: {
      title: '🔬 فكرة: [عنوان الفكرة]',
      content: `## الفكرة
[وصف الفكرة بكلماتك]

## لماذا هذا مهم؟
[أهمية الفكرة]

## الأدلة والمصادر
- 

## أسئلة للبحث
- ؟
- ؟

## روابط ذات صلة
- `,
      tags: ['فكرة', 'بحث']
    }
  },
  {
    id: 'quote',
    icon: '💬',
    name: 'اقتباس',
    nameEn: 'Quote',
    type: 'literature',
    isDefault: true,
    template: {
      title: '💬 اقتباس: [المصدر]',
      content: `> "[الاقتباس هنا]"

**المصدر:** [الكتاب/المقال/الشخص]
**الصفحة:** 

## لماذا هذا مهم؟
[سبب حفظ هذا الاقتباس]

## كيف أستخدمه؟
[سياقات الاستخدام]`,
      tags: ['اقتباس']
    }
  },
  {
    id: 'concept',
    icon: '💡',
    name: 'مفهوم',
    nameEn: 'Concept',
    type: 'permanent',
    isDefault: true,
    template: {
      title: '💡 مفهوم: [اسم المفهوم]',
      content: `## التعريف
[تعريف المفهوم بكلماتك]

## أمثلة
1. 
2. 

## علاقته بمفاهيم أخرى
- 

## مصادر للتعمق
- `,
      tags: ['مفهوم']
    }
  },
  {
    id: 'meeting-notes',
    icon: '📝',
    name: 'ملاحظات اجتماع',
    nameEn: 'Meeting Notes',
    type: 'fleeting',
    isDefault: true,
    template: {
      title: '📝 اجتماع: [الموضوع] - [التاريخ]',
      content: `## الحضور
- 

## النقاط الرئيسية
- 

## القرارات
- 

## المهام والمتابعة
- [ ] 
- [ ] 

## ملاحظات إضافية
`,
      tags: ['اجتماع', 'ملاحظات']
    }
  },
  {
    id: 'project-note',
    icon: '🎯',
    name: 'ملاحظة مشروع',
    nameEn: 'Project Note',
    type: 'project',
    isDefault: true,
    template: {
      title: '🎯 [اسم المشروع]: [الموضوع]',
      content: `## السياق
[سياق هذه الملاحظة في المشروع]

## التفاصيل
- 

## الخطوات القادمة
- [ ] 

## موارد مرتبطة
- `,
      tags: ['مشروع']
    }
  }
];

// ألوان الكتب
const bookColors = [
  '#8B4513', '#2F4F4F', '#800020', '#1E3A5F', '#2D4A3E',
  '#4A3728', '#3D3D6B', '#614051', '#2C3E50', '#5D3954',
];

const getBookColor = (id) => bookColors[parseInt(id, 36) % bookColors.length];

// =============================================================================
// Phase 8: Utility Functions
// =============================================================================

const calculateTextSimilarity = (text1, text2) => {
  if (!text1 || !text2) return 0;
  const tokenize = (text) => text.toLowerCase().replace(/[^\w\u0600-\u06FF\s]/g, '').split(/\s+/).filter(w => w.length > 2);
  const words1 = new Set(tokenize(text1));
  const words2 = new Set(tokenize(text2));
  if (words1.size === 0 || words2.size === 0) return 0;
  const intersection = new Set([...words1].filter(x => words2.has(x)));
  const union = new Set([...words1, ...words2]);
  return intersection.size / union.size;
};

const calculateTagSimilarity = (tags1, tags2) => {
  if (!tags1?.length || !tags2?.length) return 0;
  const set1 = new Set(tags1.map(t => t.toLowerCase()));
  const set2 = new Set(tags2.map(t => t.toLowerCase()));
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);
  return intersection.size / union.size;
};

const calculateZettelSimilarity = (z1, z2) => {
  const tagSim = calculateTagSimilarity(z1.tags, z2.tags);
  const contentSim = calculateTextSimilarity(z1.content, z2.content);
  const titleSim = calculateTextSimilarity(z1.title, z2.title);
  return Math.round((tagSim * 0.6 + contentSim * 0.3 + titleSim * 0.1) * 100);
};

const buildThinkingTrail = (startZettel, allZettels, direction = 'both', maxDepth = 4) => {
  if (!startZettel || !allZettels?.length) return { nodes: [], edges: [], depth: 0 };
  const zettelMap = new Map(allZettels.map(z => [z.zettelId, z]));
  const visited = new Set();
  const nodes = [];
  const edges = [];
  
  const traverse = (zettel, depth, parentZettelId, isForward) => {
    if (!zettel || depth > maxDepth || visited.has(zettel.zettelId)) return;
    visited.add(zettel.zettelId);
    nodes.push({ id: zettel.id, zettelId: zettel.zettelId, title: zettel.title, type: zettel.type, growth: zettel.growth, depth, isRoot: depth === 0 });
    if (parentZettelId) edges.push({ from: isForward ? parentZettelId : zettel.zettelId, to: isForward ? zettel.zettelId : parentZettelId });
    if (direction === 'forward' || direction === 'both') (zettel.links || []).forEach(lid => { const l = zettelMap.get(lid); if (l) traverse(l, depth + 1, zettel.zettelId, true); });
    if (direction === 'backward' || direction === 'both') (zettel.backlinks || []).forEach(lid => { const l = zettelMap.get(lid); if (l) traverse(l, depth + 1, zettel.zettelId, false); });
  };
  
  traverse(startZettel, 0, null, true);
  return { nodes, edges, depth: nodes.length > 0 ? Math.max(...nodes.map(n => n.depth)) : 0 };
};

// =============================================================================
// CSS Styles
// =============================================================================

const styles = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');

* { margin: 0; padding: 0; box-sizing: border-box; }

:root {
  --bg-page: #0a0e14;
  --bg-primary: #0f1419;
  --bg-secondary: #141b24;
  --bg-card: #1a222d;
  --bg-elevated: #212b38;
  --bg-muted: #2a3544;
  --text-primary: #e8eaed;
  --text-secondary: #9aa0a6;
  --text-muted: #6b7280;
  --border-subtle: rgba(255,255,255,0.06);
  --border-default: rgba(255,255,255,0.1);
  --border-strong: rgba(255,255,255,0.2);
  --accent: #8ab4f8;
  --accent-hover: #aecbfa;
  --accent-gold: #d4a574;
  --success: #81c995;
  --warning: #fdd663;
  --danger: #f28b82;
  --radius: 8px;
  --shadow: 0 4px 12px rgba(0,0,0,0.4);
  --font: 'IBM Plex Sans Arabic', system-ui, sans-serif;
  --font-mono: 'IBM Plex Mono', monospace;
}

.app {
  min-height: 100vh;
  background: var(--bg-page);
  font-family: var(--font);
  color: var(--text-primary);
  direction: rtl;
}

/* Header */
.header {
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-subtle);
  padding: 12px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 100;
}

.logo { display: flex; align-items: center; gap: 12px; }
.logo-icon { font-size: 28px; }
.logo-text {
  font-size: 20px;
  font-weight: 700;
  background: linear-gradient(135deg, #8ab4f8, #81c995);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.nav-tabs {
  display: flex;
  gap: 4px;
  background: var(--bg-card);
  padding: 4px;
  border-radius: var(--radius);
}

.nav-tab {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  color: var(--text-secondary);
  background: transparent;
  border: none;
  font-family: var(--font);
  display: flex;
  align-items: center;
  gap: 6px;
}

.nav-tab:hover { color: var(--text-primary); background: var(--bg-muted); }
.nav-tab.active { color: var(--text-primary); background: var(--bg-elevated); }

/* Main Layout */
.main-layout {
  display: grid;
  grid-template-columns: 260px 1fr;
  min-height: calc(100vh - 60px);
}

.main-layout.with-panel { grid-template-columns: 260px 1fr 420px; }

/* Sidebar */
.sidebar {
  background: var(--bg-secondary);
  border-left: 1px solid var(--border-subtle);
  padding: 16px 0;
  overflow-y: auto;
  max-height: calc(100vh - 60px);
}

.sidebar-section { margin-bottom: 8px; }

.sidebar-title {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-muted);
  padding: 8px 20px;
  text-transform: uppercase;
}

.sidebar-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  cursor: pointer;
  transition: all 0.2s;
  border-right: 3px solid transparent;
}

.sidebar-item:hover { background: var(--bg-muted); }
.sidebar-item.active {
  background: rgba(138,180,248,0.1);
  border-right-color: var(--accent);
}

.sidebar-icon { font-size: 18px; }
.sidebar-label { flex: 1; font-size: 14px; }
.sidebar-count {
  font-size: 12px;
  color: var(--text-muted);
  background: var(--bg-muted);
  padding: 2px 8px;
  border-radius: 12px;
}

/* Drop Zone */
.drop-zone {
  border: 2px dashed var(--border-default);
  border-radius: var(--radius);
  padding: 24px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 20px;
  background: var(--bg-card);
}

.drop-zone:hover, .drop-zone.dragover {
  border-color: var(--accent);
  background: rgba(138,180,248,0.05);
}

.drop-zone-icon { font-size: 36px; margin-bottom: 8px; }
.drop-zone-text { font-size: 14px; color: var(--text-secondary); }
.drop-zone-hint { font-size: 12px; color: var(--text-muted); margin-top: 4px; }

/* Content Area */
.content {
  padding: 24px;
  overflow-y: auto;
  max-height: calc(100vh - 60px);
}

/* Toolbar */
.toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.search-box {
  flex: 1;
  min-width: 250px;
  position: relative;
}

.search-input {
  width: 100%;
  padding: 10px 16px 10px 40px;
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: var(--radius);
  color: var(--text-primary);
  font-size: 14px;
  font-family: var(--font);
}

.search-input:focus {
  outline: none;
  border-color: var(--accent);
}

.search-icon {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: var(--radius);
  font-size: 14px;
  font-weight: 500;
  font-family: var(--font);
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-primary {
  background: var(--accent);
  color: var(--bg-page);
}

.btn-primary:hover { background: var(--accent-hover); }

.btn-secondary {
  background: var(--bg-card);
  color: var(--text-primary);
  border: 1px solid var(--border-default);
}

.btn-secondary:hover { background: var(--bg-muted); }

.btn-ghost {
  background: transparent;
  color: var(--text-secondary);
  padding: 8px;
}

.btn-ghost:hover { background: var(--bg-muted); color: var(--text-primary); }

/* Grid */
.refs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

/* Reference Card */
.ref-card {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.25s;
}

.ref-card:hover {
  border-color: var(--border-strong);
  transform: translateY(-4px);
  box-shadow: var(--shadow);
}

.ref-card.selected {
  border-color: var(--accent);
}

/* Cover Image */
.ref-cover {
  width: 100%;
  height: 180px;
  background: linear-gradient(135deg, var(--bg-muted) 0%, var(--bg-elevated) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
}

.ref-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ref-cover-placeholder { font-size: 48px; opacity: 0.5; }

/* Favicon display for links */
.ref-cover-favicon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
  background: var(--bg-card);
  padding: 8px;
}

/* Loading indicator for thumbnail */
.ref-cover-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: var(--text-muted);
  font-size: 12px;
}

.ref-cover-loading::before {
  content: '';
  width: 32px;
  height: 32px;
  border: 3px solid var(--border-default);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* URL badge on cover */
.ref-cover-url {
  position: absolute;
  bottom: 10px;
  left: 10px;
  right: 10px;
  background: rgba(0,0,0,0.7);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 10px;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  direction: ltr;
  text-align: left;
  font-family: var(--font-mono);
}

.ref-cover-type {
  position: absolute;
  top: 10px;
  left: 10px;
  background: rgba(0,0,0,0.6);
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}

/* v7: Media Player Styles */
.media-player-container {
  width: 100%;
  background: var(--bg-elevated);
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border-default);
}

.media-player-embed {
  width: 100%;
  aspect-ratio: 16/9;
  border: none;
  background: #000;
}

.media-player-embed.audio {
  aspect-ratio: auto;
  height: 152px;
}

.media-player-embed.spotify {
  height: 352px;
}

.media-player-controls {
  padding: 12px;
  background: var(--bg-card);
  border-top: 1px solid var(--border-default);
  display: flex;
  align-items: center;
  gap: 12px;
}

.media-player-info {
  flex: 1;
  min-width: 0;
}

.media-player-title {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.media-player-platform {
  font-size: 11px;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 2px;
}

.media-player-actions {
  display: flex;
  gap: 8px;
}

/* v7: Embed Blocked/Fallback UI */
.media-embed-blocked {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background: linear-gradient(135deg, var(--bg-muted) 0%, var(--bg-elevated) 100%);
  text-align: center;
  min-height: 200px;
}

.media-embed-blocked-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.7;
}

.media-embed-blocked-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.media-embed-blocked-message {
  font-size: 13px;
  color: var(--text-muted);
  margin-bottom: 20px;
  max-width: 300px;
  line-height: 1.5;
}

.media-embed-blocked-thumbnail {
  width: 120px;
  height: 90px;
  border-radius: 8px;
  object-fit: cover;
  margin-bottom: 16px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
}

.media-embed-blocked-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
}

/* Play button overlay on thumbnail */
.media-play-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.4);
  opacity: 0;
  transition: opacity 0.2s;
  cursor: pointer;
}

.ref-card:hover .media-play-overlay {
  opacity: 1;
}

.media-play-btn {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: rgba(255,255,255,0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
  transition: transform 0.2s;
}

.media-play-btn:hover {
  transform: scale(1.1);
}

/* v7: Timestamp Notes Styles */
.timestamp-notes {
  padding: 12px;
}

.timestamp-note-item {
  display: flex;
  gap: 12px;
  padding: 10px;
  margin-bottom: 8px;
  background: var(--bg-card);
  border-radius: 8px;
  border: 1px solid var(--border-default);
  transition: border-color 0.2s;
}

.timestamp-note-item:hover {
  border-color: var(--accent);
}

.timestamp-note-item.active {
  border-color: var(--accent);
  background: var(--accent-muted);
}

.timestamp-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: var(--bg-elevated);
  border-radius: 20px;
  font-size: 12px;
  font-family: var(--font-mono);
  color: var(--accent);
  cursor: pointer;
  white-space: nowrap;
  border: 1px solid var(--border-default);
}

.timestamp-badge:hover {
  background: var(--accent-muted);
}

.timestamp-note-content {
  flex: 1;
  min-width: 0;
}

.timestamp-note-text {
  font-size: 13px;
  line-height: 1.5;
}

.timestamp-note-meta {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 4px;
}

.timestamp-input-container {
  display: flex;
  gap: 8px;
  padding: 12px;
  background: var(--bg-muted);
  border-radius: 8px;
  margin-bottom: 12px;
}

.timestamp-input {
  width: 80px;
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid var(--border-default);
  background: var(--bg-card);
  font-family: var(--font-mono);
  font-size: 13px;
  text-align: center;
}

/* Media Reader Mode */
.reader-media-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.reader-media-player {
  flex-shrink: 0;
  background: #000;
  position: sticky;
  top: 0;
  z-index: 10;
}

.reader-media-notes {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.reader-media-timeline {
  padding: 12px 16px;
  background: var(--bg-elevated);
  border-top: 1px solid var(--border-default);
  display: flex;
  align-items: center;
  gap: 12px;
}

.timeline-bar {
  flex: 1;
  height: 6px;
  background: var(--bg-muted);
  border-radius: 3px;
  position: relative;
  cursor: pointer;
}

.timeline-progress {
  height: 100%;
  background: var(--accent);
  border-radius: 3px;
  transition: width 0.1s;
}

.timeline-marker {
  position: absolute;
  top: -4px;
  width: 14px;
  height: 14px;
  background: var(--warning);
  border-radius: 50%;
  transform: translateX(-50%);
  cursor: pointer;
  border: 2px solid var(--bg-card);
}

.timeline-marker:hover {
  transform: translateX(-50%) scale(1.2);
}

.ref-body { padding: 16px; }

.ref-title {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.ref-authors { font-size: 13px; color: var(--text-secondary); margin-bottom: 8px; }

.ref-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: var(--text-muted);
}

.ref-code {
  font-family: var(--font-mono);
  font-size: 11px;
  background: var(--bg-muted);
  padding: 2px 8px;
  border-radius: 4px;
  color: var(--accent);
}

.ref-badges { display: flex; gap: 6px; margin-top: 12px; flex-wrap: wrap; }

.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 500;
}

/* Shelf View */
.shelf-container { padding: 20px 0; }
.shelf-row { margin-bottom: 40px; }

.shelf-label {
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 12px;
  padding-right: 8px;
}

.shelf-books {
  display: flex;
  gap: 12px;
  padding: 20px 16px 16px;
  background: linear-gradient(180deg, transparent 0%, rgba(139,90,43,0.1) 70%, rgba(139,90,43,0.2) 100%);
  border-radius: 8px 8px 0 0;
  position: relative;
  min-height: 220px;
  align-items: flex-end;
  flex-wrap: wrap;
}

.shelf-books::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 14px;
  background: linear-gradient(180deg, rgb(101,67,33) 0%, rgb(139,90,43) 50%, rgb(101,67,33) 100%);
  border-radius: 2px;
}

/* Book with Cover */
.book-item {
  width: 100px;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  z-index: 1;
}

.book-item:hover { transform: translateY(-10px) scale(1.02); z-index: 10; }

.book-cover {
  width: 100px;
  height: 140px;
  border-radius: 4px 8px 8px 4px;
  overflow: hidden;
  box-shadow: 4px 4px 12px rgba(0,0,0,0.4), inset -4px 0 8px rgba(0,0,0,0.2);
  position: relative;
  background: linear-gradient(135deg, var(--bg-muted), var(--bg-elevated));
}

.book-cover img { width: 100%; height: 100%; object-fit: cover; }

.book-cover-spine {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 8px;
  background: linear-gradient(90deg, rgba(0,0,0,0.3) 0%, transparent 100%);
}

.book-cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px;
  text-align: center;
}

.book-cover-placeholder-icon { font-size: 24px; margin-bottom: 4px; }
.book-cover-placeholder-title {
  font-size: 9px;
  font-weight: 600;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.book-info { padding: 8px 4px; text-align: center; }

.book-title {
  font-size: 10px;
  font-weight: 600;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 2px;
}

.book-year { font-size: 9px; color: var(--text-muted); }

/* Panel */
.panel {
  background: var(--bg-secondary);
  border-right: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 60px);
  overflow: hidden;
}

.panel-header {
  padding: 16px;
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.panel-title { font-size: 14px; font-weight: 600; }

.panel-close {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  cursor: pointer;
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 18px;
}

.panel-close:hover { background: var(--bg-muted); color: var(--text-primary); }

.panel-content { flex: 1; overflow-y: auto; padding: 16px; }

.panel-cover {
  width: 100%;
  height: 200px;
  border-radius: var(--radius);
  overflow: hidden;
  margin-bottom: 16px;
  background: var(--bg-muted);
  display: flex;
  align-items: center;
  justify-content: center;
}

.panel-cover img { width: 100%; height: 100%; object-fit: contain; background: white; }
.panel-cover-placeholder { font-size: 64px; opacity: 0.3; }

/* ========================================
   Reader Mode - صفحة المطالعة المتقدمة
   ======================================== */

.reader-overlay {
  position: fixed;
  inset: 0;
  background: var(--bg-page);
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

/* Dark Mode for Reader */
.reader-overlay.dark-mode {
  --bg-page: #1a1a1a;
  --bg-secondary: #2a2a2a;
  --bg-card: #333;
  --bg-muted: #3a3a3a;
  --text-primary: #f0f0f0;
  --text-secondary: #aaa;
  --border-subtle: #444;
  --border-color: #555;
}

.reader-overlay.dark-mode .reader-content {
  background: #1a1a1a;
}

.reader-overlay.dark-mode .reader-pdf-page img {
  filter: invert(0.85) hue-rotate(180deg);
}

/* Toolbar */
.reader-toolbar {
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-subtle);
  padding: 8px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.reader-toolbar-group { display: flex; align-items: center; gap: 6px; }

.reader-tool {
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-family: var(--font);
  display: flex;
  align-items: center;
  gap: 4px;
}

.reader-tool:hover { background: var(--bg-muted); color: var(--text-primary); }
.reader-tool.active { background: var(--accent); color: var(--bg-page); }

.reader-tool:disabled { opacity: 0.5; cursor: not-allowed; }

.reader-divider {
  width: 1px;
  height: 24px;
  background: var(--border-default);
  margin: 0 4px;
}

/* Color Picker */
.reader-colors { display: flex; gap: 3px; }

.reader-color {
  width: 22px;
  height: 22px;
  border-radius: 4px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  font-weight: bold;
  color: #333;
}

.reader-color:hover { transform: scale(1.1); }
.reader-color.active { border-color: white; box-shadow: 0 0 6px rgba(0,0,0,0.4); }

/* Page Navigation */
.reader-nav {
  display: flex;
  align-items: center;
  gap: 4px;
  background: var(--bg-muted);
  padding: 4px 8px;
  border-radius: 6px;
}

.reader-nav-btn {
  width: 28px;
  height: 28px;
  border-radius: 4px;
  border: none;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.reader-nav-btn:hover { background: var(--bg-card); }
.reader-nav-btn:disabled { opacity: 0.3; cursor: not-allowed; }

.reader-nav-input {
  width: 50px;
  padding: 4px;
  text-align: center;
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 4px;
  color: var(--text-primary);
  font-size: 12px;
  font-family: var(--font);
}

.reader-nav-total { font-size: 12px; color: var(--text-muted); }

/* View Mode Buttons */
.reader-view-modes { display: flex; gap: 2px; }

.reader-view-btn {
  padding: 6px 10px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 14px;
  border-radius: 4px;
}

.reader-view-btn:hover { background: var(--bg-muted); }
.reader-view-btn.active { background: var(--accent-gold); color: #000; }

/* Body */
.reader-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

/* Thumbnails Sidebar (Left) */
.reader-thumbnails {
  width: 160px;
  background: var(--bg-secondary);
  border-left: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.reader-thumbnails.collapsed { width: 0; border: none; }

.reader-thumbnails-tabs {
  display: flex;
  border-bottom: 1px solid var(--border-subtle);
}

.reader-thumbnails-tab {
  flex: 1;
  padding: 8px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 11px;
  font-family: var(--font);
}

.reader-thumbnails-tab:hover { background: var(--bg-muted); }
.reader-thumbnails-tab.active { background: var(--accent-gold); color: #000; }

.reader-thumbnails-content {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.reader-thumbnail {
  cursor: pointer;
  border: 2px solid transparent;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
  background: white;
}

.reader-thumbnail:hover { border-color: var(--border-strong); }
.reader-thumbnail.active { border-color: var(--accent-gold); box-shadow: 0 2px 8px rgba(212,175,55,0.3); }

.reader-thumbnail img { width: 100%; display: block; }

.reader-thumbnail-num {
  text-align: center;
  padding: 4px;
  font-size: 10px;
  background: var(--bg-card);
  color: var(--text-muted);
}

.reader-thumbnail.active .reader-thumbnail-num {
  color: var(--accent-gold);
  font-weight: 600;
}

/* Outline Item */
.reader-outline-item {
  padding: 8px;
  cursor: pointer;
  font-size: 11px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.reader-outline-item:hover { background: var(--bg-muted); }

.reader-outline-page {
  font-size: 10px;
  color: var(--accent-gold);
  background: rgba(212,175,55,0.2);
  padding: 2px 6px;
  border-radius: 4px;
}

/* Notes Sidebar (Right) */
.reader-notes {
  background: var(--bg-secondary);
  border-right: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

.reader-notes.collapsed { width: 0 !important; border: none; min-width: 0; }

.reader-notes-header {
  padding: 12px;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

/* General Notes - Fixed at top */
.reader-notes-general {
  padding: 12px;
  border-bottom: 1px solid var(--border-subtle);
  flex-shrink: 0;
  max-height: 200px;
}

.reader-notes-general textarea {
  width: 100%;
  min-height: 80px;
  max-height: 150px;
  padding: 10px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-muted);
  resize: vertical;
  font-size: 12px;
  line-height: 1.6;
  font-family: var(--font);
  color: var(--text-primary);
}

.reader-notes-general textarea:focus {
  outline: none;
  border-color: var(--accent);
}

/* Sort Bar */
.reader-notes-sort {
  padding: 8px 12px;
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  background: var(--bg-muted);
}

.reader-notes-sort-label {
  font-size: 11px;
  color: var(--text-muted);
}

.reader-notes-sort-select {
  flex: 1;
  padding: 4px 8px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background: var(--bg-card);
  color: var(--text-primary);
  font-size: 11px;
  font-family: var(--font);
  cursor: pointer;
}

.reader-notes-count {
  font-size: 10px;
  color: var(--text-muted);
  background: var(--bg-card);
  padding: 2px 6px;
  border-radius: 10px;
}

.reader-notes-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

/* Resizer Handle */
.panel-resizer {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 6px;
  cursor: col-resize;
  background: transparent;
  z-index: 10;
  transition: background 0.2s;
}

.panel-resizer:hover,
.panel-resizer.active {
  background: var(--accent);
}

.panel-resizer.left { left: -3px; }
.panel-resizer.right { right: -3px; }

/* Thumbnails with resizer */
.reader-thumbnails {
  position: relative;
}

.reader-thumbnails.collapsed { width: 0 !important; border: none; min-width: 0; overflow: hidden; }

/* Highlight Item */
.reader-highlight-item {
  background: var(--bg-card);
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 10px;
  border-right: 4px solid;
  cursor: pointer;
}

.reader-highlight-item:hover { background: var(--bg-elevated); }

.reader-highlight-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
  font-size: 11px;
}

.reader-highlight-page { color: var(--text-muted); }

.reader-highlight-delete {
  background: none;
  border: none;
  color: var(--danger);
  cursor: pointer;
  font-size: 12px;
  padding: 2px;
}

.reader-highlight-text {
  font-size: 12px;
  line-height: 1.5;
  padding: 6px 8px;
  border-radius: 4px;
}

.reader-highlight-note {
  font-size: 11px;
  color: var(--text-secondary);
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px solid var(--border-subtle);
}

.reader-highlight-time {
  font-size: 10px;
  color: var(--text-muted);
  margin-top: 4px;
}

/* Auto-save indicator */
.auto-save-indicator {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  color: var(--success);
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(129, 201, 149, 0.1);
}

.auto-save-indicator.saving {
  color: var(--warning);
  background: rgba(253, 214, 99, 0.1);
}

/* Color Settings Modal */
.color-settings-modal {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: 12px;
  width: 450px;
  max-width: 95vw;
  max-height: 80vh;
  z-index: 1200;
  box-shadow: 0 20px 60px rgba(0,0,0,0.6);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.color-settings-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.color-settings-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.color-setting-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: var(--bg-muted);
  border-radius: 8px;
  margin-bottom: 8px;
}

.color-setting-num {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: bold;
  color: #333;
}

.color-setting-picker {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  border: 2px solid var(--border-default);
  cursor: pointer;
  padding: 0;
  overflow: hidden;
}

.color-setting-picker input {
  width: 60px;
  height: 60px;
  border: none;
  cursor: pointer;
  margin: -10px;
}

.color-setting-fields {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.color-setting-input {
  padding: 8px 10px;
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: 6px;
  color: var(--text-primary);
  font-size: 13px;
  font-family: var(--font);
}

.color-setting-input:focus {
  outline: none;
  border-color: var(--accent);
}

/* Notes Panel Tabs */
.reader-notes-tabs {
  display: flex;
  border-bottom: 1px solid var(--border-subtle);
  flex-shrink: 0;
  background: var(--bg-muted);
}

.reader-notes-tab {
  flex: 1;
  padding: 10px 8px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 11px;
  font-family: var(--font);
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.reader-notes-tab:hover { background: var(--bg-card); color: var(--text-primary); }
.reader-notes-tab.active { 
  background: rgba(138,180,248,0.15); 
  color: var(--accent);
  border-bottom: 2px solid var(--accent);
}

.reader-notes-tab-icon { font-size: 16px; }
.reader-notes-tab-label { font-size: 9px; }

/* Metadata Panel */
.metadata-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.metadata-header {
  flex-shrink: 0;
  padding: 12px;
  background: var(--bg-muted);
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.metadata-cover-thumb {
  width: 70px;
  height: 95px;
  border-radius: 6px;
  overflow: hidden;
  background: var(--bg-card);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.metadata-cover-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.metadata-author-thumb {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--bg-elevated);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  border: 2px solid var(--border-default);
  flex-shrink: 0;
}

.metadata-header-info {
  flex: 1;
  min-width: 0;
}

.metadata-header-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.metadata-header-authors {
  font-size: 11px;
  color: var(--text-secondary);
}

.metadata-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.metadata-section {
  margin-bottom: 16px;
}

.metadata-section-title {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  margin-bottom: 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid var(--border-subtle);
}

.metadata-field {
  margin-bottom: 12px;
}

.metadata-label {
  font-size: 11px;
  color: var(--text-secondary);
  margin-bottom: 4px;
  display: block;
}

.metadata-input {
  width: 100%;
  padding: 8px 10px;
  background: var(--bg-muted);
  border: 1px solid var(--border-default);
  border-radius: 6px;
  color: var(--text-primary);
  font-size: 12px;
  font-family: var(--font);
}

.metadata-input:focus {
  outline: none;
  border-color: var(--accent);
}

.metadata-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

/* Related Sources */
.related-sources-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.related-source-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: var(--bg-muted);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.related-source-item:hover {
  background: var(--bg-elevated);
}

.related-source-cover {
  width: 36px;
  height: 50px;
  border-radius: 4px;
  overflow: hidden;
  background: var(--bg-card);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.related-source-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.related-source-info {
  flex: 1;
  min-width: 0;
}

.related-source-title {
  font-size: 11px;
  font-weight: 500;
  margin-bottom: 2px;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.related-source-meta {
  font-size: 10px;
  color: var(--text-muted);
}

/* Citation Box Enhancement */
.citation-copy-btn {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 4px 8px;
  font-size: 11px;
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: 4px;
  color: var(--text-secondary);
  cursor: pointer;
}

.citation-copy-btn:hover {
  background: var(--accent);
  color: var(--bg-page);
}

/* PDF Content */
.reader-content {
  flex: 1;
  overflow: auto;
  background: #525659;
}

.reader-pdf-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  gap: 20px;
}

.reader-pdf-container.horizontal {
  flex-direction: row;
  flex-wrap: nowrap;
  overflow-x: auto;
  align-items: flex-start;
}

.reader-pdf-container.double {
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: center;
}

.reader-pdf-page {
  background: white;
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
  border-radius: 4px;
  overflow: hidden;
  position: relative;
  flex-shrink: 0;
}

.reader-pdf-page img {
  display: block;
  max-width: 100%;
}

.reader-pdf-page-num {
  position: absolute;
  bottom: 8px;
  right: 8px;
  background: rgba(0,0,0,0.6);
  color: white;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 11px;
  z-index: 10;
}

/* Text Layer for selection */
.reader-text-layer {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  opacity: 1;
  line-height: 1;
  z-index: 2;
}

.reader-text-layer span {
  color: transparent;
  position: absolute;
  white-space: pre;
  cursor: text;
  user-select: text;
  -webkit-user-select: text;
  -moz-user-select: text;
}

.reader-text-layer span::selection {
  background: rgba(79, 70, 229, 0.3);
}

.reader-text-layer span::-moz-selection {
  background: rgba(79, 70, 229, 0.3);
}

/* When text is selected, show highlight color */
.reader-pdf-page .reader-text-layer span::selection {
  background: var(--highlight-color, rgba(254, 240, 138, 0.5));
}

/* Loading */
.reader-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 16px;
}

.reader-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid var(--border-subtle);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* Selection Popup */
.reader-selection-popup {
  position: fixed;
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: 8px;
  padding: 8px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.5);
  z-index: 1100;
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.reader-selection-btn {
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  background: var(--bg-muted);
  border: none;
  color: var(--text-primary);
  font-family: var(--font);
  display: flex;
  align-items: center;
  gap: 4px;
}

.reader-selection-btn:hover { background: var(--accent); color: var(--bg-page); }

/* Comment Modal */
.reader-comment-modal {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: 12px;
  padding: 20px;
  width: 400px;
  max-width: 90vw;
  z-index: 1200;
  box-shadow: 0 20px 60px rgba(0,0,0,0.6);
}

.reader-comment-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  z-index: 1150;
}

/* Zettelkasten */
.zettel-grid {
  /* يتم التحكم بالعرض من خلال inline styles */
  gap: 16px;
}

/* Hierarchical Tree View for Zettelkasten */
.zettel-tree {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.zettel-tree-item {
  display: flex;
  align-items: stretch;
  gap: 0;
}

.zettel-tree-indent {
  display: flex;
  align-items: stretch;
  min-width: 24px;
}

.zettel-tree-line {
  width: 2px;
  background: var(--border-default);
  margin-right: 11px;
}

.zettel-tree-branch {
  width: 24px;
  height: 20px;
  border-left: 2px solid var(--border-default);
  border-bottom: 2px solid var(--border-default);
  border-radius: 0 0 0 8px;
  margin-top: -4px;
}

.zettel-tree-card {
  flex: 1;
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 10px 14px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 12px;
}

.zettel-tree-card:hover {
  border-color: var(--accent);
  background: var(--bg-elevated);
}

.zettel-tree-code {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 600;
  padding: 3px 8px;
  background: var(--bg-muted);
  border-radius: 4px;
  color: var(--accent);
  min-width: fit-content;
}

.zettel-tree-title {
  flex: 1;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.zettel-tree-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-muted);
}

/* Reference Code Display */
.ref-code {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  padding: 2px 6px;
  background: var(--bg-muted);
  border-radius: 4px;
  color: var(--accent-gold);
  border: 1px solid var(--border-subtle);
}

.ref-code-large {
  font-size: 14px;
  padding: 4px 10px;
}

.ref-code-category {
  color: var(--category-color, var(--accent));
}

/* Folgezettel ID Styles */
.folgezettel-id {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 700;
  padding: 4px 10px;
  background: linear-gradient(135deg, var(--bg-elevated), var(--bg-muted));
  border-radius: 6px;
  color: var(--accent);
  border: 1px solid var(--accent);
  letter-spacing: 0.5px;
}

.folgezettel-path {
  display: flex;
  align-items: center;
  gap: 4px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
}

.folgezettel-path-item {
  padding: 2px 6px;
  background: var(--bg-muted);
  border-radius: 4px;
}

.folgezettel-path-separator {
  color: var(--accent);
}

.zettel-card {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.25s;
  position: relative;
}

.zettel-card::before {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 4px;
  height: 100%;
  background: var(--zettel-color, var(--accent));
  border-radius: 0 12px 12px 0;
}

.zettel-card:hover { border-color: var(--border-strong); transform: translateY(-2px); }

.zettel-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 8px;
}

.zettel-id {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--accent);
  background: var(--bg-muted);
  padding: 2px 8px;
  border-radius: 4px;
}

.zettel-type { font-size: 16px; }

.zettel-title { font-size: 1.1em; font-weight: 600; margin-bottom: 8px; line-height: 1.4; }

.zettel-content {
  font-size: 1em;
  color: var(--text-secondary);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.zettel-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  font-size: 0.85em;
  color: var(--text-muted);
}

.zettel-link {
  background: var(--bg-muted);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 10px;
  color: var(--accent);
}

/* Inbox Card */
.inbox-card {
  border-right: 3px solid var(--warning);
  background: linear-gradient(to left, rgba(251, 191, 36, 0.05) 0%, var(--bg-card) 100%);
}

.inbox-card:hover {
  border-color: var(--warning);
}

.inbox-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.7);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.modal {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: 12px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal-title { font-size: 16px; font-weight: 600; }
.modal-body { padding: 20px; }

.modal-footer {
  padding: 16px 20px;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* Form */
.form-group { margin-bottom: 16px; }

.form-label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.form-input, .form-select, .form-textarea {
  width: 100%;
  padding: 10px 12px;
  background: var(--bg-muted);
  border: 1px solid var(--border-default);
  border-radius: var(--radius);
  color: var(--text-primary);
  font-size: 14px;
  font-family: var(--font);
}

.form-input:focus, .form-select:focus, .form-textarea:focus {
  outline: none;
  border-color: var(--accent);
}

.form-textarea { min-height: 100px; resize: vertical; }

.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

/* Cover Upload */
.cover-upload {
  width: 100%;
  height: 150px;
  border: 2px dashed var(--border-default);
  border-radius: var(--radius);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  background: var(--bg-muted);
  overflow: hidden;
}

.cover-upload:hover { border-color: var(--accent); }
.cover-upload img { width: 100%; height: 100%; object-fit: contain; }
.cover-upload-placeholder { text-align: center; color: var(--text-muted); }
.cover-upload-icon { font-size: 32px; margin-bottom: 4px; }
.cover-upload-text { font-size: 12px; }

/* Toast */
.toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  padding: 12px 24px;
  border-radius: var(--radius);
  box-shadow: 0 8px 24px rgba(0,0,0,0.5);
  z-index: 3000;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateX(-50%) translateY(20px); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}

/* Empty State */
.empty-state { text-align: center; padding: 60px 20px; }
.empty-icon { font-size: 64px; margin-bottom: 16px; opacity: 0.5; }
.empty-title { font-size: 18px; font-weight: 600; margin-bottom: 8px; }
.empty-text { font-size: 14px; color: var(--text-muted); }

/* Stats */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 20px;
  text-align: center;
}

.stat-icon { font-size: 28px; margin-bottom: 8px; }
.stat-value { font-size: 32px; font-weight: 700; color: var(--accent); }
.stat-label { font-size: 13px; color: var(--text-secondary); margin-top: 4px; }

/* Citation */
.citation-box {
  background: var(--bg-muted);
  border-radius: var(--radius);
  padding: 12px;
  font-size: 13px;
  line-height: 1.6;
  direction: ltr;
  text-align: left;
  font-family: var(--font-mono);
}

/* Responsive */
@media (max-width: 1024px) {
  .main-layout { grid-template-columns: 1fr; }
  .main-layout.with-panel { grid-template-columns: 1fr; }
  .sidebar { display: none; }
  .reader-thumbnails { width: 120px; }
  .reader-notes { width: 250px; }
}

@media (max-width: 768px) {
  .header { padding: 12px 16px; }
  .content { padding: 16px; }
  .refs-grid { grid-template-columns: 1fr; }
  .form-row { grid-template-columns: 1fr; }
  .reader-thumbnails, .reader-notes { display: none; }
}

/* Phase 8: Zettelkasten Enhancements */
.surprise-btn {
  width: 100%;
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 600;
  color: white;
  background: linear-gradient(135deg, #c084fc, #a855f7);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: var(--font);
  box-shadow: 0 4px 12px rgba(192, 132, 252, 0.3);
  transition: all 0.2s ease;
}
.surprise-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(192, 132, 252, 0.4); }

.random-card {
  padding: 16px;
  background: var(--bg-elevated);
  border-radius: 10px;
  border: 1px solid var(--border-default);
  margin-top: 16px;
}

.similarity-bar {
  width: 50px; height: 6px;
  background: rgba(255,255,255,0.1);
  border-radius: 3px;
  overflow: hidden;
  position: relative;
}
.similarity-fill {
  position: absolute; top: 0; right: 0; height: 100%;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.quick-link-btn {
  width: 32px; height: 32px;
  display: flex; align-items: center; justify-content: center;
  background: rgba(138, 180, 248, 0.15);
  border: 1px solid var(--accent);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}
.quick-link-btn:hover { background: var(--accent); color: var(--bg-page); }

.orphan-alert {
  display: flex; align-items: center; gap: 12px;
  padding: 14px 16px;
  border-radius: 10px;
  border: 1px solid;
  margin-bottom: 16px;
}
.orphan-alert.warning { background: rgba(251, 146, 60, 0.1); border-color: #fb923c; }
.orphan-alert.success { background: rgba(34, 197, 94, 0.1); border-color: #22c55e; }

.orphan-card {
  padding: 14px;
  background: var(--bg-card);
  border-radius: 10px;
  border: 1px solid var(--border-default);
  border-right: 4px solid #fb923c;
  margin-bottom: 10px;
}

.trail-stats {
  display: flex; gap: 16px;
  margin-bottom: 16px;
  font-size: 12px;
  color: var(--text-secondary);
}

.direction-toggle {
  display: flex; gap: 4px;
  background: var(--bg-elevated);
  padding: 4px;
  border-radius: 8px;
}
.direction-btn {
  padding: 6px 10px; font-size: 14px;
  background: transparent; border: none;
  border-radius: 6px; cursor: pointer;
  transition: all 0.2s ease;
  color: var(--text-secondary);
}
.direction-btn.active { background: #22d3ee; color: var(--bg-page); }

.trail-level {
  display: flex; flex-direction: column; align-items: center;
  gap: 8px; width: 100%; margin-bottom: 8px;
}
.depth-label {
  font-size: 12px; font-weight: 600; color: #22d3ee;
  background: rgba(34, 211, 238, 0.15);
  padding: 4px 12px; border-radius: 10px;
}
.trail-nodes {
  display: flex; flex-wrap: wrap; justify-content: center; gap: 8px;
}
.trail-node {
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  padding: 8px 12px;
  background: var(--bg-elevated);
  border-radius: 8px;
  border: 2px solid var(--border-default);
  cursor: pointer;
  min-width: 100px; max-width: 140px;
  transition: all 0.2s ease;
}
.trail-node:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
.trail-node.root { background: rgba(34, 211, 238, 0.1); border-color: #22d3ee; }

.trail-connector {
  display: flex; flex-direction: column; align-items: center; padding: 4px 0;
}
.connector-line { width: 2px; height: 12px; background: #22d3ee; opacity: 0.5; }
.connector-arrow { font-size: 10px; color: #22d3ee; opacity: 0.7; }

.trail-legend {
  display: flex; justify-content: center; gap: 16px;
  margin-top: 16px; padding-top: 12px;
  border-top: 1px dashed var(--border-default);
  font-size: 11px; color: var(--text-muted);
}
.legend-dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; margin-left: 4px; }

/* Phase 8: Trail Modal Overlay - منع أي تداخل */
.trail-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  isolation: isolate;
}

/* Phase 9: Analytics Dashboard */
.analytics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.analytics-card {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: 12px;
  padding: 20px;
  text-align: center;
}

.analytics-card .big-number {
  font-size: 36px;
  font-weight: 700;
  color: var(--accent);
  margin-bottom: 4px;
}

.analytics-card .label {
  font-size: 12px;
  color: var(--text-secondary);
}

.analytics-card .trend {
  font-size: 11px;
  margin-top: 8px;
  padding: 4px 8px;
  border-radius: 12px;
  display: inline-block;
}

.analytics-card .trend.up { background: rgba(34, 197, 94, 0.15); color: #22c55e; }
.analytics-card .trend.down { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
.analytics-card .trend.neutral { background: rgba(156, 163, 175, 0.15); color: #9ca3af; }

.mini-chart {
  height: 60px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 4px;
  margin-top: 12px;
  padding: 0 4px;
}

.mini-chart .bar {
  flex: 1;
  background: var(--accent);
  border-radius: 3px 3px 0 0;
  min-height: 4px;
  opacity: 0.7;
  transition: all 0.2s;
}

.mini-chart .bar:hover {
  opacity: 1;
  transform: scaleY(1.1);
  transform-origin: bottom;
}

/* Phase 9: Spaced Repetition */
.review-queue {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.review-card {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: 10px;
  padding: 16px;
  border-right: 4px solid;
}

.review-card.overdue { border-right-color: #ef4444; }
.review-card.due-today { border-right-color: #f59e0b; }
.review-card.upcoming { border-right-color: #22c55e; }

.review-badge {
  font-size: 10px;
  padding: 3px 8px;
  border-radius: 10px;
  font-weight: 600;
}

.review-badge.overdue { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
.review-badge.due-today { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
.review-badge.upcoming { background: rgba(34, 197, 94, 0.15); color: #22c55e; }

.review-actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.review-btn {
  flex: 1;
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.2s;
}

.review-btn.easy { background: #22c55e; color: white; }
.review-btn.good { background: #3b82f6; color: white; }
.review-btn.hard { background: #f59e0b; color: white; }
.review-btn.again { background: #ef4444; color: white; }

/* Phase 9: Templates */
.templates-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
}

.template-card {
  background: var(--bg-card);
  border: 2px dashed var(--border-default);
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.template-card:hover {
  border-color: var(--accent);
  background: rgba(138, 180, 248, 0.05);
  transform: translateY(-2px);
}

.template-card .icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.template-card .name {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
}

.template-card .desc {
  font-size: 11px;
  color: var(--text-secondary);
}

/* Phase 9: Tag Management */
.tag-manager {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 16px;
  background: var(--bg-elevated);
  border-radius: 10px;
  min-height: 100px;
}

.tag-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s;
}

.tag-item:hover {
  border-color: var(--accent);
  background: rgba(138, 180, 248, 0.1);
}

.tag-item .count {
  font-size: 10px;
  background: var(--accent);
  color: white;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 20px;
  text-align: center;
}

.tag-item.selected {
  background: var(--accent);
  color: white;
  border-color: var(--accent);
}

.tag-item.selected .count {
  background: white;
  color: var(--accent);
}

.tag-actions {
  display: flex;
  gap: 8px;
  padding: 12px;
  background: var(--bg-muted);
  border-radius: 8px;
}

/* Phase 10: Advanced Search */
.advanced-search-panel {
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
}

.search-filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
}

.filter-group label {
  font-size: 10px;
  color: var(--text-muted);
  display: block;
  margin-bottom: 4px;
}

.filter-group select,
.filter-group input {
  width: 100%;
  padding: 7px 10px;
  border-radius: 6px;
  border: 1px solid var(--border-color);
  background: var(--bg-elevated);
  color: var(--text-primary);
  font-size: 12px;
}

.active-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed var(--border-default);
}

.filter-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: rgba(138, 180, 248, 0.15);
  border: 1px solid var(--accent);
  border-radius: 14px;
  font-size: 11px;
  color: var(--accent);
}

.filter-chip button {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: var(--accent);
  padding: 0;
  line-height: 1;
}

/* Phase 10: Editor Toolbar */
.editor-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 8px;
  background: var(--bg-muted);
  border-radius: 8px;
  margin-bottom: 8px;
}

.toolbar-btn {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-card);
  border: 1px solid var(--border-default);
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.15s;
}

.toolbar-btn:hover {
  background: var(--accent);
  color: white;
  border-color: var(--accent);
}

.toolbar-btn.active {
  background: var(--accent);
  color: white;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  background: var(--border-default);
  margin: 3px 6px;
}

/* Phase 10: Export Panel */
.export-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 12px;
}

.export-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 12px;
  background: var(--bg-card);
  border: 2px solid var(--border-default);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.export-card:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}

.export-card .icon { font-size: 28px; }
.export-card .format { font-size: 13px; font-weight: 600; }
.export-card .desc { font-size: 10px; color: var(--text-muted); text-align: center; }

.export-settings {
  margin-top: 16px;
  padding: 16px;
  background: var(--bg-elevated);
  border-radius: 10px;
}

.export-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  font-size: 12px;
}

.export-checkbox input { width: 16px; height: 16px; cursor: pointer; }
`;

// =============================================================================
// Helper Functions
// =============================================================================

// دالة تحويل Markdown إلى HTML
const renderMarkdown = (text) => {
  if (!text) return '';
  
  let html = text
    // Headers (must be at start of line)
    .replace(/^### (.+)$/gm, '<h4 style="font-size: 1em; font-weight: 600; margin: 8px 0 4px; color: var(--text-primary);">$1</h4>')
    .replace(/^## (.+)$/gm, '<h3 style="font-size: 1.1em; font-weight: 600; margin: 10px 0 6px; color: var(--text-primary);">$1</h3>')
    .replace(/^# (.+)$/gm, '<h2 style="font-size: 1.2em; font-weight: 700; margin: 12px 0 8px; color: var(--text-primary);">$1</h2>')
    // Bold
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Bullet lists
    .replace(/^[•\-\*] (.+)$/gm, '<li style="margin: 2px 0; margin-right: 16px;">$1</li>')
    // Numbered lists
    .replace(/^\d+\. (.+)$/gm, '<li style="margin: 2px 0; margin-right: 16px; list-style-type: decimal;">$1</li>')
    // Blockquotes
    .replace(/^> (.+)$/gm, '<blockquote style="border-right: 3px solid var(--accent); padding-right: 10px; margin: 8px 0; color: var(--text-secondary); font-style: italic;">$1</blockquote>')
    // Inline code
    .replace(/`(.+?)`/g, '<code style="background: var(--bg-muted); padding: 1px 4px; border-radius: 3px; font-family: monospace; font-size: 0.9em;">$1</code>')
    // Zettel links [[id]]
    .replace(/\[\[(.+?)\]\]/g, '<span style="background: rgba(79, 70, 229, 0.15); color: var(--accent); padding: 1px 6px; border-radius: 4px; font-weight: 500;">🔗 $1</span>')
    // Line breaks
    .replace(/\n/g, '<br/>');
  
  return html;
};

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

// =============================================================================
// 📚 نظام تكويد المصادر (Al Dhafar Reference Coding System)
// =============================================================================
// الصيغة: [الفئة الرئيسية][الفئة الفرعية].[رقم تسلسلي من 3 أرقام]
// مثال: A1.001, B3.042, H2.015

const generateRefCode = (category, refs) => {
  // الحصول على جميع المراجع في نفس الفئة الفرعية
  const catRefs = refs.filter(r => r.category === category);
  
  // استخراج أكبر رقم تسلسلي موجود
  let maxNum = 0;
  catRefs.forEach(r => {
    if (r.code) {
      const match = r.code.match(/\.(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    }
  });
  
  // توليد الرقم التالي مع أصفار بادئة (3 أرقام)
  const nextNum = (maxNum + 1).toString().padStart(3, '0');
  return `${category}.${nextNum}`;
};

// دالة لتحليل كود المرجع
const parseRefCode = (code) => {
  if (!code) return null;
  const match = code.match(/^([A-Z])(\d)\.(\d+)$/);
  if (!match) return null;
  return {
    mainCategory: match[1],
    subCategory: `${match[1]}${match[2]}`,
    sequentialNumber: parseInt(match[3], 10),
    formatted: code
  };
};

// =============================================================================
// 🧠 نظام Zettelkasten (Folgezettel Numbering System)
// =============================================================================
// الترقيم يعكس مسار التفكير:
// 1 → أول فكرة رئيسية
// 1a → استمرار للفكرة 1
// 1a1 → تعليق على 1a  
// 1a1a → تفرع من 1a1
// 1b → فكرة بديلة بعد 1a
// 2 → موضوع جديد

const FOLGEZETTEL_LETTERS = 'abcdefghijklmnopqrstuvwxyz';

// تحليل ترقيم Folgezettel
const parseFolgezettel = (id) => {
  if (!id) return null;
  
  const parts = [];
  let current = '';
  let isNumber = true;
  
  for (const char of id) {
    if (isNumber && /\d/.test(char)) {
      current += char;
    } else if (!isNumber && /[a-z]/.test(char)) {
      current += char;
    } else {
      if (current) parts.push({ value: current, isNumber });
      current = char;
      isNumber = /\d/.test(char);
    }
  }
  if (current) parts.push({ value: current, isNumber });
  
  return parts;
};

// الحصول على البطاقة الأم من الترقيم
const getParentZettelId = (zettelId) => {
  if (!zettelId || zettelId.length <= 1) return null;
  
  // إزالة آخر جزء (رقم أو حرف)
  const lastChar = zettelId.slice(-1);
  const beforeLast = zettelId.slice(0, -1);
  
  // إذا كان الأخير حرفاً، نحذفه
  if (/[a-z]/.test(lastChar)) {
    return beforeLast || null;
  }
  
  // إذا كان رقماً، نحذف كل الأرقام المتتالية في النهاية
  let result = zettelId;
  while (result.length > 0 && /\d/.test(result.slice(-1))) {
    result = result.slice(0, -1);
  }
  
  return result || null;
};

// توليد ترقيم Folgezettel للبطاقة الجديدة
const generateFolgezettelId = (zettels, parentId = null, insertAfter = null) => {
  // إذا لم يوجد أي بطاقات، نبدأ بـ "1"
  if (zettels.length === 0) return '1';
  
  // الحصول على جميع الأرقام الموجودة
  const existingIds = new Set(zettels.map(z => z.zettelId));
  
  // حالة 1: إنشاء بطاقة رئيسية جديدة (بدون أم)
  if (!parentId && !insertAfter) {
    // إيجاد أكبر رقم رئيسي
    let maxMain = 0;
    zettels.forEach(z => {
      const match = z.zettelId.match(/^(\d+)/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxMain) maxMain = num;
      }
    });
    return (maxMain + 1).toString();
  }
  
  // حالة 2: إنشاء فرع جديد من بطاقة أم
  if (parentId) {
    // البحث عن الفروع الموجودة من هذه الأم
    const childPattern = new RegExp(`^${parentId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[a-z]$`);
    const existingChildren = zettels.filter(z => childPattern.test(z.zettelId));
    
    if (existingChildren.length === 0) {
      // أول فرع
      return `${parentId}a`;
    }
    
    // إيجاد آخر حرف مستخدم
    let maxLetter = 'a';
    existingChildren.forEach(z => {
      const lastChar = z.zettelId.slice(-1);
      if (lastChar > maxLetter) maxLetter = lastChar;
    });
    
    // الحرف التالي
    const nextLetterIndex = FOLGEZETTEL_LETTERS.indexOf(maxLetter) + 1;
    if (nextLetterIndex >= FOLGEZETTEL_LETTERS.length) {
      // وصلنا لنهاية الحروف، نضيف رقم
      return `${parentId}${maxLetter}1`;
    }
    
    return `${parentId}${FOLGEZETTEL_LETTERS[nextLetterIndex]}`;
  }
  
  // حالة 3: إدراج بعد بطاقة معينة (تعليق/تعمق)
  if (insertAfter) {
    // نضيف "1" للتعليق الأول
    const commentPattern = new RegExp(`^${insertAfter.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\d+$`);
    const existingComments = zettels.filter(z => commentPattern.test(z.zettelId));
    
    if (existingComments.length === 0) {
      return `${insertAfter}1`;
    }
    
    // إيجاد أكبر رقم تعليق
    let maxComment = 0;
    existingComments.forEach(z => {
      const match = z.zettelId.match(/(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxComment) maxComment = num;
      }
    });
    
    return `${insertAfter}${maxComment + 1}`;
  }
  
  return '1'; // fallback
};

// الحصول على الأطفال المباشرين لبطاقة
const getZettelChildren = (zettelId, zettels) => {
  // الأطفال المباشرين: الذين يبدأون بنفس الـ ID ثم حرف أو رقم واحد
  const letterChildPattern = new RegExp(`^${zettelId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[a-z]$`);
  const numberChildPattern = new RegExp(`^${zettelId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\d+$`);
  
  return zettels.filter(z => 
    letterChildPattern.test(z.zettelId) || numberChildPattern.test(z.zettelId)
  );
};

// بناء الشجرة الهرمية للبطاقات
const buildZettelTree = (zettels) => {
  const tree = [];
  const zettelMap = new Map(zettels.map(z => [z.zettelId, { ...z, children: [] }]));
  
  // ترتيب البطاقات حسب الترقيم
  const sortedZettels = [...zettels].sort((a, b) => {
    // مقارنة طبيعية للترقيم
    const aParts = parseFolgezettel(a.zettelId);
    const bParts = parseFolgezettel(b.zettelId);
    
    for (let i = 0; i < Math.max(aParts?.length || 0, bParts?.length || 0); i++) {
      const aVal = aParts?.[i]?.value || '';
      const bVal = bParts?.[i]?.value || '';
      
      if (aVal !== bVal) {
        // رقم vs رقم أو حرف vs حرف
        if (/^\d+$/.test(aVal) && /^\d+$/.test(bVal)) {
          return parseInt(aVal) - parseInt(bVal);
        }
        return aVal.localeCompare(bVal);
      }
    }
    return 0;
  });
  
  sortedZettels.forEach(z => {
    const parentId = getParentZettelId(z.zettelId);
    const node = zettelMap.get(z.zettelId);
    
    if (parentId && zettelMap.has(parentId)) {
      zettelMap.get(parentId).children.push(node);
    } else {
      tree.push(node);
    }
  });
  
  return tree;
};

// عرض التسلسل الهرمي كنص
const getZettelHierarchyPath = (zettelId, zettels) => {
  const path = [];
  let currentId = zettelId;
  
  while (currentId) {
    const zettel = zettels.find(z => z.zettelId === currentId);
    if (zettel) {
      path.unshift({ id: currentId, title: zettel.title });
    }
    currentId = getParentZettelId(currentId);
  }
  
  return path;
};

const generateAPA = (ref) => {
  const authors = ref.authors?.join(', ') || 'Unknown';
  const year = ref.year || 'n.d.';
  const title = ref.titleEn || ref.title;
  
  switch (ref.type) {
    case 'book':
      return `${authors} (${year}). *${title}*. ${ref.publisher || ''}.`;
    case 'paper':
      return `${authors} (${year}). ${title}. *${ref.journal || ''}*, ${ref.volume || ''}(${ref.issue || ''}), ${ref.pages || ''}. ${ref.doi ? `https://doi.org/${ref.doi}` : ''}`;
    case 'thesis':
      return `${authors} (${year}). *${title}* [${ref.degree || 'Thesis'}]. ${ref.university || ''}.`;
    default:
      return `${authors} (${year}). ${title}.`;
  }
};

// دالة توليد اقتباس MLA
const generateMLA = (ref) => {
  const firstAuthor = ref.authors?.[0] || 'Unknown';
  const hasMoreAuthors = ref.authors?.length > 1;
  const authors = hasMoreAuthors ? `${firstAuthor}, et al.` : firstAuthor;
  const title = ref.titleEn || ref.title;
  const year = ref.year || 'n.d.';
  
  switch (ref.type) {
    case 'book':
      return `${authors}. *${title}*. ${ref.publisher || ''}, ${year}.`;
    case 'paper':
      return `${authors}. "${title}." *${ref.journal || ''}*, vol. ${ref.volume || ''}, no. ${ref.issue || ''}, ${year}, pp. ${ref.pages || ''}.`;
    default:
      return `${authors}. "${title}." ${year}.`;
  }
};

// دالة توليد اقتباس Chicago
const generateChicago = (ref) => {
  const authors = ref.authors?.join(', ') || 'Unknown';
  const title = ref.titleEn || ref.title;
  const year = ref.year || 'n.d.';
  
  switch (ref.type) {
    case 'book':
      return `${authors}. *${title}*. ${ref.city || ''}: ${ref.publisher || ''}, ${year}.`;
    case 'paper':
      return `${authors}. "${title}." *${ref.journal || ''}* ${ref.volume || ''}, no. ${ref.issue || ''} (${year}): ${ref.pages || ''}.`;
    default:
      return `${authors}. "${title}." ${year}.`;
  }
};

// دالة توليد اقتباس Harvard
const generateHarvard = (ref) => {
  const authors = ref.authors?.join(', ') || 'Unknown';
  const title = ref.titleEn || ref.title;
  const year = ref.year || 'n.d.';
  
  switch (ref.type) {
    case 'book':
      return `${authors} (${year}) *${title}*. ${ref.city || ''}: ${ref.publisher || ''}.`;
    case 'paper':
      return `${authors} (${year}) '${title}', *${ref.journal || ''}*, ${ref.volume || ''}(${ref.issue || ''}), pp. ${ref.pages || ''}.`;
    default:
      return `${authors} (${year}) '${title}'.`;
  }
};

// دالة توليد اقتباس IEEE
const generateIEEE = (ref) => {
  const authors = ref.authors?.map(a => {
    const parts = a.split(' ');
    const lastName = parts.pop();
    const initials = parts.map(p => p.charAt(0) + '.').join(' ');
    return `${initials} ${lastName}`;
  }).join(', ') || 'Unknown';
  const title = ref.titleEn || ref.title;
  const year = ref.year || 'n.d.';
  
  switch (ref.type) {
    case 'book':
      return `${authors}, *${title}*. ${ref.city || ''}: ${ref.publisher || ''}, ${year}.`;
    case 'paper':
      return `${authors}, "${title}," *${ref.journal || ''}*, vol. ${ref.volume || ''}, no. ${ref.issue || ''}, pp. ${ref.pages || ''}, ${year}.`;
    default:
      return `${authors}, "${title}," ${year}.`;
  }
};

// دالة توليد اقتباس Vancouver
const generateVancouver = (ref) => {
  const authors = ref.authors?.map(a => {
    const parts = a.split(' ');
    const lastName = parts.pop();
    const initials = parts.map(p => p.charAt(0)).join('');
    return `${lastName} ${initials}`;
  }).join(', ') || 'Unknown';
  const title = ref.titleEn || ref.title;
  const year = ref.year || 'n.d.';
  
  switch (ref.type) {
    case 'book':
      return `${authors}. ${title}. ${ref.city || ''}: ${ref.publisher || ''}; ${year}.`;
    case 'paper':
      return `${authors}. ${title}. ${ref.journal || ''}. ${year};${ref.volume || ''}(${ref.issue || ''}):${ref.pages || ''}.`;
    default:
      return `${authors}. ${title}. ${year}.`;
  }
};

// دالة موحدة لتوليد الاقتباس حسب النمط المختار
const generateCitation = (ref, style) => {
  switch (style) {
    case 'apa': return generateAPA(ref);
    case 'mla': return generateMLA(ref);
    case 'chicago': return generateChicago(ref);
    case 'harvard': return generateHarvard(ref);
    case 'ieee': return generateIEEE(ref);
    case 'vancouver': return generateVancouver(ref);
    default: return generateAPA(ref);
  }
};

const getFileType = (filename) => {
  const ext = filename?.split('.').pop()?.toLowerCase();
  const types = { pdf: 'PDF', doc: 'Word', docx: 'Word', jpg: 'صورة', jpeg: 'صورة', png: 'صورة' };
  return types[ext] || 'ملف';
};

// =============================================================================
// Main Component
// =============================================================================

export default function ScientificLibrary() {
  // Language
  const [language, setLanguage] = useState('ar');
  
  // Core State
  const [activeView, setActiveView] = useState('library');
  const [viewMode, setViewMode] = useState('grid');
  const [references, setReferences] = useState([
    {
      id: '1', type: 'book', title: 'مبادئ المكافحة الحيوية للآفات الزراعية',
      titleEn: 'Principles of Biological Control', authors: ['أحمد محمد', 'سارة علي'],
      year: 2023, publisher: 'دار النشر الأكاديمية', category: 'A2',
      code: 'A2.001', tags: ['مكافحة حيوية', 'آفات'], notes: '', generalNotes: '',
      dateAdded: '2024-01-15', file: null, cover: null, highlights: [], annotations: [],
      // New preference fields
      flag: 'none', // none | flagged | dimmed
      liked: false,
      starred: false,
      reaction: null, // null | 😀 | 😢 | 😡 | 🤔 | 😍 | 👍 | 👎
      readingStatus: 'unread', // unread | reading | completed
      linkedProjects: [], // array of project IDs (P1, P2, etc.)
    },
    {
      id: '2', type: 'paper', title: 'تأثير المبيدات الحيوية على حشرات المن',
      titleEn: 'Effect of Biopesticides on Aphids', authors: ['محمد أحمد'],
      year: 2024, journal: 'المجلة العربية لوقاية النبات', volume: '42', issue: '3',
      pages: '156-172', doi: '10.1234/example.2024', category: 'A2',
      secondaryCategories: ['B1'], // تصنيفات ثانوية للمواضيع المشتركة
      code: 'A2.002', tags: ['مبيدات', 'من'], dateAdded: '2024-02-20', generalNotes: '',
      file: null, cover: null, highlights: [], annotations: [],
      flag: 'flagged', liked: true, starred: false, reaction: '🤔', 
      readingStatus: 'reading', linkedProjects: ['P1'],
    },
  ]);
  
  const [zettels, setZettels] = useState([
    {
      id: 'z1', zettelId: '1', type: 'permanent', title: 'المكافحة الحيوية والتوازن البيئي',
      content: 'المكافحة الحيوية تحافظ على التوازن البيئي من خلال استخدام الأعداء الطبيعية...',
      links: ['1a'], backlinks: [], sourceRef: '1', sourcePage: '45', sourceHighlightId: null,
      tags: ['مكافحة حيوية'], growth: 'evergreen', parent: null,
      created: '2024-01-20', modified: '2024-01-25',
      linkedProjects: ['P1'], visits: 12, color: null,
    },
    {
      id: 'z2', zettelId: '1a', type: 'literature', title: 'أنواع المكافحة الحيوية',
      content: 'تنقسم المكافحة الحيوية إلى: استيراد الأعداء الطبيعية، تكثيرها، والحفاظ عليها...',
      links: ['1a1'], backlinks: ['1'], sourceRef: '1', sourcePage: '52', sourceHighlightId: null,
      tags: ['مكافحة حيوية', 'تصنيف'], growth: 'blooming', parent: '1',
      created: '2024-01-22', modified: '2024-01-26',
      linkedProjects: ['P1'], visits: 8, color: null,
    },
    {
      id: 'z3', zettelId: '1a1', type: 'fleeting', title: 'الدعسوقة كعدو طبيعي',
      content: 'الدعسوقة تأكل حوالي 50-60 حشرة من في اليوم. يمكن استخدامها في البيوت المحمية...',
      links: [], backlinks: ['1a'], sourceRef: '2', sourcePage: '160', sourceHighlightId: null,
      tags: ['دعسوقة', 'من'], growth: 'seedling', parent: '1a',
      created: '2024-01-24', modified: '2024-01-24',
      linkedProjects: [], visits: 3, color: null,
    },
    {
      id: 'z4', zettelId: '1b', type: 'permanent', title: 'مشاكل المكافحة الحيوية',
      content: 'من أبرز التحديات: صعوبة الإنتاج الكمي، الحاجة لظروف بيئية معينة، التأثير البطيء...',
      links: [], backlinks: ['1'], sourceRef: '1', sourcePage: '78', sourceHighlightId: null,
      tags: ['تحديات', 'مكافحة'], growth: 'budding', parent: '1',
      created: '2024-01-28', modified: '2024-01-30',
      linkedProjects: ['P2'], visits: 5, color: null,
    },
    {
      id: 'z5', zettelId: '2', type: 'hub', title: '🔗 محور: المبيدات وبدائلها',
      content: 'هذه الملاحظة تربط جميع الأفكار المتعلقة بالمبيدات الكيميائية والحيوية وبدائلها:\n\n- [[1]] المكافحة الحيوية\n- [[3]] المبيدات الحيوية\n- [[4]] المكافحة المتكاملة',
      links: ['1', '3', '4'], backlinks: [], sourceRef: null, sourcePage: null, sourceHighlightId: null,
      tags: ['محور', 'مبيدات'], growth: 'evergreen', parent: null,
      created: '2024-02-01', modified: '2024-02-01',
      linkedProjects: ['P1', 'P3'], visits: 15, color: null,
    },
  ]);
  
  // UI State
  const [selectedRef, setSelectedRef] = useState(null);
  const [selectedZettel, setSelectedZettel] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [activeDhafarCat, setActiveDhafarCat] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showZettelModal, setShowZettelModal] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [toast, setToast] = useState(null);
  const [expandedCats, setExpandedCats] = useState({});
  
  // v7: نافذة لصق الروابط المتعددة
  const [showLinksModal, setShowLinksModal] = useState(false);
  const [linksInput, setLinksInput] = useState('');
  
  // Phase 8: Zettelkasten Enhancements States
  const [showSerendipityPanel, setShowSerendipityPanel] = useState(false);
  const [randomZettel, setRandomZettel] = useState(null);
  const [serendipityHistory, setSerendipityHistory] = useState([]);
  const [showThinkingTrail, setShowThinkingTrail] = useState(false);
  const [trailZettel, setTrailZettel] = useState(null);
  const [trailDirection, setTrailDirection] = useState('both');
  const [showOrphansPanel, setShowOrphansPanel] = useState(false);
  
  // Phase 9: Analytics, Review, Templates, Tags
  const [showAnalyticsPanel, setShowAnalyticsPanel] = useState(false);
  const [showReviewPanel, setShowReviewPanel] = useState(false);
  const [showTemplatesPanel, setShowTemplatesPanel] = useState(false);
  const [customTemplates, setCustomTemplates] = useState(() => {
    const saved = localStorage.getItem('scientificLibrary_customTemplates');
    return saved ? JSON.parse(saved) : [];
  });
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [showIconPicker, setShowIconPicker] = useState(false);
  
  // Phase 10: Advanced Features
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState({
    type: '', growth: '', tag: '', dateFrom: '', dateTo: '', sourceRef: '', hasLinks: ''
  });
  const [showExportPanel, setShowExportPanel] = useState(false);
  const [exportSettings, setExportSettings] = useState({
    includeLinks: true, includeBacklinks: true, includeTags: true, includeMetadata: true, includeSourceRef: true
  });
  const [editorPreviewMode, setEditorPreviewMode] = useState('write'); // write, preview, split
  const [newTemplateData, setNewTemplateData] = useState({
    icon: '📄',
    name: '',
    nameEn: '',
    type: 'fleeting',
    template: { title: '', content: '', tags: [] }
  });
  const [showTagManager, setShowTagManager] = useState(false);
  const [selectedTagsForMerge, setSelectedTagsForMerge] = useState([]);
  const [tagRenameInput, setTagRenameInput] = useState('');
  
  // Zettelkasten View
  const [zettelView, setZettelView] = useState('all'); // all | inbox | graph
  
  // Zettel Sorting & Grouping (الفرز والتجميع)
  const [zettelSortBy, setZettelSortBy] = useState('created'); // created | modified | title | links | visits
  const [zettelSortOrder, setZettelSortOrder] = useState('desc'); // asc | desc
  const [zettelGroupBy, setZettelGroupBy] = useState('none'); // none | type | growth | source | project | tags
  
  // Multi-Select Mode (التحديد المتعدد)
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [selectedZettelIds, setSelectedZettelIds] = useState(new Set());
  const [showBulkActionsModal, setShowBulkActionsModal] = useState(false);
  const [bulkAction, setBulkAction] = useState(null); // delete | project | type | growth
  
  // Project Linking for Zettels (ربط بالمشاريع)
  const [showZettelProjectModal, setShowZettelProjectModal] = useState(false);
  const [zettelForProject, setZettelForProject] = useState(null);
  
  // Reader Mode State
  const [readerMode, setReaderMode] = useState(false);
  const [readerRef, setReaderRef] = useState(null);
  const [readerTool, setReaderTool] = useState('highlight');
  // v6: ألوان تظليل قابلة للتخصيص
  const [highlightColors, setHighlightColors] = useState(DEFAULT_highlightColors);
  const [highlightColor, setHighlightColor] = useState(DEFAULT_highlightColors[0].color);
  const [showColorSettings, setShowColorSettings] = useState(false);
  // v6: حفظ تلقائي
  const [autoSaveStatus, setAutoSaveStatus] = useState('saved'); // 'saved' | 'saving'
  const autoSaveTimerRef = useRef(null);
  // v6: تبويبات اللوحة الجانبية
  const [notesPanelTab, setNotesPanelTab] = useState('annotations'); // annotations | metadata | references | citations
  // v6: نمط الاقتباس
  const [selectedCitationStyle, setSelectedCitationStyle] = useState('apa');
  const [readerZoom, setReaderZoom] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);
  const [pdfPages, setPdfPages] = useState([]);
  const [pdfTotalPages, setPdfTotalPages] = useState(0);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfOutline, setPdfOutline] = useState([]);
  const [readerDarkMode, setReaderDarkMode] = useState(false);
  
  // Reader View Options
  const [pdfViewMode, setPdfViewMode] = useState('single'); // single | double
  const [pdfOrientation, setPdfOrientation] = useState('vertical'); // vertical | horizontal
  const [thumbnailsOpen, setThumbnailsOpen] = useState(true);
  const [thumbnailView, setThumbnailView] = useState('thumbnails'); // thumbnails | outline
  const [notesOpen, setNotesOpen] = useState(true);
  const [annotationSort, setAnnotationSort] = useState('date'); // date | page | color
  
  // Panel Widths (resizable)
  const [thumbnailsWidth, setThumbnailsWidth] = useState(160);
  const [notesWidth, setNotesWidth] = useState(320);
  const [isResizingLeft, setIsResizingLeft] = useState(false);
  const [isResizingRight, setIsResizingRight] = useState(false);
  
  // Reader Modals
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
  const [showClassifyModal, setShowClassifyModal] = useState(false);
  const [classifySelection, setClassifySelection] = useState({ section: null, sub: null });
  const [showProjectsModal, setShowProjectsModal] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  
  // Annotation Editing
  const [editingAnnotation, setEditingAnnotation] = useState(null); // {id, type: 'highlight'|'annotation'}
  const [editingNote, setEditingNote] = useState('');
  const [showColorPicker, setShowColorPicker] = useState(null); // annotation id being color-edited
  
  // Selection & Annotation
  const [selectionPopup, setSelectionPopup] = useState(null);
  const [pendingSelection, setPendingSelection] = useState(null);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [commentText, setCommentText] = useState('');
  
  // Rectangle Selection (التحديد) State
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState(null);
  const [drawCurrent, setDrawCurrent] = useState(null);
  const [drawingPage, setDrawingPage] = useState(null);
  
  // Reactions options
  const REACTIONS = ['😀', '😍', '🤔', '😢', '😡', '👍', '👎', '🔥', '💡'];
  const READING_STATUS = [
    { id: 'unread', icon: '📕', label: 'لم تتم القراءة' },
    { id: 'reading', icon: '📖', label: 'جاري القراءة' },
    { id: 'completed', icon: '📗', label: 'تمت القراءة' }
  ];
  
  // Available Projects (from P category)
  const availableProjects = useMemo(() => {
    const pSubs = alDhafarSystem.P?.subs || {};
    return Object.entries(pSubs).map(([id, info]) => ({
      id, name: info.nameAr, icon: info.icon
    }));
  }, []);
  
  // Refs
  const fileInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const readerContentRef = useRef(null);
  
  // Form State
  const [newRef, setNewRef] = useState({
    type: 'book', title: '', titleEn: '', authors: '', year: new Date().getFullYear(),
    publisher: '', journal: '', volume: '', issue: '', pages: '', doi: '',
    category: 'A1', tags: '', notes: '', cover: null,
    url: '', // v7: حقل الرابط للمراجع الإلكترونية
  });
  
  const [newZettel, setNewZettel] = useState({
    type: 'fleeting', title: '', content: '', tags: '', 
    sourceRef: '', sourcePage: '', sourceHighlightId: null,
    parentId: null, // البطاقة الأم للفرع الجديد (1 → 1a)
    insertAfterId: null, // البطاقة للتعليق عليها (1a → 1a1)
  });
  
  // Quick Note Input State (صندوق التدوين السريع)
  const [quickNoteText, setQuickNoteText] = useState('');
  const [quickNoteExpanded, setQuickNoteExpanded] = useState(true); // مفتوح افتراضياً
  const [quickNoteType, setQuickNoteType] = useState('fleeting');
  const [quickNoteProject, setQuickNoteProject] = useState(''); // ربط بمشروع
  const [quickNoteCategory, setQuickNoteCategory] = useState(''); // ربط بتصنيف
  const [quickNoteHeight, setQuickNoteHeight] = useState(150); // ارتفاع قابل للسحب
  
  // Card Display Settings (إعدادات عرض البطاقات)
  const [cardFontSize, setCardFontSize] = useState(20); // حجم الخط (8-32)
  const [cardColumns, setCardColumns] = useState(3); // عدد الأعمدة: 1 | 3 | 5
  
  // تغيير حجم الخط تلقائياً عند تغيير عدد الأعمدة
  const handleColumnChange = useCallback((cols) => {
    setCardColumns(cols);
    // تحديث حجم الخط الافتراضي حسب عدد الأعمدة
    if (cols === 1) setCardFontSize(24);
    else if (cols === 3) setCardFontSize(20);
    else if (cols === 5) setCardFontSize(16);
  }, []);
  
  // Zettel Edit Mode State (وضع تعديل البطاقات)
  const [editingZettelId, setEditingZettelId] = useState(null);
  const [editingZettelData, setEditingZettelData] = useState({
    title: '',
    content: '',
    type: 'fleeting',
    growth: 'seedling',
    tags: '',
    image: null, // للبطاقات البصرية
    links: [] // روابط لبطاقات أخرى
  });
  
  // Link search state
  const [linkSearchQuery, setLinkSearchQuery] = useState('');
  const [showLinkSearch, setShowLinkSearch] = useState(false);
  
  // Tree View State (حالة العرض الشجري)
  const [treeDraggedZettel, setTreeDraggedZettel] = useState(null);
  const [treeDropTarget, setTreeDropTarget] = useState(null);
  const [treeExpandedNodes, setTreeExpandedNodes] = useState(new Set());
  
  // Toast helper
  const showToast = useCallback((msg) => setToast(msg), []);
  
  // v6: دالة الحفظ التلقائي
  const triggerAutoSave = useCallback(() => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    setAutoSaveStatus('saving');
    autoSaveTimerRef.current = setTimeout(() => {
      setAutoSaveStatus('saved');
      // هنا يمكن إضافة منطق الحفظ الفعلي إلى قاعدة البيانات
    }, 500);
  }, []);
  
  // v6: تحديث إعدادات لون التظليل
  const updateHighlightColorSetting = useCallback((index, field, value) => {
    setHighlightColors(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
    triggerAutoSave();
  }, [triggerAutoSave]);
  
  // v6: تحديث حقل في بيانات المرجع
  const updateRefMetadata = useCallback((refId, field, value) => {
    setReferences(prev => prev.map(ref => 
      ref.id === refId ? { ...ref, [field]: value } : ref
    ));
    if (readerRef?.id === refId) {
      setReaderRef(prev => ({ ...prev, [field]: value }));
    }
    triggerAutoSave();
  }, [readerRef, triggerAutoSave]);
  
  // v6: الحصول على المراجع ذات الصلة بالمؤلف
  const relatedByAuthor = useMemo(() => {
    if (!readerRef?.authors?.length) return [];
    return references.filter(ref => 
      ref.id !== readerRef.id &&
      ref.authors?.some(a => readerRef.authors.includes(a))
    ).slice(0, 5);
  }, [readerRef, references]);
  
  // v6: الحصول على المراجع ذات الصلة بالموضوع
  const relatedByTopic = useMemo(() => {
    if (!readerRef?.category) return [];
    const mainCat = readerRef.category?.charAt(0);
    return references.filter(ref => 
      ref.id !== readerRef.id &&
      ref.category?.charAt(0) === mainCat
    ).slice(0, 5);
  }, [readerRef, references]);
  
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);
  
  // Keyboard shortcuts for reader
  useEffect(() => {
    if (!readerMode) return;
    
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      
      const key = e.key.toLowerCase();
      
      // Tool shortcuts
      if (key === 'h') { setReaderTool('highlight'); return; }
      if (key === 's') { setReaderTool('select'); return; }
      if (key === 'c') { setReaderTool('comment'); return; }
      
      // Color shortcuts (1-9)
      if (/^[1-9]$/.test(key)) {
        const colorIndex = parseInt(key) - 1;
        if (highlightColors[colorIndex]) {
          setHighlightColor(highlightColors[colorIndex].color);
        }
        return;
      }
      
      // Dark mode
      if (key === 'd') { setReaderDarkMode(prev => !prev); return; }
      
      // Sidebars
      if (key === 'b') { setNotesOpen(prev => !prev); return; }
      if (key === 't') { setThumbnailsOpen(prev => !prev); return; }
      
      // Navigation
      if (e.key === 'ArrowLeft') { goToPage(currentPage + 1); return; }
      if (e.key === 'ArrowRight') { goToPage(currentPage - 1); return; }
      
      // Zoom
      if (e.ctrlKey || e.metaKey) {
        if (key === '=' || key === '+') { e.preventDefault(); setReaderZoom(z => Math.min(200, z + 10)); return; }
        if (key === '-') { e.preventDefault(); setReaderZoom(z => Math.max(50, z - 10)); return; }
      }
      
      // Escape
      if (e.key === 'Escape') {
        if (showKeyboardHelp) setShowKeyboardHelp(false);
        else if (showClassifyModal) setShowClassifyModal(false);
        else if (showCommentModal) setShowCommentModal(false);
        else if (selectionPopup) { setSelectionPopup(null); setPendingSelection(null); }
        return;
      }
      
      // Help
      if (key === '?') { setShowKeyboardHelp(true); return; }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [readerMode, currentPage, showKeyboardHelp, showClassifyModal, showCommentModal, selectionPopup]);
  
  // Inbox: highlights not yet converted to zettels
  const inboxItems = useMemo(() => {
    const items = [];
    const convertedHighlightIds = new Set(zettels.filter(z => z.sourceHighlightId).map(z => z.sourceHighlightId));
    
    references.forEach(ref => {
      (ref.highlights || []).forEach(h => {
        if (!convertedHighlightIds.has(h.id)) {
          items.push({
            ...h,
            refId: ref.id,
            refTitle: ref.title,
            refCover: ref.cover,
            refCode: ref.code,
          });
        }
      });
    });
    
    return items.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [references, zettels]);
  
  // ==========================================================================
  // PDF Functions
  // ==========================================================================
  
  // Extract cover from PDF
  const extractPdfCover = useCallback(async (fileData) => {
    try {
      const pdfjsLib = await loadPdfJs();
      const base64Data = fileData.content.split(',')[1];
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
      const page = await pdf.getPage(1);
      const viewport = page.getViewport({ scale: 1 });
      
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const context = canvas.getContext('2d');
      
      await page.render({ canvasContext: context, viewport }).promise;
      return canvas.toDataURL('image/jpeg', 0.8);
    } catch (err) {
      console.error('Error extracting cover:', err);
      return null;
    }
  }, []);
  
  // Load PDF pages for reader
  const loadPdfForReader = useCallback(async () => {
    if (!readerRef?.file?.content) return;
    
    try {
      setPdfLoading(true);
      setPdfPages([]);
      
      const pdfjsLib = await loadPdfJs();
      const base64Data = readerRef.file.content.split(',')[1];
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
      setPdfTotalPages(pdf.numPages);
      
      // Get outline
      try {
        const outline = await pdf.getOutline();
        if (outline) {
          const processOutline = async (items, level = 0) => {
            const result = [];
            for (const item of items) {
              let pageNum = null;
              if (item.dest) {
                try {
                  const dest = typeof item.dest === 'string' 
                    ? await pdf.getDestination(item.dest) 
                    : item.dest;
                  if (dest) {
                    const pageIndex = await pdf.getPageIndex(dest[0]);
                    pageNum = pageIndex + 1;
                  }
                } catch {}
              }
              result.push({ title: item.title, pageNum, level });
              if (item.items?.length) {
                result.push(...await processOutline(item.items, level + 1));
              }
            }
            return result;
          };
          setPdfOutline(await processOutline(outline));
        }
      } catch {}
      
      // Render pages with text layer
      const scale = (readerZoom / 100) * 1.5;
      const renderedPages = [];
      
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });
        
        // Render canvas
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const context = canvas.getContext('2d');
        
        await page.render({ canvasContext: context, viewport }).promise;
        
        // Extract text content for text layer
        let textItems = [];
        try {
          const textContent = await page.getTextContent();
          textItems = textContent.items.map(item => {
            const tx = window.pdfjsLib.Util.transform(viewport.transform, item.transform);
            return {
              str: item.str,
              left: tx[4],
              top: viewport.height - tx[5],
              width: item.width * scale,
              height: item.height * scale,
              fontSize: Math.abs(tx[0]),
              fontFamily: item.fontName || 'sans-serif',
            };
          });
        } catch (e) {
          console.warn('Could not extract text:', e);
        }
        
        renderedPages.push({
          pageNum: i,
          dataUrl: canvas.toDataURL('image/jpeg', 0.85),
          width: viewport.width,
          height: viewport.height,
          textItems
        });
        
        setPdfPages([...renderedPages]);
      }
      
      setPdfLoading(false);
    } catch (err) {
      console.error('PDF load error:', err);
      setPdfLoading(false);
    }
  }, [readerRef, readerZoom]);
  
  // Load PDF when entering reader mode
  useEffect(() => {
    if (readerMode && readerRef?.file) {
      loadPdfForReader();
    }
  }, [readerMode, readerRef?.id]);
  
  // ==========================================================================
  // Filter & Stats
  // ==========================================================================
  
  const filteredRefs = useMemo(() => {
    let result = [...references];
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(r =>
        r.title?.toLowerCase().includes(q) ||
        r.titleEn?.toLowerCase().includes(q) ||
        r.authors?.some(a => a.toLowerCase().includes(q)) ||
        r.code?.toLowerCase().includes(q)
      );
    }
    
    // Handle preference filters
    if (activeFilter === 'flagged') {
      result = result.filter(r => r.flag === 'flagged');
    } else if (activeFilter === 'starred') {
      result = result.filter(r => r.starred);
    } else if (activeFilter === 'liked') {
      result = result.filter(r => r.liked);
    } else if (activeFilter === 'unread') {
      result = result.filter(r => !r.readingStatus || r.readingStatus === 'unread');
    } else if (activeFilter === 'reading') {
      result = result.filter(r => r.readingStatus === 'reading');
    } else if (activeFilter === 'completed') {
      result = result.filter(r => r.readingStatus === 'completed');
    } else if (activeFilter !== 'all') {
      // Type filter
      result = result.filter(r => r.type === activeFilter);
    }
    
    if (activeDhafarCat) {
      result = result.filter(r => 
        activeDhafarCat.length === 1 
          ? r.category?.startsWith(activeDhafarCat)
          : r.category === activeDhafarCat
      );
    }
    
    return result;
  }, [references, searchQuery, activeFilter, activeDhafarCat]);
  
  const filteredZettels = useMemo(() => {
    if (!searchQuery) return zettels;
    const q = searchQuery.toLowerCase();
    return zettels.filter(z =>
      z.title?.toLowerCase().includes(q) ||
      z.content?.toLowerCase().includes(q)
    );
  }, [zettels, searchQuery]);
  
  const stats = useMemo(() => {
    const byType = {};
    const byCat = {};
    let totalHighlights = 0;
    
    references.forEach(r => {
      byType[r.type] = (byType[r.type] || 0) + 1;
      const cat = r.category?.charAt(0);
      if (cat) byCat[cat] = (byCat[cat] || 0) + 1;
      totalHighlights += (r.highlights?.length || 0);
    });
    
    const zettelsByType = {};
    const zettelsByGrowth = {};
    zettels.forEach(z => {
      zettelsByType[z.type] = (zettelsByType[z.type] || 0) + 1;
      zettelsByGrowth[z.growth] = (zettelsByGrowth[z.growth] || 0) + 1;
    });
    
    const orphanZettels = zettels.filter(z => (z.links?.length || 0) === 0 && (z.backlinks?.length || 0) === 0).length;
    
    return { 
      total: references.length, 
      byType, 
      byCat, 
      totalHighlights,
      zettels: zettels.length,
      zettelsByType,
      zettelsByGrowth,
      orphanZettels,
      inbox: inboxItems.length,
    };
  }, [references, zettels, inboxItems]);
  
  // ==========================================================================
  // Handlers
  // ==========================================================================
  
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer?.files;
    if (files?.length) handleFiles(files);
  }, []);
  
  const handleFiles = useCallback(async (files) => {
    for (const file of Array.from(files)) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const fileData = {
          name: file.name,
          type: file.type,
          size: file.size,
          content: e.target.result,
        };
        
        let cover = null;
        if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
          showToast('جاري استخراج الغلاف...');
          cover = await extractPdfCover(fileData);
        } else if (file.type.startsWith('image/')) {
          cover = e.target.result;
        }
        
        const ref = {
          id: generateId(),
          type: getFileType(file.name) === 'PDF' ? 'paper' : 'book',
          title: file.name.replace(/\.[^/.]+$/, ''),
          titleEn: '',
          authors: [],
          year: new Date().getFullYear(),
          category: 'A1',
          code: generateRefCode('A1', references),
          tags: [],
          notes: '',
          generalNotes: '',
          dateAdded: new Date().toISOString().split('T')[0],
          file: fileData,
          cover,
          highlights: [],
          annotations: [],
        };
        
        setReferences(prev => [ref, ...prev]);
        showToast(`تمت إضافة: ${file.name}`);
      };
      reader.readAsDataURL(file);
    }
  }, [references, showToast, extractPdfCover]);
  
  // v7: استخراج معرف الفيديو ومعلومات التضمين
  const extractMediaInfo = useCallback((url) => {
    const urlLower = url.toLowerCase();
    
    // YouTube - use nocookie domain for better privacy/embedding
    const youtubeMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (youtubeMatch) {
      const videoId = youtubeMatch[1];
      return {
        platform: 'youtube',
        videoId,
        // Note: Embeds don't work in sandboxed artifacts
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
        thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        thumbnailFallback: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
        type: 'video',
        // Mark as not supporting embed in artifact sandbox
        supportsEmbed: false,
        fallbackMessage: 'افتح الفيديو في يوتيوب، ثم سجّل ملاحظاتك هنا مع التوقيت'
      };
    }
    
    // Vimeo
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      return {
        platform: 'vimeo',
        videoId: vimeoMatch[1],
        embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?dnt=1`,
        thumbnail: null,
        watchUrl: `https://vimeo.com/${vimeoMatch[1]}`,
        type: 'video',
        supportsEmbed: false,
        fallbackMessage: 'افتح الفيديو في Vimeo، ثم سجّل ملاحظاتك هنا'
      };
    }
    
    // Spotify (track, album, playlist, episode)
    const spotifyMatch = url.match(/spotify\.com\/(track|album|playlist|episode|show)\/([a-zA-Z0-9]+)/);
    if (spotifyMatch) {
      return {
        platform: 'spotify',
        contentType: spotifyMatch[1],
        contentId: spotifyMatch[2],
        embedUrl: `https://open.spotify.com/embed/${spotifyMatch[1]}/${spotifyMatch[2]}?utm_source=generator&theme=0`,
        thumbnail: null,
        watchUrl: url,
        type: ['episode', 'show'].includes(spotifyMatch[1]) ? 'podcast' : 'audio',
        supportsEmbed: false,
        fallbackMessage: 'افتح في Spotify، ثم سجّل ملاحظاتك هنا مع التوقيت'
      };
    }
    
    // SoundCloud - requires API for proper embedding, use fallback
    if (urlLower.includes('soundcloud.com')) {
      return {
        platform: 'soundcloud',
        embedUrl: null, // SoundCloud requires oEmbed API
        thumbnail: null,
        watchUrl: url,
        type: 'audio',
        supportsEmbed: false, // Mark as not supporting direct embed
        fallbackMessage: 'SoundCloud يتطلب فتح الرابط مباشرة'
      };
    }
    
    // TikTok - often blocks embedding
    const tiktokMatch = url.match(/tiktok\.com\/@([^\/]+)\/video\/(\d+)/);
    if (tiktokMatch) {
      return {
        platform: 'tiktok',
        username: tiktokMatch[1],
        videoId: tiktokMatch[2],
        embedUrl: null, // TikTok blocks most embeds
        thumbnail: null,
        watchUrl: url,
        type: 'video',
        supportsEmbed: false,
        fallbackMessage: 'TikTok لا يدعم التضمين، افتح الرابط مباشرة'
      };
    }
    
    // Dailymotion
    const dailymotionMatch = url.match(/dailymotion\.com\/video\/([a-zA-Z0-9]+)/);
    if (dailymotionMatch) {
      return {
        platform: 'dailymotion',
        videoId: dailymotionMatch[1],
        embedUrl: `https://www.dailymotion.com/embed/video/${dailymotionMatch[1]}`,
        thumbnail: `https://www.dailymotion.com/thumbnail/video/${dailymotionMatch[1]}`,
        watchUrl: url,
        type: 'video',
        supportsEmbed: true
      };
    }
    
    // Twitch - requires parent parameter which won't work in artifacts
    const twitchVideoMatch = url.match(/twitch\.tv\/videos\/(\d+)/);
    const twitchClipMatch = url.match(/twitch\.tv\/[^\/]+\/clip\/([a-zA-Z0-9_-]+)/);
    const twitchChannelMatch = url.match(/twitch\.tv\/([a-zA-Z0-9_]+)$/);
    if (twitchVideoMatch || twitchClipMatch || twitchChannelMatch) {
      return {
        platform: 'twitch',
        videoId: twitchVideoMatch?.[1] || twitchClipMatch?.[1] || twitchChannelMatch?.[1],
        embedUrl: null, // Twitch requires whitelisted parent
        thumbnail: null,
        watchUrl: url,
        type: 'video',
        supportsEmbed: false,
        fallbackMessage: 'Twitch يتطلب فتح الرابط مباشرة'
      };
    }
    
    // Twitter/X - doesn't support iframe embedding
    const twitterMatch = url.match(/(?:twitter\.com|x\.com)\/[^\/]+\/status\/(\d+)/);
    if (twitterMatch) {
      return {
        platform: 'twitter',
        tweetId: twitterMatch[1],
        embedUrl: null,
        thumbnail: null,
        watchUrl: url,
        type: 'post',
        supportsEmbed: false,
        fallbackMessage: 'X/Twitter لا يدعم التضمين'
      };
    }
    
    // Apple Podcasts
    const applePodcastMatch = url.match(/podcasts\.apple\.com\/([^\/]+)\/podcast\/([^\/]+)\/id(\d+)/);
    if (applePodcastMatch) {
      return {
        platform: 'apple_podcasts',
        country: applePodcastMatch[1],
        podcastName: applePodcastMatch[2],
        podcastId: applePodcastMatch[3],
        embedUrl: `https://embed.podcasts.apple.com/${applePodcastMatch[1]}/podcast/id${applePodcastMatch[3]}`,
        thumbnail: null,
        watchUrl: url,
        type: 'podcast',
        supportsEmbed: true
      };
    }
    
    // Direct media files - always work with HTML5
    if (/\.(mp4|webm|mov|avi|mkv)(\?|$)/i.test(url)) {
      return {
        platform: 'direct',
        mediaUrl: url,
        watchUrl: url,
        type: 'video',
        isDirectFile: true,
        supportsEmbed: true
      };
    }
    if (/\.(mp3|wav|ogg|m4a|aac|flac|wma)(\?|$)/i.test(url)) {
      return {
        platform: 'direct',
        mediaUrl: url,
        watchUrl: url,
        type: 'audio',
        isDirectFile: true,
        supportsEmbed: true
      };
    }
    
    // Generic - mark as not embeddable
    return {
      platform: 'unknown',
      watchUrl: url,
      type: 'link',
      supportsEmbed: false,
      fallbackMessage: 'هذا المحتوى لا يدعم التضمين'
    };
  }, []);
  
  // v7: جلب الصورة المصغرة من الرابط
  const fetchLinkThumbnail = useCallback(async (url) => {
    try {
      const urlObj = new URL(url);
      const domain = urlObj.hostname;
      
      // 1. محاولة استخراج معلومات الوسائط مباشرة
      const mediaInfo = extractMediaInfo(url);
      if (mediaInfo) {
        // YouTube - لديه صور مصغرة مباشرة
        if (mediaInfo.platform === 'youtube' && mediaInfo.thumbnail) {
          return {
            thumbnail: mediaInfo.thumbnail,
            thumbnailFallback: mediaInfo.thumbnailFallback,
            favicon: 'https://www.youtube.com/favicon.ico',
            title: '',
            description: '',
            mediaInfo
          };
        }
        
        // Dailymotion
        if (mediaInfo.platform === 'dailymotion' && mediaInfo.thumbnail) {
          return {
            thumbnail: mediaInfo.thumbnail,
            favicon: 'https://www.dailymotion.com/favicon.ico',
            title: '',
            description: '',
            mediaInfo
          };
        }
        
        // للمنصات الأخرى، نحتفظ بـ mediaInfo ونجلب الصورة من API
      }
      
      // 2. محاولة جلب من Microlink API (مجاني بحدود)
      try {
        const response = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`);
        if (response.ok) {
          const data = await response.json();
          if (data.status === 'success') {
            const image = data.data?.image?.url || 
                         data.data?.logo?.url || 
                         data.data?.screenshot?.url;
            if (image) {
              return { 
                thumbnail: image, 
                title: data.data?.title || '',
                description: data.data?.description || '',
                favicon: data.data?.logo?.url || `https://www.google.com/s2/favicons?domain=${domain}&sz=64`,
                duration: data.data?.video?.duration || data.data?.audio?.duration || null,
                mediaInfo
              };
            }
          }
        }
      } catch (e) {
        console.log('Microlink failed, trying favicon...');
      }
      
      // 3. Fallback: استخدام Google Favicon API
      const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
      
      return { 
        thumbnail: faviconUrl,
        favicon: faviconUrl,
        title: '',
        description: '',
        mediaInfo
      };
      
    } catch (error) {
      console.error('Error fetching thumbnail:', error);
      return null;
    }
  }, [extractMediaInfo]);
  
  // v7: جلب الصور المصغرة بشكل async بعد إضافة الروابط
  const fetchThumbnailsForRefs = useCallback(async (refIds) => {
    for (const refId of refIds) {
      const ref = references.find(r => r.id === refId);
      if (ref?.url && !ref.cover) {
        const result = await fetchLinkThumbnail(ref.url);
        if (result) {
          setReferences(prev => prev.map(r => 
            r.id === refId 
              ? { 
                  ...r, 
                  cover: result.thumbnail || r.cover,
                  favicon: result.favicon,
                  title: (!r.title || r.title.includes('رابط') || r.title === new URL(r.url).hostname.replace('www.', '')) 
                    ? (result.title || r.title) 
                    : r.title,
                  description: result.description || r.description,
                  mediaInfo: result.mediaInfo, // v7: معلومات التضمين
                  duration: result.duration,
                }
              : r
          ));
        }
      }
    }
  }, [references, fetchLinkThumbnail]);
  
  // v7: معالجة الروابط المتعددة
  const handlePasteLinks = useCallback(async () => {
    if (!linksInput.trim()) {
      showToast('الرجاء إدخال رابط واحد على الأقل');
      return;
    }
    
    // تقسيم الروابط (سطر جديد، فاصلة، أو مسافة)
    const links = linksInput
      .split(/[\n,\s]+/)
      .map(link => link.trim())
      .filter(link => {
        // التحقق من صحة الرابط
        try {
          new URL(link);
          return true;
        } catch {
          // محاولة إضافة https إذا لم يكن موجوداً
          try {
            new URL('https://' + link);
            return true;
          } catch {
            return false;
          }
        }
      })
      .map(link => {
        // إضافة https إذا لم يكن موجوداً
        if (!link.startsWith('http://') && !link.startsWith('https://')) {
          return 'https://' + link;
        }
        return link;
      });
    
    if (links.length === 0) {
      showToast('لم يتم العثور على روابط صالحة');
      return;
    }
    
    // إضافة كل رابط كمرجع جديد
    const newRefs = links.map((link, index) => {
      // محاولة استخراج عنوان من الرابط
      let title = '';
      try {
        const url = new URL(link);
        // استخراج اسم الملف أو اسم الموقع
        const pathname = url.pathname;
        if (pathname && pathname !== '/') {
          // إذا كان الرابط يشير لملف
          const filename = pathname.split('/').pop();
          if (filename) {
            title = decodeURIComponent(filename.replace(/[-_]/g, ' ').replace(/\.[^/.]+$/, ''));
          }
        }
        if (!title) {
          // استخدام اسم الموقع
          title = url.hostname.replace('www.', '');
        }
      } catch {
        title = link.substring(0, 50);
      }
      
      // v7: تحديد نوع المرجع والمنصة تلقائياً
      const { type, platform, platformIcon } = detectLinkType(link);
      
      // تحديد التصنيف المناسب حسب النوع
      let category = 'A1'; // افتراضي
      let tags = [];
      
      // إضافة وسم المنصة إذا وُجدت
      if (platform) {
        tags.push(platform);
      }
      
      // وسوم إضافية حسب النوع
      switch (type) {
        case 'video':
          tags.push('فيديو');
          break;
        case 'audio':
          tags.push('صوتي');
          break;
        case 'podcast':
          tags.push('بودكاست');
          break;
        case 'post':
          tags.push('منشور');
          break;
        case 'course':
          tags.push('دورة');
          break;
        case 'paper':
          tags.push('بحث');
          break;
        case 'article':
          tags.push('مقالة');
          break;
        default:
          tags.push('رابط');
      }
      
      // استخراج DOI إذا وجد
      let doi = '';
      const doiMatch = link.match(/10\.\d{4,}\/[^\s]+/);
      if (doiMatch) {
        doi = doiMatch[0];
      }
      
      return {
        id: generateId(),
        type,
        title: title || `رابط ${index + 1}`,
        titleEn: '',
        authors: [],
        year: new Date().getFullYear(),
        category,
        code: generateRefCode(category, [...references, ...links.slice(0, index).map(() => ({ category }))]),
        tags,
        notes: '',
        generalNotes: '',
        dateAdded: new Date().toISOString().split('T')[0],
        file: null,
        cover: null,
        favicon: null,
        highlights: [],
        annotations: [],
        url: link,
        doi,
        platform, // v7: حفظ اسم المنصة
        platformIcon, // v7: حفظ أيقونة المنصة
        flag: 'none',
        liked: false,
        starred: false,
        reaction: null,
        readingStatus: 'unread',
        linkedProjects: [],
      };
    });
    
    // إحصائيات الروابط المضافة
    const typeStats = {};
    newRefs.forEach(r => {
      typeStats[r.type] = (typeStats[r.type] || 0) + 1;
    });
    const statsText = Object.entries(typeStats)
      .map(([type, count]) => `${refTypes[type]?.icon || '🔗'} ${count}`)
      .join(' | ');
    
    // إضافة المراجع أولاً
    setReferences(prev => [...newRefs, ...prev]);
    setLinksInput('');
    setShowLinksModal(false);
    showToast(`تمت إضافة: ${statsText} - جاري جلب الصور...`);
    
    // جلب الصور المصغرة بشكل async في الخلفية
    const refIds = newRefs.map(r => r.id);
    setTimeout(() => {
      fetchThumbnailsForRefs(refIds);
    }, 100);
    
  }, [linksInput, references, showToast, fetchThumbnailsForRefs]);
  
  const handleAddRef = useCallback(() => {
    const ref = {
      id: generateId(),
      ...newRef,
      authors: newRef.authors.split(',').map(a => a.trim()).filter(Boolean),
      tags: newRef.tags.split(',').map(t => t.trim()).filter(Boolean),
      code: generateRefCode(newRef.category, references),
      dateAdded: new Date().toISOString().split('T')[0],
      file: null,
      highlights: [],
      annotations: [],
    };
    setReferences(prev => [ref, ...prev]);
    setShowAddModal(false);
    setNewRef({
      type: 'book', title: '', titleEn: '', authors: '', year: new Date().getFullYear(),
      publisher: '', journal: '', volume: '', issue: '', pages: '', doi: '',
      category: 'A1', tags: '', notes: '', cover: null,
      url: '', // v7
    });
    showToast('تمت إضافة المرجع ✓');
  }, [newRef, references, showToast]);
  
  const handleAddZettel = useCallback(() => {
    // توليد ترقيم Folgezettel بناءً على البطاقة الأم أو البطاقة التي نريد التعليق عليها
    const newZettelId = generateFolgezettelId(
      zettels,
      newZettel.parentId || null,
      newZettel.insertAfterId || null
    );
    
    const zettel = {
      id: generateId(),
      zettelId: newZettelId,
      type: newZettel.type,
      title: newZettel.title,
      content: newZettel.content,
      tags: newZettel.tags.split(',').map(t => t.trim()).filter(Boolean),
      sourceRef: newZettel.sourceRef,
      sourcePage: newZettel.sourcePage,
      sourceHighlightId: newZettel.sourceHighlightId,
      links: [],
      backlinks: [],
      growth: 'seedling',
      parent: newZettel.parentId || getParentZettelId(newZettelId),
      created: new Date().toISOString(),
      modified: new Date().toISOString(),
      linkedProjects: [],
      visits: 0,
      color: null,
    };
    
    // تحديث الروابط العكسية للأم إذا وجدت
    if (zettel.parent) {
      setZettels(prev => prev.map(z => 
        z.zettelId === zettel.parent 
          ? { ...z, links: [...(z.links || []), newZettelId] }
          : z
      ));
    }
    
    setZettels(prev => [zettel, ...prev]);
    setShowZettelModal(false);
    setNewZettel({ 
      type: 'fleeting', 
      title: '', 
      content: '', 
      tags: '', 
      sourceRef: '', 
      sourcePage: '', 
      sourceHighlightId: null,
      parentId: null,
      insertAfterId: null
    });
    showToast(`تمت إضافة البطاقة ${newZettelId} ✓`);
  }, [newZettel, zettels, showToast]);
  
  // Quick Note Handler (حفظ التدوينة السريعة)
  const handleQuickNoteSave = useCallback(() => {
    if (!quickNoteText.trim()) return;
    
    // استخراج العنوان من أول سطر أو أول 50 حرف
    const lines = quickNoteText.trim().split('\n');
    const firstLine = lines[0].trim();
    const title = firstLine.length > 50 ? firstLine.slice(0, 50) + '...' : firstLine;
    const content = lines.length > 1 ? lines.slice(1).join('\n').trim() : quickNoteText.trim();
    
    // توليد ترقيم Folgezettel جديد (بطاقة رئيسية جديدة)
    const newZettelId = generateFolgezettelId(zettels, null, null);
    
    const zettel = {
      id: generateId(),
      zettelId: newZettelId,
      type: quickNoteType,
      title: title,
      content: content,
      tags: [],
      sourceRef: '',
      sourcePage: '',
      sourceHighlightId: null,
      links: [],
      backlinks: [],
      growth: 'seedling',
      parent: null,
      created: new Date().toISOString(),
      modified: new Date().toISOString(),
      linkedProjects: quickNoteProject ? [quickNoteProject] : [],
      category: quickNoteCategory || null,
      visits: 0,
      color: null,
    };
    
    setZettels(prev => [zettel, ...prev]);
    setQuickNoteText('');
    // لا نغلق الصندوق - نبقيه مفتوحاً للتدوين المستمر
    setQuickNoteProject('');
    setQuickNoteCategory('');
    showToast(`💡 تم حفظ التدوينة السريعة ${newZettelId} ✓`);
  }, [quickNoteText, quickNoteType, quickNoteProject, quickNoteCategory, zettels, showToast]);
  
  // Start Editing Zettel (بدء تعديل البطاقة)
  const startEditingZettel = useCallback((zettel) => {
    setEditingZettelId(zettel.id);
    
    // للبطاقات البصرية: فصل الصورة عن المحتوى
    let content = zettel.content || '';
    let image = zettel.image || null;
    
    // إذا كان المحتوى يحتوي على صورة markdown، استخرجها
    if (content.includes('![') && content.includes('](data:image')) {
      const imgMatch = content.match(/!\[.*?\]\((data:image[^)]+)\)/);
      if (imgMatch) {
        image = imgMatch[1];
        // إزالة الصورة من المحتوى
        content = content.replace(/!\[.*?\]\(data:image[^)]+\)\n*/g, '').trim();
      }
    }
    
    setEditingZettelData({
      title: zettel.title || '',
      content: content,
      type: zettel.type || 'fleeting',
      growth: zettel.growth || 'seedling',
      tags: (zettel.tags || []).join(', '),
      image: image,
      links: zettel.links || []
    });
    setLinkSearchQuery('');
    setShowLinkSearch(false);
  }, []);
  
  // Cancel Editing Zettel (إلغاء التعديل)
  const cancelEditingZettel = useCallback(() => {
    setEditingZettelId(null);
    setEditingZettelData({
      title: '',
      content: '',
      type: 'fleeting',
      growth: 'seedling',
      tags: '',
      image: null,
      links: []
    });
    setLinkSearchQuery('');
    setShowLinkSearch(false);
  }, []);
  
  // Save Edited Zettel (حفظ التعديلات)
  const saveEditedZettel = useCallback(() => {
    if (!editingZettelId) return;
    
    // البحث عن البطاقة الحالية للحصول على الروابط القديمة
    const currentZettel = zettels.find(z => z.id === editingZettelId);
    const oldLinks = currentZettel?.links || [];
    const newLinks = editingZettelData.links || [];
    
    // تحديد الروابط المضافة والمحذوفة
    const addedLinks = newLinks.filter(l => !oldLinks.includes(l));
    const removedLinks = oldLinks.filter(l => !newLinks.includes(l));
    
    setZettels(prev => {
      let updated = prev.map(z => {
        // تحديث البطاقة المعدلة
        if (z.id === editingZettelId) {
          return {
            ...z,
            title: editingZettelData.title,
            content: editingZettelData.content,
            type: editingZettelData.type,
            growth: editingZettelData.growth,
            tags: editingZettelData.tags.split(',').map(t => t.trim()).filter(Boolean),
            image: editingZettelData.image,
            links: newLinks,
            modified: new Date().toISOString()
          };
        }
        
        // إضافة backlink للبطاقات المرتبطة الجديدة
        if (addedLinks.includes(z.zettelId)) {
          const currentBacklinks = z.backlinks || [];
          if (!currentBacklinks.includes(currentZettel?.zettelId)) {
            return {
              ...z,
              backlinks: [...currentBacklinks, currentZettel?.zettelId]
            };
          }
        }
        
        // إزالة backlink من البطاقات التي تم فك ارتباطها
        if (removedLinks.includes(z.zettelId)) {
          return {
            ...z,
            backlinks: (z.backlinks || []).filter(bl => bl !== currentZettel?.zettelId)
          };
        }
        
        return z;
      });
      
      return updated;
    });
    
    // تحديث البطاقة المحددة أيضاً إذا كانت نفسها
    if (selectedZettel?.id === editingZettelId) {
      setSelectedZettel(prev => ({
        ...prev,
        title: editingZettelData.title,
        content: editingZettelData.content,
        type: editingZettelData.type,
        growth: editingZettelData.growth,
        tags: editingZettelData.tags.split(',').map(t => t.trim()).filter(Boolean),
        image: editingZettelData.image,
        links: newLinks,
        modified: new Date().toISOString()
      }));
    }
    
    cancelEditingZettel();
    showToast('✅ تم حفظ التعديلات');
  }, [editingZettelId, editingZettelData, selectedZettel, zettels, cancelEditingZettel, showToast]);
  
  // Delete Zettel (حذف البطاقة)
  const deleteZettel = useCallback((zettelId) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه البطاقة؟')) return;
    
    setZettels(prev => prev.filter(z => z.id !== zettelId));
    if (selectedZettel?.id === zettelId) {
      setSelectedZettel(null);
    }
    cancelEditingZettel();
    showToast('🗑️ تم حذف البطاقة');
  }, [selectedZettel, cancelEditingZettel, showToast]);
  
  // Copy Zettel to Clipboard (نسخ البطاقة)
  const copyZettelToClipboard = useCallback((zettel) => {
    const text = `【${zettel.zettelId}】${zettel.title}\n\n${zettel.content}\n\nالوسوم: ${(zettel.tags || []).join(', ')}\nالنوع: ${noteTypes[zettel.type]?.nameAr || zettel.type}`;
    navigator.clipboard.writeText(text);
    showToast('📋 تم نسخ البطاقة');
  }, [showToast]);
  
  // Duplicate Zettel (نسخ مكررة من البطاقة)
  const duplicateZettel = useCallback((zettel) => {
    const newZettelId = generateFolgezettelId(zettels, null, null);
    const newZettel = {
      ...zettel,
      id: generateId(),
      zettelId: newZettelId,
      title: `${zettel.title} (نسخة)`,
      created: new Date().toISOString(),
      modified: new Date().toISOString(),
      links: [],
      backlinks: [],
      visits: 0,
    };
    setZettels(prev => [newZettel, ...prev]);
    showToast(`📄 تم إنشاء نسخة ${newZettelId}`);
  }, [zettels, showToast]);
  
  // Track Zettel Visit (تسجيل الزيارة)
  const trackZettelVisit = useCallback((zettelId) => {
    setZettels(prev => prev.map(z => 
      z.id === zettelId ? { ...z, visits: (z.visits || 0) + 1 } : z
    ));
  }, []);
  
  // ==========================================================================
  // Phase 8: Serendipity Discovery
  // ==========================================================================
  
  const discoverRandomZettel = useCallback(() => {
    const available = zettels.filter(z => z.id !== selectedZettel?.id);
    if (available.length === 0) return;
    const random = available[Math.floor(Math.random() * available.length)];
    setRandomZettel(random);
    setSerendipityHistory(prev => [...prev.slice(-9), random.id]);
    trackZettelVisit(random.id);
  }, [zettels, selectedZettel, trackZettelVisit]);

  const linkTwoZettels = useCallback((sourceId, targetZettelId) => {
    setZettels(prev => {
      const sourceZettel = prev.find(z => z.id === sourceId);
      const targetZettel = prev.find(z => z.zettelId === targetZettelId);
      if (!sourceZettel || !targetZettel) return prev;
      
      return prev.map(z => {
        if (z.id === sourceId) {
          const currentLinks = z.links || [];
          if (currentLinks.includes(targetZettelId)) return z;
          return { ...z, links: [...currentLinks, targetZettelId], modified: new Date().toISOString() };
        }
        if (z.zettelId === targetZettelId) {
          const currentBacklinks = z.backlinks || [];
          if (currentBacklinks.includes(sourceZettel.zettelId)) return z;
          return { ...z, backlinks: [...currentBacklinks, sourceZettel.zettelId] };
        }
        return z;
      });
    });
    showToast('🔗 تم إنشاء الرابط');
  }, [showToast]);

  // ==========================================================================
  // Phase 8: Smart Link Suggestions
  // ==========================================================================
  
  const getSuggestedLinks = useCallback((zettel, maxSuggestions = 5) => {
    if (!zettel || zettels.length < 2) return [];
    
    const existingLinks = new Set([zettel.zettelId, ...(zettel.links || []), ...(zettel.backlinks || [])]);
    const candidates = zettels.filter(z => !existingLinks.has(z.zettelId));
    
    const scored = candidates.map(candidate => ({
      zettel: candidate,
      similarity: calculateZettelSimilarity(zettel, candidate),
      sharedTags: (zettel.tags || []).filter(t => (candidate.tags || []).map(tag => tag.toLowerCase()).includes(t.toLowerCase()))
    }));
    
    return scored.filter(s => s.similarity > 10).sort((a, b) => b.similarity - a.similarity).slice(0, maxSuggestions);
  }, [zettels]);

  // ==========================================================================
  // Phase 8: Orphan Notes & Thinking Trail
  // ==========================================================================
  
  const orphanZettelsList = useMemo(() => {
    return zettels.filter(z => (!z.links || z.links.length === 0) && (!z.backlinks || z.backlinks.length === 0));
  }, [zettels]);

  const getBestLinkSuggestionForOrphan = useCallback((orphan) => {
    const suggestions = getSuggestedLinks(orphan, 1);
    return suggestions.length > 0 ? suggestions[0] : null;
  }, [getSuggestedLinks]);

  const currentThinkingTrail = useMemo(() => {
    if (!trailZettel) return { nodes: [], edges: [], depth: 0 };
    return buildThinkingTrail(trailZettel, zettels, trailDirection, 4);
  }, [trailZettel, zettels, trailDirection]);

  // دالة إغلاق مسار التفكير - تنظف كل الstates المرتبطة
  const closeThinkingTrail = useCallback(() => {
    setShowThinkingTrail(false);
    setTrailZettel(null);
  }, []);
  
  // ==========================================================================
  // Phase 9: Analytics - تحليلات Zettelkasten
  // ==========================================================================
  
  const zettelAnalytics = useMemo(() => {
    const now = new Date();
    const oneWeekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    
    // البطاقات حسب الأسبوع (آخر 8 أسابيع)
    const weeklyData = [];
    for (let i = 7; i >= 0; i--) {
      const weekStart = new Date(now - (i + 1) * 7 * 24 * 60 * 60 * 1000);
      const weekEnd = new Date(now - i * 7 * 24 * 60 * 60 * 1000);
      const count = zettels.filter(z => {
        const created = new Date(z.created);
        return created >= weekStart && created < weekEnd;
      }).length;
      weeklyData.push(count);
    }
    
    // إحصائيات عامة
    const thisWeekCount = zettels.filter(z => new Date(z.created) >= oneWeekAgo).length;
    const lastWeekCount = zettels.filter(z => {
      const created = new Date(z.created);
      const twoWeeksAgo = new Date(now - 14 * 24 * 60 * 60 * 1000);
      return created >= twoWeeksAgo && created < oneWeekAgo;
    }).length;
    
    const thisMonthCount = zettels.filter(z => new Date(z.created) >= oneMonthAgo).length;
    
    // متوسط الروابط لكل بطاقة
    const avgLinks = zettels.length > 0 
      ? (zettels.reduce((sum, z) => sum + (z.links?.length || 0), 0) / zettels.length).toFixed(1)
      : 0;
    
    // أكثر البطاقات زيارة
    const mostVisited = [...zettels].sort((a, b) => (b.visits || 0) - (a.visits || 0)).slice(0, 5);
    
    // أكثر البطاقات ربطاً
    const mostLinked = [...zettels].sort((a, b) => 
      ((b.links?.length || 0) + (b.backlinks?.length || 0)) - ((a.links?.length || 0) + (a.backlinks?.length || 0))
    ).slice(0, 5);
    
    // نسبة النمو
    const weeklyGrowth = lastWeekCount > 0 ? Math.round(((thisWeekCount - lastWeekCount) / lastWeekCount) * 100) : 0;
    
    return {
      total: zettels.length,
      thisWeek: thisWeekCount,
      thisMonth: thisMonthCount,
      weeklyGrowth,
      avgLinks,
      weeklyData,
      mostVisited,
      mostLinked,
      totalLinks: zettels.reduce((sum, z) => sum + (z.links?.length || 0), 0),
      byType: Object.entries(noteTypes).map(([type, config]) => ({
        type,
        ...config,
        count: zettels.filter(z => z.type === type).length
      })),
      byGrowth: Object.entries(growthStates).map(([stage, config]) => ({
        stage,
        ...config,
        count: zettels.filter(z => z.growth === stage).length
      }))
    };
  }, [zettels]);
  
  // ==========================================================================
  // Phase 9: Spaced Repetition - المراجعة المتباعدة
  // ==========================================================================
  
  const reviewQueue = useMemo(() => {
    const now = new Date();
    
    return zettels.map(z => {
      const lastReview = z.lastReview ? new Date(z.lastReview) : new Date(z.created);
      const reviewInterval = z.reviewInterval || 7; // أيام
      const nextReview = new Date(lastReview.getTime() + reviewInterval * 24 * 60 * 60 * 1000);
      const daysUntilReview = Math.ceil((nextReview - now) / (24 * 60 * 60 * 1000));
      
      let status;
      if (daysUntilReview < 0) status = 'overdue';
      else if (daysUntilReview === 0) status = 'due-today';
      else status = 'upcoming';
      
      return {
        ...z,
        nextReview,
        daysUntilReview,
        status,
        reviewInterval
      };
    })
    .filter(z => z.daysUntilReview <= 3) // عرض القادمة خلال 3 أيام
    .sort((a, b) => a.daysUntilReview - b.daysUntilReview);
  }, [zettels]);
  
  const handleReview = useCallback((zettelId, quality) => {
    // quality: 'again' = 0, 'hard' = 1, 'good' = 2, 'easy' = 3
    const intervals = { again: 1, hard: 3, good: 7, easy: 14 };
    const multipliers = { again: 0.5, hard: 0.8, good: 1.5, easy: 2.5 };
    
    setZettels(prev => prev.map(z => {
      if (z.id !== zettelId) return z;
      
      const currentInterval = z.reviewInterval || 7;
      const newInterval = Math.max(1, Math.round(currentInterval * multipliers[quality]));
      
      return {
        ...z,
        lastReview: new Date().toISOString(),
        reviewInterval: quality === 'again' ? intervals[quality] : newInterval,
        reviewCount: (z.reviewCount || 0) + 1
      };
    }));
    
    showToast(`✅ تمت المراجعة - المراجعة القادمة بعد ${intervals[quality]} أيام`);
  }, [showToast]);
  
  // ==========================================================================
  // Phase 9: Templates - قوالب البطاقات
  // ==========================================================================
  
  // ==========================================================================
  // Phase 9: Templates Management - إدارة القوالب
  // ==========================================================================
  
  // دمج القوالب الافتراضية مع القوالب المخصصة
  const allTemplates = useMemo(() => {
    return [...DEFAULT_TEMPLATES, ...customTemplates];
  }, [customTemplates]);
  
  // حفظ القوالب المخصصة
  useEffect(() => {
    localStorage.setItem('scientificLibrary_customTemplates', JSON.stringify(customTemplates));
  }, [customTemplates]);
  
  // إضافة قالب جديد
  const addCustomTemplate = useCallback((templateData) => {
    const newTemplate = {
      id: `custom-${Date.now()}`,
      icon: templateData.icon || '📄',
      name: templateData.name,
      nameEn: templateData.nameEn || templateData.name,
      type: templateData.type,
      isDefault: false,
      template: {
        title: templateData.template.title,
        content: templateData.template.content,
        tags: templateData.template.tags || []
      }
    };
    
    setCustomTemplates(prev => [...prev, newTemplate]);
    showToast(`✅ تم إضافة قالب "${templateData.name}"`);
    setNewTemplateData({ icon: '📄', name: '', nameEn: '', type: 'fleeting', template: { title: '', content: '', tags: [] } });
  }, [showToast]);
  
  // تعديل قالب مخصص
  const updateCustomTemplate = useCallback((templateId, updates) => {
    setCustomTemplates(prev => prev.map(t => 
      t.id === templateId ? { ...t, ...updates } : t
    ));
    showToast('✅ تم تحديث القالب');
    setEditingTemplate(null);
  }, [showToast]);
  
  // حذف قالب مخصص
  const deleteCustomTemplate = useCallback((templateId) => {
    setCustomTemplates(prev => prev.filter(t => t.id !== templateId));
    showToast('🗑️ تم حذف القالب');
  }, [showToast]);
  
  // تطبيق قالب لإنشاء بطاقة جديدة
  const applyTemplate = useCallback((template) => {
    const newZettelIdNum = generateFolgezettelId(zettels, null, null);
    
    const newZettel = {
      id: generateId(),
      zettelId: newZettelIdNum,
      type: template.type,
      title: template.template.title,
      content: template.template.content,
      tags: [...(template.template.tags || [])],
      links: [],
      backlinks: [],
      growth: 'seedling',
      sourceRef: '',
      visits: 0,
      created: new Date().toISOString(),
      modified: new Date().toISOString()
    };
    
    setZettels(prev => [...prev, newZettel]);
    setQuickNoteExpanded(false);
    
    // فتح البطاقة للتعديل مباشرة
    setTimeout(() => {
      startEditingZettel(newZettel);
    }, 100);
    
    showToast(`✅ تم إنشاء بطاقة من قالب "${template.name}"`);
  }, [zettels, showToast, startEditingZettel]);
  
  // ==========================================================================
  // Phase 9: Tag Management - إدارة الوسوم
  // ==========================================================================
  
  const allTags = useMemo(() => {
    const tagMap = new Map();
    
    zettels.forEach(z => {
      (z.tags || []).forEach(tag => {
        const normalizedTag = tag.toLowerCase().trim();
        if (tagMap.has(normalizedTag)) {
          tagMap.get(normalizedTag).count++;
          tagMap.get(normalizedTag).zettels.push(z.id);
        } else {
          tagMap.set(normalizedTag, { 
            tag: tag, 
            count: 1, 
            zettels: [z.id] 
          });
        }
      });
    });
    
    return Array.from(tagMap.values()).sort((a, b) => b.count - a.count);
  }, [zettels]);
  
  const mergeTags = useCallback((tagsToMerge, newTagName) => {
    if (tagsToMerge.length < 2 || !newTagName.trim()) return;
    
    const normalizedTags = tagsToMerge.map(t => t.toLowerCase());
    
    setZettels(prev => prev.map(z => {
      const currentTags = z.tags || [];
      const hasAnyTag = currentTags.some(t => normalizedTags.includes(t.toLowerCase()));
      
      if (!hasAnyTag) return z;
      
      // إزالة الوسوم القديمة وإضافة الجديد
      const filteredTags = currentTags.filter(t => !normalizedTags.includes(t.toLowerCase()));
      if (!filteredTags.includes(newTagName)) {
        filteredTags.push(newTagName);
      }
      
      return { ...z, tags: filteredTags, modified: new Date().toISOString() };
    }));
    
    setSelectedTagsForMerge([]);
    setTagRenameInput('');
    showToast(`✅ تم دمج ${tagsToMerge.length} وسوم في "${newTagName}"`);
  }, [showToast]);
  
  const renameTag = useCallback((oldTag, newTag) => {
    if (!oldTag || !newTag.trim() || oldTag.toLowerCase() === newTag.toLowerCase()) return;
    
    setZettels(prev => prev.map(z => {
      const currentTags = z.tags || [];
      const tagIndex = currentTags.findIndex(t => t.toLowerCase() === oldTag.toLowerCase());
      
      if (tagIndex === -1) return z;
      
      const newTags = [...currentTags];
      newTags[tagIndex] = newTag;
      
      return { ...z, tags: newTags, modified: new Date().toISOString() };
    }));
    
    showToast(`✅ تم تغيير "${oldTag}" إلى "${newTag}"`);
  }, [showToast]);
  
  const deleteTag = useCallback((tagToDelete) => {
    setZettels(prev => prev.map(z => {
      const currentTags = z.tags || [];
      const filteredTags = currentTags.filter(t => t.toLowerCase() !== tagToDelete.toLowerCase());
      
      if (filteredTags.length === currentTags.length) return z;
      
      return { ...z, tags: filteredTags, modified: new Date().toISOString() };
    }));
    
    showToast(`🗑️ تم حذف الوسم "${tagToDelete}"`);
  }, [showToast]);
  
  // ==========================================================================
  // Phase 10: Advanced Search - البحث المتقدم
  // ==========================================================================
  
  const advancedFilteredZettels = useMemo(() => {
    let filtered = [...zettels];
    
    if (advancedFilters.type) {
      filtered = filtered.filter(z => z.type === advancedFilters.type);
    }
    if (advancedFilters.growth) {
      filtered = filtered.filter(z => z.growth === advancedFilters.growth);
    }
    if (advancedFilters.tag) {
      filtered = filtered.filter(z => 
        (z.tags || []).some(t => t.toLowerCase().includes(advancedFilters.tag.toLowerCase()))
      );
    }
    if (advancedFilters.dateFrom) {
      filtered = filtered.filter(z => new Date(z.created) >= new Date(advancedFilters.dateFrom));
    }
    if (advancedFilters.dateTo) {
      const toDate = new Date(advancedFilters.dateTo);
      toDate.setHours(23, 59, 59);
      filtered = filtered.filter(z => new Date(z.created) <= toDate);
    }
    if (advancedFilters.sourceRef) {
      filtered = filtered.filter(z => 
        z.sourceRef && z.sourceRef.toLowerCase().includes(advancedFilters.sourceRef.toLowerCase())
      );
    }
    if (advancedFilters.hasLinks === 'with') {
      filtered = filtered.filter(z => (z.links?.length > 0) || (z.backlinks?.length > 0));
    } else if (advancedFilters.hasLinks === 'without') {
      filtered = filtered.filter(z => (!z.links || z.links.length === 0) && (!z.backlinks || z.backlinks.length === 0));
    }
    
    return filtered;
  }, [zettels, advancedFilters]);
  
  const activeFiltersCount = useMemo(() => {
    return Object.values(advancedFilters).filter(v => v !== '').length;
  }, [advancedFilters]);
  
  const clearAdvancedFilters = useCallback(() => {
    setAdvancedFilters({ type: '', growth: '', tag: '', dateFrom: '', dateTo: '', sourceRef: '', hasLinks: '' });
  }, []);
  
  // ==========================================================================
  // Phase 10: Auto-link to Sources - ربط تلقائي بالمصادر
  // ==========================================================================
  
  const findRelatedBySource = useCallback((sourceRefId) => {
    if (!sourceRefId) return [];
    return zettels.filter(z => z.sourceRef === sourceRefId);
  }, [zettels]);
  
  // ==========================================================================
  // Phase 10: Export Functions - التصدير المتقدم
  // ==========================================================================
  
  const exportToMarkdown = useCallback((zettelsToExport) => {
    const md = zettelsToExport.map(z => {
      let content = `# ${z.title}\n\n`;
      if (exportSettings.includeMetadata) {
        content += `> 📌 **${z.zettelId}** | ${noteTypes[z.type]?.icon || ''} ${noteTypes[z.type]?.label || z.type} | ${growthStates[z.growth]?.icon || ''} ${growthStates[z.growth]?.label || z.growth}\n`;
        content += `> 📅 ${new Date(z.created).toLocaleDateString('ar-SA')}\n\n`;
      }
      content += `${z.content || ''}\n\n`;
      if (exportSettings.includeTags && z.tags?.length > 0) {
        content += `**الوسوم:** ${z.tags.map(t => '#' + t).join(' ')}\n\n`;
      }
      if (exportSettings.includeSourceRef && z.sourceRef) {
        const src = references.find(r => r.id === z.sourceRef);
        content += `**المصدر:** ${src?.title || z.sourceRef}\n\n`;
      }
      if (exportSettings.includeLinks && z.links?.length > 0) {
        content += `**روابط:** ${z.links.map(l => '[[' + l + ']]').join(', ')}\n\n`;
      }
      if (exportSettings.includeBacklinks && z.backlinks?.length > 0) {
        content += `**روابط واردة:** ${z.backlinks.map(l => '[[' + l + ']]').join(', ')}\n\n`;
      }
      return content + '---\n\n';
    }).join('');
    
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `zettelkasten-${new Date().toISOString().split('T')[0]}.md`;
    a.click();
    showToast(`✅ تم تصدير ${zettelsToExport.length} بطاقة إلى Markdown`);
  }, [exportSettings, references, showToast]);
  
  const exportToJSON = useCallback((zettelsToExport) => {
    const data = { exportDate: new Date().toISOString(), count: zettelsToExport.length, cards: zettelsToExport };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `zettelkasten-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    showToast(`✅ تم تصدير ${zettelsToExport.length} بطاقة إلى JSON`);
  }, [showToast]);
  
  const exportToHTML = useCallback((zettelsToExport) => {
    const html = `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <title>Zettelkasten Export</title>
  <style>
    body { font-family: 'Segoe UI', sans-serif; background: #1a1a2e; color: #e4e4e7; padding: 40px; line-height: 1.8; max-width: 900px; margin: 0 auto; }
    h1 { color: #8ab4f8; border-bottom: 2px solid #8ab4f8; padding-bottom: 16px; }
    .card { background: #16213e; border-radius: 12px; padding: 24px; margin-bottom: 24px; border-right: 4px solid #8ab4f8; }
    .meta { font-size: 12px; color: #9ca3af; margin-bottom: 12px; }
    .title { font-size: 18px; font-weight: 600; color: #f4f4f5; margin-bottom: 12px; }
    .content { color: #d4d4d8; white-space: pre-wrap; }
    .tags { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 12px; }
    .tag { background: rgba(138,180,248,0.15); color: #8ab4f8; padding: 3px 10px; border-radius: 12px; font-size: 11px; }
  </style>
</head>
<body>
  <h1>📚 Zettelkasten - ${zettelsToExport.length} بطاقة</h1>
  ${zettelsToExport.map(z => `
  <div class="card">
    <div class="meta">${z.zettelId} | ${noteTypes[z.type]?.icon || ''} ${noteTypes[z.type]?.label || ''} | ${new Date(z.created).toLocaleDateString('ar-SA')}</div>
    <div class="title">${z.title}</div>
    <div class="content">${z.content || ''}</div>
    ${z.tags?.length ? `<div class="tags">${z.tags.map(t => '<span class="tag">#' + t + '</span>').join('')}</div>` : ''}
  </div>`).join('')}
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `zettelkasten-${new Date().toISOString().split('T')[0]}.html`;
    a.click();
    showToast(`✅ تم تصدير ${zettelsToExport.length} بطاقة إلى HTML`);
  }, [showToast]);
  
  const exportToCSV = useCallback((zettelsToExport) => {
    const headers = ['zettelId','title','type','growth','content','tags','links','backlinks','created'];
    const rows = zettelsToExport.map(z => [
      z.zettelId,
      '"' + (z.title || '').replace(/"/g, '""') + '"',
      z.type,
      z.growth,
      '"' + (z.content || '').replace(/"/g, '""').replace(/\n/g, ' ') + '"',
      '"' + (z.tags || []).join(';') + '"',
      '"' + (z.links || []).join(';') + '"',
      '"' + (z.backlinks || []).join(';') + '"',
      z.created
    ].join(','));
    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `zettelkasten-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showToast(`✅ تم تصدير ${zettelsToExport.length} بطاقة إلى CSV`);
  }, [showToast]);
  
  // ==========================================================================
  // Phase 10: Markdown Editor Toolbar
  // ==========================================================================
  
  const insertMarkdown = useCallback((textareaId, before, after = '', placeholder = '') => {
    const ta = document.getElementById(textareaId);
    if (!ta) return;
    const start = ta.selectionStart, end = ta.selectionEnd;
    const selected = ta.value.substring(start, end) || placeholder;
    const newVal = ta.value.substring(0, start) + before + selected + after + ta.value.substring(end);
    
    if (textareaId === 'quick-note-textarea') setQuickNoteText(newVal);
    else if (textareaId === 'zettel-content-edit') setEditingZettelData(prev => ({ ...prev, content: newVal }));
    
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(start + before.length, start + before.length + selected.length);
    }, 0);
  }, []);
  
  // Link Zettel to Projects (ربط بالمشاريع)
  const linkZettelToProjects = useCallback((zettelId, projectIds) => {
    setZettels(prev => prev.map(z => 
      z.id === zettelId ? { ...z, linkedProjects: projectIds, modified: new Date().toISOString() } : z
    ));
    showToast('✅ تم ربط البطاقة بالمشاريع');
    setShowZettelProjectModal(false);
    setZettelForProject(null);
  }, [showToast]);
  
  // Multi-Select Toggle (تبديل التحديد)
  const toggleZettelSelection = useCallback((zettelId) => {
    setSelectedZettelIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(zettelId)) {
        newSet.delete(zettelId);
      } else {
        newSet.add(zettelId);
      }
      return newSet;
    });
  }, []);
  
  // Select All Zettels (تحديد الكل)
  const selectAllZettels = useCallback(() => {
    setSelectedZettelIds(new Set(filteredZettels.map(z => z.id)));
  }, [filteredZettels]);
  
  // Clear Selection (إلغاء التحديد)
  const clearZettelSelection = useCallback(() => {
    setSelectedZettelIds(new Set());
    setMultiSelectMode(false);
  }, []);
  
  // Bulk Delete (حذف جماعي)
  const bulkDeleteZettels = useCallback(() => {
    if (!window.confirm(`هل أنت متأكد من حذف ${selectedZettelIds.size} بطاقة؟`)) return;
    
    setZettels(prev => prev.filter(z => !selectedZettelIds.has(z.id)));
    clearZettelSelection();
    showToast(`🗑️ تم حذف ${selectedZettelIds.size} بطاقة`);
  }, [selectedZettelIds, clearZettelSelection, showToast]);
  
  // Bulk Link to Project (ربط جماعي بمشروع)
  const bulkLinkToProject = useCallback((projectId) => {
    setZettels(prev => prev.map(z => {
      if (selectedZettelIds.has(z.id)) {
        const currentProjects = z.linkedProjects || [];
        if (!currentProjects.includes(projectId)) {
          return { ...z, linkedProjects: [...currentProjects, projectId], modified: new Date().toISOString() };
        }
      }
      return z;
    }));
    clearZettelSelection();
    showToast(`✅ تم ربط ${selectedZettelIds.size} بطاقة بالمشروع`);
  }, [selectedZettelIds, clearZettelSelection, showToast]);
  
  // Bulk Change Type (تغيير النوع جماعياً)
  const bulkChangeType = useCallback((newType) => {
    setZettels(prev => prev.map(z => 
      selectedZettelIds.has(z.id) ? { ...z, type: newType, modified: new Date().toISOString() } : z
    ));
    clearZettelSelection();
    showToast(`✅ تم تغيير نوع ${selectedZettelIds.size} بطاقة`);
  }, [selectedZettelIds, clearZettelSelection, showToast]);
  
  // Bulk Change Growth (تغيير حالة النمو جماعياً)
  const bulkChangeGrowth = useCallback((newGrowth) => {
    setZettels(prev => prev.map(z => 
      selectedZettelIds.has(z.id) ? { ...z, growth: newGrowth, modified: new Date().toISOString() } : z
    ));
    clearZettelSelection();
    showToast(`✅ تم تغيير حالة ${selectedZettelIds.size} بطاقة`);
  }, [selectedZettelIds, clearZettelSelection, showToast]);
  
  // Get Source Reference Details (جلب تفاصيل المصدر)
  const getSourceRef = useCallback((sourceRefId) => {
    return references.find(r => r.id === sourceRefId || r.code === sourceRefId);
  }, [references]);
  
  // Sorted and Grouped Zettels (البطاقات المفرزة والمجمعة)
  const sortedAndGroupedZettels = useMemo(() => {
    let sorted = [...filteredZettels];
    
    // الفرز
    sorted.sort((a, b) => {
      let comparison = 0;
      switch (zettelSortBy) {
        case 'created':
          comparison = new Date(a.created || 0) - new Date(b.created || 0);
          break;
        case 'modified':
          comparison = new Date(a.modified || 0) - new Date(b.modified || 0);
          break;
        case 'title':
          comparison = (a.title || '').localeCompare(b.title || '', 'ar');
          break;
        case 'links':
          comparison = (a.links?.length || 0) - (b.links?.length || 0);
          break;
        case 'visits':
          comparison = (a.visits || 0) - (b.visits || 0);
          break;
        case 'zettelId':
          comparison = (a.zettelId || '').localeCompare(b.zettelId || '');
          break;
        default:
          comparison = 0;
      }
      return zettelSortOrder === 'desc' ? -comparison : comparison;
    });
    
    // التجميع
    if (zettelGroupBy === 'none') {
      return { ungrouped: sorted };
    }
    
    const groups = {};
    sorted.forEach(z => {
      let groupKey;
      switch (zettelGroupBy) {
        case 'type':
          groupKey = z.type || 'unknown';
          break;
        case 'growth':
          groupKey = z.growth || 'seedling';
          break;
        case 'source':
          groupKey = z.sourceRef || 'no-source';
          break;
        case 'project':
          groupKey = (z.linkedProjects || [])[0] || 'no-project';
          break;
        case 'tags':
          groupKey = (z.tags || [])[0] || 'no-tags';
          break;
        case 'month':
          if (z.created) {
            const date = new Date(z.created);
            groupKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          } else {
            groupKey = 'no-date';
          }
          break;
        case 'year':
          if (z.created) {
            const date = new Date(z.created);
            groupKey = `${date.getFullYear()}`;
          } else {
            groupKey = 'no-date';
          }
          break;
        default:
          groupKey = 'ungrouped';
      }
      if (!groups[groupKey]) groups[groupKey] = [];
      groups[groupKey].push(z);
    });
    
    return groups;
  }, [filteredZettels, zettelSortBy, zettelSortOrder, zettelGroupBy]);
  
  // Get Group Label (اسم المجموعة)
  const getGroupLabel = useCallback((groupKey, groupBy) => {
    const arabicMonths = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    
    switch (groupBy) {
      case 'type':
        return noteTypes[groupKey]?.nameAr || groupKey;
      case 'growth':
        return growthStates[groupKey]?.nameAr || groupKey;
      case 'source':
        if (groupKey === 'no-source') return '📭 بدون مصدر';
        const sourceRef = getSourceRef(groupKey);
        return sourceRef ? `📖 ${sourceRef.title?.slice(0, 30)}...` : groupKey;
      case 'project':
        if (groupKey === 'no-project') return '📋 غير مرتبط بمشروع';
        const proj = alDhafarSystem.P?.subs?.[groupKey];
        return proj ? `${proj.icon || '📁'} ${proj.nameAr}` : groupKey;
      case 'tags':
        if (groupKey === 'no-tags') return '🏷️ بدون وسوم';
        return `#${groupKey}`;
      case 'month':
        if (groupKey === 'no-date') return '📅 بدون تاريخ';
        const [year, month] = groupKey.split('-');
        const monthName = arabicMonths[parseInt(month) - 1] || month;
        return `📅 ${monthName} ${year}`;
      case 'year':
        if (groupKey === 'no-date') return '📅 بدون تاريخ';
        return `📆 ${groupKey}`;
      default:
        return groupKey;
    }
  }, [getSourceRef]);
  
  // Insert Text Formatting (إدراج تنسيق النص)
  const insertTextFormatting = useCallback((textareaRef, format) => {
    if (!textareaRef?.current) return;
    
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end);
    
    let newText;
    let newCursorPos;
    
    switch (format) {
      case 'bold':
        newText = text.substring(0, start) + `**${selectedText}**` + text.substring(end);
        newCursorPos = selectedText ? end + 4 : start + 2;
        break;
      case 'italic':
        newText = text.substring(0, start) + `*${selectedText}*` + text.substring(end);
        newCursorPos = selectedText ? end + 2 : start + 1;
        break;
      case 'bullet':
        newText = text.substring(0, start) + `\n• ${selectedText}` + text.substring(end);
        newCursorPos = start + 3 + selectedText.length;
        break;
      case 'number':
        newText = text.substring(0, start) + `\n1. ${selectedText}` + text.substring(end);
        newCursorPos = start + 4 + selectedText.length;
        break;
      case 'link':
        newText = text.substring(0, start) + `[[${selectedText || 'رقم البطاقة'}]]` + text.substring(end);
        newCursorPos = start + 2 + (selectedText?.length || 10);
        break;
      case 'heading':
        newText = text.substring(0, start) + `\n## ${selectedText}` + text.substring(end);
        newCursorPos = start + 4 + selectedText.length;
        break;
      case 'quote':
        newText = text.substring(0, start) + `\n> ${selectedText}` + text.substring(end);
        newCursorPos = start + 3 + selectedText.length;
        break;
      case 'code':
        newText = text.substring(0, start) + `\`${selectedText}\`` + text.substring(end);
        newCursorPos = selectedText ? end + 2 : start + 1;
        break;
      default:
        return;
    }
    
    return { newText, newCursorPos };
  }, []);
  
  // v7: State for media player
  const [mediaCurrentTime, setMediaCurrentTime] = useState(0);
  const [mediaDuration, setMediaDuration] = useState(0);
  const [mediaPlaying, setMediaPlaying] = useState(false);
  const [embedError, setEmbedError] = useState(false); // v7: Track embed failures
  const mediaPlayerRef = useRef(null);
  
  // Reader handlers
  const openReader = useCallback((ref) => {
    setReaderRef(ref);
    setReaderMode(true);
    setCurrentPage(1);
    setPdfPages([]);
    // Reset media state
    setMediaCurrentTime(0);
    setMediaDuration(0);
    setMediaPlaying(false);
    setEmbedError(false);
  }, []);
  
  const closeReader = useCallback(() => {
    setReaderMode(false);
    setReaderRef(null);
    setSelectionPopup(null);
    setMediaCurrentTime(0);
  }, []);
  
  // v7: Add timestamp note for media
  const addTimestampNote = useCallback((time, text) => {
    if (!readerRef) return;
    
    const note = {
      id: generateId(),
      timestamp: time, // in seconds
      text,
      createdAt: new Date().toISOString(),
    };
    
    const updatedNotes = [...(readerRef.timestampNotes || []), note].sort((a, b) => a.timestamp - b.timestamp);
    
    setReferences(prev => prev.map(r => 
      r.id === readerRef.id ? { ...r, timestampNotes: updatedNotes } : r
    ));
    setReaderRef(prev => ({ ...prev, timestampNotes: updatedNotes }));
    showToast('تمت إضافة الملاحظة ✓');
  }, [readerRef, showToast]);
  
  // v7: Delete timestamp note
  const deleteTimestampNote = useCallback((noteId) => {
    if (!readerRef) return;
    
    const updatedNotes = (readerRef.timestampNotes || []).filter(n => n.id !== noteId);
    
    setReferences(prev => prev.map(r => 
      r.id === readerRef.id ? { ...r, timestampNotes: updatedNotes } : r
    ));
    setReaderRef(prev => ({ ...prev, timestampNotes: updatedNotes }));
    showToast('تم حذف الملاحظة');
  }, [readerRef, showToast]);
  
  // v7: Format time for display
  const formatTime = useCallback((seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);
  
  // v7: Parse time string to seconds
  const parseTime = useCallback((timeStr) => {
    const parts = timeStr.split(':').map(Number);
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    } else if (parts.length === 3) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    return 0;
  }, []);
  
  // v7: Seek to timestamp
  const seekToTimestamp = useCallback((time) => {
    if (mediaPlayerRef.current) {
      // For iframe embeds, we need to use postMessage
      // For direct video/audio, we can set currentTime directly
      const iframe = mediaPlayerRef.current;
      if (iframe.contentWindow) {
        // YouTube
        if (readerRef?.mediaInfo?.platform === 'youtube') {
          iframe.contentWindow.postMessage(JSON.stringify({
            event: 'command',
            func: 'seekTo',
            args: [time, true]
          }), '*');
        }
      }
    }
    setMediaCurrentTime(time);
  }, [readerRef?.mediaInfo?.platform]);
  
  const goToPage = useCallback((page) => {
    const p = Math.max(1, Math.min(pdfTotalPages, page));
    setCurrentPage(p);
    const el = document.querySelector(`[data-page="${p}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [pdfTotalPages]);
  
  // Add highlight
  const addHighlight = useCallback((text, page, note = '') => {
    if (!readerRef) return;
    
    const highlight = {
      id: generateId(),
      text,
      page,
      color: highlightColor,
      note,
      timestamp: new Date().toISOString()
    };
    
    setReferences(prev => prev.map(r => 
      r.id === readerRef.id 
        ? { ...r, highlights: [...(r.highlights || []), highlight] }
        : r
    ));
    
    setReaderRef(prev => ({
      ...prev,
      highlights: [...(prev.highlights || []), highlight]
    }));
    
    showToast('تم إضافة التظليل ✓');
    setSelectionPopup(null);
    setPendingSelection(null);
  }, [readerRef, highlightColor, showToast]);
  
  // Delete highlight
  const deleteHighlight = useCallback((highlightId) => {
    if (!readerRef) return;
    
    setReferences(prev => prev.map(r =>
      r.id === readerRef.id
        ? { ...r, highlights: r.highlights.filter(h => h.id !== highlightId) }
        : r
    ));
    
    setReaderRef(prev => ({
      ...prev,
      highlights: prev.highlights.filter(h => h.id !== highlightId)
    }));
    
    showToast('تم حذف التظليل');
  }, [readerRef, showToast]);
  
  // Add annotation (rectangle selection for images/diagrams)
  const addAnnotation = useCallback((pageNum, rect, imageData, note = '') => {
    if (!readerRef) return;
    
    const annotation = {
      id: generateId(),
      type: 'rectangle',
      page: pageNum,
      rect: rect, // { x, y, width, height } relative to page
      color: highlightColor,
      image: imageData, // captured image data URL
      note,
      timestamp: new Date().toISOString()
    };
    
    setReferences(prev => prev.map(r => 
      r.id === readerRef.id 
        ? { ...r, annotations: [...(r.annotations || []), annotation] }
        : r
    ));
    
    setReaderRef(prev => ({
      ...prev,
      annotations: [...(prev.annotations || []), annotation]
    }));
    
    showToast('تم حفظ التحديد ✓');
  }, [readerRef, highlightColor, showToast]);
  
  // Delete annotation
  const deleteAnnotation = useCallback((annotationId) => {
    if (!readerRef) return;
    
    setReferences(prev => prev.map(r =>
      r.id === readerRef.id
        ? { ...r, annotations: (r.annotations || []).filter(a => a.id !== annotationId) }
        : r
    ));
    
    setReaderRef(prev => ({
      ...prev,
      annotations: (prev.annotations || []).filter(a => a.id !== annotationId)
    }));
    
    showToast('تم حذف التحديد');
  }, [readerRef, showToast]);
  
  // Update highlight color
  const updateHighlightColor = useCallback((highlightId, newColor) => {
    if (!readerRef) return;
    
    setReferences(prev => prev.map(r =>
      r.id === readerRef.id
        ? { ...r, highlights: r.highlights.map(h => h.id === highlightId ? { ...h, color: newColor } : h) }
        : r
    ));
    
    setReaderRef(prev => ({
      ...prev,
      highlights: prev.highlights.map(h => h.id === highlightId ? { ...h, color: newColor } : h)
    }));
    
    setShowColorPicker(null);
    showToast('تم تغيير اللون ✓');
  }, [readerRef, showToast]);
  
  // Update highlight note
  const updateHighlightNote = useCallback((highlightId, newNote) => {
    if (!readerRef) return;
    
    setReferences(prev => prev.map(r =>
      r.id === readerRef.id
        ? { ...r, highlights: r.highlights.map(h => h.id === highlightId ? { ...h, note: newNote } : h) }
        : r
    ));
    
    setReaderRef(prev => ({
      ...prev,
      highlights: prev.highlights.map(h => h.id === highlightId ? { ...h, note: newNote } : h)
    }));
    
    setEditingAnnotation(null);
    setEditingNote('');
    showToast('تم تحديث التعليق ✓');
  }, [readerRef, showToast]);
  
  // Update annotation color
  const updateAnnotationColor = useCallback((annotationId, newColor) => {
    if (!readerRef) return;
    
    setReferences(prev => prev.map(r =>
      r.id === readerRef.id
        ? { ...r, annotations: (r.annotations || []).map(a => a.id === annotationId ? { ...a, color: newColor } : a) }
        : r
    ));
    
    setReaderRef(prev => ({
      ...prev,
      annotations: (prev.annotations || []).map(a => a.id === annotationId ? { ...a, color: newColor } : a)
    }));
    
    setShowColorPicker(null);
    showToast('تم تغيير اللون ✓');
  }, [readerRef, showToast]);
  
  // Update annotation note
  const updateAnnotationNote = useCallback((annotationId, newNote) => {
    if (!readerRef) return;
    
    setReferences(prev => prev.map(r =>
      r.id === readerRef.id
        ? { ...r, annotations: (r.annotations || []).map(a => a.id === annotationId ? { ...a, note: newNote } : a) }
        : r
    ));
    
    setReaderRef(prev => ({
      ...prev,
      annotations: (prev.annotations || []).map(a => a.id === annotationId ? { ...a, note: newNote } : a)
    }));
    
    setEditingAnnotation(null);
    setEditingNote('');
    showToast('تم تحديث التعليق ✓');
  }, [readerRef, showToast]);
  
  // Update reference preference (works in reader mode)
  const updateRefPreference = useCallback((field, value) => {
    if (!readerRef) return;
    
    setReferences(prev => prev.map(r =>
      r.id === readerRef.id ? { ...r, [field]: value } : r
    ));
    
    setReaderRef(prev => ({ ...prev, [field]: value }));
  }, [readerRef]);
  
  // Toggle flag (cycle: none -> flagged -> dimmed -> none)
  const toggleFlag = useCallback(() => {
    const current = readerRef?.flag || 'none';
    const next = current === 'none' ? 'flagged' : current === 'flagged' ? 'dimmed' : 'none';
    updateRefPreference('flag', next);
    showToast(next === 'flagged' ? 'تم تعليم المصدر 🚩' : next === 'dimmed' ? 'علم باهت' : 'تم إزالة العلم');
  }, [readerRef, updateRefPreference, showToast]);
  
  // Toggle liked
  const toggleLiked = useCallback(() => {
    const newValue = !(readerRef?.liked);
    updateRefPreference('liked', newValue);
    showToast(newValue ? 'تمت الإضافة للإعجابات ❤️' : 'تمت الإزالة من الإعجابات');
  }, [readerRef, updateRefPreference, showToast]);
  
  // Toggle starred
  const toggleStarred = useCallback(() => {
    const newValue = !(readerRef?.starred);
    updateRefPreference('starred', newValue);
    showToast(newValue ? 'تمت الإضافة للمفضلة ⭐' : 'تمت الإزالة من المفضلة');
  }, [readerRef, updateRefPreference, showToast]);
  
  // Set reaction
  const setReaction = useCallback((reaction) => {
    updateRefPreference('reaction', readerRef?.reaction === reaction ? null : reaction);
    setShowReactionPicker(false);
  }, [readerRef, updateRefPreference]);
  
  // Cycle reading status
  const cycleReadingStatus = useCallback(() => {
    const current = readerRef?.readingStatus || 'unread';
    const next = current === 'unread' ? 'reading' : current === 'reading' ? 'completed' : 'unread';
    updateRefPreference('readingStatus', next);
    const labels = { unread: 'لم تتم القراءة 📕', reading: 'جاري القراءة 📖', completed: 'تمت القراءة 📗' };
    showToast(labels[next]);
  }, [readerRef, updateRefPreference, showToast]);
  
  // Toggle project link
  const toggleProjectLink = useCallback((projectId) => {
    const current = readerRef?.linkedProjects || [];
    const newList = current.includes(projectId) 
      ? current.filter(p => p !== projectId)
      : [...current, projectId];
    updateRefPreference('linkedProjects', newList);
  }, [readerRef, updateRefPreference]);
  
  // Mouse handlers for rectangle drawing
  const handleMouseDown = useCallback((e, pageNum, pageElement) => {
    if (readerTool !== 'select') return;
    
    const rect = pageElement.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setIsDrawing(true);
    setDrawStart({ x, y });
    setDrawCurrent({ x, y });
    setDrawingPage(pageNum);
  }, [readerTool]);
  
  const handleMouseMove = useCallback((e, pageElement) => {
    if (!isDrawing || readerTool !== 'select') return;
    
    const rect = pageElement.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
    
    setDrawCurrent({ x, y });
  }, [isDrawing, readerTool]);
  
  const handleMouseUp = useCallback((e, pageNum, pageElement) => {
    if (!isDrawing || readerTool !== 'select' || !drawStart || !drawCurrent) {
      setIsDrawing(false);
      return;
    }
    
    // Calculate rectangle
    const minX = Math.min(drawStart.x, drawCurrent.x);
    const minY = Math.min(drawStart.y, drawCurrent.y);
    const width = Math.abs(drawCurrent.x - drawStart.x);
    const height = Math.abs(drawCurrent.y - drawStart.y);
    
    // Only save if rectangle is meaningful (at least 20x20 pixels)
    if (width > 20 && height > 20) {
      // Find the page data to get the image
      const pageData = pdfPages.find(p => p.pageNum === pageNum);
      if (pageData) {
        // Capture the selected region from the page image
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        const img = new Image();
        img.onload = () => {
          // Draw the cropped region
          ctx.drawImage(img, minX, minY, width, height, 0, 0, width, height);
          const imageData = canvas.toDataURL('image/png');
          
          // Store the annotation with captured image
          addAnnotation(pageNum, { x: minX, y: minY, width, height }, imageData);
        };
        img.src = pageData.dataUrl;
      }
    }
    
    setIsDrawing(false);
    setDrawStart(null);
    setDrawCurrent(null);
    setDrawingPage(null);
  }, [isDrawing, readerTool, drawStart, drawCurrent, pdfPages, addAnnotation]);
  
  // Export to Markdown
  const exportMarkdown = useCallback(() => {
    if (!readerRef) return;
    
    let content = `# ${readerRef.title}\n\n`;
    content += `**المؤلفون:** ${readerRef.authors?.join(', ') || '-'}\n`;
    content += `**السنة:** ${readerRef.year || '-'}\n`;
    content += `**الكود:** ${readerRef.code || '-'}\n\n`;
    
    if (readerRef.generalNotes) {
      content += `## ملاحظات عامة\n\n${readerRef.generalNotes}\n\n`;
    }
    
    if (readerRef.highlights?.length > 0) {
      content += `## التظليلات\n\n`;
      readerRef.highlights.forEach((h, i) => {
        content += `### ${i + 1}. صفحة ${h.page}\n\n`;
        content += `> "${h.text}"\n\n`;
        if (h.note) content += `**تعليق:** ${h.note}\n\n`;
      });
    }
    
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${readerRef.title || 'notes'}.md`;
    a.click();
    URL.revokeObjectURL(url);
    
    showToast('تم التصدير ✓');
  }, [readerRef, showToast]);
  
  // Update general notes
  const updateGeneralNotes = useCallback((notes) => {
    if (!readerRef) return;
    
    setReferences(prev => prev.map(r =>
      r.id === readerRef.id ? { ...r, generalNotes: notes } : r
    ));
    
    setReaderRef(prev => ({ ...prev, generalNotes: notes }));
  }, [readerRef]);
  
  // Combined and sorted annotations list
  const combinedAnnotations = useMemo(() => {
    if (!readerRef) return [];
    
    const highlights = (readerRef.highlights || []).map(h => ({
      ...h,
      annotationType: 'highlight',
      sortColor: h.color,
      sortPage: h.page,
      sortDate: new Date(h.timestamp).getTime()
    }));
    
    const annotations = (readerRef.annotations || []).map(a => ({
      ...a,
      annotationType: 'selection',
      sortColor: a.color,
      sortPage: a.page,
      sortDate: new Date(a.timestamp).getTime()
    }));
    
    // إضافة البطاقات المرتبطة بهذا المصدر
    const linkedZettels = zettels
      .filter(z => z.sourceRef === readerRef.id)
      .map(z => ({
        ...z,
        annotationType: 'zettel',
        sortColor: noteTypes[z.type]?.color || '#4F46E5',
        sortPage: z.sourcePage || 0,
        sortDate: new Date(z.created).getTime(),
        color: noteTypes[z.type]?.color || '#4F46E5'
      }));
    
    const combined = [...highlights, ...annotations, ...linkedZettels];
    
    // Sort based on selected option
    switch (annotationSort) {
      case 'page':
        return combined.sort((a, b) => a.sortPage - b.sortPage);
      case 'color':
        return combined.sort((a, b) => a.sortColor.localeCompare(b.sortColor));
      case 'date':
      default:
        return combined.sort((a, b) => b.sortDate - a.sortDate);
    }
  }, [readerRef, annotationSort, zettels]);
  
  // Panel resize handlers
  const handleResizeStart = useCallback((side) => {
    if (side === 'left') setIsResizingLeft(true);
    else setIsResizingRight(true);
  }, []);
  
  const handleResizeMove = useCallback((e) => {
    if (isResizingLeft) {
      const newWidth = e.clientX;
      setThumbnailsWidth(Math.max(100, Math.min(300, newWidth)));
    }
    if (isResizingRight) {
      const newWidth = window.innerWidth - e.clientX;
      setNotesWidth(Math.max(200, Math.min(500, newWidth)));
    }
  }, [isResizingLeft, isResizingRight]);
  
  const handleResizeEnd = useCallback(() => {
    setIsResizingLeft(false);
    setIsResizingRight(false);
  }, []);
  
  // Attach resize listeners
  useEffect(() => {
    if (isResizingLeft || isResizingRight) {
      document.addEventListener('mousemove', handleResizeMove);
      document.addEventListener('mouseup', handleResizeEnd);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      return () => {
        document.removeEventListener('mousemove', handleResizeMove);
        document.removeEventListener('mouseup', handleResizeEnd);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };
    }
  }, [isResizingLeft, isResizingRight, handleResizeMove, handleResizeEnd]);
  
  // Apply classification from reader
  const applyClassification = useCallback(() => {
    if (!readerRef || !classifySelection.sub) return;
    
    const newCategory = classifySelection.sub;
    
    // Check if this is a secondary classification
    if (classifySelection.isSecondary) {
      // Add to secondary categories if not already present
      const currentSecondary = readerRef.secondaryCategories || [];
      if (!currentSecondary.includes(newCategory) && newCategory !== readerRef.category) {
        const newSecondary = [...currentSecondary, newCategory];
        
        setReferences(prev => prev.map(r =>
          r.id === readerRef.id 
            ? { ...r, secondaryCategories: newSecondary }
            : r
        ));
        
        setReaderRef(prev => ({ ...prev, secondaryCategories: newSecondary }));
        showToast('تم إضافة تصنيف ثانوي ✓');
      } else {
        showToast('التصنيف موجود بالفعل');
      }
    } else {
      // Primary classification
      setReferences(prev => prev.map(r =>
        r.id === readerRef.id 
          ? { ...r, category: newCategory, code: generateRefCode(newCategory, references) }
          : r
      ));
      
      setReaderRef(prev => ({ ...prev, category: newCategory }));
      showToast('تم التصنيف ✓');
    }
    
    setShowClassifyModal(false);
    setClassifySelection({ section: null, sub: null, isSecondary: false });
  }, [readerRef, classifySelection, references, showToast]);
  
  // Convert inbox item to zettel
  const convertInboxToZettel = useCallback((item) => {
    const sourceRef = references.find(r => r.id === item.refId);
    setNewZettel({
      type: 'literature',
      title: item.text?.slice(0, 50) + (item.text?.length > 50 ? '...' : ''),
      content: `"${item.text}"\n\n— ${sourceRef?.title || ''} (ص ${item.page})`,
      tags: '',
      sourceRef: item.refId,
      sourcePage: item.page?.toString() || '',
      sourceHighlightId: item.id,
    });
    setShowZettelModal(true);
  }, [references]);
  
  // Create Zettel from highlight
  const createZettelFromHighlight = useCallback((highlight) => {
    setNewZettel({
      type: 'literature',
      title: highlight.text.slice(0, 50) + '...',
      content: `"${highlight.text}"\n\n— ${readerRef?.title || ''} (ص ${highlight.page})`,
      tags: '',
      sourceRef: readerRef?.id || '',
      sourcePage: highlight.page?.toString() || '',
      sourceHighlightId: highlight.id,
    });
    setShowZettelModal(true);
  }, [readerRef]);
  
  // Handle text selection - improved to handle translation tools
  const handleTextSelect = useCallback((e) => {
    // Only handle in highlight mode
    if (readerTool !== 'highlight') return;
    
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    
    const range = selection.getRangeAt(0);
    let text = selection.toString().trim();
    
    // If empty, return
    if (!text || text.length === 0) {
      setSelectionPopup(null);
      setPendingSelection(null);
      return;
    }
    
    // Try to get original text from text layer spans
    // This helps when translation tools modify the visible text
    try {
      const container = range.commonAncestorContainer;
      const textLayer = container.closest?.('.reader-text-layer') || 
                        container.parentElement?.closest?.('.reader-text-layer');
      
      if (textLayer) {
        // Get all spans in selection
        const spans = textLayer.querySelectorAll('span');
        const selectedSpans = [];
        
        spans.forEach(span => {
          if (selection.containsNode(span, true)) {
            // Use the original text content
            selectedSpans.push(span.textContent);
          }
        });
        
        if (selectedSpans.length > 0) {
          text = selectedSpans.join(' ').trim();
        }
      }
    } catch (err) {
      // Fallback to selection text
      console.log('Using selection text fallback');
    }
    
    const rect = range.getBoundingClientRect();
    
    // Find page number
    let pageNum = currentPage;
    let element = range.startContainer.parentElement || range.startContainer;
    while (element && !element.dataset?.page) {
      element = element.parentElement;
    }
    if (element?.dataset?.page) {
      pageNum = parseInt(element.dataset.page, 10);
    }
    
    setPendingSelection({ text, page: pageNum });
    setSelectionPopup({
      x: rect.left + rect.width / 2,
      y: rect.top - 10
    });
  }, [currentPage, readerTool]);
  
  // Copy to clipboard
  const copyToClipboard = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('تم النسخ ✓');
    } catch {
      showToast('فشل النسخ');
    }
  }, [showToast]);
  
  // ==========================================================================
  // Render Functions
  // ==========================================================================
  
  // ========== v6: دوال عرض الألواح الجديدة ==========
  
  // عرض لوحة البيانات الوصفية
  const renderMetadataPanel = () => {
    if (!readerRef) return null;
    return (
      <div className="metadata-panel">
        <div className="metadata-header">
          <div className="metadata-cover-thumb">
            {readerRef.cover ? (
              <img src={readerRef.cover} alt={readerRef.title} />
            ) : (
              <span style={{ fontSize: '28px', opacity: 0.5 }}>{refTypes[readerRef.type]?.icon || '📄'}</span>
            )}
          </div>
          <div className="metadata-author-thumb">
            {readerRef.authors?.[0]?.charAt(0) || '👤'}
          </div>
          <div className="metadata-header-info">
            <div className="metadata-header-title">{readerRef.title}</div>
            <div className="metadata-header-authors">{readerRef.authors?.join(', ')}</div>
          </div>
        </div>
        <div className="metadata-content">
          <div className="metadata-section">
            <div className="metadata-section-title">معلومات أساسية</div>
            <div className="metadata-field">
              <label className="metadata-label">العنوان</label>
              <input
                type="text"
                className="metadata-input"
                value={readerRef.title || ''}
                onChange={(e) => updateRefMetadata(readerRef.id, 'title', e.target.value)}
              />
            </div>
            <div className="metadata-field">
              <label className="metadata-label">العنوان بالإنجليزية</label>
              <input
                type="text"
                className="metadata-input"
                value={readerRef.titleEn || ''}
                onChange={(e) => updateRefMetadata(readerRef.id, 'titleEn', e.target.value)}
                style={{ direction: 'ltr' }}
              />
            </div>
            <div className="metadata-field">
              <label className="metadata-label">المؤلفون (مفصولون بفاصلة)</label>
              <input
                type="text"
                className="metadata-input"
                value={readerRef.authors?.join(', ') || ''}
                onChange={(e) => updateRefMetadata(readerRef.id, 'authors', e.target.value.split(',').map(a => a.trim()))}
              />
            </div>
            <div className="metadata-row">
              <div className="metadata-field">
                <label className="metadata-label">السنة</label>
                <input
                  type="number"
                  className="metadata-input"
                  value={readerRef.year || ''}
                  onChange={(e) => updateRefMetadata(readerRef.id, 'year', parseInt(e.target.value))}
                />
              </div>
              <div className="metadata-field">
                <label className="metadata-label">المجلد</label>
                <input
                  type="text"
                  className="metadata-input"
                  value={readerRef.volume || ''}
                  onChange={(e) => updateRefMetadata(readerRef.id, 'volume', e.target.value)}
                />
              </div>
            </div>
          </div>
          
          <div className="metadata-section">
            <div className="metadata-section-title">معرّفات رقمية</div>
            <div className="metadata-field">
              <label className="metadata-label">DOI</label>
              <input
                type="text"
                className="metadata-input"
                value={readerRef.doi || ''}
                onChange={(e) => updateRefMetadata(readerRef.id, 'doi', e.target.value)}
                style={{ direction: 'ltr' }}
                placeholder="10.xxxx/xxxxx"
              />
              {readerRef.doi && (
                <a 
                  href={`https://doi.org/${readerRef.doi}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ fontSize: '10px', color: 'var(--accent)', marginTop: '4px', display: 'block' }}
                >
                  🔗 فتح DOI
                </a>
              )}
            </div>
            <div className="metadata-row">
              <div className="metadata-field">
                <label className="metadata-label">ISBN</label>
                <input
                  type="text"
                  className="metadata-input"
                  value={readerRef.isbn || ''}
                  onChange={(e) => updateRefMetadata(readerRef.id, 'isbn', e.target.value)}
                  style={{ direction: 'ltr' }}
                />
              </div>
              <div className="metadata-field">
                <label className="metadata-label">ISSN</label>
                <input
                  type="text"
                  className="metadata-input"
                  value={readerRef.issn || ''}
                  onChange={(e) => updateRefMetadata(readerRef.id, 'issn', e.target.value)}
                  style={{ direction: 'ltr' }}
                />
              </div>
            </div>
            <div className="metadata-field">
              <label className="metadata-label">رابط المصدر</label>
              <input
                type="url"
                className="metadata-input"
                value={readerRef.url || ''}
                onChange={(e) => updateRefMetadata(readerRef.id, 'url', e.target.value)}
                style={{ direction: 'ltr' }}
                placeholder="https://..."
              />
            </div>
          </div>
          
          <div className="metadata-section">
            <div className="metadata-section-title">معلومات النشر</div>
            <div className="metadata-field">
              <label className="metadata-label">المجلة / الناشر</label>
              <input
                type="text"
                className="metadata-input"
                value={readerRef.journal || readerRef.publisher || ''}
                onChange={(e) => updateRefMetadata(readerRef.id, readerRef.type === 'paper' ? 'journal' : 'publisher', e.target.value)}
              />
            </div>
            <div className="metadata-row">
              <div className="metadata-field">
                <label className="metadata-label">المدينة</label>
                <input
                  type="text"
                  className="metadata-input"
                  value={readerRef.city || ''}
                  onChange={(e) => updateRefMetadata(readerRef.id, 'city', e.target.value)}
                />
              </div>
              <div className="metadata-field">
                <label className="metadata-label">الطبعة</label>
                <input
                  type="text"
                  className="metadata-input"
                  value={readerRef.edition || ''}
                  onChange={(e) => updateRefMetadata(readerRef.id, 'edition', e.target.value)}
                />
              </div>
            </div>
            <div className="metadata-field">
              <label className="metadata-label">الصفحات</label>
              <input
                type="text"
                className="metadata-input"
                value={readerRef.pages || ''}
                onChange={(e) => updateRefMetadata(readerRef.id, 'pages', e.target.value)}
                placeholder="مثال: 1-25"
              />
            </div>
          </div>
          
          <div className="metadata-section">
            <div className="metadata-section-title">ملخص ومفاتيح</div>
            <div className="metadata-field">
              <label className="metadata-label">الملخص</label>
              <textarea
                className="metadata-input"
                value={readerRef.abstract || ''}
                onChange={(e) => updateRefMetadata(readerRef.id, 'abstract', e.target.value)}
                rows={4}
                style={{ resize: 'vertical' }}
              />
            </div>
            <div className="metadata-field">
              <label className="metadata-label">الكلمات المفتاحية (مفصولة بفاصلة)</label>
              <input
                type="text"
                className="metadata-input"
                value={readerRef.keywords?.join(', ') || ''}
                onChange={(e) => updateRefMetadata(readerRef.id, 'keywords', e.target.value.split(',').map(k => k.trim()))}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  // عرض لوحة المراجع المرتبطة
  const renderReferencesPanel = () => {
    if (!readerRef) return null;
    
    const usedRefs = readerRef.usedReferences?.map(id => references.find(r => r.id === id)).filter(Boolean) || [];
    
    return (
      <div style={{ padding: '12px', height: '100%', overflowY: 'auto' }}>
        {/* المراجع المستخدمة في هذا المصدر */}
        <div className="metadata-section">
          <div className="metadata-section-title">📖 مراجع مستخدمة في هذا المصدر</div>
          {usedRefs.length === 0 ? (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
              لم يتم تحديد مراجع بعد
            </div>
          ) : (
            <div className="related-sources-list">
              {usedRefs.map(ref => (
                <div key={ref.id} className="related-source-item" onClick={() => openReader(ref)}>
                  <div className="related-source-cover">
                    {ref.cover ? <img src={ref.cover} alt="" /> : refTypes[ref.type]?.icon}
                  </div>
                  <div className="related-source-info">
                    <div className="related-source-title">{ref.title}</div>
                    <div className="related-source-meta">{ref.authors?.[0]} ({ref.year})</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* مصادر لنفس المؤلف */}
        <div className="metadata-section">
          <div className="metadata-section-title">👤 مصادر أخرى لنفس المؤلف</div>
          {relatedByAuthor.length === 0 ? (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
              لا توجد مصادر أخرى
            </div>
          ) : (
            <div className="related-sources-list">
              {relatedByAuthor.map(ref => (
                <div key={ref.id} className="related-source-item" onClick={() => openReader(ref)}>
                  <div className="related-source-cover">
                    {ref.cover ? <img src={ref.cover} alt="" /> : refTypes[ref.type]?.icon}
                  </div>
                  <div className="related-source-info">
                    <div className="related-source-title">{ref.title}</div>
                    <div className="related-source-meta">{ref.year} • {ref.category}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* مصادر ذات صلة بالموضوع */}
        <div className="metadata-section">
          <div className="metadata-section-title">🏷️ مصادر ذات صلة بالموضوع</div>
          {relatedByTopic.length === 0 ? (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
              لا توجد مصادر مرتبطة
            </div>
          ) : (
            <div className="related-sources-list">
              {relatedByTopic.map(ref => (
                <div key={ref.id} className="related-source-item" onClick={() => openReader(ref)}>
                  <div className="related-source-cover">
                    {ref.cover ? <img src={ref.cover} alt="" /> : refTypes[ref.type]?.icon}
                  </div>
                  <div className="related-source-info">
                    <div className="related-source-title">{ref.title}</div>
                    <div className="related-source-meta">{ref.authors?.[0]} ({ref.year})</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };
  
  // عرض لوحة الاقتباسات
  const renderCitationsPanel = () => {
    if (!readerRef) return null;
    
    return (
      <div style={{ padding: '12px', height: '100%', overflowY: 'auto' }}>
        <div className="metadata-section">
          <div className="metadata-section-title">📋 اختر نمط الاقتباس</div>
          <select 
            className="metadata-input"
            value={selectedCitationStyle}
            onChange={(e) => setSelectedCitationStyle(e.target.value)}
            style={{ marginBottom: '12px' }}
          >
            {CITATION_STYLES.map(style => (
              <option key={style.id} value={style.id}>{style.label}</option>
            ))}
          </select>
          
          <div style={{ position: 'relative', marginBottom: '16px' }}>
            <div className="citation-box" style={{ 
              padding: '12px',
              background: 'var(--bg-muted)',
              borderRadius: '8px',
              fontSize: '12px',
              lineHeight: 1.6,
              direction: 'ltr',
              textAlign: 'left'
            }}>
              {generateCitation(readerRef, selectedCitationStyle)}
            </div>
            <button 
              className="citation-copy-btn"
              onClick={() => {
                copyToClipboard(generateCitation(readerRef, selectedCitationStyle));
                showToast('تم نسخ الاقتباس ✓');
              }}
            >
              📋 نسخ
            </button>
          </div>
        </div>
        
        <div className="metadata-section">
          <div className="metadata-section-title">👁️ معاينة جميع الأنماط</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {CITATION_STYLES.map(style => (
              <div key={style.id} style={{ 
                padding: '10px',
                background: selectedCitationStyle === style.id ? 'var(--accent-muted)' : 'var(--bg-muted)',
                borderRadius: '8px',
                border: selectedCitationStyle === style.id ? '1px solid var(--accent)' : '1px solid transparent',
                cursor: 'pointer'
              }} onClick={() => setSelectedCitationStyle(style.id)}>
                <div style={{ fontSize: '10px', fontWeight: 600, color: 'var(--accent)', marginBottom: '4px' }}>
                  {style.name}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', direction: 'ltr', textAlign: 'left' }}>
                  {generateCitation(readerRef, style.id)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };
  
  // ========== نهاية دوال v6 ==========
  
  // Reference Card
  const renderRefCard = (ref) => {
    const typeConfig = refTypes[ref.type];
    const catConfig = alDhafarSystem[ref.category?.charAt(0)];
    
    // تحديد ما يُعرض في الغلاف
    const renderCoverContent = () => {
      if (ref.cover) {
        // إذا كان الغلاف صورة كاملة
        if (ref.cover.startsWith('data:') || ref.cover.includes('screenshot') || !ref.cover.includes('favicon')) {
          return <img src={ref.cover} alt={ref.title} />;
        }
        // إذا كان favicon
        return (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <img src={ref.cover} alt="" className="ref-cover-favicon" />
            {ref.url && (
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', padding: '0 12px' }}>
                {new URL(ref.url).hostname.replace('www.', '')}
              </div>
            )}
          </div>
        );
      }
      
      // إذا كان لديه URL ولكن بدون cover (قيد الجلب)
      if (ref.url && ref.type === 'link') {
        return (
          <div className="ref-cover-loading">
            <span>جاري جلب الصورة...</span>
          </div>
        );
      }
      
      // placeholder افتراضي
      return <div className="ref-cover-placeholder">{typeConfig?.icon}</div>;
    };
    
    return (
      <div
        key={ref.id}
        className={`ref-card ${selectedRef?.id === ref.id ? 'selected' : ''}`}
        onClick={() => setSelectedRef(ref)}
      >
        <div className="ref-cover">
          {renderCoverContent()}
          
          {/* v7: Play overlay for video/audio */}
          {['video', 'audio', 'podcast'].includes(ref.type) && ref.url && (
            <div className="media-play-overlay" onClick={(e) => { e.stopPropagation(); openReader(ref); }}>
              <div className="media-play-btn">
                {ref.type === 'audio' || ref.type === 'podcast' ? '🎧' : '▶'}
              </div>
            </div>
          )}
          
          <div className="ref-cover-type" style={{ color: typeConfig?.color }}>
            {typeConfig?.icon} {typeConfig?.label}
          </div>
          
          {/* URL badge for links */}
          {ref.url && (
            <div className="ref-cover-url" title={ref.url}>
              🔗 {new URL(ref.url).hostname.replace('www.', '')}
            </div>
          )}
          
          {/* Preference icons on cover */}
          <div style={{ 
            position: 'absolute', 
            top: '6px', 
            left: '6px', 
            display: 'flex', 
            gap: '4px',
            fontSize: '14px'
          }}>
            {ref.flag === 'flagged' && <span title="مُعلّم">🚩</span>}
            {ref.starred && <span title="مفضل">⭐</span>}
            {ref.liked && <span title="معجب">❤️</span>}
            {ref.reaction && <span title="الانطباع">{ref.reaction}</span>}
          </div>
          {/* Reading status */}
          {!ref.url && (
            <div style={{ 
              position: 'absolute', 
              bottom: '6px', 
              left: '6px',
              fontSize: '14px'
            }}>
              {ref.readingStatus === 'completed' ? '📗' : ref.readingStatus === 'reading' ? '📖' : '📕'}
            </div>
          )}
        </div>
        
        <div className="ref-body">
          <div className="ref-title">{ref.title}</div>
          <div className="ref-authors">{ref.authors?.join(', ')}</div>
          <div className="ref-meta">
            <span>{ref.year}</span>
            <span className="ref-code">{ref.code}</span>
            {ref.file && <span>📎</span>}
            {ref.url && <span title="رابط خارجي">🔗</span>}
            {ref.highlights?.length > 0 && <span>🖍️ {ref.highlights.length}</span>}
            {ref.linkedProjects?.length > 0 && <span title="مرتبط بمشاريع">📋 {ref.linkedProjects.length}</span>}
          </div>
          <div className="ref-badges">
            {catConfig && (
              <span className="badge" style={{ background: `${catConfig.color}20`, color: catConfig.color }}>
                {catConfig.icon} {ref.category}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };
  
  // Shelf Book
  const renderShelfBook = (ref) => {
    const typeConfig = refTypes[ref.type];
    
    return (
      <div key={ref.id} className="book-item" onClick={() => setSelectedRef(ref)}>
        <div className="book-cover" style={{ background: ref.cover ? 'white' : getBookColor(ref.id) }}>
          {ref.cover ? (
            <img src={ref.cover} alt={ref.title} />
          ) : (
            <div className="book-cover-placeholder" style={{ color: 'white' }}>
              <div className="book-cover-placeholder-icon">{typeConfig?.icon}</div>
              <div className="book-cover-placeholder-title">{ref.title?.slice(0, 30)}</div>
            </div>
          )}
          <div className="book-cover-spine" />
        </div>
        <div className="book-info">
          <div className="book-title">{ref.title}</div>
          <div className="book-year">{ref.year}</div>
        </div>
      </div>
    );
  };
  
  // ==========================================================================
  // Main Render
  // ==========================================================================
  
  return (
    <>
      <style>{styles}</style>
      
      <div className="app">
        {/* Header */}
        <header className="header">
          <div className="logo">
            <span className="logo-icon">📚</span>
            <span className="logo-text">المكتبة العلمية</span>
          </div>
          
          <div className="nav-tabs">
            <button className={`nav-tab ${activeView === 'library' ? 'active' : ''}`} onClick={() => setActiveView('library')}>
              📚 المكتبة
            </button>
            <button className={`nav-tab ${activeView === 'zettelkasten' ? 'active' : ''}`} onClick={() => setActiveView('zettelkasten')}>
              🗃️ Zettelkasten
            </button>
            <button className={`nav-tab ${activeView === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveView('dashboard')}>
              📊 لوحة المعلومات
            </button>
          </div>
          
          <button className="btn btn-primary" onClick={() => 
            activeView === 'zettelkasten' ? setShowZettelModal(true) : setShowAddModal(true)
          }>
            ➕ {activeView === 'zettelkasten' ? 'بطاقة جديدة' : 'إضافة مرجع'}
          </button>
        </header>
        
        {/* Main Layout */}
        <div className={`main-layout ${selectedRef || selectedZettel ? 'with-panel' : ''}`}>
          {/* Sidebar */}
          <aside className="sidebar">
            <div className="sidebar-section">
              <div className="sidebar-title">الأقسام</div>
              <div
                className={`sidebar-item ${!activeDhafarCat && activeFilter === 'all' ? 'active' : ''}`}
                onClick={() => { setActiveFilter('all'); setActiveDhafarCat(null); }}
              >
                <span className="sidebar-icon">📚</span>
                <span className="sidebar-label">جميع المراجع</span>
                <span className="sidebar-count">{stats.total}</span>
              </div>
            </div>
            
            <div className="sidebar-section">
              <div className="sidebar-title">حسب النوع</div>
              {Object.entries(refTypes).map(([type, cfg]) => (
                <div
                  key={type}
                  className={`sidebar-item ${activeFilter === type ? 'active' : ''}`}
                  onClick={() => { setActiveFilter(type); setActiveDhafarCat(null); }}
                >
                  <span className="sidebar-icon">{cfg.icon}</span>
                  <span className="sidebar-label">{cfg.label}</span>
                  <span className="sidebar-count">{stats.byType[type] || 0}</span>
                </div>
              ))}
            </div>
            
            <div className="sidebar-section">
              <div className="sidebar-title">تصنيف الظفر</div>
              {Object.entries(alDhafarSystem).map(([cat, info]) => (
                <div key={cat}>
                  <div
                    className={`sidebar-item ${activeDhafarCat === cat ? 'active' : ''}`}
                    onClick={() => {
                      setExpandedCats(prev => ({ ...prev, [cat]: !prev[cat] }));
                      setActiveDhafarCat(activeDhafarCat === cat ? null : cat);
                      setActiveFilter('all');
                    }}
                  >
                    <span className="sidebar-icon">{info.icon}</span>
                    <span className="sidebar-label">{info.nameAr}</span>
                    <span className="sidebar-count">{stats.byCat[cat] || 0}</span>
                  </div>
                  {expandedCats[cat] && Object.entries(info.subs).map(([sub, subInfo]) => (
                    <div
                      key={sub}
                      className={`sidebar-item ${activeDhafarCat === sub ? 'active' : ''}`}
                      onClick={() => { setActiveDhafarCat(sub); setActiveFilter('all'); }}
                      style={{ paddingRight: '44px', fontSize: '13px' }}
                    >
                      <span className="sidebar-label">{sub}. {subInfo.nameAr}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            
            {/* Preferences Section */}
            <div className="sidebar-section">
              <div className="sidebar-title">التفضيلات</div>
              <div
                className={`sidebar-item ${activeFilter === 'flagged' ? 'active' : ''}`}
                onClick={() => { setActiveFilter('flagged'); setActiveDhafarCat(null); }}
              >
                <span className="sidebar-icon">🚩</span>
                <span className="sidebar-label">مُعلّم للمراجعة</span>
                <span className="sidebar-count">{references.filter(r => r.flag === 'flagged').length}</span>
              </div>
              <div
                className={`sidebar-item ${activeFilter === 'starred' ? 'active' : ''}`}
                onClick={() => { setActiveFilter('starred'); setActiveDhafarCat(null); }}
              >
                <span className="sidebar-icon">⭐</span>
                <span className="sidebar-label">المفضلة</span>
                <span className="sidebar-count">{references.filter(r => r.starred).length}</span>
              </div>
              <div
                className={`sidebar-item ${activeFilter === 'liked' ? 'active' : ''}`}
                onClick={() => { setActiveFilter('liked'); setActiveDhafarCat(null); }}
              >
                <span className="sidebar-icon">❤️</span>
                <span className="sidebar-label">الإعجابات</span>
                <span className="sidebar-count">{references.filter(r => r.liked).length}</span>
              </div>
            </div>
            
            {/* Reading Status Section */}
            <div className="sidebar-section">
              <div className="sidebar-title">حالة القراءة</div>
              <div
                className={`sidebar-item ${activeFilter === 'unread' ? 'active' : ''}`}
                onClick={() => { setActiveFilter('unread'); setActiveDhafarCat(null); }}
              >
                <span className="sidebar-icon">📕</span>
                <span className="sidebar-label">لم تتم القراءة</span>
                <span className="sidebar-count">{references.filter(r => !r.readingStatus || r.readingStatus === 'unread').length}</span>
              </div>
              <div
                className={`sidebar-item ${activeFilter === 'reading' ? 'active' : ''}`}
                onClick={() => { setActiveFilter('reading'); setActiveDhafarCat(null); }}
              >
                <span className="sidebar-icon">📖</span>
                <span className="sidebar-label">جاري القراءة</span>
                <span className="sidebar-count">{references.filter(r => r.readingStatus === 'reading').length}</span>
              </div>
              <div
                className={`sidebar-item ${activeFilter === 'completed' ? 'active' : ''}`}
                onClick={() => { setActiveFilter('completed'); setActiveDhafarCat(null); }}
              >
                <span className="sidebar-icon">📗</span>
                <span className="sidebar-label">تمت القراءة</span>
                <span className="sidebar-count">{references.filter(r => r.readingStatus === 'completed').length}</span>
              </div>
            </div>
          </aside>
          
          {/* Content */}
          <main className="content">
            {activeView === 'dashboard' ? (
              <div>
                <h2 style={{ marginBottom: '24px' }}>📊 لوحة المعلومات</h2>
                
                {/* Main Stats */}
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon">📚</div>
                    <div className="stat-value">{stats.total}</div>
                    <div className="stat-label">إجمالي المراجع</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">🗃️</div>
                    <div className="stat-value">{stats.zettels}</div>
                    <div className="stat-label">بطاقات Zettel</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">🖍️</div>
                    <div className="stat-value">{stats.totalHighlights}</div>
                    <div className="stat-label">التظليلات</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">📥</div>
                    <div className="stat-value" style={{ color: stats.inbox > 0 ? 'var(--warning)' : 'var(--success)' }}>{stats.inbox}</div>
                    <div className="stat-label">بانتظار التحويل</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">🔗</div>
                    <div className="stat-value">{zettels.reduce((acc, z) => acc + (z.links?.length || 0), 0)}</div>
                    <div className="stat-label">الروابط</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon">🚫</div>
                    <div className="stat-value" style={{ color: stats.orphanZettels > 0 ? 'var(--error)' : 'var(--success)' }}>{stats.orphanZettels}</div>
                    <div className="stat-label">بطاقات يتيمة</div>
                  </div>
                </div>
                
                {/* By Type */}
                <h3 style={{ margin: '32px 0 16px' }}>📂 حسب النوع</h3>
                <div className="stats-grid">
                  {Object.entries(refTypes).map(([type, cfg]) => (
                    <div key={type} className="stat-card">
                      <div className="stat-icon">{cfg.icon}</div>
                      <div className="stat-value" style={{ color: cfg.color }}>{stats.byType[type] || 0}</div>
                      <div className="stat-label">{cfg.label}</div>
                    </div>
                  ))}
                </div>
                
                {/* By Growth */}
                <h3 style={{ margin: '32px 0 16px' }}>🌱 حسب النمو</h3>
                <div className="stats-grid">
                  {Object.entries(growthStates).map(([growth, cfg]) => (
                    <div key={growth} className="stat-card">
                      <div className="stat-icon">{cfg.icon}</div>
                      <div className="stat-value" style={{ color: cfg.color }}>{stats.zettelsByGrowth?.[growth] || 0}</div>
                      <div className="stat-label">{cfg.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeView === 'zettelkasten' ? (
              <div>
                <div className="toolbar">
                  <div className="search-box">
                    <span className="search-icon">🔍</span>
                    <input
                      type="text"
                      className="search-input"
                      placeholder="ابحث في البطاقات..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  
                  {/* Zettelkasten Sub-Views */}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      className={`btn ${zettelView === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setZettelView('all')}
                    >
                      🗃️ الكل ({zettels.length})
                    </button>
                    <button 
                      className={`btn ${zettelView === 'tree' ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setZettelView('tree')}
                    >
                      🌲 شجرة
                    </button>
                    <button 
                      className={`btn ${zettelView === 'inbox' ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setZettelView('inbox')}
                    >
                      📥 الوارد ({stats.inbox})
                    </button>
                    <button 
                      className={`btn ${zettelView === 'graph' ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setZettelView('graph')}
                    >
                      🕸️ الشبكة
                    </button>
                    <button 
                      className="surprise-btn"
                      style={{ padding: '8px 16px', width: 'auto', fontSize: '13px' }}
                      onClick={() => { setShowSerendipityPanel(true); discoverRandomZettel(); }}
                      title="اكتشاف عشوائي"
                    >
                      🎲 فاجئني
                    </button>
                    
                    <button 
                      className="btn btn-secondary"
                      style={{ padding: '8px 12px', fontSize: '13px', position: 'relative' }}
                      onClick={() => setShowReviewPanel(true)}
                      title="المراجعة المتباعدة"
                    >
                      🔄 مراجعة
                      {reviewQueue.filter(r => r.status === 'overdue' || r.status === 'due-today').length > 0 && (
                        <span style={{
                          position: 'absolute',
                          top: '-4px',
                          right: '-4px',
                          background: '#ef4444',
                          color: 'white',
                          fontSize: '10px',
                          padding: '2px 6px',
                          borderRadius: '10px',
                          minWidth: '18px',
                          textAlign: 'center'
                        }}>
                          {reviewQueue.filter(r => r.status === 'overdue' || r.status === 'due-today').length}
                        </span>
                      )}
                    </button>
                  </div>
                  
                  {/* Phase 9 & 10: Secondary Actions */}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      className="btn btn-secondary"
                      style={{ padding: '6px 10px', fontSize: '12px' }}
                      onClick={() => setShowAnalyticsPanel(true)}
                      title="تحليلات"
                    >
                      📊
                    </button>
                    <button 
                      className="btn btn-secondary"
                      style={{ padding: '6px 10px', fontSize: '12px' }}
                      onClick={() => setShowTagManager(true)}
                      title="إدارة الوسوم"
                    >
                      🏷️
                    </button>
                    <button 
                      className="btn btn-secondary"
                      style={{ padding: '6px 10px', fontSize: '12px' }}
                      onClick={() => setShowTemplatesPanel(true)}
                      title="إدارة القوالب"
                    >
                      📝
                    </button>
                    <button 
                      className={`btn ${showAdvancedSearch ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ padding: '6px 10px', fontSize: '12px', position: 'relative' }}
                      onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
                      title="البحث المتقدم"
                    >
                      🔍
                      {activeFiltersCount > 0 && (
                        <span style={{
                          position: 'absolute', top: '-4px', right: '-4px',
                          background: '#22c55e', color: 'white', fontSize: '9px',
                          padding: '1px 5px', borderRadius: '8px', minWidth: '14px'
                        }}>{activeFiltersCount}</span>
                      )}
                    </button>
                    <button 
                      className="btn btn-secondary"
                      style={{ padding: '6px 10px', fontSize: '12px' }}
                      onClick={() => setShowExportPanel(true)}
                      title="تصدير البطاقات"
                    >
                      📤
                    </button>
                  </div>
                </div>
                
                {/* Phase 10: Advanced Search Panel */}
                {showAdvancedSearch && (
                  <div className="advanced-search-panel" style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ fontWeight: 600, fontSize: '14px' }}>🔍 البحث المتقدم</span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {activeFiltersCount > 0 && (
                          <button 
                            className="btn btn-secondary"
                            style={{ padding: '4px 10px', fontSize: '11px' }}
                            onClick={clearAdvancedFilters}
                          >
                            مسح الكل
                          </button>
                        )}
                        <button 
                          onClick={() => setShowAdvancedSearch(false)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: 'var(--text-muted)' }}
                        >✕</button>
                      </div>
                    </div>
                    
                    <div className="search-filters">
                      <div className="filter-group">
                        <label>النوع</label>
                        <select value={advancedFilters.type} onChange={e => setAdvancedFilters(p => ({...p, type: e.target.value}))}>
                          <option value="">الكل</option>
                          {Object.entries(noteTypes).map(([k, v]) => (
                            <option key={k} value={k}>{v.icon} {v.label}</option>
                          ))}
                        </select>
                      </div>
                      <div className="filter-group">
                        <label>النمو</label>
                        <select value={advancedFilters.growth} onChange={e => setAdvancedFilters(p => ({...p, growth: e.target.value}))}>
                          <option value="">الكل</option>
                          {Object.entries(growthStates).map(([k, v]) => (
                            <option key={k} value={k}>{v.icon} {v.label}</option>
                          ))}
                        </select>
                      </div>
                      <div className="filter-group">
                        <label>الوسم</label>
                        <input 
                          type="text" 
                          placeholder="ابحث بوسم..."
                          value={advancedFilters.tag}
                          onChange={e => setAdvancedFilters(p => ({...p, tag: e.target.value}))}
                        />
                      </div>
                      <div className="filter-group">
                        <label>من تاريخ</label>
                        <input 
                          type="date"
                          value={advancedFilters.dateFrom}
                          onChange={e => setAdvancedFilters(p => ({...p, dateFrom: e.target.value}))}
                        />
                      </div>
                      <div className="filter-group">
                        <label>إلى تاريخ</label>
                        <input 
                          type="date"
                          value={advancedFilters.dateTo}
                          onChange={e => setAdvancedFilters(p => ({...p, dateTo: e.target.value}))}
                        />
                      </div>
                      <div className="filter-group">
                        <label>الروابط</label>
                        <select value={advancedFilters.hasLinks} onChange={e => setAdvancedFilters(p => ({...p, hasLinks: e.target.value}))}>
                          <option value="">الكل</option>
                          <option value="with">لها روابط</option>
                          <option value="without">بدون روابط</option>
                        </select>
                      </div>
                    </div>
                    
                    {activeFiltersCount > 0 && (
                      <div className="active-filters">
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '8px' }}>
                          📌 النتائج: {advancedFilteredZettels.length} بطاقة
                        </span>
                        {advancedFilters.type && (
                          <span className="filter-chip">
                            {noteTypes[advancedFilters.type]?.icon} {noteTypes[advancedFilters.type]?.label}
                            <button onClick={() => setAdvancedFilters(p => ({...p, type: ''}))}>×</button>
                          </span>
                        )}
                        {advancedFilters.growth && (
                          <span className="filter-chip">
                            {growthStates[advancedFilters.growth]?.icon} {growthStates[advancedFilters.growth]?.label}
                            <button onClick={() => setAdvancedFilters(p => ({...p, growth: ''}))}>×</button>
                          </span>
                        )}
                        {advancedFilters.tag && (
                          <span className="filter-chip">
                            #{advancedFilters.tag}
                            <button onClick={() => setAdvancedFilters(p => ({...p, tag: ''}))}>×</button>
                          </span>
                        )}
                        {advancedFilters.dateFrom && (
                          <span className="filter-chip">
                            من: {advancedFilters.dateFrom}
                            <button onClick={() => setAdvancedFilters(p => ({...p, dateFrom: ''}))}>×</button>
                          </span>
                        )}
                        {advancedFilters.dateTo && (
                          <span className="filter-chip">
                            إلى: {advancedFilters.dateTo}
                            <button onClick={() => setAdvancedFilters(p => ({...p, dateTo: ''}))}>×</button>
                          </span>
                        )}
                        {advancedFilters.hasLinks && (
                          <span className="filter-chip">
                            {advancedFilters.hasLinks === 'with' ? '🔗 لها روابط' : '⭕ بدون روابط'}
                            <button onClick={() => setAdvancedFilters(p => ({...p, hasLinks: ''}))}>×</button>
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}
                
                {/* Quick Note Input Box - صندوق التدوين السريع */}
                <div style={{
                  marginBottom: '20px',
                  background: quickNoteExpanded ? 'var(--bg-card)' : 'linear-gradient(135deg, rgba(79, 70, 229, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)',
                  border: quickNoteExpanded ? '2px solid var(--accent)' : '1px dashed var(--border-color)',
                  borderRadius: '12px',
                  padding: quickNoteExpanded ? '16px' : '12px 16px',
                  transition: 'all 0.3s ease',
                  direction: 'rtl'
                }}>
                  {!quickNoteExpanded ? (
                    // Collapsed State - صندوق مطوي مع قوالب
                    <div>
                      <div 
                        onClick={() => setQuickNoteExpanded(true)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          cursor: 'pointer',
                          color: 'var(--text-secondary)',
                          marginBottom: '10px'
                        }}
                      >
                        <span style={{ fontSize: '24px' }}>💡</span>
                        <span style={{ flex: 1, fontSize: '14px' }}>
                          اكتب فكرة سريعة... (انقر للتوسيع)
                        </span>
                        <span style={{ 
                          fontSize: '11px', 
                          background: 'var(--bg-muted)', 
                          padding: '4px 8px', 
                          borderRadius: '6px',
                          color: 'var(--text-muted)'
                        }}>
                          ⚡ تدوين سريع
                        </span>
                      </div>
                      
                      {/* Quick Templates Row - صف القوالب السريعة */}
                      <div style={{ 
                        display: 'flex', 
                        flexWrap: 'wrap', 
                        gap: '6px',
                        paddingTop: '10px',
                        borderTop: '1px dashed var(--border-default)'
                      }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '8px' }}>قوالب:</span>
                        {allTemplates.slice(0, 6).map(template => (
                          <button
                            key={template.id}
                            onClick={(e) => { e.stopPropagation(); applyTemplate(template); }}
                            style={{
                              padding: '4px 10px',
                              fontSize: '11px',
                              background: 'var(--bg-card)',
                              border: '1px solid var(--border-default)',
                              borderRadius: '14px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              transition: 'all 0.2s',
                              color: 'var(--text-primary)'
                            }}
                            onMouseEnter={(e) => {
                              e.target.style.borderColor = 'var(--accent)';
                              e.target.style.background = 'rgba(138, 180, 248, 0.1)';
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.borderColor = 'var(--border-default)';
                              e.target.style.background = 'var(--bg-card)';
                            }}
                            title={`إنشاء ${template.name}`}
                          >
                            <span>{template.icon}</span>
                            <span>{template.name}</span>
                          </button>
                        ))}
                        {allTemplates.length > 6 && (
                          <button
                            onClick={(e) => { e.stopPropagation(); setShowTemplatesPanel(true); }}
                            style={{
                              padding: '4px 10px',
                              fontSize: '11px',
                              background: 'var(--bg-muted)',
                              border: '1px dashed var(--border-default)',
                              borderRadius: '14px',
                              cursor: 'pointer',
                              color: 'var(--text-muted)'
                            }}
                          >
                            +{allTemplates.length - 6} المزيد
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    // Expanded State - صندوق موسّع
                    <div>
                      {/* Header Row */}
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between',
                        marginBottom: '12px',
                        flexWrap: 'wrap',
                        gap: '8px'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '20px' }}>💡</span>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>تدوين سريع</span>
                        </div>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          {/* Note Type Selector */}
                          <select
                            value={quickNoteType}
                            onChange={(e) => setQuickNoteType(e.target.value)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: '6px',
                              border: '1px solid var(--border-color)',
                              background: 'var(--bg-muted)',
                              color: 'var(--text-primary)',
                              fontSize: '12px',
                              cursor: 'pointer'
                            }}
                          >
                            <option value="fleeting">⚡ عابرة</option>
                            <option value="literature">📚 أدبية</option>
                            <option value="permanent">💎 دائمة</option>
                            <option value="project">🎯 مشروع</option>
                          </select>
                          
                          {/* Project Selector */}
                          <select
                            value={quickNoteProject}
                            onChange={(e) => setQuickNoteProject(e.target.value)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: '6px',
                              border: '1px solid var(--border-color)',
                              background: quickNoteProject ? 'rgba(245, 158, 11, 0.1)' : 'var(--bg-muted)',
                              color: quickNoteProject ? '#f59e0b' : 'var(--text-primary)',
                              fontSize: '12px',
                              cursor: 'pointer'
                            }}
                          >
                            <option value="">📋 بدون مشروع</option>
                            {Object.entries(alDhafarSystem.P?.subs || {}).map(([id, info]) => (
                              <option key={id} value={id}>{info.icon} {info.nameAr}</option>
                            ))}
                          </select>
                          
                          {/* Category Selector */}
                          <select
                            value={quickNoteCategory}
                            onChange={(e) => setQuickNoteCategory(e.target.value)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: '6px',
                              border: '1px solid var(--border-color)',
                              background: quickNoteCategory ? 'rgba(79, 70, 229, 0.1)' : 'var(--bg-muted)',
                              color: quickNoteCategory ? 'var(--accent)' : 'var(--text-primary)',
                              fontSize: '12px',
                              cursor: 'pointer',
                              maxWidth: '150px'
                            }}
                          >
                            <option value="">🏛️ بدون تصنيف</option>
                            {Object.entries(alDhafarSystem).filter(([k]) => k !== 'P').map(([mainKey, mainCat]) => (
                              <optgroup key={mainKey} label={`${mainCat.icon} ${mainCat.nameAr}`}>
                                {Object.entries(mainCat.subs || {}).slice(0, 5).map(([subKey, subCat]) => (
                                  <option key={subKey} value={subKey}>{subCat.nameAr}</option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                          
                          <button
                            onClick={() => setQuickNoteExpanded(false)}
                            style={{
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              fontSize: '18px',
                              color: 'var(--text-muted)',
                              padding: '4px'
                            }}
                            title="طي الصندوق"
                          >
                            ▲
                          </button>
                        </div>
                      </div>
                      
                      {/* Phase 10: Markdown Toolbar */}
                      <div className="editor-toolbar">
                        <button className="toolbar-btn" onClick={() => insertMarkdown('quick-note-textarea', '**', '**', 'نص عريض')} title="عريض (Ctrl+B)">𝐁</button>
                        <button className="toolbar-btn" onClick={() => insertMarkdown('quick-note-textarea', '*', '*', 'نص مائل')} title="مائل (Ctrl+I)">𝐼</button>
                        <button className="toolbar-btn" onClick={() => insertMarkdown('quick-note-textarea', '~~', '~~', 'نص مشطوب')} title="مشطوب">S̶</button>
                        <button className="toolbar-btn" onClick={() => insertMarkdown('quick-note-textarea', '`', '`', 'كود')} title="كود">{'</>'}</button>
                        <span className="toolbar-divider" />
                        <button className="toolbar-btn" onClick={() => insertMarkdown('quick-note-textarea', '# ', '', 'عنوان')} title="عنوان 1">H1</button>
                        <button className="toolbar-btn" onClick={() => insertMarkdown('quick-note-textarea', '## ', '', 'عنوان')} title="عنوان 2">H2</button>
                        <button className="toolbar-btn" onClick={() => insertMarkdown('quick-note-textarea', '### ', '', 'عنوان')} title="عنوان 3">H3</button>
                        <span className="toolbar-divider" />
                        <button className="toolbar-btn" onClick={() => insertMarkdown('quick-note-textarea', '- ', '', 'عنصر')} title="قائمة نقطية">•</button>
                        <button className="toolbar-btn" onClick={() => insertMarkdown('quick-note-textarea', '1. ', '', 'عنصر')} title="قائمة رقمية">1.</button>
                        <button className="toolbar-btn" onClick={() => insertMarkdown('quick-note-textarea', '- [ ] ', '', 'مهمة')} title="مهمة">☐</button>
                        <span className="toolbar-divider" />
                        <button className="toolbar-btn" onClick={() => insertMarkdown('quick-note-textarea', '> ', '', 'اقتباس')} title="اقتباس">❝</button>
                        <button className="toolbar-btn" onClick={() => insertMarkdown('quick-note-textarea', '[', '](url)', 'نص الرابط')} title="رابط">🔗</button>
                        <button className="toolbar-btn" onClick={() => insertMarkdown('quick-note-textarea', '\n| عمود 1 | عمود 2 |\n|--------|--------|\n| خلية | خلية |\n', '', '')} title="جدول">▦</button>
                        <button className="toolbar-btn" onClick={() => insertMarkdown('quick-note-textarea', '\n---\n', '', '')} title="خط فاصل">―</button>
                      </div>
                      
                      {/* Text Input Area - قابل للسحب */}
                      <textarea
                        id="quick-note-textarea"
                        autoFocus
                        value={quickNoteText}
                        onChange={(e) => {
                          const textarea = e.target;
                          const value = e.target.value;
                          const cursorPos = textarea.selectionStart;
                          
                          // ذكاء القوائم: إذا ضغط Enter في نهاية سطر يبدأ بنقطة أو رقم
                          if (value.length > quickNoteText.length) {
                            const addedChar = value[cursorPos - 1];
                            if (addedChar === '\n' && cursorPos > 1) {
                              const textBeforeCursor = value.slice(0, cursorPos - 1);
                              const lines = textBeforeCursor.split('\n');
                              const lastLine = lines[lines.length - 1];
                              
                              // تحقق من التعداد النقطي
                              const bulletMatch = lastLine.match(/^(\s*)(•|-|\*)\s/);
                              if (bulletMatch) {
                                // إذا السطر السابق كان فارغاً (فقط النقطة)، أوقف القائمة
                                if (lastLine.trim() === bulletMatch[2]) {
                                  const newValue = textBeforeCursor.slice(0, -lastLine.length) + '\n';
                                  setQuickNoteText(newValue);
                                  setTimeout(() => {
                                    textarea.selectionStart = textarea.selectionEnd = newValue.length;
                                  }, 0);
                                  return;
                                }
                                // استمر في القائمة
                                const prefix = bulletMatch[1] + bulletMatch[2] + ' ';
                                const newValue = value.slice(0, cursorPos) + prefix + value.slice(cursorPos);
                                setQuickNoteText(newValue);
                                setTimeout(() => {
                                  textarea.selectionStart = textarea.selectionEnd = cursorPos + prefix.length;
                                }, 0);
                                return;
                              }
                              
                              // تحقق من التعداد الرقمي
                              const numberMatch = lastLine.match(/^(\s*)(\d+)\.\s/);
                              if (numberMatch) {
                                const num = parseInt(numberMatch[2]);
                                // إذا السطر السابق كان فارغاً (فقط الرقم)، أوقف القائمة
                                if (lastLine.trim() === `${num}.`) {
                                  const newValue = textBeforeCursor.slice(0, -lastLine.length) + '\n';
                                  setQuickNoteText(newValue);
                                  setTimeout(() => {
                                    textarea.selectionStart = textarea.selectionEnd = newValue.length;
                                  }, 0);
                                  return;
                                }
                                // استمر في القائمة مع زيادة الرقم
                                const prefix = numberMatch[1] + (num + 1) + '. ';
                                const newValue = value.slice(0, cursorPos) + prefix + value.slice(cursorPos);
                                setQuickNoteText(newValue);
                                setTimeout(() => {
                                  textarea.selectionStart = textarea.selectionEnd = cursorPos + prefix.length;
                                }, 0);
                                return;
                              }
                            }
                          }
                          
                          setQuickNoteText(value);
                        }}
                        onKeyDown={(e) => {
                          const textarea = e.target;
                          const start = textarea.selectionStart;
                          const end = textarea.selectionEnd;
                          const selectedText = quickNoteText.substring(start, end);
                          
                          // Ctrl+Enter للحفظ
                          if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                            e.preventDefault();
                            handleQuickNoteSave();
                            return;
                          }
                          
                          // Ctrl+B للتعريض (Bold)
                          if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
                            e.preventDefault();
                            const newText = quickNoteText.slice(0, start) + `**${selectedText}**` + quickNoteText.slice(end);
                            setQuickNoteText(newText);
                            setTimeout(() => {
                              if (selectedText) {
                                textarea.selectionStart = start;
                                textarea.selectionEnd = end + 4;
                              } else {
                                textarea.selectionStart = textarea.selectionEnd = start + 2;
                              }
                            }, 0);
                            return;
                          }
                          
                          // Ctrl+I للتمييل (Italic)
                          if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
                            e.preventDefault();
                            const newText = quickNoteText.slice(0, start) + `*${selectedText}*` + quickNoteText.slice(end);
                            setQuickNoteText(newText);
                            setTimeout(() => {
                              if (selectedText) {
                                textarea.selectionStart = start;
                                textarea.selectionEnd = end + 2;
                              } else {
                                textarea.selectionStart = textarea.selectionEnd = start + 1;
                              }
                            }, 0);
                            return;
                          }
                          
                          // Escape للطي
                          if (e.key === 'Escape') {
                            setQuickNoteExpanded(false);
                            return;
                          }
                          
                          // Tab للمسافة البادئة
                          if (e.key === 'Tab') {
                            e.preventDefault();
                            const newValue = quickNoteText.slice(0, start) + '  ' + quickNoteText.slice(end);
                            setQuickNoteText(newValue);
                            setTimeout(() => {
                              textarea.selectionStart = textarea.selectionEnd = start + 2;
                            }, 0);
                            return;
                          }
                          
                          // # للعناوين في بداية السطر
                          if (e.key === ' ' && start > 0) {
                            const textBefore = quickNoteText.slice(0, start);
                            const lastNewline = textBefore.lastIndexOf('\n');
                            const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;
                            const currentLine = textBefore.slice(lineStart);
                            
                            // تحويل # إلى عنوان
                            if (currentLine === '#') {
                              e.preventDefault();
                              const newText = quickNoteText.slice(0, lineStart) + '# ' + quickNoteText.slice(start);
                              setQuickNoteText(newText);
                              setTimeout(() => {
                                textarea.selectionStart = textarea.selectionEnd = lineStart + 2;
                              }, 0);
                              return;
                            }
                            if (currentLine === '##') {
                              e.preventDefault();
                              const newText = quickNoteText.slice(0, lineStart) + '## ' + quickNoteText.slice(start);
                              setQuickNoteText(newText);
                              setTimeout(() => {
                                textarea.selectionStart = textarea.selectionEnd = lineStart + 3;
                              }, 0);
                              return;
                            }
                            if (currentLine === '###') {
                              e.preventDefault();
                              const newText = quickNoteText.slice(0, lineStart) + '### ' + quickNoteText.slice(start);
                              setQuickNoteText(newText);
                              setTimeout(() => {
                                textarea.selectionStart = textarea.selectionEnd = lineStart + 4;
                              }, 0);
                              return;
                            }
                          }
                        }}
                        placeholder="اكتب فكرتك هنا... السطر الأول سيكون العنوان

# عنوان رئيسي | ## عنوان فرعي | ### عنوان ثالث
• أو - للتعداد النقطي | 1. للتعداد الرقمي
Ctrl+B تعريض | Ctrl+I تمييل | Ctrl+Enter حفظ"
                        style={{
                          width: '100%',
                          minHeight: `${quickNoteHeight}px`,
                          padding: '12px',
                          border: '1px solid var(--border-color)',
                          borderRadius: '8px',
                          background: 'var(--bg-page)',
                          color: 'var(--text-primary)',
                          fontSize: '14px',
                          lineHeight: 1.7,
                          resize: 'vertical',
                          fontFamily: 'inherit',
                          direction: 'rtl'
                        }}
                      />
                      
                      {/* Resize Handle & Status */}
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between',
                        marginTop: '8px',
                        paddingTop: '8px',
                        borderTop: '1px dashed var(--border-color)'
                      }}>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {quickNoteText.length > 0 && (
                            <span>📝 {quickNoteText.length} حرف</span>
                          )}
                          {quickNoteProject && (
                            <span style={{ color: '#f59e0b' }}>
                              📋 {alDhafarSystem.P?.subs?.[quickNoteProject]?.nameAr}
                            </span>
                          )}
                          {quickNoteCategory && (
                            <span style={{ color: 'var(--accent)' }}>
                              🏛️ {quickNoteCategory}
                            </span>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            className="btn btn-secondary"
                            onClick={() => setQuickNoteText('')}
                            disabled={!quickNoteText}
                            style={{ fontSize: '12px', padding: '6px 12px', opacity: quickNoteText ? 1 : 0.5 }}
                          >
                            🗑️ مسح
                          </button>
                          <button
                            className="btn btn-primary"
                            onClick={handleQuickNoteSave}
                            disabled={!quickNoteText.trim()}
                            style={{ 
                              fontSize: '12px', 
                              padding: '6px 16px',
                              opacity: quickNoteText.trim() ? 1 : 0.5
                            }}
                          >
                            💾 حفظ (Ctrl+Enter)
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Sorting, Grouping & Multi-Select Toolbar - شريط الفرز والتجميع والتحديد */}
                {(zettelView === 'all' || zettelView === 'tree') && (
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '12px',
                    marginBottom: '16px',
                    padding: '12px',
                    background: 'var(--bg-muted)',
                    borderRadius: '10px',
                    alignItems: 'center',
                    direction: 'rtl'
                  }}>
                    {/* Sort By */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>📊 فرز:</span>
                      <select
                        value={zettelSortBy}
                        onChange={(e) => setZettelSortBy(e.target.value)}
                        style={{
                          padding: '5px 10px',
                          borderRadius: '6px',
                          border: '1px solid var(--border-color)',
                          background: 'var(--bg-card)',
                          color: 'var(--text-primary)',
                          fontSize: '12px',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="created">تاريخ الإنشاء</option>
                        <option value="modified">تاريخ التعديل</option>
                        <option value="title">العنوان</option>
                        <option value="zettelId">الترقيم</option>
                        <option value="links">الروابط</option>
                        <option value="visits">الزيارات</option>
                      </select>
                      <button
                        onClick={() => setZettelSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                        style={{
                          padding: '5px 8px',
                          borderRadius: '6px',
                          border: '1px solid var(--border-color)',
                          background: 'var(--bg-card)',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                        title={zettelSortOrder === 'asc' ? 'تصاعدي' : 'تنازلي'}
                      >
                        {zettelSortOrder === 'asc' ? '↑' : '↓'}
                      </button>
                    </div>
                    
                    {/* Group By */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>📁 تجميع:</span>
                      <select
                        value={zettelGroupBy}
                        onChange={(e) => setZettelGroupBy(e.target.value)}
                        style={{
                          padding: '5px 10px',
                          borderRadius: '6px',
                          border: '1px solid var(--border-color)',
                          background: 'var(--bg-card)',
                          color: 'var(--text-primary)',
                          fontSize: '12px',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="none">بدون تجميع</option>
                        <option value="type">النوع</option>
                        <option value="growth">حالة النمو</option>
                        <option value="source">المصدر</option>
                        <option value="project">المشروع</option>
                        <option value="tags">الوسم الأول</option>
                        <option value="month">الشهر</option>
                        <option value="year">السنة</option>
                      </select>
                    </div>
                    
                    <div style={{ flex: 1 }} />
                    
                    {/* Font Size Control */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>🔤</span>
                      <button
                        onClick={() => setCardFontSize(s => Math.max(8, s - 2))}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          border: '1px solid var(--border-color)',
                          background: 'var(--bg-card)',
                          cursor: 'pointer',
                          fontSize: '11px'
                        }}
                      >
                        A-
                      </button>
                      <span style={{ fontSize: '11px', minWidth: '25px', textAlign: 'center' }}>{cardFontSize}</span>
                      <button
                        onClick={() => setCardFontSize(s => Math.min(32, s + 2))}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '4px',
                          border: '1px solid var(--border-color)',
                          background: 'var(--bg-card)',
                          cursor: 'pointer',
                          fontSize: '11px'
                        }}
                      >
                        A+
                      </button>
                    </div>
                    
                    {/* Card Columns Control - عدد البطاقات في الصف */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>📐</span>
                      {[1, 3, 5].map(cols => (
                        <button
                          key={cols}
                          onClick={() => handleColumnChange(cols)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '4px',
                            border: cardColumns === cols ? '2px solid var(--accent)' : '1px solid var(--border-color)',
                            background: cardColumns === cols ? 'rgba(79, 70, 229, 0.1)' : 'var(--bg-card)',
                            color: cardColumns === cols ? 'var(--accent)' : 'var(--text-primary)',
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: cardColumns === cols ? 600 : 400
                          }}
                          title={cols === 1 ? 'بطاقة واحدة دائماً' : cols === 3 ? 'حتى 3 بطاقات (متجاوب)' : 'حتى 5 بطاقات (متجاوب)'}
                        >
                          {cols === 1 ? '١' : cols === 3 ? '٣' : '٥'}
                        </button>
                      ))}
                    </div>
                    
                    {/* Multi-Select Toggle */}
                    <button
                      onClick={() => {
                        setMultiSelectMode(!multiSelectMode);
                        if (multiSelectMode) clearZettelSelection();
                      }}
                      className={`btn ${multiSelectMode ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ fontSize: '12px', padding: '5px 12px' }}
                    >
                      ☑️ {multiSelectMode ? 'إلغاء التحديد' : 'تحديد متعدد'}
                    </button>
                  </div>
                )}
                
                {/* Multi-Select Actions Bar */}
                {multiSelectMode && selectedZettelIds.size > 0 && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '16px',
                    padding: '12px 16px',
                    background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.15) 0%, rgba(168, 85, 247, 0.15) 100%)',
                    borderRadius: '10px',
                    border: '1px solid var(--accent)',
                    direction: 'rtl'
                  }}>
                    <div style={{ 
                      fontWeight: 600, 
                      color: 'var(--accent)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <span style={{ 
                        background: 'var(--accent)', 
                        color: 'white', 
                        padding: '2px 8px', 
                        borderRadius: '10px',
                        fontSize: '12px'
                      }}>
                        {selectedZettelIds.size}
                      </span>
                      بطاقة محددة
                    </div>
                    
                    <div style={{ flex: 1 }} />
                    
                    <button
                      onClick={selectAllZettels}
                      className="btn btn-secondary"
                      style={{ fontSize: '11px', padding: '4px 10px' }}
                    >
                      تحديد الكل
                    </button>
                    
                    <div style={{ width: '1px', height: '20px', background: 'var(--border-color)' }} />
                    
                    {/* Bulk Project Link */}
                    <select
                      onChange={(e) => { if (e.target.value) bulkLinkToProject(e.target.value); e.target.value = ''; }}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        border: '1px solid var(--border-color)',
                        background: 'var(--bg-card)',
                        fontSize: '11px',
                        cursor: 'pointer'
                      }}
                      defaultValue=""
                    >
                      <option value="" disabled>📋 ربط بمشروع...</option>
                      {Object.entries(alDhafarSystem.P?.subs || {}).map(([id, info]) => (
                        <option key={id} value={id}>{info.icon} {info.nameAr}</option>
                      ))}
                    </select>
                    
                    {/* Bulk Type Change */}
                    <select
                      onChange={(e) => { if (e.target.value) bulkChangeType(e.target.value); e.target.value = ''; }}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        border: '1px solid var(--border-color)',
                        background: 'var(--bg-card)',
                        fontSize: '11px',
                        cursor: 'pointer'
                      }}
                      defaultValue=""
                    >
                      <option value="" disabled>📝 تغيير النوع...</option>
                      {Object.entries(noteTypes).map(([type, info]) => (
                        <option key={type} value={type}>{info.icon} {info.nameAr}</option>
                      ))}
                    </select>
                    
                    {/* Bulk Growth Change */}
                    <select
                      onChange={(e) => { if (e.target.value) bulkChangeGrowth(e.target.value); e.target.value = ''; }}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        border: '1px solid var(--border-color)',
                        background: 'var(--bg-card)',
                        fontSize: '11px',
                        cursor: 'pointer'
                      }}
                      defaultValue=""
                    >
                      <option value="" disabled>🌱 تغيير النمو...</option>
                      {Object.entries(growthStates).map(([state, info]) => (
                        <option key={state} value={state}>{info.icon} {info.nameAr}</option>
                      ))}
                    </select>
                    
                    <div style={{ width: '1px', height: '20px', background: 'var(--border-color)' }} />
                    
                    <button
                      onClick={bulkDeleteZettels}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        border: '1px solid #ef4444',
                        background: 'rgba(239, 68, 68, 0.1)',
                        color: '#ef4444',
                        fontSize: '11px',
                        cursor: 'pointer'
                      }}
                    >
                      🗑️ حذف المحدد
                    </button>
                    
                    <button
                      onClick={clearZettelSelection}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        border: 'none',
                        background: 'transparent',
                        cursor: 'pointer',
                        fontSize: '14px',
                        color: 'var(--text-muted)'
                      }}
                    >
                      ✕
                    </button>
                  </div>
                )}
                
                {/* Inbox View */}
                {zettelView === 'inbox' && (
                  <div>
                    <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <h3 style={{ fontSize: '18px', marginBottom: '4px' }}>📥 صندوق الوارد</h3>
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                          {inboxItems.length} تظليل بانتظار التحويل إلى بطاقات
                        </p>
                      </div>
                      {inboxItems.length > 0 && (
                        <button className="btn btn-secondary" onClick={() => {
                          inboxItems.slice(0, 5).forEach(item => convertInboxToZettel(item));
                        }}>
                          ⚡ تحويل الكل
                        </button>
                      )}
                    </div>
                    
                    {inboxItems.length === 0 ? (
                      <div className="empty-state">
                        <div className="empty-icon">✅</div>
                        <h3 className="empty-title">صندوق الوارد فارغ</h3>
                        <p className="empty-text">كل التظليلات تم تحويلها إلى بطاقات</p>
                      </div>
                    ) : (
                      <div className="zettel-grid">
                        {inboxItems.map(item => (
                          <div key={item.id} className="zettel-card inbox-card" onClick={() => convertInboxToZettel(item)}>
                            <div className="inbox-header">
                              <span style={{ background: item.color, padding: '2px 8px', borderRadius: '4px', fontSize: '11px' }}>
                                ص {item.page}
                              </span>
                              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                {new Date(item.timestamp).toLocaleDateString('ar-SA')}
                              </span>
                            </div>
                            <div style={{ fontSize: '13px', lineHeight: 1.6, marginBottom: '12px' }}>
                              "{item.text?.slice(0, 100)}{item.text?.length > 100 ? '...' : ''}"
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                              📖 {item.refTitle?.slice(0, 30)}...
                            </div>
                            <button className="btn btn-primary" style={{ marginTop: '12px', width: '100%' }}>
                              🗃️ تحويل إلى بطاقة
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                
                {/* Graph View */}
                {zettelView === 'graph' && (
                  <div style={{ height: '500px', background: 'var(--bg-card)', borderRadius: '12px', position: 'relative', overflow: 'hidden' }}>
                    <svg width="100%" height="100%" style={{ display: 'block' }}>
                      {/* Links */}
                      {zettels.flatMap(z => 
                        (z.links || []).map(linkId => {
                          const target = zettels.find(t => t.zettelId === linkId);
                          if (!target) return null;
                          
                          const sourceIndex = zettels.findIndex(t => t.id === z.id);
                          const targetIndex = zettels.findIndex(t => t.id === target.id);
                          const total = zettels.length;
                          const radius = 180;
                          const centerX = 350;
                          const centerY = 250;
                          
                          const sourceAngle = (sourceIndex / total) * 2 * Math.PI - Math.PI / 2;
                          const targetAngle = (targetIndex / total) * 2 * Math.PI - Math.PI / 2;
                          
                          const x1 = centerX + radius * Math.cos(sourceAngle);
                          const y1 = centerY + radius * Math.sin(sourceAngle);
                          const x2 = centerX + radius * Math.cos(targetAngle);
                          const y2 = centerY + radius * Math.sin(targetAngle);
                          
                          return (
                            <line
                              key={`${z.id}-${linkId}`}
                              x1={x1} y1={y1}
                              x2={x2} y2={y2}
                              stroke="var(--border-color)"
                              strokeWidth="1"
                              opacity="0.5"
                            />
                          );
                        })
                      )}
                      
                      {/* Nodes */}
                      {zettels.map((z, i) => {
                        const total = zettels.length;
                        const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
                        const radius = 180;
                        const x = 350 + radius * Math.cos(angle);
                        const y = 250 + radius * Math.sin(angle);
                        const typeConfig = noteTypes[z.type];
                        
                        return (
                          <g key={z.id} style={{ cursor: 'pointer' }} onClick={() => startEditingZettel(z)}>
                            <circle
                              cx={x} cy={y} r="20"
                              fill={typeConfig?.color || '#4F46E5'}
                              stroke={editingZettelId === z.id ? '#fff' : 'none'}
                              strokeWidth="3"
                            />
                            <text x={x} y={y + 4} textAnchor="middle" fontSize="12" fill="#fff">
                              {z.zettelId}
                            </text>
                            <title>{z.title}</title>
                          </g>
                        );
                      })}
                    </svg>
                    
                    {/* Graph Stats */}
                    <div style={{
                      position: 'absolute', bottom: '16px', right: '16px',
                      background: 'var(--bg-muted)', padding: '12px 16px', borderRadius: '8px',
                      fontSize: '12px', direction: 'rtl'
                    }}>
                      <div style={{ marginBottom: '4px' }}>🔵 العقد: {zettels.length}</div>
                      <div style={{ marginBottom: '4px' }}>🔗 الروابط: {zettels.reduce((acc, z) => acc + (z.links?.length || 0), 0)}</div>
                      <div>🚫 اليتيمة: {stats.orphanZettels}</div>
                    </div>
                  </div>
                )}
                
                {/* All Zettels */}
                {zettelView === 'all' && (
                  <>
                    {filteredZettels.length === 0 ? (
                      <div className="empty-state">
                        <div className="empty-icon">🗃️</div>
                        <h3 className="empty-title">لا توجد بطاقات</h3>
                        <p className="empty-text">أضف بطاقات Zettel للبدء</p>
                      </div>
                    ) : (
                      <>
                        {/* Grouped Display */}
                        {Object.entries(sortedAndGroupedZettels).map(([groupKey, groupZettels]) => (
                          <div key={groupKey} style={{ marginBottom: zettelGroupBy !== 'none' ? '24px' : '0' }}>
                            {/* Group Header */}
                            {zettelGroupBy !== 'none' && (
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                marginBottom: '12px',
                                paddingBottom: '8px',
                                borderBottom: '2px solid var(--border-color)'
                              }}>
                                <span style={{ 
                                  fontSize: '14px', 
                                  fontWeight: 600,
                                  color: noteTypes[groupKey]?.color || growthStates[groupKey]?.color || 'var(--text-primary)'
                                }}>
                                  {noteTypes[groupKey]?.icon || growthStates[groupKey]?.icon || ''} {getGroupLabel(groupKey, zettelGroupBy)}
                                </span>
                                <span style={{ 
                                  fontSize: '11px', 
                                  background: 'var(--bg-muted)', 
                                  padding: '2px 8px', 
                                  borderRadius: '10px',
                                  color: 'var(--text-muted)'
                                }}>
                                  {groupZettels.length}
                                </span>
                              </div>
                            )}
                            
                            {/* Cards Grid - متجاوب مع عرض المتصفح بالنسب المئوية */}
                            <div 
                              className="zettel-grid"
                              style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '16px'
                              }}
                            >
                              {groupZettels.map(z => {
                                const typeConfig = noteTypes[z.type];
                                const growthConfig = growthStates[z.growth];
                                const isEditing = editingZettelId === z.id;
                                const isSelected = selectedZettelIds.has(z.id);
                                const sourceRef = z.sourceRef ? getSourceRef(z.sourceRef) : null;
                                
                                // حساب عرض البطاقة بالنسبة المئوية
                                const cardWidth = cardColumns === 1 
                                  ? '100%' 
                                  : cardColumns === 5 
                                    ? 'calc(20% - 13px)' // 5 بطاقات مع gap
                                    : 'calc(33.33% - 11px)'; // 3 بطاقات مع gap
                                
                                return (
                                  <div
                                    key={z.id}
                                    className={`zettel-card ${isEditing ? 'editing' : ''} ${isSelected ? 'selected' : ''}`}
                                    style={{ 
                                      '--zettel-color': typeConfig?.color,
                                      border: isEditing ? '2px solid var(--accent)' : isSelected ? '2px solid #22c55e' : undefined,
                                      background: isEditing ? 'var(--bg-card)' : isSelected ? 'rgba(34, 197, 94, 0.05)' : undefined,
                                      position: 'relative',
                                      fontSize: `${cardFontSize}px`,
                                      flex: `0 0 ${cardWidth}`,
                                      minWidth: cardColumns === 1 ? '100%' : cardColumns === 5 ? '150px' : '200px',
                                      maxWidth: '100%',
                                      boxSizing: 'border-box'
                                    }}
                                  >
                                    {/* Multi-Select Checkbox */}
                                    {multiSelectMode && (
                                      <div 
                                        onClick={(e) => { e.stopPropagation(); toggleZettelSelection(z.id); }}
                                        style={{
                                          position: 'absolute',
                                          top: '8px',
                                          left: '8px',
                                          width: '22px',
                                          height: '22px',
                                          borderRadius: '6px',
                                          border: isSelected ? '2px solid #22c55e' : '2px solid var(--border-color)',
                                          background: isSelected ? '#22c55e' : 'var(--bg-card)',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          cursor: 'pointer',
                                          zIndex: 10,
                                          transition: 'all 0.2s'
                                        }}
                                      >
                                        {isSelected && <span style={{ color: 'white', fontSize: '14px' }}>✓</span>}
                                      </div>
                                    )}
                                    
                                    {isEditing ? (
                                      // ========== وضع التعديل ==========
                                      <div style={{ direction: 'rtl' }}>
                                        {/* Header with ID and actions */}
                                        <div style={{ 
                                          display: 'flex', 
                                          alignItems: 'center', 
                                          justifyContent: 'space-between',
                                          marginBottom: '12px',
                                          paddingBottom: '8px',
                                          borderBottom: '1px solid var(--border-color)'
                                        }}>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span className="folgezettel-id">{z.zettelId}</span>
                                            <span style={{ fontSize: '11px', color: 'var(--accent)', fontWeight: 600 }}>✏️ تعديل</span>
                                          </div>
                                          <button
                                            onClick={(e) => { e.stopPropagation(); cancelEditingZettel(); }}
                                            style={{
                                              background: 'none',
                                              border: 'none',
                                              cursor: 'pointer',
                                              fontSize: '16px',
                                              color: 'var(--text-muted)',
                                              padding: '4px'
                                            }}
                                          >
                                            ✕
                                          </button>
                                        </div>
                                        
                                        {/* Type & Growth Selectors */}
                                        <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                                          <select
                                            value={editingZettelData.type}
                                            onChange={(e) => setEditingZettelData(prev => ({ ...prev, type: e.target.value }))}
                                            style={{
                                              flex: 1,
                                              padding: '6px 8px',
                                              borderRadius: '6px',
                                              border: '1px solid var(--border-color)',
                                              background: 'var(--bg-muted)',
                                              color: 'var(--text-primary)',
                                              fontSize: '12px'
                                            }}
                                          >
                                            {Object.entries(noteTypes).map(([t, info]) => (
                                              <option key={t} value={t}>{info.icon} {info.nameAr}</option>
                                            ))}
                                          </select>
                                          <select
                                            value={editingZettelData.growth}
                                            onChange={(e) => setEditingZettelData(prev => ({ ...prev, growth: e.target.value }))}
                                            style={{
                                              flex: 1,
                                              padding: '6px 8px',
                                              borderRadius: '6px',
                                              border: '1px solid var(--border-color)',
                                              background: 'var(--bg-muted)',
                                              color: 'var(--text-primary)',
                                              fontSize: '12px'
                                            }}
                                          >
                                            {Object.entries(growthStates).map(([s, info]) => (
                                              <option key={s} value={s}>{info.icon} {info.nameAr}</option>
                                            ))}
                                          </select>
                                        </div>
                                        
                                        {/* Title Input */}
                                        <input
                                          type="text"
                                          value={editingZettelData.title}
                                          onChange={(e) => setEditingZettelData(prev => ({ ...prev, title: e.target.value }))}
                                          placeholder="عنوان البطاقة..."
                                          style={{
                                            width: '100%',
                                            padding: '8px 10px',
                                            marginBottom: '8px',
                                            borderRadius: '6px',
                                            border: '1px solid var(--border-color)',
                                            background: 'var(--bg-page)',
                                            color: 'var(--text-primary)',
                                            fontSize: '14px',
                                            fontWeight: 600
                                          }}
                                        />
                                        
                                        {/* Visual Zettel Image Display */}
                                        {editingZettelData.image && (
                                          <div style={{
                                            marginBottom: '12px',
                                            borderRadius: '8px',
                                            overflow: 'hidden',
                                            border: '2px solid var(--accent)',
                                            background: 'white',
                                            position: 'relative'
                                          }}>
                                            <div style={{
                                              position: 'absolute',
                                              top: '8px',
                                              right: '8px',
                                              display: 'flex',
                                              gap: '4px',
                                              zIndex: 10
                                            }}>
                                              <span style={{
                                                background: 'rgba(79, 70, 229, 0.9)',
                                                color: 'white',
                                                padding: '4px 8px',
                                                borderRadius: '4px',
                                                fontSize: '10px',
                                                fontWeight: 600
                                              }}>
                                                🖼️ صورة مرفقة
                                              </span>
                                              <button
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  if (confirm('هل تريد حذف الصورة؟')) {
                                                    setEditingZettelData(prev => ({ ...prev, image: null, type: 'literature' }));
                                                  }
                                                }}
                                                style={{
                                                  background: 'rgba(239, 68, 68, 0.9)',
                                                  color: 'white',
                                                  border: 'none',
                                                  padding: '4px 8px',
                                                  borderRadius: '4px',
                                                  fontSize: '10px',
                                                  cursor: 'pointer'
                                                }}
                                                title="حذف الصورة"
                                              >
                                                ✕
                                              </button>
                                            </div>
                                            <img 
                                              src={editingZettelData.image} 
                                              alt={editingZettelData.title}
                                              style={{
                                                width: '100%',
                                                maxHeight: '250px',
                                                objectFit: 'contain',
                                                display: 'block'
                                              }}
                                            />
                                          </div>
                                        )}
                                        
                                        {/* Content Textarea with keyboard shortcuts */}
                                        <textarea
                                          id={`edit-content-${z.id}`}
                                          value={editingZettelData.content}
                                          onChange={(e) => {
                                            const textarea = e.target;
                                            const value = e.target.value;
                                            const cursorPos = textarea.selectionStart;
                                            
                                            // ذكاء القوائم: إذا ضغط Enter في نهاية سطر يبدأ بنقطة أو رقم
                                            if (value.length > editingZettelData.content.length) {
                                              const addedChar = value[cursorPos - 1];
                                              if (addedChar === '\n' && cursorPos > 1) {
                                                const textBeforeCursor = value.slice(0, cursorPos - 1);
                                                const lines = textBeforeCursor.split('\n');
                                                const lastLine = lines[lines.length - 1];
                                                
                                                // تحقق من التعداد النقطي
                                                const bulletMatch = lastLine.match(/^(\s*)(•|-|\*)\s/);
                                                if (bulletMatch) {
                                                  if (lastLine.trim() === bulletMatch[2]) {
                                                    const newValue = textBeforeCursor.slice(0, -lastLine.length) + '\n';
                                                    setEditingZettelData(prev => ({ ...prev, content: newValue }));
                                                    setTimeout(() => { textarea.selectionStart = textarea.selectionEnd = newValue.length; }, 0);
                                                    return;
                                                  }
                                                  const prefix = bulletMatch[1] + bulletMatch[2] + ' ';
                                                  const newValue = value.slice(0, cursorPos) + prefix + value.slice(cursorPos);
                                                  setEditingZettelData(prev => ({ ...prev, content: newValue }));
                                                  setTimeout(() => { textarea.selectionStart = textarea.selectionEnd = cursorPos + prefix.length; }, 0);
                                                  return;
                                                }
                                                
                                                // تحقق من التعداد الرقمي
                                                const numberMatch = lastLine.match(/^(\s*)(\d+)\.\s/);
                                                if (numberMatch) {
                                                  const num = parseInt(numberMatch[2]);
                                                  if (lastLine.trim() === `${num}.`) {
                                                    const newValue = textBeforeCursor.slice(0, -lastLine.length) + '\n';
                                                    setEditingZettelData(prev => ({ ...prev, content: newValue }));
                                                    setTimeout(() => { textarea.selectionStart = textarea.selectionEnd = newValue.length; }, 0);
                                                    return;
                                                  }
                                                  const prefix = numberMatch[1] + (num + 1) + '. ';
                                                  const newValue = value.slice(0, cursorPos) + prefix + value.slice(cursorPos);
                                                  setEditingZettelData(prev => ({ ...prev, content: newValue }));
                                                  setTimeout(() => { textarea.selectionStart = textarea.selectionEnd = cursorPos + prefix.length; }, 0);
                                                  return;
                                                }
                                              }
                                            }
                                            
                                            setEditingZettelData(prev => ({ ...prev, content: value }));
                                          }}
                                          onKeyDown={(e) => {
                                            const textarea = e.target;
                                            const start = textarea.selectionStart;
                                            const end = textarea.selectionEnd;
                                            const text = editingZettelData.content;
                                            const selectedText = text.substring(start, end);
                                            
                                            // Ctrl+B للتعريض
                                            if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
                                              e.preventDefault();
                                              const newText = text.slice(0, start) + `**${selectedText}**` + text.slice(end);
                                              setEditingZettelData(prev => ({ ...prev, content: newText }));
                                              setTimeout(() => {
                                                textarea.selectionStart = selectedText ? start : start + 2;
                                                textarea.selectionEnd = selectedText ? end + 4 : start + 2;
                                              }, 0);
                                              return;
                                            }
                                            
                                            // Ctrl+I للتمييل
                                            if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
                                              e.preventDefault();
                                              const newText = text.slice(0, start) + `*${selectedText}*` + text.slice(end);
                                              setEditingZettelData(prev => ({ ...prev, content: newText }));
                                              setTimeout(() => {
                                                textarea.selectionStart = selectedText ? start : start + 1;
                                                textarea.selectionEnd = selectedText ? end + 2 : start + 1;
                                              }, 0);
                                              return;
                                            }
                                            
                                            // Tab للمسافة البادئة
                                            if (e.key === 'Tab') {
                                              e.preventDefault();
                                              const newText = text.slice(0, start) + '  ' + text.slice(end);
                                              setEditingZettelData(prev => ({ ...prev, content: newText }));
                                              setTimeout(() => { textarea.selectionStart = textarea.selectionEnd = start + 2; }, 0);
                                              return;
                                            }
                                            
                                            // # للعناوين
                                            if (e.key === ' ' && start > 0) {
                                              const textBefore = text.slice(0, start);
                                              const lastNewline = textBefore.lastIndexOf('\n');
                                              const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;
                                              const currentLine = textBefore.slice(lineStart);
                                              
                                              if (currentLine === '#' || currentLine === '##' || currentLine === '###') {
                                                e.preventDefault();
                                                const newText = text.slice(0, lineStart) + currentLine + ' ' + text.slice(start);
                                                setEditingZettelData(prev => ({ ...prev, content: newText }));
                                                setTimeout(() => { textarea.selectionStart = textarea.selectionEnd = lineStart + currentLine.length + 1; }, 0);
                                                return;
                                              }
                                            }
                                          }}
                                          placeholder={editingZettelData.image 
                                            ? "أضف تعليقاً أو وصفاً للصورة..." 
                                            : "محتوى البطاقة...\nCtrl+B تعريض | Ctrl+I تمييل | # عنوان"}
                                          style={{
                                            width: '100%',
                                            minHeight: editingZettelData.image ? '60px' : '100px',
                                            padding: '10px',
                                            marginBottom: '10px',
                                            borderRadius: '6px',
                                            border: '1px solid var(--border-color)',
                                            background: 'var(--bg-page)',
                                            color: 'var(--text-primary)',
                                            fontSize: '13px',
                                            lineHeight: 1.6,
                                            resize: 'vertical',
                                            fontFamily: 'inherit'
                                          }}
                                        />
                                        
                                        {/* Tags Input */}
                                        <input
                                          type="text"
                                          value={editingZettelData.tags}
                                          onChange={(e) => setEditingZettelData(prev => ({ ...prev, tags: e.target.value }))}
                                          placeholder="الوسوم (مفصولة بفواصل)..."
                                          style={{
                                            width: '100%',
                                            padding: '6px 10px',
                                            marginBottom: '12px',
                                            borderRadius: '6px',
                                            border: '1px solid var(--border-color)',
                                            background: 'var(--bg-page)',
                                            color: 'var(--text-primary)',
                                            fontSize: '12px'
                                          }}
                                        />
                                        
                                        {/* Links Management Section */}
                                        <div style={{
                                          marginBottom: '12px',
                                          padding: '10px',
                                          background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%)',
                                          borderRadius: '8px',
                                          border: '1px dashed rgba(79, 70, 229, 0.3)'
                                        }}>
                                          <div style={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            justifyContent: 'space-between',
                                            marginBottom: '8px' 
                                          }}>
                                            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent)' }}>
                                              🔗 الروابط ({editingZettelData.links?.length || 0})
                                            </span>
                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setShowLinkSearch(!showLinkSearch);
                                              }}
                                              style={{
                                                fontSize: '10px',
                                                padding: '2px 8px',
                                                background: 'var(--accent)',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '4px',
                                                cursor: 'pointer'
                                              }}
                                            >
                                              {showLinkSearch ? '✕ إغلاق' : '+ إضافة رابط'}
                                            </button>
                                          </div>
                                          
                                          {/* Link Search */}
                                          {showLinkSearch && (
                                            <div style={{ marginBottom: '8px' }}>
                                              <input
                                                type="text"
                                                value={linkSearchQuery}
                                                onChange={(e) => setLinkSearchQuery(e.target.value)}
                                                placeholder="ابحث برقم البطاقة أو العنوان..."
                                                style={{
                                                  width: '100%',
                                                  padding: '6px 10px',
                                                  marginBottom: '6px',
                                                  borderRadius: '4px',
                                                  border: '1px solid var(--border-color)',
                                                  background: 'white',
                                                  fontSize: '11px'
                                                }}
                                                onClick={(e) => e.stopPropagation()}
                                              />
                                              {linkSearchQuery && (
                                                <div style={{
                                                  maxHeight: '120px',
                                                  overflowY: 'auto',
                                                  background: 'white',
                                                  border: '1px solid var(--border-color)',
                                                  borderRadius: '4px'
                                                }}>
                                                  {zettels
                                                    .filter(zz => 
                                                      zz.id !== z.id && 
                                                      !editingZettelData.links?.includes(zz.zettelId) &&
                                                      (zz.zettelId.toLowerCase().includes(linkSearchQuery.toLowerCase()) ||
                                                       zz.title.toLowerCase().includes(linkSearchQuery.toLowerCase()))
                                                    )
                                                    .slice(0, 5)
                                                    .map(zz => (
                                                      <button
                                                        key={zz.id}
                                                        type="button"
                                                        onClick={(e) => {
                                                          e.stopPropagation();
                                                          setEditingZettelData(prev => ({
                                                            ...prev,
                                                            links: [...(prev.links || []), zz.zettelId]
                                                          }));
                                                          setLinkSearchQuery('');
                                                        }}
                                                        style={{
                                                          width: '100%',
                                                          padding: '6px 10px',
                                                          background: 'none',
                                                          border: 'none',
                                                          borderBottom: '1px solid var(--border-color)',
                                                          textAlign: 'right',
                                                          cursor: 'pointer',
                                                          display: 'flex',
                                                          alignItems: 'center',
                                                          gap: '8px'
                                                        }}
                                                      >
                                                        <span style={{ 
                                                          fontFamily: 'monospace', 
                                                          color: 'var(--accent)',
                                                          fontWeight: 600,
                                                          fontSize: '11px'
                                                        }}>
                                                          {zz.zettelId}
                                                        </span>
                                                        <span style={{ fontSize: '11px', flex: 1 }}>
                                                          {zz.title?.slice(0, 30)}...
                                                        </span>
                                                        <span style={{ fontSize: '10px' }}>
                                                          {noteTypes[zz.type]?.icon}
                                                        </span>
                                                      </button>
                                                    ))
                                                  }
                                                  {zettels.filter(zz => 
                                                    zz.id !== z.id && 
                                                    !editingZettelData.links?.includes(zz.zettelId) &&
                                                    (zz.zettelId.toLowerCase().includes(linkSearchQuery.toLowerCase()) ||
                                                     zz.title.toLowerCase().includes(linkSearchQuery.toLowerCase()))
                                                  ).length === 0 && (
                                                    <div style={{ 
                                                      padding: '10px', 
                                                      textAlign: 'center', 
                                                      color: 'var(--text-muted)',
                                                      fontSize: '11px'
                                                    }}>
                                                      لا توجد نتائج
                                                    </div>
                                                  )}
                                                </div>
                                              )}
                                            </div>
                                          )}
                                          
                                          {/* Phase 8: Smart Link Suggestions */}
                                          {!showLinkSearch && getSuggestedLinks(z, 3).length > 0 && (
                                            <div style={{ marginTop: '8px', padding: '8px', background: 'rgba(99, 102, 241, 0.08)', borderRadius: '6px', border: '1px dashed rgba(99, 102, 241, 0.3)' }}>
                                              <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <span>🔍</span> اقتراحات ذكية
                                              </div>
                                              {getSuggestedLinks(z, 3).map(({ zettel: suggestion, similarity }) => (
                                                <div key={suggestion.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 0', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                                                  <div className="similarity-bar" style={{ width: '30px' }}>
                                                    <div className="similarity-fill" style={{ width: `${similarity}%`, background: similarity >= 50 ? '#10b981' : similarity >= 30 ? '#f59e0b' : '#6366f1' }} />
                                                  </div>
                                                  <span style={{ fontSize: '9px', fontWeight: 600, minWidth: '22px' }}>{similarity}%</span>
                                                  <span style={{ fontSize: '10px', fontFamily: 'monospace', color: '#6366f1' }}>{suggestion.zettelId}</span>
                                                  <span style={{ fontSize: '10px', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{suggestion.title?.slice(0, 20)}</span>
                                                  <button
                                                    type="button"
                                                    onClick={(e) => {
                                                      e.stopPropagation();
                                                      setEditingZettelData(prev => ({
                                                        ...prev,
                                                        links: [...(prev.links || []), suggestion.zettelId]
                                                      }));
                                                    }}
                                                    className="quick-link-btn"
                                                    style={{ width: '22px', height: '22px', fontSize: '10px' }}
                                                    title="ربط سريع"
                                                  >
                                                    🔗
                                                  </button>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                          
                                          {/* Current Links */}
                                          {editingZettelData.links?.length > 0 ? (
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                              {editingZettelData.links.map(linkId => {
                                                const linkedZettel = zettels.find(zz => zz.zettelId === linkId);
                                                return (
                                                  <span
                                                    key={linkId}
                                                    style={{
                                                      fontSize: '10px',
                                                      padding: '3px 6px',
                                                      background: 'white',
                                                      border: '1px solid var(--border-color)',
                                                      borderRadius: '4px',
                                                      display: 'flex',
                                                      alignItems: 'center',
                                                      gap: '4px'
                                                    }}
                                                  >
                                                    <span style={{ fontFamily: 'monospace', color: 'var(--accent)' }}>
                                                      {linkId}
                                                    </span>
                                                    {linkedZettel && (
                                                      <span style={{ color: 'var(--text-muted)' }}>
                                                        {linkedZettel.title?.slice(0, 12)}...
                                                      </span>
                                                    )}
                                                    <button
                                                      type="button"
                                                      onClick={(e) => {
                                                        e.stopPropagation();
                                                        setEditingZettelData(prev => ({
                                                          ...prev,
                                                          links: prev.links.filter(l => l !== linkId)
                                                        }));
                                                      }}
                                                      style={{
                                                        background: 'none',
                                                        border: 'none',
                                                        color: '#ef4444',
                                                        cursor: 'pointer',
                                                        padding: '0 2px',
                                                        fontSize: '10px'
                                                      }}
                                                    >
                                                      ✕
                                                    </button>
                                                  </span>
                                                );
                                              })}
                                            </div>
                                          ) : (
                                            <div style={{ 
                                              fontSize: '10px', 
                                              color: 'var(--text-muted)',
                                              textAlign: 'center',
                                              padding: '4px'
                                            }}>
                                              لا توجد روابط - أضف روابط لبطاقات أخرى
                                            </div>
                                          )}
                                        </div>
                                        
                                        {/* Action Buttons */}
                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'space-between' }}>
                                          <button
                                            onClick={(e) => { e.stopPropagation(); deleteZettel(z.id); }}
                                            style={{
                                              padding: '6px 12px',
                                              borderRadius: '6px',
                                              border: '1px solid #ef4444',
                                              background: 'rgba(239, 68, 68, 0.1)',
                                              color: '#ef4444',
                                              fontSize: '12px',
                                              cursor: 'pointer'
                                            }}
                                          >
                                            🗑️ حذف
                                          </button>
                                          <div style={{ display: 'flex', gap: '8px' }}>
                                            <button
                                              onClick={(e) => { e.stopPropagation(); cancelEditingZettel(); }}
                                              className="btn btn-secondary"
                                              style={{ fontSize: '12px', padding: '6px 14px' }}
                                            >
                                              إلغاء
                                            </button>
                                            <button
                                              onClick={(e) => { e.stopPropagation(); saveEditedZettel(); }}
                                              className="btn btn-primary"
                                              style={{ fontSize: '12px', padding: '6px 14px' }}
                                            >
                                              💾 حفظ
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    ) : (
                                      // ========== وضع العرض ==========
                                      <>
                                        {/* Source Thumbnail - Large for single column */}
                                        {sourceRef?.cover && cardColumns === 1 && (
                                          <div 
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setActiveView('library');
                                              setSelectedRef(references.find(r => r.id === z.sourceRef));
                                            }}
                                            style={{
                                              float: 'left',
                                              marginLeft: '16px',
                                              marginBottom: '8px',
                                              width: '120px',
                                              height: '160px',
                                              borderRadius: '8px',
                                              overflow: 'hidden',
                                              boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                                              border: '2px solid var(--border-color)',
                                              cursor: 'pointer',
                                              transition: 'all 0.3s ease',
                                              position: 'relative'
                                            }}
                                            onMouseEnter={(e) => {
                                              e.currentTarget.style.transform = 'scale(1.05)';
                                              e.currentTarget.style.boxShadow = '0 6px 16px rgba(79, 70, 229, 0.3)';
                                            }}
                                            onMouseLeave={(e) => {
                                              e.currentTarget.style.transform = 'scale(1)';
                                              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
                                            }}
                                            title={`📖 فتح: ${sourceRef.title}`}
                                          >
                                            <img 
                                              src={sourceRef.cover} 
                                              alt={sourceRef.title} 
                                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                            <div style={{
                                              position: 'absolute',
                                              bottom: 0,
                                              left: 0,
                                              right: 0,
                                              background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
                                              color: 'white',
                                              padding: '8px 6px 6px',
                                              fontSize: '10px',
                                              textAlign: 'center'
                                            }}>
                                              📖 فتح المصدر
                                            </div>
                                          </div>
                                        )}
                                        
                                        {/* Source Thumbnail - Small for multi-column */}
                                        {sourceRef?.cover && cardColumns !== 1 && (
                                          <div 
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setActiveView('library');
                                              setSelectedRef(references.find(r => r.id === z.sourceRef));
                                            }}
                                            style={{
                                              position: 'absolute',
                                              top: '8px',
                                              right: '8px',
                                              width: '36px',
                                              height: '48px',
                                              borderRadius: '4px',
                                              overflow: 'hidden',
                                              boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                                              border: '1px solid var(--border-color)',
                                              cursor: 'pointer',
                                              transition: 'all 0.2s'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                                            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                            title={`📖 فتح: ${sourceRef.title}`}
                                          >
                                            <img 
                                              src={sourceRef.cover} 
                                              alt="" 
                                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                          </div>
                                        )}
                                        
                                        <div className="zettel-header">
                                          <span className="folgezettel-id">{z.zettelId}</span>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <span className="zettel-type">{typeConfig?.icon} {growthConfig?.icon}</span>
                                            
                                            {/* Copy Button */}
                                            <button
                                              onClick={(e) => { e.stopPropagation(); copyZettelToClipboard(z); }}
                                              style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                fontSize: '12px',
                                                opacity: 0.5,
                                                padding: '2px 4px',
                                                borderRadius: '4px',
                                                transition: 'all 0.2s'
                                              }}
                                              onMouseEnter={(e) => e.target.style.opacity = 1}
                                              onMouseLeave={(e) => e.target.style.opacity = 0.5}
                                              title="نسخ البطاقة"
                                            >
                                              📋
                                            </button>
                                            
                                            {/* Project Link Button */}
                                            <button
                                              onClick={(e) => { 
                                                e.stopPropagation(); 
                                                setZettelForProject(z);
                                                setShowZettelProjectModal(true);
                                              }}
                                              style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                fontSize: '12px',
                                                opacity: z.linkedProjects?.length ? 1 : 0.5,
                                                padding: '2px 4px',
                                                borderRadius: '4px',
                                                transition: 'all 0.2s',
                                                color: z.linkedProjects?.length ? '#f59e0b' : 'inherit'
                                              }}
                                              onMouseEnter={(e) => e.target.style.opacity = 1}
                                              onMouseLeave={(e) => e.target.style.opacity = z.linkedProjects?.length ? 1 : 0.5}
                                              title={z.linkedProjects?.length ? `مرتبط بـ ${z.linkedProjects.length} مشروع` : 'ربط بمشروع'}
                                            >
                                              📋
                                            </button>
                                            
                                            {/* Edit Button */}
                                            <button
                                              onClick={(e) => { e.stopPropagation(); startEditingZettel(z); }}
                                              style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                fontSize: '14px',
                                                opacity: 0.6,
                                                padding: '2px 4px',
                                                borderRadius: '4px',
                                                transition: 'all 0.2s'
                                              }}
                                              onMouseEnter={(e) => e.target.style.opacity = 1}
                                              onMouseLeave={(e) => e.target.style.opacity = 0.6}
                                              title="تعديل البطاقة"
                                            >
                                              ✏️
                                            </button>
                                            
                                            {/* Phase 8: Thinking Trail Button */}
                                            <button
                                              onClick={(e) => { 
                                                e.stopPropagation();
                                                e.preventDefault();
                                                setTrailZettel(z);
                                                setShowThinkingTrail(true); 
                                              }}
                                              style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                fontSize: '14px',
                                                opacity: (z.links?.length || z.backlinks?.length) ? 0.6 : 0.3,
                                                padding: '2px 4px',
                                                borderRadius: '4px',
                                                transition: 'all 0.2s'
                                              }}
                                              onMouseEnter={(e) => e.target.style.opacity = 1}
                                              onMouseLeave={(e) => e.target.style.opacity = (z.links?.length || z.backlinks?.length) ? 0.6 : 0.3}
                                              title="عرض مسار التفكير"
                                            >
                                              📈
                                            </button>
                                          </div>
                                        </div>
                                        <div 
                                          className="zettel-title" 
                                          onClick={() => { startEditingZettel(z); trackZettelVisit(z.id); }}
                                          style={{ cursor: 'pointer', paddingLeft: (sourceRef?.cover && cardColumns !== 1) ? '44px' : '0' }}
                                        >
                                          {z.title}
                                        </div>
                                        
                                        {/* Zettel Image - if exists */}
                                        {z.image && (
                                          <div style={{
                                            margin: '8px 0',
                                            borderRadius: '8px',
                                            overflow: 'hidden',
                                            border: '1px solid var(--border-color)',
                                            background: 'white'
                                          }}>
                                            <img 
                                              src={z.image} 
                                              alt={z.title}
                                              style={{
                                                width: '100%',
                                                maxHeight: cardColumns === 1 ? '300px' : '150px',
                                                objectFit: 'contain',
                                                display: 'block'
                                              }}
                                            />
                                          </div>
                                        )}
                                        
                                        {/* Hub Note Special Display */}
                                        {z.type === 'hub' ? (
                                          <div 
                                            onClick={() => { startEditingZettel(z); trackZettelVisit(z.id); }}
                                            style={{ cursor: 'pointer' }}
                                          >
                                            {/* Hub Description */}
                                            {z.content && (
                                              <div 
                                                style={{ 
                                                  fontSize: '12px', 
                                                  color: 'var(--text-secondary)', 
                                                  marginBottom: '12px',
                                                  lineHeight: 1.5
                                                }}
                                                dangerouslySetInnerHTML={{ __html: renderMarkdown(z.content.split('\n').filter(l => !l.startsWith('-') && !l.startsWith('*') && !l.match(/^\[\[/)).join('\n')) }}
                                              />
                                            )}
                                            
                                            {/* Hub Links Grid */}
                                            <div style={{
                                              display: 'grid',
                                              gridTemplateColumns: cardColumns === 1 ? 'repeat(2, 1fr)' : '1fr',
                                              gap: '6px',
                                              padding: '10px',
                                              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(139, 92, 246, 0.03) 100%)',
                                              borderRadius: '8px',
                                              border: '1px solid rgba(139, 92, 246, 0.2)'
                                            }}>
                                              <div style={{
                                                gridColumn: cardColumns === 1 ? '1 / -1' : '1',
                                                fontSize: '10px',
                                                color: '#8b5cf6',
                                                fontWeight: 600,
                                                marginBottom: '4px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '4px'
                                              }}>
                                                🔗 الروابط المحورية ({z.links?.length || 0})
                                              </div>
                                              {z.links?.slice(0, 8).map(linkId => {
                                                const linkedZettel = zettels.find(zz => zz.zettelId === linkId);
                                                return linkedZettel ? (
                                                  <button
                                                    key={linkId}
                                                    onClick={(e) => {
                                                      e.stopPropagation();
                                                      startEditingZettel(linkedZettel);
                                                      trackZettelVisit(linkedZettel.id);
                                                    }}
                                                    style={{
                                                      display: 'flex',
                                                      alignItems: 'center',
                                                      gap: '6px',
                                                      padding: '8px 10px',
                                                      background: 'white',
                                                      border: '1px solid var(--border-color)',
                                                      borderRadius: '6px',
                                                      cursor: 'pointer',
                                                      textAlign: 'right',
                                                      transition: 'all 0.2s'
                                                    }}
                                                    onMouseEnter={(e) => {
                                                      e.currentTarget.style.borderColor = '#8b5cf6';
                                                      e.currentTarget.style.background = 'rgba(139, 92, 246, 0.05)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                      e.currentTarget.style.borderColor = 'var(--border-color)';
                                                      e.currentTarget.style.background = 'white';
                                                    }}
                                                  >
                                                    <span style={{ fontSize: '14px' }}>
                                                      {noteTypes[linkedZettel.type]?.icon}
                                                    </span>
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                      <div style={{ 
                                                        fontSize: '10px', 
                                                        color: '#8b5cf6',
                                                        fontFamily: 'monospace',
                                                        fontWeight: 600
                                                      }}>
                                                        {linkId}
                                                      </div>
                                                      <div style={{ 
                                                        fontSize: '11px',
                                                        color: 'var(--text-primary)',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap'
                                                      }}>
                                                        {linkedZettel.title?.slice(0, 25)}{linkedZettel.title?.length > 25 ? '...' : ''}
                                                      </div>
                                                    </div>
                                                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>→</span>
                                                  </button>
                                                ) : (
                                                  <span key={linkId} style={{
                                                    fontSize: '11px',
                                                    padding: '8px',
                                                    background: 'rgba(239, 68, 68, 0.1)',
                                                    color: '#ef4444',
                                                    borderRadius: '6px',
                                                    textAlign: 'center'
                                                  }}>
                                                    {linkId} ⚠️ غير موجود
                                                  </span>
                                                );
                                              })}
                                              {z.links?.length > 8 && (
                                                <div style={{
                                                  gridColumn: cardColumns === 1 ? '1 / -1' : '1',
                                                  textAlign: 'center',
                                                  fontSize: '11px',
                                                  color: 'var(--text-muted)',
                                                  padding: '4px'
                                                }}>
                                                  + {z.links.length - 8} روابط أخرى
                                                </div>
                                              )}
                                              {(!z.links || z.links.length === 0) && (
                                                <div style={{
                                                  gridColumn: cardColumns === 1 ? '1 / -1' : '1',
                                                  textAlign: 'center',
                                                  fontSize: '11px',
                                                  color: 'var(--text-muted)',
                                                  padding: '12px'
                                                }}>
                                                  أضف روابط لجعل هذه البطاقة محوراً
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                        ) : z.type === 'structure' ? (
                                          /* Structure Note Special Display - Table of Contents Style */
                                          <div 
                                            onClick={() => { startEditingZettel(z); trackZettelVisit(z.id); }}
                                            style={{ cursor: 'pointer' }}
                                          >
                                            {/* Structure Description */}
                                            {z.content && !z.content.match(/^[\d\-\*]/) && (
                                              <div 
                                                style={{ 
                                                  fontSize: '12px', 
                                                  color: 'var(--text-secondary)', 
                                                  marginBottom: '12px',
                                                  lineHeight: 1.5,
                                                  fontStyle: 'italic'
                                                }}
                                              >
                                                {z.content.split('\n')[0]}
                                              </div>
                                            )}
                                            
                                            {/* Structure Outline */}
                                            <div style={{
                                              padding: '12px',
                                              background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.08) 0%, rgba(6, 182, 212, 0.02) 100%)',
                                              borderRadius: '8px',
                                              border: '1px solid rgba(6, 182, 212, 0.2)',
                                              borderRight: '3px solid #06b6d4'
                                            }}>
                                              <div style={{
                                                fontSize: '10px',
                                                color: '#06b6d4',
                                                fontWeight: 600,
                                                marginBottom: '8px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '4px'
                                              }}>
                                                🏗️ فهرس الموضوع
                                              </div>
                                              
                                              {/* Render linked zettels as outline */}
                                              {z.links?.length > 0 ? (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                  {z.links.slice(0, 10).map((linkId, idx) => {
                                                    const linkedZettel = zettels.find(zz => zz.zettelId === linkId);
                                                    const depth = linkedZettel?.zettelId?.replace(/^\d+/, '').length || 0;
                                                    return linkedZettel ? (
                                                      <button
                                                        key={linkId}
                                                        onClick={(e) => {
                                                          e.stopPropagation();
                                                          startEditingZettel(linkedZettel);
                                                          trackZettelVisit(linkedZettel.id);
                                                        }}
                                                        style={{
                                                          display: 'flex',
                                                          alignItems: 'center',
                                                          gap: '8px',
                                                          padding: '6px 10px',
                                                          paddingRight: `${10 + depth * 12}px`,
                                                          background: 'white',
                                                          border: 'none',
                                                          borderRadius: '4px',
                                                          cursor: 'pointer',
                                                          textAlign: 'right',
                                                          transition: 'all 0.2s'
                                                        }}
                                                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(6, 182, 212, 0.1)'}
                                                        onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                                                      >
                                                        <span style={{ 
                                                          fontSize: '11px', 
                                                          color: '#06b6d4',
                                                          fontFamily: 'monospace',
                                                          fontWeight: 600,
                                                          minWidth: '40px'
                                                        }}>
                                                          {idx + 1}.
                                                        </span>
                                                        <span style={{ 
                                                          fontSize: '12px',
                                                          color: 'var(--text-primary)',
                                                          flex: 1
                                                        }}>
                                                          {linkedZettel.title}
                                                        </span>
                                                        <span style={{ 
                                                          fontSize: '9px', 
                                                          color: 'var(--text-muted)',
                                                          fontFamily: 'monospace'
                                                        }}>
                                                          [{linkId}]
                                                        </span>
                                                      </button>
                                                    ) : (
                                                      <span key={linkId} style={{
                                                        fontSize: '11px',
                                                        padding: '6px 10px',
                                                        color: '#ef4444'
                                                      }}>
                                                        {idx + 1}. {linkId} ⚠️
                                                      </span>
                                                    );
                                                  })}
                                                  {z.links.length > 10 && (
                                                    <div style={{
                                                      textAlign: 'center',
                                                      fontSize: '11px',
                                                      color: 'var(--text-muted)',
                                                      padding: '4px'
                                                    }}>
                                                      + {z.links.length - 10} عناصر أخرى
                                                    </div>
                                                  )}
                                                </div>
                                              ) : (
                                                <div style={{
                                                  textAlign: 'center',
                                                  fontSize: '11px',
                                                  color: 'var(--text-muted)',
                                                  padding: '12px'
                                                }}>
                                                  أضف روابط لبناء فهرس الموضوع
                                                </div>
                                              )}
                                              
                                              {/* Gap indicator */}
                                              {z.content?.includes('❓') && (
                                                <div style={{
                                                  marginTop: '10px',
                                                  padding: '8px',
                                                  background: 'rgba(245, 158, 11, 0.1)',
                                                  borderRadius: '4px',
                                                  fontSize: '11px',
                                                  color: '#f59e0b'
                                                }}>
                                                  ❓ هناك فجوات تحتاج بحث
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                        ) : (
                                          <div 
                                            className="zettel-content"
                                            onClick={() => { startEditingZettel(z); trackZettelVisit(z.id); }}
                                            style={{ cursor: 'pointer' }}
                                            dangerouslySetInnerHTML={{ __html: renderMarkdown(z.content) }}
                                          />
                                        )}
                                        
                                        {/* Clear float for single column */}
                                        {cardColumns === 1 && <div style={{ clear: 'both' }} />}
                                        
                                        {/* Source Info for single column */}
                                        {cardColumns === 1 && sourceRef && (
                                          <div 
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              setActiveView('library');
                                              setSelectedRef(references.find(r => r.id === z.sourceRef));
                                            }}
                                            style={{
                                              display: 'flex',
                                              alignItems: 'center',
                                              gap: '8px',
                                              padding: '8px 12px',
                                              marginTop: '12px',
                                              background: 'var(--bg-muted)',
                                              borderRadius: '8px',
                                              cursor: 'pointer',
                                              transition: 'all 0.2s'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(79, 70, 229, 0.1)'}
                                            onMouseLeave={(e) => e.currentTarget.style.background = 'var(--bg-muted)'}
                                          >
                                            <span style={{ fontSize: '16px' }}>📖</span>
                                            <div style={{ flex: 1 }}>
                                              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                                                {sourceRef.title?.slice(0, 50)}{sourceRef.title?.length > 50 ? '...' : ''}
                                              </div>
                                              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                                {sourceRef.author} {z.sourcePage ? `• ص${z.sourcePage}` : ''}
                                              </div>
                                            </div>
                                            <span style={{ fontSize: '12px', color: 'var(--accent)' }}>←</span>
                                          </div>
                                        )}
                                        
                                        {/* Linked Projects Badges */}
                                        {z.linkedProjects?.length > 0 && (
                                          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '8px' }}>
                                            {z.linkedProjects.slice(0, 2).map(pId => {
                                              const proj = alDhafarSystem.P?.subs?.[pId];
                                              return proj ? (
                                                <span key={pId} style={{
                                                  fontSize: '10px',
                                                  padding: '2px 6px',
                                                  background: 'rgba(245, 158, 11, 0.15)',
                                                  color: '#f59e0b',
                                                  borderRadius: '4px'
                                                }}>
                                                  {proj.icon} {proj.nameAr}
                                                </span>
                                              ) : null;
                                            })}
                                            {z.linkedProjects.length > 2 && (
                                              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>+{z.linkedProjects.length - 2}</span>
                                            )}
                                          </div>
                                        )}
                                        
                                        {/* Links & Backlinks Section */}
                                        {((z.links?.length > 0) || (z.backlinks?.length > 0)) && (
                                          <div style={{
                                            marginTop: '12px',
                                            padding: '10px',
                                            background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%)',
                                            borderRadius: '8px',
                                            border: '1px solid rgba(79, 70, 229, 0.1)'
                                          }}>
                                            {/* Outgoing Links */}
                                            {z.links?.length > 0 && (
                                              <div style={{ marginBottom: z.backlinks?.length > 0 ? '8px' : 0 }}>
                                                <div style={{ 
                                                  fontSize: '10px', 
                                                  color: 'var(--accent)', 
                                                  marginBottom: '4px',
                                                  fontWeight: 600 
                                                }}>
                                                  🔗 روابط صادرة ({z.links.length})
                                                </div>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                                  {z.links.slice(0, 5).map(linkId => {
                                                    const linkedZettel = zettels.find(zz => zz.zettelId === linkId);
                                                    return linkedZettel ? (
                                                      <button
                                                        key={linkId}
                                                        onClick={(e) => {
                                                          e.stopPropagation();
                                                          startEditingZettel(linkedZettel);
                                                          trackZettelVisit(linkedZettel.id);
                                                        }}
                                                        style={{
                                                          fontSize: '10px',
                                                          padding: '3px 8px',
                                                          background: 'white',
                                                          border: '1px solid var(--border-color)',
                                                          borderRadius: '4px',
                                                          cursor: 'pointer',
                                                          display: 'flex',
                                                          alignItems: 'center',
                                                          gap: '4px',
                                                          color: 'var(--text-primary)'
                                                        }}
                                                        title={linkedZettel.title}
                                                      >
                                                        <span style={{ 
                                                          fontFamily: 'monospace', 
                                                          color: 'var(--accent)',
                                                          fontWeight: 600
                                                        }}>
                                                          {linkId}
                                                        </span>
                                                        <span style={{ 
                                                          maxWidth: '80px', 
                                                          overflow: 'hidden', 
                                                          textOverflow: 'ellipsis',
                                                          whiteSpace: 'nowrap'
                                                        }}>
                                                          {linkedZettel.title?.slice(0, 15)}...
                                                        </span>
                                                      </button>
                                                    ) : (
                                                      <span key={linkId} style={{
                                                        fontSize: '10px',
                                                        padding: '3px 8px',
                                                        background: 'rgba(239, 68, 68, 0.1)',
                                                        color: '#ef4444',
                                                        borderRadius: '4px'
                                                      }}>
                                                        {linkId} ⚠️
                                                      </span>
                                                    );
                                                  })}
                                                  {z.links.length > 5 && (
                                                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                                                      +{z.links.length - 5}
                                                    </span>
                                                  )}
                                                </div>
                                              </div>
                                            )}
                                            
                                            {/* Incoming Backlinks */}
                                            {z.backlinks?.length > 0 && (
                                              <div>
                                                <div style={{ 
                                                  fontSize: '10px', 
                                                  color: '#10b981', 
                                                  marginBottom: '4px',
                                                  fontWeight: 600 
                                                }}>
                                                  ↩️ روابط واردة ({z.backlinks.length})
                                                </div>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                                  {z.backlinks.slice(0, 5).map(linkId => {
                                                    const linkedZettel = zettels.find(zz => zz.zettelId === linkId);
                                                    return linkedZettel ? (
                                                      <button
                                                        key={linkId}
                                                        onClick={(e) => {
                                                          e.stopPropagation();
                                                          startEditingZettel(linkedZettel);
                                                          trackZettelVisit(linkedZettel.id);
                                                        }}
                                                        style={{
                                                          fontSize: '10px',
                                                          padding: '3px 8px',
                                                          background: 'white',
                                                          border: '1px solid var(--border-color)',
                                                          borderRadius: '4px',
                                                          cursor: 'pointer',
                                                          display: 'flex',
                                                          alignItems: 'center',
                                                          gap: '4px',
                                                          color: 'var(--text-primary)'
                                                        }}
                                                        title={linkedZettel.title}
                                                      >
                                                        <span style={{ 
                                                          fontFamily: 'monospace', 
                                                          color: '#10b981',
                                                          fontWeight: 600
                                                        }}>
                                                          {linkId}
                                                        </span>
                                                        <span style={{ 
                                                          maxWidth: '80px', 
                                                          overflow: 'hidden', 
                                                          textOverflow: 'ellipsis',
                                                          whiteSpace: 'nowrap'
                                                        }}>
                                                          {linkedZettel.title?.slice(0, 15)}...
                                                        </span>
                                                      </button>
                                                    ) : (
                                                      <span key={linkId} style={{
                                                        fontSize: '10px',
                                                        padding: '3px 8px',
                                                        background: 'rgba(239, 68, 68, 0.1)',
                                                        color: '#ef4444',
                                                        borderRadius: '4px'
                                                      }}>
                                                        {linkId} ⚠️
                                                      </span>
                                                    );
                                                  })}
                                                  {z.backlinks.length > 5 && (
                                                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                                                      +{z.backlinks.length - 5}
                                                    </span>
                                                  )}
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        )}
                                        
                                        <div className="zettel-meta">
                                          <span>🔗 {z.links?.length || 0}</span>
                                          <span>↩️ {z.backlinks?.length || 0}</span>
                                          <span title="الزيارات">👁️ {z.visits || 0}</span>
                                          {z.tags?.slice(0, 2).map(t => (
                                            <span key={t} className="zettel-link">#{t}</span>
                                          ))}
                                        </div>
                                      </>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </>
                )}
                {/* Tree View - Hierarchical Folgezettel Display */}
                {zettelView === 'tree' && (
                  <div>
                    <div style={{ marginBottom: '16px' }}>
                      <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>🌲 العرض الهرمي (Folgezettel)</h3>
                      <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                        عرض البطاقات حسب تسلسل التفكير - اسحب البطاقات لإعادة ترتيبها
                      </p>
                    </div>
                    
                    {zettels.length === 0 ? (
                      <div className="empty-state">
                        <div className="empty-icon">🌲</div>
                        <h3 className="empty-title">لا توجد بطاقات</h3>
                        <p className="empty-text">أضف بطاقات Zettel للبدء</p>
                      </div>
                    ) : (
                      <div className="zettel-tree">
                        {(() => {
                          const toggleExpand = (zettelId) => {
                            setTreeExpandedNodes(prev => {
                              const newSet = new Set(prev);
                              if (newSet.has(zettelId)) newSet.delete(zettelId);
                              else newSet.add(zettelId);
                              return newSet;
                            });
                          };
                          
                          const handleDragStart = (e, zettel) => {
                            setTreeDraggedZettel(zettel);
                            e.dataTransfer.effectAllowed = 'move';
                          };
                          
                          const handleDragOver = (e, targetZettel) => {
                            e.preventDefault();
                            if (treeDraggedZettel && treeDraggedZettel.id !== targetZettel.id) {
                              setTreeDropTarget(targetZettel.id);
                            }
                          };
                          
                          const handleDragLeave = () => {
                            setTreeDropTarget(null);
                          };
                          
                          const handleTreeDrop = (e, targetZettel, position = 'after') => {
                            e.preventDefault();
                            if (!treeDraggedZettel || treeDraggedZettel.id === targetZettel.id) {
                              setTreeDraggedZettel(null);
                              setTreeDropTarget(null);
                              return;
                            }
                            
                            // إعادة ترقيم البطاقة المسحوبة
                            const newZettelId = generateFolgezettelId(
                              zettels.filter(z => z.id !== treeDraggedZettel.id),
                              position === 'child' ? targetZettel.zettelId : getParentZettelId(targetZettel.zettelId),
                              position === 'after' ? targetZettel.zettelId : null
                            );
                            
                            setZettels(prev => prev.map(z => {
                              if (z.id === treeDraggedZettel.id) {
                                return {
                                  ...z,
                                  zettelId: newZettelId,
                                  modified: new Date().toISOString()
                                };
                              }
                              return z;
                            }));
                            
                            setTreeDraggedZettel(null);
                            setTreeDropTarget(null);
                            showToast(`📝 تم نقل البطاقة إلى ${newZettelId}`);
                          };
                          
                          const renderTreeNode = (node, depth = 0, isLast = false) => {
                            const typeConfig = noteTypes[node.type];
                            const growthConfig = growthStates[node.growth];
                            const isExpanded = treeExpandedNodes.has(node.id);
                            const isEditing = editingZettelId === node.id;
                            const isDragTarget = treeDropTarget === node.id;
                            
                            return (
                              <div key={node.zettelId}>
                                <div 
                                  className="zettel-tree-item" 
                                  style={{ marginBottom: '4px' }}
                                  draggable={!isEditing}
                                  onDragStart={(e) => handleDragStart(e, node)}
                                  onDragOver={(e) => handleDragOver(e, node)}
                                  onDragLeave={handleDragLeave}
                                  onDrop={(e) => handleTreeDrop(e, node, 'after')}
                                >
                                  {/* Indentation lines */}
                                  {depth > 0 && (
                                    <div className="zettel-tree-indent">
                                      {[...Array(depth - 1)].map((_, i) => (
                                        <div key={i} className="zettel-tree-line" />
                                      ))}
                                      <div className="zettel-tree-branch" />
                                    </div>
                                  )}
                                  
                                  {/* Card */}
                                  <div 
                                    className="zettel-tree-card"
                                    style={{ 
                                      borderColor: isDragTarget ? 'var(--accent)' : typeConfig?.color,
                                      borderWidth: isDragTarget ? '2px' : '1px',
                                      background: isDragTarget ? 'rgba(79, 70, 229, 0.1)' : isEditing ? 'var(--bg-card)' : undefined,
                                      cursor: isEditing ? 'default' : 'grab',
                                      flexDirection: 'column',
                                      alignItems: 'stretch'
                                    }}
                                  >
                                    {/* Header Row */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
                                      {/* Expand/Collapse Button */}
                                      {node.children?.length > 0 && (
                                        <button
                                          onClick={(e) => { e.stopPropagation(); toggleExpand(node.id); }}
                                          style={{
                                            background: 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontSize: '12px',
                                            padding: '2px 4px',
                                            color: 'var(--text-muted)'
                                          }}
                                        >
                                          {isExpanded ? '▼' : '◀'}
                                        </button>
                                      )}
                                      
                                      <span 
                                        className="zettel-tree-code"
                                        style={{ color: typeConfig?.color, borderColor: typeConfig?.color }}
                                      >
                                        {node.zettelId}
                                      </span>
                                      <span style={{ fontSize: '16px' }}>{typeConfig?.icon}</span>
                                      <span 
                                        className="zettel-tree-title"
                                        onClick={() => !isEditing && toggleExpand(node.id)}
                                        style={{ cursor: 'pointer', flex: 1, fontWeight: isExpanded ? 600 : 400 }}
                                      >
                                        {isEditing ? (
                                          <input
                                            type="text"
                                            value={editingZettelData.title}
                                            onChange={(e) => setEditingZettelData(prev => ({ ...prev, title: e.target.value }))}
                                            style={{
                                              width: '100%',
                                              padding: '4px 8px',
                                              border: '1px solid var(--border-color)',
                                              borderRadius: '4px',
                                              background: 'var(--bg-page)',
                                              fontSize: 'inherit'
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                          />
                                        ) : (
                                          node.title
                                        )}
                                      </span>
                                      <div className="zettel-tree-meta">
                                        <span>{growthConfig?.icon}</span>
                                        <span style={{ color: 'var(--accent)' }}>🔗{node.links?.length || 0}</span>
                                        {!isEditing ? (
                                          <>
                                            <button
                                              onClick={(e) => { e.stopPropagation(); startEditingZettel(node); }}
                                              style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                fontSize: '12px',
                                                opacity: 0.5,
                                                padding: '2px 4px'
                                              }}
                                              onMouseEnter={(e) => e.target.style.opacity = 1}
                                              onMouseLeave={(e) => e.target.style.opacity = 0.5}
                                              title="تعديل"
                                            >
                                              ✏️
                                            </button>
                                            <button
                                              onDrop={(e) => handleTreeDrop(e, node, 'child')}
                                              onDragOver={(e) => e.preventDefault()}
                                              onClick={(e) => e.stopPropagation()}
                                              style={{
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                fontSize: '12px',
                                                opacity: 0.5,
                                                padding: '2px 4px'
                                              }}
                                              onMouseEnter={(e) => e.target.style.opacity = 1}
                                              onMouseLeave={(e) => e.target.style.opacity = 0.5}
                                              title="إسقاط كفرع"
                                            >
                                              📥
                                            </button>
                                          </>
                                        ) : (
                                          <>
                                            <button
                                              onClick={(e) => { e.stopPropagation(); saveEditingZettel(); }}
                                              style={{
                                                background: 'var(--accent)',
                                                color: 'white',
                                                border: 'none',
                                                cursor: 'pointer',
                                                fontSize: '11px',
                                                padding: '4px 8px',
                                                borderRadius: '4px'
                                              }}
                                            >
                                              ✓ حفظ
                                            </button>
                                            <button
                                              onClick={(e) => { e.stopPropagation(); cancelEditingZettel(); }}
                                              style={{
                                                background: 'var(--bg-muted)',
                                                border: 'none',
                                                cursor: 'pointer',
                                                fontSize: '11px',
                                                padding: '4px 8px',
                                                borderRadius: '4px'
                                              }}
                                            >
                                              ✕
                                            </button>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                    
                                    {/* Expanded Content */}
                                    {(isExpanded || isEditing) && (
                                      <div style={{ 
                                        marginTop: '8px', 
                                        paddingTop: '8px', 
                                        borderTop: '1px dashed var(--border-color)',
                                        width: '100%'
                                      }}>
                                        {isEditing ? (
                                          <textarea
                                            value={editingZettelData.content}
                                            onChange={(e) => setEditingZettelData(prev => ({ ...prev, content: e.target.value }))}
                                            onKeyDown={(e) => {
                                              if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
                                                e.preventDefault();
                                                const start = e.target.selectionStart;
                                                const end = e.target.selectionEnd;
                                                const text = editingZettelData.content;
                                                const sel = text.substring(start, end);
                                                const newText = text.slice(0, start) + `**${sel}**` + text.slice(end);
                                                setEditingZettelData(prev => ({ ...prev, content: newText }));
                                              }
                                              if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
                                                e.preventDefault();
                                                const start = e.target.selectionStart;
                                                const end = e.target.selectionEnd;
                                                const text = editingZettelData.content;
                                                const sel = text.substring(start, end);
                                                const newText = text.slice(0, start) + `*${sel}*` + text.slice(end);
                                                setEditingZettelData(prev => ({ ...prev, content: newText }));
                                              }
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                            placeholder="المحتوى... (Ctrl+B تعريض، Ctrl+I تمييل)"
                                            style={{
                                              width: '100%',
                                              minHeight: '80px',
                                              padding: '8px',
                                              border: '1px solid var(--border-color)',
                                              borderRadius: '6px',
                                              background: 'var(--bg-page)',
                                              fontSize: '13px',
                                              lineHeight: 1.6,
                                              resize: 'vertical'
                                            }}
                                          />
                                        ) : (
                                          <>
                                            {/* Node Image - if exists */}
                                            {node.image && (
                                              <div style={{
                                                margin: '8px 0',
                                                borderRadius: '6px',
                                                overflow: 'hidden',
                                                border: '1px solid var(--border-color)',
                                                background: 'white',
                                                maxWidth: '200px'
                                              }}>
                                                <img 
                                                  src={node.image} 
                                                  alt={node.title}
                                                  style={{
                                                    width: '100%',
                                                    maxHeight: '150px',
                                                    objectFit: 'contain',
                                                    display: 'block'
                                                  }}
                                                />
                                              </div>
                                            )}
                                            <div 
                                              style={{ 
                                                fontSize: '13px', 
                                                color: 'var(--text-secondary)', 
                                                lineHeight: 1.6 
                                              }}
                                              dangerouslySetInnerHTML={{ __html: renderMarkdown(node.content) }}
                                            />
                                          </>
                                        )}
                                        
                                        {/* Tags */}
                                        {!isEditing && node.tags?.length > 0 && (
                                          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '8px' }}>
                                            {node.tags.map(t => (
                                              <span key={t} style={{
                                                fontSize: '10px',
                                                padding: '2px 6px',
                                                background: 'var(--bg-muted)',
                                                borderRadius: '4px',
                                                color: 'var(--text-muted)'
                                              }}>
                                                #{t}
                                              </span>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                
                                {/* Render children recursively */}
                                {(isExpanded || node.children?.some(c => treeExpandedNodes.has(c.id))) && 
                                  node.children?.map((child, i) => 
                                    renderTreeNode(child, depth + 1, i === node.children.length - 1)
                                  )
                                }
                              </div>
                            );
                          };
                          
                          const tree = buildZettelTree(zettels);
                          return tree.map((node, i) => renderTreeNode(node, 0, i === tree.length - 1));
                        })()}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div>
                {/* Drop Zone */}
                <div
                  className={`drop-zone ${isDragOver ? 'dragover' : ''}`}
                  onDrop={handleDrop}
                  onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                  onDragLeave={() => setIsDragOver(false)}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="drop-zone-icon">📥</div>
                  <div className="drop-zone-text">اسحب الملفات هنا أو انقر للاستعراض</div>
                  <div className="drop-zone-hint">PDF, Word, صور - سيتم استخراج الغلاف تلقائياً</div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.txt,.bib,.ris,.png,.jpg,.jpeg"
                    style={{ display: 'none' }}
                    onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }}
                  />
                </div>
                
                {/* Quick Actions Bar */}
                <div style={{
                  display: 'flex',
                  gap: '8px',
                  marginTop: '-12px',
                  marginBottom: '16px',
                  justifyContent: 'center'
                }}>
                  <button
                    className="btn btn-secondary"
                    onClick={(e) => { e.stopPropagation(); setShowLinksModal(true); }}
                    style={{ fontSize: '12px', padding: '8px 16px' }}
                  >
                    🔗 لصق روابط متعددة
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={(e) => { e.stopPropagation(); setShowAddModal(true); }}
                    style={{ fontSize: '12px', padding: '8px 16px' }}
                  >
                    ✏️ إضافة يدوية
                  </button>
                </div>
                
                {/* Toolbar */}
                <div className="toolbar">
                  <div className="search-box">
                    <span className="search-icon">🔍</span>
                    <input
                      type="text"
                      className="search-input"
                      placeholder="ابحث في المراجع..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  
                  <div className="nav-tabs">
                    <button className={`nav-tab ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>
                      ▦ شبكة
                    </button>
                    <button className={`nav-tab ${viewMode === 'shelf' ? 'active' : ''}`} onClick={() => setViewMode('shelf')}>
                      📚 رف
                    </button>
                  </div>
                </div>
                
                {/* Content */}
                {filteredRefs.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">📚</div>
                    <h3 className="empty-title">{searchQuery ? 'لا توجد نتائج' : 'المكتبة فارغة'}</h3>
                    <p className="empty-text">{searchQuery ? 'جرب كلمات أخرى' : 'أضف مراجعك للبدء'}</p>
                  </div>
                ) : viewMode === 'shelf' ? (
                  <div className="shelf-container">
                    {Object.entries(alDhafarSystem).map(([cat, info]) => {
                      const catRefs = filteredRefs.filter(r => r.category?.startsWith(cat));
                      if (catRefs.length === 0) return null;
                      return (
                        <div key={cat} className="shelf-row">
                          <div className="shelf-label">{info.icon} {info.nameAr} ({catRefs.length})</div>
                          <div className="shelf-books">
                            {catRefs.map(ref => renderShelfBook(ref))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="refs-grid">
                    {filteredRefs.map(ref => renderRefCard(ref))}
                  </div>
                )}
              </div>
            )}
          </main>
          
          {/* Detail Panel */}
          {selectedRef && (
            <aside className="panel">
              <div className="panel-header">
                <span className="panel-title">تفاصيل المرجع</span>
                <button className="panel-close" onClick={() => setSelectedRef(null)}>×</button>
              </div>
              <div className="panel-content">
                <div className="panel-cover">
                  {selectedRef.cover ? (
                    <img src={selectedRef.cover} alt={selectedRef.title} />
                  ) : (
                    <div className="panel-cover-placeholder">{refTypes[selectedRef.type]?.icon}</div>
                  )}
                </div>
                
                {/* v7: Media Player for video/audio */}
                {selectedRef.url && ['video', 'audio', 'podcast'].includes(selectedRef.type) && (
                  <div className="media-player-container" style={{ marginBottom: '16px' }}>
                    {(() => {
                      const mediaInfo = extractMediaInfo(selectedRef.url); // Always get fresh info
                      
                      // Platform config
                      const platformConfig = {
                        youtube: { icon: '▶️', color: '#FF0000', name: 'YouTube' },
                        vimeo: { icon: '🎬', color: '#1AB7EA', name: 'Vimeo' },
                        spotify: { icon: '🎵', color: '#1DB954', name: 'Spotify' },
                        soundcloud: { icon: '☁️', color: '#FF5500', name: 'SoundCloud' },
                        tiktok: { icon: '🎵', color: '#000', name: 'TikTok' },
                        twitch: { icon: '🎮', color: '#9146FF', name: 'Twitch' },
                        twitter: { icon: '𝕏', color: '#000', name: 'X' },
                        apple_podcasts: { icon: '🎙️', color: '#872EC4', name: 'Podcasts' },
                        dailymotion: { icon: '🎬', color: '#0066DC', name: 'Dailymotion' },
                        direct: { icon: '📁', color: 'var(--accent)', name: 'ملف' },
                        unknown: { icon: '🔗', color: 'var(--text-muted)', name: 'رابط' }
                      };
                      
                      const config = platformConfig[mediaInfo?.platform] || platformConfig.unknown;
                      const thumbnailUrl = mediaInfo?.thumbnail || selectedRef.cover;
                      const watchUrl = mediaInfo?.watchUrl || selectedRef.url;
                      
                      // Only direct files use HTML5 player
                      if (mediaInfo?.isDirectFile) {
                        return mediaInfo.type === 'video' ? (
                          <video 
                            style={{ width: '100%', borderRadius: '8px' }}
                            src={selectedRef.url}
                            controls
                            poster={selectedRef.cover}
                          />
                        ) : (
                          <audio
                            style={{ width: '100%', padding: '12px' }}
                            src={selectedRef.url}
                            controls
                          />
                        );
                      }
                      
                      // All external: show thumbnail + open button
                      return (
                        <div style={{ 
                          position: 'relative', 
                          borderRadius: '8px', 
                          overflow: 'hidden',
                          cursor: 'pointer'
                        }}
                        onClick={() => window.open(watchUrl, '_blank')}
                        >
                          {/* Thumbnail */}
                          {thumbnailUrl ? (
                            <img 
                              src={thumbnailUrl} 
                              alt={selectedRef.title}
                              style={{ 
                                width: '100%', 
                                aspectRatio: '16/9',
                                objectFit: 'cover',
                                display: 'block'
                              }}
                              onError={(e) => {
                                if (mediaInfo?.thumbnailFallback && e.target.src !== mediaInfo.thumbnailFallback) {
                                  e.target.src = mediaInfo.thumbnailFallback;
                                } else {
                                  e.target.style.display = 'none';
                                }
                              }}
                            />
                          ) : (
                            <div style={{
                              width: '100%',
                              aspectRatio: '16/9',
                              background: `linear-gradient(135deg, ${config.color}30 0%, var(--bg-muted) 100%)`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}>
                              <span style={{ fontSize: '48px', opacity: 0.5 }}>{config.icon}</span>
                            </div>
                          )}
                          
                          {/* Play overlay */}
                          <div style={{
                            position: 'absolute',
                            inset: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'rgba(0,0,0,0.4)'
                          }}>
                            <div style={{
                              width: '50px',
                              height: '50px',
                              borderRadius: '50%',
                              background: config.color,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '20px',
                              color: '#fff',
                              boxShadow: '0 2px 12px rgba(0,0,0,0.3)'
                            }}>
                              ▶
                            </div>
                          </div>
                          
                          {/* Platform badge */}
                          <div style={{
                            position: 'absolute',
                            bottom: '8px',
                            right: '8px',
                            background: config.color,
                            color: '#fff',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '10px',
                            fontWeight: 600
                          }}>
                            {config.icon} {config.name}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}
                
                {/* v7: Quick Open for other link types */}
                {selectedRef.url && !['video', 'audio', 'podcast'].includes(selectedRef.type) && (
                  <div style={{ 
                    marginBottom: '16px', 
                    padding: '12px', 
                    background: 'var(--bg-muted)', 
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <span style={{ fontSize: '24px' }}>{selectedRef.platformIcon || '🔗'}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {selectedRef.platform || 'رابط خارجي'}
                      </div>
                      <div style={{ 
                        fontSize: '12px', 
                        fontFamily: 'var(--font-mono)', 
                        direction: 'ltr',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {selectedRef.url}
                      </div>
                    </div>
                    <button 
                      className="btn btn-primary" 
                      style={{ fontSize: '12px', flexShrink: 0 }}
                      onClick={() => window.open(selectedRef.url, '_blank')}
                    >
                      فتح ↗
                    </button>
                  </div>
                )}
                
                <h3 style={{ fontSize: '16px', marginBottom: '8px', lineHeight: 1.5 }}>{selectedRef.title}</h3>
                {selectedRef.titleEn && (
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px', direction: 'ltr' }}>
                    {selectedRef.titleEn}
                  </p>
                )}
                
                {/* Preferences Bar in Panel */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '12px', 
                  padding: '12px', 
                  background: 'var(--bg-muted)', 
                  borderRadius: '8px', 
                  marginBottom: '16px' 
                }}>
                  {/* Flag */}
                  <button
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', opacity: selectedRef.flag === 'none' || !selectedRef.flag ? 0.3 : selectedRef.flag === 'dimmed' ? 0.5 : 1, padding: '4px' }}
                    onClick={() => {
                      const current = selectedRef.flag || 'none';
                      const next = current === 'none' ? 'flagged' : current === 'flagged' ? 'dimmed' : 'none';
                      setReferences(prev => prev.map(r => r.id === selectedRef.id ? { ...r, flag: next } : r));
                      setSelectedRef(prev => ({ ...prev, flag: next }));
                      showToast(next === 'flagged' ? 'تم تعليم المصدر 🚩' : next === 'dimmed' ? 'علم باهت' : 'تم إزالة العلم');
                    }}
                    title="العلم"
                  >🚩</button>
                  
                  {/* Liked */}
                  <button
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', opacity: selectedRef.liked ? 1 : 0.3, padding: '4px' }}
                    onClick={() => {
                      setReferences(prev => prev.map(r => r.id === selectedRef.id ? { ...r, liked: !r.liked } : r));
                      setSelectedRef(prev => ({ ...prev, liked: !prev.liked }));
                      showToast(!selectedRef.liked ? 'تمت الإضافة للإعجابات ❤️' : 'تمت الإزالة من الإعجابات');
                    }}
                    title="إعجاب"
                  >{selectedRef.liked ? '❤️' : '🤍'}</button>
                  
                  {/* Starred */}
                  <button
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', opacity: selectedRef.starred ? 1 : 0.3, padding: '4px' }}
                    onClick={() => {
                      setReferences(prev => prev.map(r => r.id === selectedRef.id ? { ...r, starred: !r.starred } : r));
                      setSelectedRef(prev => ({ ...prev, starred: !prev.starred }));
                      showToast(!selectedRef.starred ? 'تمت الإضافة للمفضلة ⭐' : 'تمت الإزالة من المفضلة');
                    }}
                    title="المفضلة"
                  >{selectedRef.starred ? '⭐' : '☆'}</button>
                  
                  {/* Reaction */}
                  <button
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', opacity: selectedRef.reaction ? 1 : 0.3, padding: '4px' }}
                    title="الانطباع"
                  >{selectedRef.reaction || '😐'}</button>
                  
                  {/* Reading Status */}
                  <button
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', padding: '4px' }}
                    onClick={() => {
                      const current = selectedRef.readingStatus || 'unread';
                      const next = current === 'unread' ? 'reading' : current === 'reading' ? 'completed' : 'unread';
                      setReferences(prev => prev.map(r => r.id === selectedRef.id ? { ...r, readingStatus: next } : r));
                      setSelectedRef(prev => ({ ...prev, readingStatus: next }));
                      const labels = { unread: 'لم تتم القراءة 📕', reading: 'جاري القراءة 📖', completed: 'تمت القراءة 📗' };
                      showToast(labels[next]);
                    }}
                    title="حالة القراءة"
                  >
                    {selectedRef.readingStatus === 'completed' ? '📗' : selectedRef.readingStatus === 'reading' ? '📖' : '📕'}
                  </button>
                </div>
                
                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="badge" style={{ background: `${refTypes[selectedRef.type]?.color}20`, color: refTypes[selectedRef.type]?.color }}>
                    {refTypes[selectedRef.type]?.icon} {refTypes[selectedRef.type]?.label}
                  </span>
                  
                  {/* Enhanced Ref Code Display with Al Dhafar Classification */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: 'var(--bg-elevated)',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-default)'
                  }}>
                    <span className="ref-code-large" style={{
                      color: alDhafarSystem[selectedRef.category?.charAt(0)]?.color,
                      background: `${alDhafarSystem[selectedRef.category?.charAt(0)]?.color}15`,
                      borderColor: alDhafarSystem[selectedRef.category?.charAt(0)]?.color
                    }}>
                      {selectedRef.code}
                    </span>
                  </div>
                </div>
                
                {/* Al Dhafar Classification Details */}
                <div style={{
                  background: `${alDhafarSystem[selectedRef.category?.charAt(0)]?.color}10`,
                  border: `1px solid ${alDhafarSystem[selectedRef.category?.charAt(0)]?.color}40`,
                  borderRadius: '10px',
                  padding: '12px',
                  marginBottom: '16px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '20px' }}>{alDhafarSystem[selectedRef.category?.charAt(0)]?.icon}</span>
                    <div>
                      <div style={{ fontWeight: 600, color: alDhafarSystem[selectedRef.category?.charAt(0)]?.color }}>
                        {alDhafarSystem[selectedRef.category?.charAt(0)]?.nameAr}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', direction: 'ltr' }}>
                        {alDhafarSystem[selectedRef.category?.charAt(0)]?.nameEn}
                      </div>
                    </div>
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px',
                    padding: '8px',
                    background: 'var(--bg-card)',
                    borderRadius: '6px'
                  }}>
                    <span style={{ 
                      fontFamily: 'var(--font-mono)', 
                      fontWeight: 700,
                      color: alDhafarSystem[selectedRef.category?.charAt(0)]?.color 
                    }}>
                      {selectedRef.category}
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}>→</span>
                    <span style={{ fontSize: '13px' }}>
                      {alDhafarSystem[selectedRef.category?.charAt(0)]?.subs?.[selectedRef.category]?.nameAr}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', direction: 'ltr', marginRight: 'auto' }}>
                      ({alDhafarSystem[selectedRef.category?.charAt(0)]?.subs?.[selectedRef.category]?.nameEn})
                    </span>
                  </div>
                  {/* Secondary Categories */}
                  {selectedRef.secondaryCategories?.length > 0 && (
                    <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed var(--border-default)' }}>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>📁 تصنيفات ثانوية:</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {selectedRef.secondaryCategories.map(cat => (
                          <span key={cat} style={{
                            fontSize: '11px',
                            padding: '4px 8px',
                            background: `${alDhafarSystem[cat?.charAt(0)]?.color}20`,
                            color: alDhafarSystem[cat?.charAt(0)]?.color,
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}>
                            {alDhafarSystem[cat?.charAt(0)]?.icon} {cat}: {alDhafarSystem[cat?.charAt(0)]?.subs?.[cat]?.nameAr}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Linked Projects */}
                {selectedRef.linkedProjects?.length > 0 && (
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>📋 المشاريع المرتبطة</div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {selectedRef.linkedProjects.map(pId => {
                        const proj = alDhafarSystem.P?.subs?.[pId];
                        return proj ? (
                          <span key={pId} className="badge" style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', fontSize: '11px' }}>
                            {proj.icon} {proj.nameAr}
                          </span>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
                
                <div style={{ background: 'var(--bg-muted)', borderRadius: '8px', padding: '12px', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>المؤلفون</span>
                    <span style={{ fontSize: '13px' }}>{selectedRef.authors?.join(', ')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>السنة</span>
                    <span style={{ fontSize: '13px' }}>{selectedRef.year}</span>
                  </div>
                </div>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>اقتباس APA 7</div>
                  <div className="citation-box">{generateAPA(selectedRef)}</div>
                  <button className="btn btn-secondary" style={{ marginTop: '8px', width: '100%' }} onClick={() => copyToClipboard(generateAPA(selectedRef))}>
                    📋 نسخ الاقتباس
                  </button>
                </div>
                
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {selectedRef.file && (
                    <button className="btn btn-primary" onClick={() => openReader(selectedRef)}>
                      📖 مطالعة
                    </button>
                  )}
                  {/* v7: زر مطالعة الوسائط */}
                  {selectedRef.url && ['video', 'audio', 'podcast'].includes(selectedRef.type) && (
                    <button className="btn btn-primary" onClick={() => openReader(selectedRef)}>
                      🎬 مطالعة الوسائط
                    </button>
                  )}
                  <button className="btn btn-secondary" onClick={() => {
                    setNewZettel({
                      type: 'literature', title: '', content: `المصدر: ${selectedRef.title}`,
                      tags: selectedRef.tags?.join(', ') || '', sourceRef: selectedRef.id, sourcePage: '',
                    });
                    setShowZettelModal(true);
                  }}>
                    🗃️ إنشاء Zettel
                  </button>
                </div>
                
                {selectedRef.highlights?.length > 0 && (
                  <div style={{ marginTop: '20px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '12px' }}>
                      🖍️ التظليلات ({selectedRef.highlights.length})
                    </div>
                    {selectedRef.highlights.map(h => (
                      <div key={h.id} className="reader-highlight-item" style={{ borderColor: h.color }}>
                        <div className="reader-highlight-text" style={{ background: `${h.color}30` }}>"{h.text}"</div>
                        <div className="reader-highlight-header">
                          <span className="reader-highlight-page">ص {h.page}</span>
                          <button className="btn-ghost" onClick={() => createZettelFromHighlight(h)}>🗃️</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          )}
          
          {/* Zettel Panel - تم إزالته حسب طلب المستخدم لتبسيط الواجهة */}
          {/* يمكن تعديل البطاقات مباشرة من البطاقة نفسها */}
        </div>
      </div>
      
      {/* ========================================
          Reader Mode - صفحة المطالعة المتقدمة
          ======================================== */}
      {readerMode && readerRef && (
        <div className={`reader-overlay ${readerDarkMode ? 'dark-mode' : ''}`}>
          {/* Toolbar */}
          <div className="reader-toolbar">
            {/* Left: Close & Sidebars */}
            <div className="reader-toolbar-group">
              <button className="reader-tool" onClick={closeReader}>✕ إغلاق</button>
              <div className="reader-divider" />
              <button className={`reader-tool ${thumbnailsOpen ? 'active' : ''}`} onClick={() => setThumbnailsOpen(!thumbnailsOpen)}>
                🗂️ {thumbnailsOpen ? '◀' : '▶'}
              </button>
              <button className={`reader-tool ${notesOpen ? 'active' : ''}`} onClick={() => setNotesOpen(!notesOpen)}>
                📑 {notesOpen ? '▶' : '◀'}
              </button>
              <div className="reader-divider" />
              <button className={`reader-tool ${readerDarkMode ? 'active' : ''}`} onClick={() => setReaderDarkMode(!readerDarkMode)} title="الوضع الداكن">
                🌙
              </button>
              <button className="reader-tool" onClick={() => setShowKeyboardHelp(true)} title="اختصارات">
                ⌨️
              </button>
            </div>
            
            {/* Center: Navigation, View, Tools, Colors */}
            <div className="reader-toolbar-group" style={{ flex: 1, justifyContent: 'center', flexWrap: 'wrap', gap: '8px' }}>
              {/* Page Navigation */}
              <div className="reader-nav">
                <button className="reader-nav-btn" onClick={() => goToPage(currentPage - 1)} disabled={currentPage <= 1}>◀</button>
                <input
                  type="number"
                  className="reader-nav-input"
                  value={currentPage}
                  min={1}
                  max={pdfTotalPages}
                  onChange={(e) => goToPage(parseInt(e.target.value) || 1)}
                />
                <span className="reader-nav-total">/ {pdfTotalPages || '?'}</span>
                <button className="reader-nav-btn" onClick={() => goToPage(currentPage + 1)} disabled={currentPage >= pdfTotalPages}>▶</button>
              </div>
              
              <div className="reader-divider" />
              
              {/* View Modes */}
              <div className="reader-view-modes">
                <button className={`reader-view-btn ${pdfViewMode === 'single' ? 'active' : ''}`} onClick={() => setPdfViewMode('single')} title="صفحة واحدة">▢</button>
                <button className={`reader-view-btn ${pdfViewMode === 'double' ? 'active' : ''}`} onClick={() => setPdfViewMode('double')} title="صفحتين">▢▢</button>
                <button className={`reader-view-btn ${pdfOrientation === 'vertical' ? 'active' : ''}`} onClick={() => setPdfOrientation('vertical')} title="طولي">↕</button>
                <button className={`reader-view-btn ${pdfOrientation === 'horizontal' ? 'active' : ''}`} onClick={() => setPdfOrientation('horizontal')} title="عرضي">↔</button>
              </div>
              
              <div className="reader-divider" />
              
              {/* Tools */}
              <button 
                className={`reader-tool ${readerTool === 'select' ? 'active' : ''}`} 
                onClick={() => setReaderTool('select')}
                title="التحديد - ارسم إطار حول الصور والأشكال (S)"
              >⬜ تحديد</button>
              <button 
                className={`reader-tool ${readerTool === 'highlight' ? 'active' : ''}`} 
                onClick={() => setReaderTool('highlight')}
                title="التظليل - حدد نصاً لتظليله بخلفية ملونة (H)"
              >🖍️ تظليل</button>
              <button className={`reader-tool ${readerTool === 'comment' ? 'active' : ''}`} onClick={() => setReaderTool('comment')}>📝 تعليق</button>
              
              <div className="reader-divider" />
              
              {/* Colors */}
              <div className="reader-colors">
                {highlightColors.map((c, i) => (
                  <div
                    key={c.id}
                    className={`reader-color ${highlightColor === c.color ? 'active' : ''}`}
                    style={{ background: c.color }}
                    onClick={() => setHighlightColor(c.color)}
                    title={`${c.label} - ${c.meaning}`}
                  >
                    {i + 1}
                  </div>
                ))}
              </div>
              
              {/* v6: زر إعدادات الألوان */}
              <button 
                className="reader-tool" 
                onClick={() => setShowColorSettings(true)} 
                title="إعدادات ألوان التظليل"
                style={{ fontSize: '14px' }}
              >
                ⚙️
              </button>
              
              <div className="reader-divider" />
              
              {/* Classification */}
              <button className="reader-tool" onClick={() => setShowClassifyModal(true)} title="تصنيف">
                🏛️ تصنيف
              </button>
            </div>
            
            {/* Right: Zoom & Export */}
            <div className="reader-toolbar-group">
              <button className="reader-tool" onClick={() => setReaderZoom(z => Math.max(50, z - 10))}>−</button>
              <span style={{ fontSize: '12px', minWidth: '45px', textAlign: 'center' }}>{readerZoom}%</span>
              <button className="reader-tool" onClick={() => setReaderZoom(z => Math.min(200, z + 10))}>+</button>
              <div className="reader-divider" />
              <button className="reader-tool" onClick={exportMarkdown} title="تصدير Markdown">📥 MD</button>
            </div>
          </div>
          
          {/* Body */}
          <div className="reader-body">
            {/* Thumbnails Sidebar (Left) */}
            <div 
              className={`reader-thumbnails ${thumbnailsOpen ? '' : 'collapsed'}`}
              style={{ width: thumbnailsOpen ? thumbnailsWidth : 0 }}
            >
              <div className="reader-thumbnails-tabs">
                <button
                  className={`reader-thumbnails-tab ${thumbnailView === 'thumbnails' ? 'active' : ''}`}
                  onClick={() => setThumbnailView('thumbnails')}
                >
                  🖼️ صفحات
                </button>
                <button
                  className={`reader-thumbnails-tab ${thumbnailView === 'outline' ? 'active' : ''}`}
                  onClick={() => setThumbnailView('outline')}
                >
                  📋 فهرس
                </button>
              </div>
              
              <div className="reader-thumbnails-content">
                {thumbnailView === 'thumbnails' ? (
                  pdfPages.map(page => (
                    <div
                      key={page.pageNum}
                      className={`reader-thumbnail ${currentPage === page.pageNum ? 'active' : ''}`}
                      onClick={() => goToPage(page.pageNum)}
                    >
                      {page.dataUrl && <img src={page.dataUrl} alt={`صفحة ${page.pageNum}`} />}
                      <div className="reader-thumbnail-num">{page.pageNum}</div>
                    </div>
                  ))
                ) : pdfOutline.length > 0 ? (
                  pdfOutline.map((item, i) => (
                    <div
                      key={i}
                      className="reader-outline-item"
                      style={{ paddingRight: `${(item.level || 0) * 12 + 8}px` }}
                      onClick={() => item.pageNum && goToPage(item.pageNum)}
                    >
                      {item.pageNum && <span className="reader-outline-page">{item.pageNum}</span>}
                      <span style={{ flex: 1 }}>{item.title}</span>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '12px' }}>
                    📋 لا يوجد فهرس
                  </div>
                )}
              </div>
              
              {/* Left Resizer */}
              {thumbnailsOpen && (
                <div 
                  className={`panel-resizer right ${isResizingLeft ? 'active' : ''}`}
                  onMouseDown={() => handleResizeStart('left')}
                />
              )}
            </div>
            
            {/* PDF Content */}
            <div
              className="reader-content"
              ref={readerContentRef}
              onMouseUp={handleTextSelect}
            >
              {/* v7: Media Mode - للفيديو والصوت */}
              {readerRef.url && ['video', 'audio', 'podcast'].includes(readerRef.type) ? (
                <div className="reader-media-container">
                  {/* Media Player */}
                  <div className="reader-media-player">
                    {(() => {
                      const mediaInfo = extractMediaInfo(readerRef.url); // Always get fresh info
                      
                      // Platform config with colors
                      const platformConfig = {
                        youtube: { icon: '▶️', color: '#FF0000', name: 'YouTube' },
                        vimeo: { icon: '🎬', color: '#1AB7EA', name: 'Vimeo' },
                        spotify: { icon: '🎵', color: '#1DB954', name: 'Spotify' },
                        soundcloud: { icon: '☁️', color: '#FF5500', name: 'SoundCloud' },
                        tiktok: { icon: '🎵', color: '#000000', name: 'TikTok' },
                        twitch: { icon: '🎮', color: '#9146FF', name: 'Twitch' },
                        twitter: { icon: '𝕏', color: '#000000', name: 'X' },
                        apple_podcasts: { icon: '🎙️', color: '#872EC4', name: 'Podcasts' },
                        dailymotion: { icon: '🎬', color: '#0066DC', name: 'Dailymotion' },
                        direct: { icon: '📁', color: 'var(--accent)', name: 'ملف' },
                        unknown: { icon: '🔗', color: 'var(--text-muted)', name: 'رابط' }
                      };
                      
                      const config = platformConfig[mediaInfo?.platform] || platformConfig.unknown;
                      const thumbnailUrl = mediaInfo?.thumbnail || readerRef.cover;
                      const watchUrl = mediaInfo?.watchUrl || readerRef.url;
                      
                      // ONLY direct files use HTML5 player (actually works in artifacts)
                      if (mediaInfo?.isDirectFile) {
                        return mediaInfo.type === 'video' ? (
                          <video 
                            ref={mediaPlayerRef}
                            style={{ width: '100%', maxHeight: '60vh', background: '#000' }}
                            src={readerRef.url}
                            controls
                            poster={readerRef.cover}
                            onTimeUpdate={(e) => setMediaCurrentTime(e.target.currentTime)}
                            onLoadedMetadata={(e) => setMediaDuration(e.target.duration)}
                          />
                        ) : (
                          <audio
                            ref={mediaPlayerRef}
                            style={{ width: '100%', padding: '30px', background: 'var(--bg-elevated)' }}
                            src={readerRef.url}
                            controls
                            onTimeUpdate={(e) => setMediaCurrentTime(e.target.currentTime)}
                            onLoadedMetadata={(e) => setMediaDuration(e.target.duration)}
                          />
                        );
                      }
                      
                      // ALL external platforms: show thumbnail + external link
                      // (iframes are blocked by Claude artifacts CSP)
                      return (
                        <div style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          padding: '30px 20px',
                          background: `linear-gradient(180deg, ${config.color}20 0%, var(--bg-elevated) 100%)`,
                          minHeight: '280px',
                          justifyContent: 'center'
                        }}>
                          {/* Thumbnail with play overlay */}
                          <div 
                            style={{
                              position: 'relative',
                              width: '100%',
                              maxWidth: '500px',
                              borderRadius: '12px',
                              overflow: 'hidden',
                              boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
                              cursor: 'pointer',
                              marginBottom: '20px'
                            }}
                            onClick={() => window.open(watchUrl, '_blank')}
                          >
                            {/* Thumbnail or gradient fallback */}
                            {thumbnailUrl ? (
                              <img 
                                src={thumbnailUrl} 
                                alt={readerRef.title}
                                style={{ 
                                  width: '100%', 
                                  aspectRatio: '16/9',
                                  objectFit: 'cover',
                                  display: 'block'
                                }}
                                onError={(e) => {
                                  // Try YouTube fallback
                                  if (mediaInfo?.thumbnailFallback && e.target.src !== mediaInfo.thumbnailFallback) {
                                    e.target.src = mediaInfo.thumbnailFallback;
                                  } else {
                                    e.target.style.display = 'none';
                                  }
                                }}
                              />
                            ) : (
                              <div style={{
                                width: '100%',
                                aspectRatio: '16/9',
                                background: `linear-gradient(135deg, ${config.color}40 0%, ${config.color}20 100%)`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}>
                                <span style={{ fontSize: '72px', opacity: 0.6 }}>{config.icon}</span>
                              </div>
                            )}
                            
                            {/* Play overlay */}
                            <div style={{
                              position: 'absolute',
                              inset: 0,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: 'rgba(0,0,0,0.35)'
                            }}>
                              <div style={{
                                width: '72px',
                                height: '72px',
                                borderRadius: '50%',
                                background: config.color,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '28px',
                                color: '#fff',
                                boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
                                paddingRight: '4px'
                              }}>
                                ▶
                              </div>
                            </div>
                            
                            {/* Platform badge */}
                            <div style={{
                              position: 'absolute',
                              top: '10px',
                              left: '10px',
                              background: config.color,
                              color: '#fff',
                              padding: '5px 12px',
                              borderRadius: '20px',
                              fontSize: '12px',
                              fontWeight: 600,
                              display: 'flex',
                              alignItems: 'center',
                              gap: '5px'
                            }}>
                              {config.icon} {config.name}
                            </div>
                          </div>
                          
                          {/* Title */}
                          <h3 style={{ 
                            fontSize: '16px', 
                            fontWeight: 600, 
                            marginBottom: '8px',
                            textAlign: 'center',
                            maxWidth: '450px',
                            lineHeight: 1.5
                          }}>
                            {readerRef.title}
                          </h3>
                          
                          {/* Info */}
                          <p style={{ 
                            color: 'var(--text-muted)', 
                            fontSize: '12px',
                            textAlign: 'center',
                            marginBottom: '16px'
                          }}>
                            اضغط للفتح في {config.name}، ثم دوّن ملاحظاتك هنا مع التوقيت ⬇️
                          </p>
                          
                          {/* Buttons */}
                          <div style={{ display: 'flex', gap: '10px' }}>
                            <button 
                              className="btn btn-primary"
                              style={{ background: config.color, borderColor: config.color }}
                              onClick={() => window.open(watchUrl, '_blank')}
                            >
                              ▶️ فتح في {config.name}
                            </button>
                            <button 
                              className="btn btn-secondary"
                              onClick={() => {
                                navigator.clipboard.writeText(readerRef.url);
                                showToast('تم نسخ الرابط ✓');
                              }}
                            >
                              📋 نسخ
                            </button>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                  
                  {/* Timestamp Notes Section */}
                  <div className="reader-media-notes">
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      marginBottom: '16px',
                      paddingBottom: '12px',
                      borderBottom: '1px solid var(--border-default)'
                    }}>
                      <h3 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                        🕐 ملاحظات مرتبطة بالوقت
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 400 }}>
                          ({readerRef.timestampNotes?.length || 0})
                        </span>
                      </h3>
                    </div>
                    
                    {/* Add New Timestamp Note */}
                    <div className="timestamp-input-container">
                      <input
                        type="text"
                        className="timestamp-input"
                        placeholder="0:00"
                        id="timestamp-time-input"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const textInput = document.getElementById('timestamp-text-input');
                            const time = parseTime(e.target.value);
                            if (time >= 0 && textInput?.value.trim()) {
                              addTimestampNote(time, textInput.value.trim());
                              e.target.value = '';
                              textInput.value = '';
                            }
                          }
                        }}
                      />
                      <input
                        type="text"
                        className="form-input"
                        id="timestamp-text-input"
                        placeholder="اكتب ملاحظتك هنا..."
                        style={{ flex: 1 }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const timeInput = document.getElementById('timestamp-time-input');
                            const time = parseTime(timeInput?.value || '0');
                            if (e.target.value.trim()) {
                              addTimestampNote(time, e.target.value.trim());
                              e.target.value = '';
                              if (timeInput) timeInput.value = '';
                            }
                          }
                        }}
                      />
                      <button
                        className="btn btn-primary"
                        onClick={() => {
                          const timeInput = document.getElementById('timestamp-time-input');
                          const textInput = document.getElementById('timestamp-text-input');
                          const time = parseTime(timeInput?.value || '0');
                          if (textInput?.value.trim()) {
                            addTimestampNote(time, textInput.value.trim());
                            if (timeInput) timeInput.value = '';
                            textInput.value = '';
                          }
                        }}
                      >
                        ➕ إضافة
                      </button>
                    </div>
                    
                    {/* Timeline with markers */}
                    {(readerRef.timestampNotes?.length > 0 || mediaDuration > 0) && (
                      <div className="reader-media-timeline" style={{ marginBottom: '16px' }}>
                        <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                          {formatTime(mediaCurrentTime)}
                        </span>
                        <div className="timeline-bar">
                          <div 
                            className="timeline-progress" 
                            style={{ width: `${mediaDuration ? (mediaCurrentTime / mediaDuration) * 100 : 0}%` }}
                          />
                          {/* Note markers */}
                          {readerRef.timestampNotes?.map(note => (
                            <div
                              key={note.id}
                              className="timeline-marker"
                              style={{ left: `${mediaDuration ? (note.timestamp / mediaDuration) * 100 : 0}%` }}
                              title={`${formatTime(note.timestamp)}: ${note.text.substring(0, 50)}...`}
                              onClick={() => seekToTimestamp(note.timestamp)}
                            />
                          ))}
                        </div>
                        <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                          {formatTime(mediaDuration)}
                        </span>
                      </div>
                    )}
                    
                    {/* Notes List */}
                    <div className="timestamp-notes">
                      {readerRef.timestampNotes?.length > 0 ? (
                        readerRef.timestampNotes.map(note => (
                          <div 
                            key={note.id} 
                            className={`timestamp-note-item ${Math.abs(mediaCurrentTime - note.timestamp) < 5 ? 'active' : ''}`}
                          >
                            <button
                              className="timestamp-badge"
                              onClick={() => seekToTimestamp(note.timestamp)}
                            >
                              ▶ {formatTime(note.timestamp)}
                            </button>
                            <div className="timestamp-note-content">
                              <div className="timestamp-note-text">{note.text}</div>
                              <div className="timestamp-note-meta">
                                {new Date(note.createdAt).toLocaleDateString('ar-SA')}
                              </div>
                            </div>
                            <button
                              className="btn"
                              style={{ padding: '4px 8px', fontSize: '12px', opacity: 0.5 }}
                              onClick={() => deleteTimestampNote(note.id)}
                              title="حذف"
                            >
                              🗑️
                            </button>
                          </div>
                        ))
                      ) : (
                        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                          <div style={{ fontSize: '48px', marginBottom: '12px', opacity: 0.5 }}>🕐</div>
                          <p>لا توجد ملاحظات بعد</p>
                          <p style={{ fontSize: '12px' }}>أدخل الوقت والملاحظة في الحقول أعلاه</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
              /* PDF Mode - الوضع الأصلي */
              pdfLoading && pdfPages.length === 0 ? (
                <div className="reader-loading">
                  <div className="reader-spinner" />
                  <p style={{ color: 'var(--text-muted)' }}>جاري تحميل PDF...</p>
                </div>
              ) : (
                <div className={`reader-pdf-container ${pdfOrientation} ${pdfViewMode}`}>
                  {pdfPages.map(page => (
                    <div
                      key={page.pageNum}
                      className={`reader-pdf-page ${readerTool === 'select' ? 'select-mode' : ''}`}
                      data-page={page.pageNum}
                      style={{ 
                        transform: `scale(${readerZoom / 100})`,
                        transformOrigin: 'top center',
                        position: 'relative',
                        width: page.width,
                        height: page.height,
                        cursor: readerTool === 'select' ? 'crosshair' : 'auto'
                      }}
                      onMouseDown={(e) => handleMouseDown(e, page.pageNum, e.currentTarget)}
                      onMouseMove={(e) => handleMouseMove(e, e.currentTarget)}
                      onMouseUp={(e) => handleMouseUp(e, page.pageNum, e.currentTarget)}
                      onMouseLeave={() => { if (isDrawing) { setIsDrawing(false); setDrawStart(null); setDrawCurrent(null); } }}
                    >
                      <img src={page.dataUrl} alt={`صفحة ${page.pageNum}`} style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }} />
                      
                      {/* Text Layer for text selection (التظليل) */}
                      {readerTool === 'highlight' && (
                        <div 
                          className="reader-text-layer"
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            overflow: 'hidden',
                            lineHeight: 1,
                            direction: 'ltr'
                          }}
                        >
                          {page.textItems?.map((item, idx) => (
                            <span
                              key={idx}
                              style={{
                                position: 'absolute',
                                left: item.left,
                                top: item.top - item.fontSize,
                                fontSize: item.fontSize,
                                fontFamily: item.fontFamily,
                                color: 'transparent',
                                whiteSpace: 'pre',
                                transformOrigin: '0% 0%',
                                userSelect: 'text',
                                cursor: 'text'
                              }}
                            >
                              {item.str}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      {/* Annotations Layer - Show saved rectangle selections */}
                      <div className="reader-annotations-layer" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none' }}>
                        {(readerRef.annotations || [])
                          .filter(a => a.page === page.pageNum)
                          .map(a => (
                            <div
                              key={a.id}
                              className="reader-annotation-rect"
                              style={{
                                position: 'absolute',
                                left: a.rect.x,
                                top: a.rect.y,
                                width: a.rect.width,
                                height: a.rect.height,
                                border: `3px solid ${a.color}`,
                                borderRadius: '4px',
                                background: 'transparent',
                                boxShadow: `0 0 0 1px rgba(0,0,0,0.2), inset 0 0 0 1px rgba(255,255,255,0.3)`
                              }}
                            />
                          ))
                        }
                      </div>
                      
                      {/* Drawing Preview - Show rectangle while drawing */}
                      {isDrawing && drawingPage === page.pageNum && drawStart && drawCurrent && (
                        <div
                          className="reader-drawing-preview"
                          style={{
                            position: 'absolute',
                            left: Math.min(drawStart.x, drawCurrent.x),
                            top: Math.min(drawStart.y, drawCurrent.y),
                            width: Math.abs(drawCurrent.x - drawStart.x),
                            height: Math.abs(drawCurrent.y - drawStart.y),
                            border: `3px dashed ${highlightColor}`,
                            borderRadius: '4px',
                            background: `${highlightColor}15`,
                            pointerEvents: 'none'
                          }}
                        />
                      )}
                      
                      <div className="reader-pdf-page-num">{page.pageNum} / {pdfTotalPages}</div>
                    </div>
                  ))}
                </div>
              )
              )}
            </div>
            
            {/* Notes Sidebar (Right) */}
            <div 
              className={`reader-notes ${notesOpen ? '' : 'collapsed'}`}
              style={{ width: notesOpen ? notesWidth : 0 }}
            >
              {/* Left Resizer for notes panel */}
              {notesOpen && (
                <div 
                  className={`panel-resizer left ${isResizingRight ? 'active' : ''}`}
                  onMouseDown={() => handleResizeStart('right')}
                />
              )}
              
              <div className="reader-notes-header">
                📑 {readerRef.title?.slice(0, 25)}...
                {/* v6: مؤشر الحفظ التلقائي */}
                <span className={`auto-save-indicator ${autoSaveStatus === 'saving' ? 'saving' : ''}`}>
                  {autoSaveStatus === 'saving' ? '⏳ جاري الحفظ...' : '✓ محفوظ'}
                </span>
              </div>
              
              {/* v6: تبويبات اللوحة */}
              <div className="reader-notes-tabs">
                <button 
                  className={`reader-notes-tab ${notesPanelTab === 'annotations' ? 'active' : ''}`}
                  onClick={() => setNotesPanelTab('annotations')}
                >
                  <span className="reader-notes-tab-icon">🖍️</span>
                  <span className="reader-notes-tab-label">تظليلات</span>
                </button>
                <button 
                  className={`reader-notes-tab ${notesPanelTab === 'metadata' ? 'active' : ''}`}
                  onClick={() => setNotesPanelTab('metadata')}
                >
                  <span className="reader-notes-tab-icon">📝</span>
                  <span className="reader-notes-tab-label">بيانات</span>
                </button>
                <button 
                  className={`reader-notes-tab ${notesPanelTab === 'references' ? 'active' : ''}`}
                  onClick={() => setNotesPanelTab('references')}
                >
                  <span className="reader-notes-tab-icon">📚</span>
                  <span className="reader-notes-tab-label">مراجع</span>
                </button>
                <button 
                  className={`reader-notes-tab ${notesPanelTab === 'citations' ? 'active' : ''}`}
                  onClick={() => setNotesPanelTab('citations')}
                >
                  <span className="reader-notes-tab-icon">📋</span>
                  <span className="reader-notes-tab-label">اقتباس</span>
                </button>
              </div>
              
              {/* محتوى التبويبات */}
              {notesPanelTab === 'metadata' && renderMetadataPanel()}
              {notesPanelTab === 'references' && renderReferencesPanel()}
              {notesPanelTab === 'citations' && renderCitationsPanel()}
              
              {/* تبويب التظليلات - المحتوى الأصلي */}
              {notesPanelTab === 'annotations' && (
                <>
              {/* General Notes - Fixed at top */}
              <div className="reader-notes-general">
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  📝 ملاحظات عامة
                </div>
                <textarea
                  placeholder="اكتب ملاحظاتك العامة على هذا الملف..."
                  value={readerRef.generalNotes || ''}
                  onChange={(e) => updateGeneralNotes(e.target.value)}
                />
              </div>
              
              {/* Quick Zettel Note - إرسال مباشر للتدوينات */}
              <div style={{
                padding: '12px',
                margin: '0 12px 12px',
                background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)',
                border: '2px dashed var(--accent)',
                borderRadius: '10px'
              }}>
                <div style={{ 
                  fontSize: '11px', 
                  color: 'var(--accent)', 
                  marginBottom: '8px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '6px',
                  fontWeight: 600
                }}>
                  🗃️ تدوين سريع للبطاقات
                  <span style={{ 
                    fontSize: '9px', 
                    background: 'var(--accent)', 
                    color: 'white', 
                    padding: '2px 6px', 
                    borderRadius: '10px' 
                  }}>
                    مرتبط بـ {readerRef.code}
                  </span>
                </div>
                <textarea
                  id="reader-quick-zettel"
                  placeholder="💡 اكتب الفكرة بكلماتك الخاصة...

السطر الأول = العنوان
باقي الأسطر = المحتوى

نصيحة لومان: لا تنسخ، أعد الصياغة!
Ctrl+Enter للإرسال"
                  style={{
                    width: '100%',
                    minHeight: '80px',
                    padding: '10px',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    background: 'var(--bg-card)',
                    fontSize: '12px',
                    lineHeight: 1.6,
                    resize: 'vertical',
                    marginBottom: '8px'
                  }}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                      e.preventDefault();
                      const textarea = e.target;
                      const text = textarea.value.trim();
                      if (!text) return;
                      
                      const lines = text.split('\n');
                      const title = lines[0] || 'ملاحظة من المطالعة';
                      const content = lines.slice(1).join('\n') || text;
                      
                      const newZettel = {
                        id: generateId(),
                        zettelId: generateFolgezettelId(zettels),
                        title: title.slice(0, 80),
                        content: content,
                        type: 'literature',
                        growth: 'seedling',
                        tags: ['مطالعة'],
                        sourceRef: readerRef.id,
                        sourcePage: currentPage,
                        links: [],
                        backlinks: [],
                        linkedProjects: readerRef.linkedProjects || [],
                        category: readerRef.category,
                        created: new Date().toISOString(),
                        modified: new Date().toISOString(),
                        visits: 0
                      };
                      
                      setZettels(prev => [...prev, newZettel]);
                      textarea.value = '';
                      showToast(`🗃️ تم إنشاء بطاقة: ${newZettel.zettelId} - ص${currentPage}`);
                    }
                  }}
                />
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <select
                    style={{
                      flex: 1,
                      padding: '6px 8px',
                      borderRadius: '6px',
                      border: '1px solid var(--border-color)',
                      background: 'var(--bg-card)',
                      fontSize: '11px'
                    }}
                    defaultValue=""
                    onChange={(e) => {
                      // يمكن إضافة مشروع للملاحظة
                    }}
                  >
                    <option value="">+ ربط بمشروع (اختياري)</option>
                    {Object.entries(alDhafarSystem.P?.subs || {}).map(([key, proj]) => (
                      <option key={key} value={key}>{proj.icon} {proj.nameAr}</option>
                    ))}
                  </select>
                  <button
                    style={{
                      padding: '6px 12px',
                      background: 'var(--accent)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '11px',
                      cursor: 'pointer',
                      fontWeight: 600
                    }}
                    onClick={() => {
                      const textarea = document.getElementById('reader-quick-zettel');
                      const text = textarea?.value?.trim();
                      if (!text) {
                        showToast('⚠️ اكتب شيئاً أولاً');
                        return;
                      }
                      
                      const lines = text.split('\n');
                      const title = lines[0] || 'ملاحظة من المطالعة';
                      const content = lines.slice(1).join('\n') || text;
                      
                      const newZettel = {
                        id: generateId(),
                        zettelId: generateFolgezettelId(zettels),
                        title: title.slice(0, 80),
                        content: content,
                        type: 'literature',
                        growth: 'seedling',
                        tags: ['مطالعة'],
                        sourceRef: readerRef.id,
                        sourcePage: currentPage,
                        links: [],
                        backlinks: [],
                        linkedProjects: readerRef.linkedProjects || [],
                        category: readerRef.category,
                        created: new Date().toISOString(),
                        modified: new Date().toISOString(),
                        visits: 0
                      };
                      
                      setZettels(prev => [...prev, newZettel]);
                      textarea.value = '';
                      showToast(`🗃️ تم إنشاء بطاقة: ${newZettel.zettelId} - ص${currentPage}`);
                    }}
                  >
                    🗃️ إرسال
                  </button>
                </div>
                <div style={{ fontSize: '9px', color: 'var(--text-muted)', marginTop: '6px', textAlign: 'center' }}>
                  سيُربط تلقائياً بـ: {readerRef.title?.slice(0, 30)}... | ص{currentPage}
                </div>
              </div>
              
              {/* Sort Bar */}
              <div className="reader-notes-sort">
                <span className="reader-notes-sort-label">ترتيب:</span>
                <select 
                  className="reader-notes-sort-select"
                  value={annotationSort}
                  onChange={(e) => setAnnotationSort(e.target.value)}
                >
                  <option value="date">📅 حسب التاريخ</option>
                  <option value="page">📄 حسب الصفحة</option>
                  <option value="color">🎨 حسب اللون</option>
                </select>
                <span className="reader-notes-count" title={`🖍️ ${combinedAnnotations.filter(i => i.annotationType === 'highlight').length} تظليل | ⬜ ${combinedAnnotations.filter(i => i.annotationType === 'selection').length} تحديد | 🗃️ ${combinedAnnotations.filter(i => i.annotationType === 'zettel').length} بطاقة`}>
                  {combinedAnnotations.length} عنصر
                  {combinedAnnotations.filter(i => i.annotationType === 'zettel').length > 0 && (
                    <span style={{ color: 'var(--accent)', marginRight: '4px' }}>
                      ({combinedAnnotations.filter(i => i.annotationType === 'zettel').length} 🗃️)
                    </span>
                  )}
                </span>
              </div>
              
              {/* Combined Annotations List */}
              <div className="reader-notes-content">
                {combinedAnnotations.length > 0 ? (
                  combinedAnnotations.map(item => (
                    <div
                      key={item.id}
                      className="reader-annotation-card"
                      style={{ 
                        padding: '12px', 
                        borderRadius: '8px', 
                        marginBottom: '10px', 
                        background: item.annotationType === 'zettel' ? 'linear-gradient(135deg, rgba(79, 70, 229, 0.08) 0%, rgba(168, 85, 247, 0.08) 100%)' : 'var(--bg-card)',
                        borderRight: `4px solid ${item.color}`,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        border: item.annotationType === 'zettel' ? '1px solid rgba(79, 70, 229, 0.2)' : 'none'
                      }}
                      onClick={() => item.annotationType === 'zettel' ? goToPage(item.sourcePage || 1) : goToPage(item.page)}
                    >
                      {/* Header */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '14px' }}>
                            {item.annotationType === 'highlight' ? '🖍️' : item.annotationType === 'zettel' ? '🗃️' : '⬜'}
                          </span>
                          {item.annotationType === 'zettel' && (
                            <span style={{ 
                              fontSize: '10px', 
                              padding: '2px 6px', 
                              borderRadius: '4px', 
                              background: `${item.color}20`,
                              color: item.color,
                              fontWeight: 600,
                              fontFamily: 'monospace'
                            }}>
                              {item.zettelId}
                            </span>
                          )}
                          <span style={{ 
                            fontSize: '10px', 
                            padding: '2px 6px', 
                            borderRadius: '4px', 
                            background: 'var(--bg-muted)',
                            color: 'var(--text-muted)'
                          }}>
                            ص {item.annotationType === 'zettel' ? (item.sourcePage || '?') : item.page}
                          </span>
                          {/* Color picker button - only for highlights/selections */}
                          {item.annotationType !== 'zettel' && (
                          <div style={{ position: 'relative' }}>
                            <button
                              style={{ 
                                width: '18px', 
                                height: '18px', 
                                borderRadius: '4px', 
                                background: item.color,
                                border: '2px solid rgba(255,255,255,0.3)',
                                cursor: 'pointer',
                                padding: 0
                              }}
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                setShowColorPicker(showColorPicker === item.id ? null : item.id); 
                              }}
                              title="تغيير اللون"
                            />
                            {/* Color picker dropdown */}
                            {showColorPicker === item.id && (
                              <div 
                                style={{ 
                                  position: 'absolute', 
                                  top: '100%', 
                                  right: 0, 
                                  background: 'var(--bg-card)', 
                                  border: '1px solid var(--border-color)',
                                  borderRadius: '8px',
                                  padding: '8px',
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: '4px',
                                  width: '120px',
                                  zIndex: 100,
                                  boxShadow: 'var(--shadow)'
                                }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                {highlightColors.map((c, i) => (
                                  <button
                                    key={c.id}
                                    style={{ 
                                      width: '24px', 
                                      height: '24px', 
                                      borderRadius: '4px', 
                                      background: c.color,
                                      border: item.color === c.color ? '2px solid var(--accent)' : '1px solid rgba(0,0,0,0.1)',
                                      cursor: 'pointer',
                                      fontSize: '10px',
                                      fontWeight: 'bold',
                                      color: '#333'
                                    }}
                                    onClick={() => {
                                      if (item.annotationType === 'highlight') {
                                        updateHighlightColor(item.id, c.color);
                                      } else {
                                        updateAnnotationColor(item.id, c.color);
                                      }
                                    }}
                                  >
                                    {i + 1}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          {/* Edit note button - only for non-zettel */}
                          {item.annotationType !== 'zettel' && (
                          <button 
                            style={{ 
                              background: 'none', 
                              border: 'none', 
                              cursor: 'pointer', 
                              fontSize: '12px', 
                              opacity: 0.4,
                              padding: '4px'
                            }}
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              setEditingAnnotation({ id: item.id, type: item.annotationType });
                              setEditingNote(item.note || '');
                            }}
                            title="تعديل التعليق"
                          >✏️</button>
                          )}
                          {/* Delete button */}
                          <button 
                            style={{ 
                              background: 'none', 
                              border: 'none', 
                              cursor: 'pointer', 
                              fontSize: '12px', 
                              opacity: 0.4,
                              padding: '4px'
                            }}
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              if (item.annotationType === 'highlight') {
                                deleteHighlight(item.id);
                              } else if (item.annotationType === 'zettel') {
                                if (confirm('هل تريد حذف هذه البطاقة؟')) {
                                  setZettels(prev => prev.filter(z => z.id !== item.id));
                                  showToast('🗑️ تم حذف البطاقة');
                                }
                              } else {
                                deleteAnnotation(item.id);
                              }
                            }}
                            title="حذف"
                          >🗑️</button>
                          {/* Add to Zettel button - only for highlights/selections */}
                          {item.annotationType !== 'zettel' && (
                          <button 
                            style={{ 
                              background: 'none', 
                              border: 'none', 
                              cursor: 'pointer', 
                              fontSize: '12px', 
                              opacity: 0.6,
                              padding: '4px',
                              color: 'var(--accent)'
                            }}
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              // إنشاء بطاقة Zettel من التظليل أو التحديد
                              const newZettel = {
                                id: generateId(),
                                zettelId: generateFolgezettelId(zettels),
                                title: item.image ? 'شكل من ص' + item.page : '✏️ أعد صياغة هذه الفكرة...',
                                content: item.annotationType === 'highlight' 
                                  ? `> "${item.text}"\n\n---\n💡 **أعد الصياغة بكلماتك:**\n`
                                  : item.note || (item.image ? `تحديد من الصفحة ${item.page}` : 'تحديد من الصفحة ' + item.page),
                                type: item.image ? 'visual' : 'literature',
                                growth: 'seedling',
                                tags: item.image ? ['شكل', 'مطالعة'] : ['مقتبس', 'مطالعة'],
                                sourceRef: readerRef.id,
                                sourcePage: item.page,
                                image: item.image || null,
                                links: [],
                                backlinks: [],
                                linkedProjects: readerRef.linkedProjects || [],
                                category: readerRef.category,
                                created: new Date().toISOString(),
                                modified: new Date().toISOString(),
                                visits: 0
                              };
                              setZettels(prev => [...prev, newZettel]);
                              
                              // فتح البطاقة للتعديل مباشرة مع رسالة تشجيع
                              if (item.annotationType === 'highlight' && !item.image) {
                                setTimeout(() => {
                                  startEditingZettel(newZettel);
                                  showToast('💡 نصيحة لومان: أعد صياغة الفكرة بكلماتك لتفهمها حقاً!');
                                }, 100);
                              } else {
                                showToast(`🗃️ تم إنشاء بطاقة: ${newZettel.zettelId}${item.image ? ' (مع صورة)' : ''}`);
                              }
                            }}
                            title="إضافة إلى التدوينات"
                            onMouseEnter={(e) => e.target.style.opacity = 1}
                            onMouseLeave={(e) => e.target.style.opacity = 0.6}
                          >🗃️</button>
                          )}
                          {/* Edit zettel button */}
                          {item.annotationType === 'zettel' && (
                          <button 
                            style={{ 
                              background: 'none', 
                              border: 'none', 
                              cursor: 'pointer', 
                              fontSize: '12px', 
                              opacity: 0.6,
                              padding: '4px',
                              color: 'var(--accent)'
                            }}
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              startEditingZettel(item);
                            }}
                            title="تعديل البطاقة"
                            onMouseEnter={(e) => e.target.style.opacity = 1}
                            onMouseLeave={(e) => e.target.style.opacity = 0.6}
                          >✏️</button>
                          )}
                        </div>
                      </div>
                      
                      {/* Content */}
                      {item.annotationType === 'highlight' ? (
                        <div 
                          style={{ 
                            padding: '8px', 
                            borderRadius: '6px', 
                            background: `${item.color}30`,
                            fontSize: '12px',
                            lineHeight: 1.6,
                            marginBottom: '8px'
                          }}
                        >
                          "{item.text?.length > 120 ? item.text.slice(0, 120) + '...' : item.text}"
                        </div>
                      ) : item.annotationType === 'zettel' ? (
                        <div>
                          {/* Zettel Title */}
                          <div style={{ 
                            fontWeight: 600, 
                            fontSize: '13px', 
                            marginBottom: '6px',
                            color: 'var(--text-primary)'
                          }}>
                            {item.title}
                          </div>
                          {/* Zettel Image - if exists */}
                          {item.image && (
                            <div style={{
                              marginBottom: '8px',
                              borderRadius: '6px',
                              overflow: 'hidden',
                              border: '1px solid var(--border-color)',
                              background: 'white'
                            }}>
                              <img 
                                src={item.image} 
                                alt={item.title}
                                style={{
                                  width: '100%',
                                  maxHeight: '120px',
                                  objectFit: 'contain',
                                  display: 'block'
                                }}
                              />
                            </div>
                          )}
                          {/* Zettel Content */}
                          <div 
                            style={{ 
                              padding: '8px', 
                              borderRadius: '6px', 
                              background: 'var(--bg-muted)',
                              fontSize: '11px',
                              lineHeight: 1.6,
                              marginBottom: '8px',
                              color: 'var(--text-secondary)'
                            }}
                            dangerouslySetInnerHTML={{ __html: renderMarkdown(item.content?.slice(0, 200) + (item.content?.length > 200 ? '...' : '')) }}
                          />
                          {/* Zettel Meta */}
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                            <span style={{ 
                              fontSize: '9px', 
                              padding: '2px 6px', 
                              borderRadius: '4px', 
                              background: `${noteTypes[item.type]?.color}20`,
                              color: noteTypes[item.type]?.color
                            }}>
                              {noteTypes[item.type]?.icon} {noteTypes[item.type]?.nameAr}
                            </span>
                            <span style={{ 
                              fontSize: '9px', 
                              padding: '2px 6px', 
                              borderRadius: '4px', 
                              background: `${growthStates[item.growth]?.color}20`,
                              color: growthStates[item.growth]?.color
                            }}>
                              {growthStates[item.growth]?.icon} {growthStates[item.growth]?.nameAr}
                            </span>
                            {item.tags?.slice(0, 2).map(t => (
                              <span key={t} style={{ 
                                fontSize: '9px', 
                                padding: '2px 6px', 
                                borderRadius: '4px', 
                                background: 'var(--bg-elevated)',
                                color: 'var(--text-muted)'
                              }}>
                                #{t}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : item.image ? (
                        <div style={{ 
                          borderRadius: '6px', 
                          overflow: 'hidden', 
                          marginBottom: '8px',
                          border: '1px solid var(--border-color)'
                        }}>
                          <img 
                            src={item.image} 
                            alt="التحديد" 
                            style={{ 
                              width: '100%', 
                              display: 'block',
                              maxHeight: '150px',
                              objectFit: 'contain',
                              background: 'white'
                            }} 
                          />
                        </div>
                      ) : null}
                      
                      {/* Note section - editable (only for non-zettel) */}
                      {item.annotationType !== 'zettel' && editingAnnotation?.id === item.id ? (
                        <div style={{ marginBottom: '8px' }} onClick={(e) => e.stopPropagation()}>
                          <textarea
                            value={editingNote}
                            onChange={(e) => setEditingNote(e.target.value)}
                            placeholder="أضف تعليقاً..."
                            style={{
                              width: '100%',
                              minHeight: '60px',
                              padding: '8px',
                              border: '1px solid var(--accent)',
                              borderRadius: '6px',
                              background: 'var(--bg-muted)',
                              fontSize: '11px',
                              color: 'var(--text-primary)',
                              fontFamily: 'var(--font)',
                              resize: 'vertical'
                            }}
                            autoFocus
                          />
                          <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                            <button
                              style={{
                                padding: '4px 12px',
                                background: 'var(--accent)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                fontSize: '11px',
                                cursor: 'pointer'
                              }}
                              onClick={() => {
                                if (item.annotationType === 'highlight') {
                                  updateHighlightNote(item.id, editingNote);
                                } else {
                                  updateAnnotationNote(item.id, editingNote);
                                }
                              }}
                            >حفظ</button>
                            <button
                              style={{
                                padding: '4px 12px',
                                background: 'var(--bg-muted)',
                                color: 'var(--text-secondary)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '4px',
                                fontSize: '11px',
                                cursor: 'pointer'
                              }}
                              onClick={() => { setEditingAnnotation(null); setEditingNote(''); }}
                            >إلغاء</button>
                          </div>
                        </div>
                      ) : item.annotationType !== 'zettel' && item.note ? (
                        <div 
                          style={{ fontSize: '11px', color: 'var(--text-secondary)', fontStyle: 'italic', marginBottom: '6px', cursor: 'pointer' }}
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            setEditingAnnotation({ id: item.id, type: item.annotationType });
                            setEditingNote(item.note);
                          }}
                          title="انقر للتعديل"
                        >
                          💬 {item.note}
                        </div>
                      ) : item.annotationType !== 'zettel' ? (
                        <button
                          style={{
                            background: 'none',
                            border: '1px dashed var(--border-color)',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            fontSize: '10px',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                            marginBottom: '6px',
                            width: '100%'
                          }}
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            setEditingAnnotation({ id: item.id, type: item.annotationType });
                            setEditingNote('');
                          }}
                        >
                          + إضافة تعليق
                        </button>
                      ) : null}
                      
                      {/* Footer */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>
                          {new Date(item.annotationType === 'zettel' ? item.created : item.timestamp).toLocaleString('ar-SA', { 
                            month: 'short', 
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                        {item.annotationType === 'highlight' && (
                          <button
                            style={{ 
                              background: 'var(--bg-muted)', 
                              border: 'none', 
                              padding: '4px 8px', 
                              borderRadius: '4px',
                              fontSize: '10px',
                              cursor: 'pointer',
                              color: 'var(--accent)'
                            }}
                            onClick={(e) => { e.stopPropagation(); createZettelFromHighlight(item); }}
                          >
                            🗃️ تحويل
                          </button>
                        )}
                        {item.annotationType === 'zettel' && (
                          <span style={{ fontSize: '9px', color: 'var(--accent)' }}>
                            🔗 {item.links?.length || 0} روابط
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: '48px', marginBottom: '12px', opacity: 0.3 }}>📝</div>
                    <p style={{ fontSize: '13px' }}>لا توجد تظليلات أو تدوينات</p>
                    <p style={{ fontSize: '11px', marginTop: '8px', lineHeight: 1.6 }}>
                      <strong>🖍️ H</strong> للتظليل &nbsp;|&nbsp; <strong>⬜ S</strong> للتحديد &nbsp;|&nbsp; <strong>🗃️</strong> للتدوين
                    </p>
                  </div>
                )}
              </div>
              {/* v6: إغلاق تبويب التظليلات */}
              </>
              )}
            </div>
          </div>
          
          {/* Bottom Toolbar - Classification & Preferences */}
          <div className="reader-bottom-toolbar" style={{
            background: 'var(--bg-secondary)',
            borderTop: '1px solid var(--border-subtle)',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '20px',
            flexWrap: 'wrap'
          }}>
            {/* Source Type */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>النوع:</span>
              <div style={{ position: 'relative' }}>
                <button
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    background: `${refTypes[readerRef.type]?.color}20`,
                    border: `1px solid ${refTypes[readerRef.type]?.color}`,
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    color: refTypes[readerRef.type]?.color,
                    fontFamily: 'var(--font)'
                  }}
                  onClick={() => {
                    const types = Object.keys(refTypes);
                    const currentIndex = types.indexOf(readerRef.type);
                    const nextType = types[(currentIndex + 1) % types.length];
                    updateRefPreference('type', nextType);
                    showToast(`تم تغيير النوع إلى ${refTypes[nextType].label}`);
                  }}
                  title="انقر للتغيير"
                >
                  <span style={{ fontSize: '16px' }}>{refTypes[readerRef.type]?.icon}</span>
                  <span>{refTypes[readerRef.type]?.label}</span>
                </button>
              </div>
            </div>
            
            {/* Primary Classification */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>التصنيف الرئيسي:</span>
              <button
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  background: readerRef.category ? `${alDhafarSystem[readerRef.category?.charAt(0)]?.color}20` : 'var(--bg-muted)',
                  border: `1px solid ${readerRef.category ? alDhafarSystem[readerRef.category?.charAt(0)]?.color : 'var(--border-color)'}`,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font)'
                }}
                onClick={() => setShowClassifyModal(true)}
              >
                {readerRef.category ? (
                  <>
                    <span style={{ color: '#22c55e', fontSize: '14px' }}>✓</span>
                    <span>{alDhafarSystem[readerRef.category?.charAt(0)]?.icon}</span>
                    <span style={{ fontWeight: 600 }}>{readerRef.category}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                      {alDhafarSystem[readerRef.category?.charAt(0)]?.subs?.[readerRef.category]?.nameAr || 
                       alDhafarSystem[readerRef.category?.charAt(0)]?.nameAr}
                    </span>
                  </>
                ) : (
                  <>
                    <span>🏷️</span>
                    <span>غير مصنف</span>
                  </>
                )}
              </button>
            </div>
            
            {/* Secondary Classifications */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>تصنيفات ثانوية:</span>
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {(readerRef.secondaryCategories || []).map(cat => (
                  <span
                    key={cat}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 8px',
                      background: `${alDhafarSystem[cat?.charAt(0)]?.color}20`,
                      border: `1px solid ${alDhafarSystem[cat?.charAt(0)]?.color}40`,
                      borderRadius: '4px',
                      fontSize: '11px',
                      color: 'var(--text-primary)'
                    }}
                  >
                    <span>{alDhafarSystem[cat?.charAt(0)]?.icon}</span>
                    <span>{cat}</span>
                    <button
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '10px', color: 'var(--text-muted)', padding: 0, marginRight: '2px' }}
                      onClick={() => {
                        const newList = (readerRef.secondaryCategories || []).filter(c => c !== cat);
                        updateRefPreference('secondaryCategories', newList);
                      }}
                    >×</button>
                  </span>
                ))}
                <button
                  style={{
                    padding: '4px 8px',
                    background: 'var(--bg-muted)',
                    border: '1px dashed var(--border-color)',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '11px',
                    color: 'var(--text-muted)',
                    fontFamily: 'var(--font)'
                  }}
                  onClick={() => {
                    setClassifySelection({ section: null, sub: null, isSecondary: true });
                    setShowClassifyModal(true);
                  }}
                >
                  + إضافة
                </button>
              </div>
            </div>
            
            {/* Projects Link */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingRight: '16px', borderRight: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>المشاريع:</span>
              <button
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  background: (readerRef.linkedProjects?.length || 0) > 0 ? 'rgba(245,158,11,0.2)' : 'var(--bg-muted)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font)'
                }}
                onClick={() => setShowProjectsModal(true)}
              >
                <span>📋</span>
                <span>{(readerRef.linkedProjects?.length || 0) > 0 ? `${readerRef.linkedProjects.length} مشاريع` : 'ربط بمشروع'}</span>
              </button>
            </div>
            
            {/* Preferences Bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>التفضيلات:</span>
              
              {/* Flag - 3 states */}
              <button
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '18px',
                  opacity: readerRef.flag === 'none' || !readerRef.flag ? 0.3 : readerRef.flag === 'dimmed' ? 0.5 : 1,
                  filter: readerRef.flag === 'dimmed' ? 'grayscale(0.5)' : 'none',
                  padding: '4px'
                }}
                onClick={toggleFlag}
                title={readerRef.flag === 'none' || !readerRef.flag ? 'تعليم' : readerRef.flag === 'flagged' ? 'علم باهت' : 'إزالة العلم'}
              >
                🚩
              </button>
              
              {/* Liked */}
              <button
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '18px',
                  opacity: readerRef.liked ? 1 : 0.3,
                  padding: '4px'
                }}
                onClick={toggleLiked}
                title={readerRef.liked ? 'إزالة الإعجاب' : 'إعجاب'}
              >
                {readerRef.liked ? '❤️' : '🤍'}
              </button>
              
              {/* Starred */}
              <button
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '18px',
                  opacity: readerRef.starred ? 1 : 0.3,
                  padding: '4px'
                }}
                onClick={toggleStarred}
                title={readerRef.starred ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
              >
                {readerRef.starred ? '⭐' : '☆'}
              </button>
              
              {/* Reaction Picker */}
              <div style={{ position: 'relative' }}>
                <button
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '18px',
                    opacity: readerRef.reaction ? 1 : 0.3,
                    padding: '4px'
                  }}
                  onClick={() => setShowReactionPicker(!showReactionPicker)}
                  title="الانطباع"
                >
                  {readerRef.reaction || '😐'}
                </button>
                {showReactionPicker && (
                  <div style={{
                    position: 'absolute',
                    bottom: '100%',
                    right: '50%',
                    transform: 'translateX(50%)',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    padding: '8px',
                    display: 'flex',
                    gap: '4px',
                    boxShadow: 'var(--shadow)',
                    zIndex: 100
                  }}>
                    {REACTIONS.map(r => (
                      <button
                        key={r}
                        style={{
                          background: readerRef.reaction === r ? 'var(--accent)' : 'none',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '20px',
                          padding: '4px',
                          borderRadius: '6px'
                        }}
                        onClick={() => setReaction(r)}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Reading Status */}
              <button
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '16px',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  color: 'var(--text-secondary)'
                }}
                onClick={cycleReadingStatus}
                title={READING_STATUS.find(s => s.id === readerRef.readingStatus)?.label || 'لم تتم القراءة'}
              >
                <span style={{ fontSize: '18px' }}>
                  {READING_STATUS.find(s => s.id === readerRef.readingStatus)?.icon || '📕'}
                </span>
              </button>
            </div>
          </div>
          
          {/* Selection Popup */}
          {selectionPopup && pendingSelection && (
            <div
              className="reader-selection-popup"
              style={{ left: selectionPopup.x, top: selectionPopup.y, transform: 'translate(-50%, -100%)' }}
            >
              <button className="reader-selection-btn" onClick={() => addHighlight(pendingSelection.text, pendingSelection.page)}>
                <span style={{ color: highlightColor }}>●</span> تظليل
              </button>
              <button className="reader-selection-btn" onClick={() => { setShowCommentModal(true); }}>
                📝 تعليق
              </button>
              <button className="reader-selection-btn" onClick={() => { copyToClipboard(pendingSelection.text); setSelectionPopup(null); }}>
                📋 نسخ
              </button>
              <div className="reader-colors" style={{ paddingRight: '8px', borderRight: '1px solid var(--border-subtle)', marginRight: '4px' }}>
                {highlightColors.slice(0, 5).map((c, i) => (
                  <div
                    key={c.id}
                    className={`reader-color ${highlightColor === c.color ? 'active' : ''}`}
                    style={{ background: c.color, width: '18px', height: '18px' }}
                    onClick={() => setHighlightColor(c.color)}
                  >
                    {i + 1}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Comment Modal */}
          {showCommentModal && (
            <>
              <div className="reader-comment-overlay" onClick={() => setShowCommentModal(false)} />
              <div className="reader-comment-modal">
                <h3 style={{ marginBottom: '16px', fontSize: '15px' }}>📝 إضافة تعليق</h3>
                <div style={{ background: `${highlightColor}40`, padding: '10px', borderRadius: '6px', marginBottom: '12px', fontSize: '13px' }}>
                  "{pendingSelection?.text?.slice(0, 100)}..."
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>لون التعليق:</div>
                  <div className="reader-colors">
                    {highlightColors.map((c, i) => (
                      <div
                        key={c.id}
                        className={`reader-color ${highlightColor === c.color ? 'active' : ''}`}
                        style={{ background: c.color }}
                        onClick={() => setHighlightColor(c.color)}
                      >
                        {i + 1}
                      </div>
                    ))}
                  </div>
                </div>
                <textarea
                  className="form-textarea"
                  placeholder="اكتب تعليقك هنا..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  style={{ marginBottom: '16px' }}
                />
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                  <button className="btn btn-secondary" onClick={() => { setShowCommentModal(false); setCommentText(''); }}>إلغاء</button>
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      addHighlight(pendingSelection?.text || '', pendingSelection?.page || currentPage, commentText);
                      setShowCommentModal(false);
                      setCommentText('');
                    }}
                  >
                    💾 حفظ
                  </button>
                </div>
              </div>
            </>
          )}
          
          {/* Projects Link Modal */}
          {showProjectsModal && (
            <>
              <div className="reader-comment-overlay" onClick={() => setShowProjectsModal(false)} />
              <div className="reader-comment-modal" style={{ maxWidth: '400px' }}>
                <h3 style={{ marginBottom: '16px', fontSize: '15px' }}>📋 ربط بالمشاريع</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                  اختر المشاريع ذات الصلة بهذا المصدر
                </p>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  {availableProjects.length > 0 ? (
                    availableProjects.map(proj => (
                      <label
                        key={proj.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '10px 12px',
                          background: readerRef.linkedProjects?.includes(proj.id) ? 'rgba(245,158,11,0.15)' : 'var(--bg-muted)',
                          borderRadius: '8px',
                          marginBottom: '8px',
                          cursor: 'pointer',
                          border: readerRef.linkedProjects?.includes(proj.id) ? '1px solid rgba(245,158,11,0.5)' : '1px solid transparent'
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={readerRef.linkedProjects?.includes(proj.id) || false}
                          onChange={() => toggleProjectLink(proj.id)}
                          style={{ width: '18px', height: '18px' }}
                        />
                        <span style={{ fontSize: '18px' }}>{proj.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '13px', fontWeight: 500 }}>{proj.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{proj.id}</div>
                        </div>
                      </label>
                    ))
                  ) : (
                    <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                      <div style={{ fontSize: '32px', marginBottom: '8px' }}>📋</div>
                      <p>لا توجد مشاريع متاحة</p>
                      <p style={{ fontSize: '11px', marginTop: '4px' }}>أضف مشاريع في قسم المشاريع (P)</p>
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {readerRef.linkedProjects?.length || 0} مشروع مرتبط
                  </span>
                  <button className="btn btn-primary" onClick={() => setShowProjectsModal(false)}>
                    ✓ تم
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
      
      {/* v7: Paste Multiple Links Modal */}
      {showLinksModal && (
        <div className="modal-overlay" onClick={() => setShowLinksModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <span className="modal-title">🔗 لصق روابط متعددة</span>
              <button className="panel-close" onClick={() => setShowLinksModal(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <div style={{ 
                background: 'var(--bg-muted)', 
                padding: '12px', 
                borderRadius: '8px', 
                marginBottom: '16px',
                fontSize: '13px',
                color: 'var(--text-secondary)'
              }}>
                <div style={{ marginBottom: '8px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  💡 تعليمات:
                </div>
                <ul style={{ margin: '0', paddingRight: '20px', lineHeight: 1.8 }}>
                  <li>الصق روابط متعددة (كل رابط في سطر جديد)</li>
                  <li>يمكن فصل الروابط بفاصلة أو مسافة أيضاً</li>
                  <li>سيتم استخراج العنوان تلقائياً من الرابط</li>
                  <li>روابط DOI و المجلات العلمية ستُصنف كأوراق بحثية</li>
                </ul>
              </div>
              
              <div className="form-group">
                <label className="form-label">الروابط</label>
                <textarea
                  className="form-textarea"
                  style={{ 
                    minHeight: '200px', 
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    direction: 'ltr',
                    textAlign: 'left'
                  }}
                  value={linksInput}
                  onChange={e => setLinksInput(e.target.value)}
                  placeholder={`https://example.com/paper1.pdf
https://doi.org/10.1234/example
https://scholar.google.com/...
https://www.researchgate.net/...`}
                />
              </div>
              
              {/* Preview */}
              {linksInput.trim() && (
                <div style={{ 
                  background: 'var(--bg-card)', 
                  padding: '12px', 
                  borderRadius: '8px',
                  border: '1px solid var(--border-default)'
                }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                    📋 معاينة ({linksInput.split(/[\n,\s]+/).filter(l => l.trim()).length} روابط):
                  </div>
                  <div style={{ 
                    maxHeight: '180px', 
                    overflowY: 'auto',
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono)',
                    direction: 'ltr'
                  }}>
                    {linksInput.split(/[\n,\s]+/).filter(l => l.trim()).map((link, i) => {
                      let isValid = false;
                      let fullLink = link;
                      try {
                        fullLink = link.startsWith('http') ? link : 'https://' + link;
                        new URL(fullLink);
                        isValid = true;
                      } catch {}
                      
                      // تحديد نوع الرابط
                      const linkInfo = isValid ? detectLinkType(fullLink) : null;
                      const typeConfig = linkInfo ? refTypes[linkInfo.type] : null;
                      
                      return (
                        <div key={i} style={{ 
                          padding: '6px 10px',
                          marginBottom: '4px',
                          borderRadius: '6px',
                          background: isValid ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.1)',
                          border: `1px solid ${isValid ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}>
                          {/* أيقونة النوع */}
                          <span style={{ 
                            fontSize: '14px',
                            minWidth: '20px',
                            textAlign: 'center'
                          }}>
                            {isValid ? (linkInfo?.platformIcon || typeConfig?.icon || '🔗') : '✗'}
                          </span>
                          
                          {/* الرابط */}
                          <span style={{ 
                            flex: 1,
                            overflow: 'hidden', 
                            textOverflow: 'ellipsis', 
                            whiteSpace: 'nowrap',
                            color: isValid ? 'var(--text-primary)' : 'var(--danger)'
                          }}>
                            {link}
                          </span>
                          
                          {/* شارة النوع */}
                          {isValid && linkInfo && (
                            <span style={{
                              fontSize: '9px',
                              padding: '2px 6px',
                              borderRadius: '10px',
                              background: typeConfig?.color ? `${typeConfig.color}20` : 'var(--bg-muted)',
                              color: typeConfig?.color || 'var(--text-muted)',
                              fontWeight: 600,
                              fontFamily: 'var(--font-sans)',
                              whiteSpace: 'nowrap'
                            }}>
                              {linkInfo.platform || typeConfig?.label || 'رابط'}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* إحصائيات الأنواع */}
                  {(() => {
                    const validLinks = linksInput.split(/[\n,\s]+/)
                      .filter(l => l.trim())
                      .map(link => {
                        try {
                          const fullLink = link.startsWith('http') ? link : 'https://' + link;
                          new URL(fullLink);
                          return detectLinkType(fullLink).type;
                        } catch {
                          return null;
                        }
                      })
                      .filter(Boolean);
                    
                    const stats = {};
                    validLinks.forEach(type => {
                      stats[type] = (stats[type] || 0) + 1;
                    });
                    
                    if (Object.keys(stats).length > 1) {
                      return (
                        <div style={{ 
                          marginTop: '10px', 
                          paddingTop: '10px', 
                          borderTop: '1px solid var(--border-default)',
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '6px',
                          direction: 'rtl'
                        }}>
                          {Object.entries(stats).map(([type, count]) => (
                            <span key={type} style={{
                              fontSize: '10px',
                              padding: '3px 8px',
                              borderRadius: '12px',
                              background: `${refTypes[type]?.color || '#666'}15`,
                              color: refTypes[type]?.color || 'var(--text-muted)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}>
                              {refTypes[type]?.icon} {refTypes[type]?.label}: {count}
                            </span>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>
              )}
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => { setLinksInput(''); setShowLinksModal(false); }}>
                إلغاء
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handlePasteLinks}
                disabled={!linksInput.trim()}
              >
                ➕ إضافة الروابط
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Add Reference Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">➕ إضافة مرجع جديد</span>
              <button className="panel-close" onClick={() => setShowAddModal(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">صورة الغلاف</label>
                <div className="cover-upload" onClick={() => coverInputRef.current?.click()}>
                  {newRef.cover ? (
                    <img src={newRef.cover} alt="Cover" />
                  ) : (
                    <div className="cover-upload-placeholder">
                      <div className="cover-upload-icon">📷</div>
                      <div className="cover-upload-text">انقر لرفع صورة</div>
                    </div>
                  )}
                </div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (ev) => setNewRef(prev => ({ ...prev, cover: ev.target.result }));
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">نوع المرجع</label>
                  <select className="form-select" value={newRef.type} onChange={e => setNewRef({ ...newRef, type: e.target.value })}>
                    {Object.entries(refTypes).map(([t, c]) => (
                      <option key={t} value={t}>{c.icon} {c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">التصنيف</label>
                  <select className="form-select" value={newRef.category} onChange={e => setNewRef({ ...newRef, category: e.target.value })}>
                    {Object.entries(alDhafarSystem).map(([cat, info]) => (
                      <optgroup key={cat} label={`${info.icon} ${info.nameAr}`}>
                        {Object.entries(info.subs).map(([sub, subInfo]) => (
                          <option key={sub} value={sub}>{sub}. {subInfo.nameAr}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="form-group">
                <label className="form-label">العنوان *</label>
                <input className="form-input" value={newRef.title} onChange={e => setNewRef({ ...newRef, title: e.target.value })} />
              </div>
              
              <div className="form-group">
                <label className="form-label">العنوان (إنجليزي)</label>
                <input className="form-input" dir="ltr" value={newRef.titleEn} onChange={e => setNewRef({ ...newRef, titleEn: e.target.value })} />
              </div>
              
              <div className="form-group">
                <label className="form-label">المؤلفون *</label>
                <input className="form-input" value={newRef.authors} onChange={e => setNewRef({ ...newRef, authors: e.target.value })} placeholder="مفصولين بفاصلة" />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">السنة *</label>
                  <input type="number" className="form-input" value={newRef.year} onChange={e => setNewRef({ ...newRef, year: parseInt(e.target.value) })} />
                </div>
                <div className="form-group">
                  <label className="form-label">الناشر</label>
                  <input className="form-input" value={newRef.publisher} onChange={e => setNewRef({ ...newRef, publisher: e.target.value })} />
                </div>
              </div>
              
              <div className="form-group">
                <label className="form-label">الوسوم</label>
                <input className="form-input" value={newRef.tags} onChange={e => setNewRef({ ...newRef, tags: e.target.value })} placeholder="مفصولة بفاصلة" />
              </div>
              
              {/* v7: حقل الرابط - يظهر للأنواع الإلكترونية */}
              {['video', 'audio', 'podcast', 'post', 'course', 'link', 'article'].includes(newRef.type) && (
                <div className="form-group">
                  <label className="form-label">🔗 الرابط</label>
                  <input 
                    className="form-input" 
                    dir="ltr" 
                    value={newRef.url} 
                    onChange={e => setNewRef({ ...newRef, url: e.target.value })} 
                    placeholder="https://..."
                    style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
                  />
                  {newRef.url && (() => {
                    try {
                      const linkInfo = detectLinkType(newRef.url);
                      return (
                        <div style={{ 
                          marginTop: '6px', 
                          fontSize: '11px', 
                          color: 'var(--text-muted)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}>
                          <span>{linkInfo.platformIcon}</span>
                          <span>{linkInfo.platform || 'رابط'}</span>
                          {linkInfo.type !== newRef.type && (
                            <button
                              type="button"
                              className="btn"
                              style={{ 
                                fontSize: '10px', 
                                padding: '2px 8px',
                                background: 'var(--accent-muted)'
                              }}
                              onClick={() => setNewRef({ ...newRef, type: linkInfo.type })}
                            >
                              تغيير النوع إلى {refTypes[linkInfo.type]?.label}؟
                            </button>
                          )}
                        </div>
                      );
                    } catch {
                      return null;
                    }
                  })()}
                </div>
              )}
              
              <div className="form-group">
                <label className="form-label">ملاحظات</label>
                <textarea className="form-textarea" value={newRef.notes} onChange={e => setNewRef({ ...newRef, notes: e.target.value })} />
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>إلغاء</button>
              <button className="btn btn-primary" onClick={handleAddRef} disabled={!newRef.title || !newRef.authors}>إضافة</button>
            </div>
          </div>
        </div>
      )}
      
      {/* Add Zettel Modal */}
      {showZettelModal && (
        <div className="modal-overlay" onClick={() => setShowZettelModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <span className="modal-title">🗃️ بطاقة Zettel جديدة</span>
              <button className="panel-close" onClick={() => setShowZettelModal(false)}>×</button>
            </div>
            
            <div className="modal-body">
              {/* Preview of new ID */}
              <div style={{ 
                padding: '12px', 
                borderRadius: '8px', 
                background: 'var(--bg-muted)', 
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>الترقيم المتوقع:</span>
                <span className="folgezettel-id" style={{ fontSize: '16px' }}>
                  {generateFolgezettelId(zettels, newZettel.parentId, newZettel.insertAfterId)}
                </span>
                {newZettel.parentId && (
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    ← فرع من {newZettel.parentId}
                  </span>
                )}
                {newZettel.insertAfterId && (
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    ← تعليق على {newZettel.insertAfterId}
                  </span>
                )}
              </div>
              
              {/* Folgezettel Position Selection */}
              <div className="form-group">
                <label className="form-label">🔢 موقع البطاقة في الترقيم</label>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                  <button
                    className={`btn ${!newZettel.parentId && !newZettel.insertAfterId ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setNewZettel({ ...newZettel, parentId: null, insertAfterId: null })}
                    style={{ flex: 1, fontSize: '12px' }}
                  >
                    🆕 موضوع جديد
                    <div style={{ fontSize: '10px', opacity: 0.7 }}>رقم رئيسي جديد</div>
                  </button>
                  <button
                    className={`btn ${newZettel.parentId ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setNewZettel({ ...newZettel, parentId: zettels[0]?.zettelId || null, insertAfterId: null })}
                    style={{ flex: 1, fontSize: '12px' }}
                  >
                    🌿 فرع جديد
                    <div style={{ fontSize: '10px', opacity: 0.7 }}>1 → 1a, 1b...</div>
                  </button>
                  <button
                    className={`btn ${newZettel.insertAfterId ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setNewZettel({ ...newZettel, parentId: null, insertAfterId: zettels[0]?.zettelId || null })}
                    style={{ flex: 1, fontSize: '12px' }}
                  >
                    💬 تعليق/تعمق
                    <div style={{ fontSize: '10px', opacity: 0.7 }}>1a → 1a1, 1a2...</div>
                  </button>
                </div>
                
                {/* Parent/Insert After Selection */}
                {(newZettel.parentId || newZettel.insertAfterId) && (
                  <select 
                    className="form-select" 
                    value={newZettel.parentId || newZettel.insertAfterId}
                    onChange={e => {
                      if (newZettel.parentId) {
                        setNewZettel({ ...newZettel, parentId: e.target.value });
                      } else {
                        setNewZettel({ ...newZettel, insertAfterId: e.target.value });
                      }
                    }}
                  >
                    {zettels.map(z => (
                      <option key={z.zettelId} value={z.zettelId}>
                        [{z.zettelId}] {noteTypes[z.type]?.icon} {z.title.substring(0, 40)}...
                      </option>
                    ))}
                  </select>
                )}
              </div>
              
              <div className="form-group">
                <label className="form-label">نوع البطاقة</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                  {Object.entries(noteTypes).map(([t, c]) => (
                    <button
                      key={t}
                      className={`btn ${newZettel.type === t ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setNewZettel({ ...newZettel, type: t })}
                      style={{ 
                        padding: '10px 8px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        background: newZettel.type === t ? c.bg : undefined,
                        borderColor: newZettel.type === t ? c.color : undefined
                      }}
                    >
                      <span style={{ fontSize: '18px' }}>{c.icon}</span>
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="form-group">
                <label className="form-label">العنوان *</label>
                <input className="form-input" value={newZettel.title} onChange={e => setNewZettel({ ...newZettel, title: e.target.value })} />
              </div>
              
              <div className="form-group">
                <label className="form-label">المحتوى *</label>
                <textarea
                  id="new-zettel-content"
                  className="form-textarea"
                  style={{ minHeight: '150px' }}
                  value={newZettel.content}
                  onChange={(e) => {
                    const textarea = e.target;
                    const value = e.target.value;
                    const cursorPos = textarea.selectionStart;
                    
                    // ذكاء القوائم
                    if (value.length > newZettel.content.length) {
                      const addedChar = value[cursorPos - 1];
                      if (addedChar === '\n' && cursorPos > 1) {
                        const textBeforeCursor = value.slice(0, cursorPos - 1);
                        const lines = textBeforeCursor.split('\n');
                        const lastLine = lines[lines.length - 1];
                        
                        const bulletMatch = lastLine.match(/^(\s*)(•|-|\*)\s/);
                        if (bulletMatch) {
                          if (lastLine.trim() === bulletMatch[2]) {
                            setNewZettel({ ...newZettel, content: textBeforeCursor.slice(0, -lastLine.length) + '\n' });
                            return;
                          }
                          const prefix = bulletMatch[1] + bulletMatch[2] + ' ';
                          setNewZettel({ ...newZettel, content: value.slice(0, cursorPos) + prefix + value.slice(cursorPos) });
                          setTimeout(() => { textarea.selectionStart = textarea.selectionEnd = cursorPos + prefix.length; }, 0);
                          return;
                        }
                        
                        const numberMatch = lastLine.match(/^(\s*)(\d+)\.\s/);
                        if (numberMatch) {
                          const num = parseInt(numberMatch[2]);
                          if (lastLine.trim() === `${num}.`) {
                            setNewZettel({ ...newZettel, content: textBeforeCursor.slice(0, -lastLine.length) + '\n' });
                            return;
                          }
                          const prefix = numberMatch[1] + (num + 1) + '. ';
                          setNewZettel({ ...newZettel, content: value.slice(0, cursorPos) + prefix + value.slice(cursorPos) });
                          setTimeout(() => { textarea.selectionStart = textarea.selectionEnd = cursorPos + prefix.length; }, 0);
                          return;
                        }
                      }
                    }
                    
                    setNewZettel({ ...newZettel, content: value });
                  }}
                  onKeyDown={(e) => {
                    const textarea = e.target;
                    const start = textarea.selectionStart;
                    const end = textarea.selectionEnd;
                    const text = newZettel.content;
                    const selectedText = text.substring(start, end);
                    
                    // Ctrl+B للتعريض
                    if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
                      e.preventDefault();
                      const newText = text.slice(0, start) + `**${selectedText}**` + text.slice(end);
                      setNewZettel({ ...newZettel, content: newText });
                      setTimeout(() => {
                        textarea.selectionStart = selectedText ? start : start + 2;
                        textarea.selectionEnd = selectedText ? end + 4 : start + 2;
                      }, 0);
                      return;
                    }
                    
                    // Ctrl+I للتمييل
                    if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
                      e.preventDefault();
                      const newText = text.slice(0, start) + `*${selectedText}*` + text.slice(end);
                      setNewZettel({ ...newZettel, content: newText });
                      setTimeout(() => {
                        textarea.selectionStart = selectedText ? start : start + 1;
                        textarea.selectionEnd = selectedText ? end + 2 : start + 1;
                      }, 0);
                      return;
                    }
                    
                    // Tab للمسافة البادئة
                    if (e.key === 'Tab') {
                      e.preventDefault();
                      const newText = text.slice(0, start) + '  ' + text.slice(end);
                      setNewZettel({ ...newZettel, content: newText });
                      setTimeout(() => { textarea.selectionStart = textarea.selectionEnd = start + 2; }, 0);
                      return;
                    }
                    
                    // # للعناوين
                    if (e.key === ' ' && start > 0) {
                      const textBefore = text.slice(0, start);
                      const lastNewline = textBefore.lastIndexOf('\n');
                      const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;
                      const currentLine = textBefore.slice(lineStart);
                      
                      if (currentLine === '#' || currentLine === '##' || currentLine === '###') {
                        e.preventDefault();
                        const newText = text.slice(0, lineStart) + currentLine + ' ' + text.slice(start);
                        setNewZettel({ ...newZettel, content: newText });
                        setTimeout(() => { textarea.selectionStart = textarea.selectionEnd = lineStart + currentLine.length + 1; }, 0);
                        return;
                      }
                    }
                  }}
                  placeholder="اكتب ملاحظتك هنا...
# عنوان | ## فرعي | • نقطة | 1. رقم
Ctrl+B تعريض | Ctrl+I تمييل | [[رقم]] رابط"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">الوسوم</label>
                <input className="form-input" value={newZettel.tags} onChange={e => setNewZettel({ ...newZettel, tags: e.target.value })} placeholder="مفصولة بفاصلة" />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">المصدر (اختياري)</label>
                  <select className="form-select" value={newZettel.sourceRef} onChange={e => setNewZettel({ ...newZettel, sourceRef: e.target.value })}>
                    <option value="">-- اختر مرجعاً --</option>
                    {references.map(r => (
                      <option key={r.id} value={r.id}>[{r.code}] {r.title}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">الصفحة</label>
                  <input type="number" className="form-input" value={newZettel.sourcePage} onChange={e => setNewZettel({ ...newZettel, sourcePage: e.target.value })} />
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowZettelModal(false)}>إلغاء</button>
              <button className="btn btn-primary" onClick={handleAddZettel} disabled={!newZettel.title || !newZettel.content}>
                ➕ إضافة البطاقة
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* v6: Color Settings Modal */}
      {showColorSettings && (
        <div className="modal-overlay" onClick={() => setShowColorSettings(false)}>
          <div className="color-settings-modal" onClick={(e) => e.stopPropagation()}>
            <div className="color-settings-header">
              <span style={{ fontWeight: 600, fontSize: '14px' }}>⚙️ إعدادات ألوان التظليل</span>
              <button className="panel-close" onClick={() => setShowColorSettings(false)}>×</button>
            </div>
            <div className="color-settings-content">
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                قم بتخصيص كل لون من ألوان التظليل التسعة بإعطائه اسماً ودلالة خاصة.
              </p>
              {highlightColors.map((c, index) => (
                <div key={c.id} className="color-setting-item">
                  <div className="color-setting-num" style={{ background: c.color }}>{index + 1}</div>
                  <div className="color-setting-picker" style={{ background: c.color }}>
                    <input
                      type="color"
                      value={c.color}
                      onChange={(e) => updateHighlightColorSetting(index, 'color', e.target.value)}
                      title="اختر لوناً"
                    />
                  </div>
                  <div className="color-setting-fields">
                    <input
                      type="text"
                      className="color-setting-input"
                      value={c.label}
                      onChange={(e) => updateHighlightColorSetting(index, 'label', e.target.value)}
                      placeholder="اسم اللون (مثال: أصفر)"
                    />
                    <input
                      type="text"
                      className="color-setting-input"
                      value={c.meaning}
                      onChange={(e) => updateHighlightColorSetting(index, 'meaning', e.target.value)}
                      placeholder="دلالة اللون (مثال: مهم، تعريف، سؤال...)"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Zettel Project Linking Modal - نافذة ربط البطاقة بالمشاريع */}
      {showZettelProjectModal && zettelForProject && (
        <div className="modal-overlay" onClick={() => { setShowZettelProjectModal(false); setZettelForProject(null); }}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <span className="modal-title">📋 ربط البطاقة بالمشاريع</span>
              <button className="panel-close" onClick={() => { setShowZettelProjectModal(false); setZettelForProject(null); }}>×</button>
            </div>
            <div className="modal-body">
              {/* Card Preview */}
              <div style={{ 
                padding: '12px', 
                borderRadius: '8px', 
                background: 'var(--bg-muted)', 
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <span className="folgezettel-id">{zettelForProject.zettelId}</span>
                <span style={{ fontSize: '14px', fontWeight: 500 }}>{zettelForProject.title}</span>
              </div>
              
              <div className="form-group">
                <label className="form-label">اختر المشاريع المرتبطة</label>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                  يمكنك ربط البطاقة بأكثر من مشروع واحد
                </p>
                
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(2, 1fr)', 
                  gap: '8px',
                  maxHeight: '300px',
                  overflowY: 'auto',
                  padding: '4px'
                }}>
                  {Object.entries(alDhafarSystem.P?.subs || {}).map(([projectId, projectInfo]) => {
                    const isLinked = (zettelForProject.linkedProjects || []).includes(projectId);
                    return (
                      <div
                        key={projectId}
                        onClick={() => {
                          const currentProjects = zettelForProject.linkedProjects || [];
                          const newProjects = isLinked 
                            ? currentProjects.filter(p => p !== projectId)
                            : [...currentProjects, projectId];
                          setZettelForProject({ ...zettelForProject, linkedProjects: newProjects });
                        }}
                        style={{
                          padding: '12px',
                          borderRadius: '8px',
                          border: isLinked ? '2px solid #f59e0b' : '1px solid var(--border-color)',
                          background: isLinked ? 'rgba(245, 158, 11, 0.1)' : 'var(--bg-card)',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <div style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '4px',
                          border: isLinked ? '2px solid #f59e0b' : '2px solid var(--border-color)',
                          background: isLinked ? '#f59e0b' : 'transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {isLinked && <span style={{ color: 'white', fontSize: '12px' }}>✓</span>}
                        </div>
                        <span style={{ fontSize: '18px' }}>{projectInfo.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '13px', fontWeight: 500 }}>{projectInfo.nameAr}</div>
                          <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{projectInfo.nameEn}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              {/* Current Selection Summary */}
              {(zettelForProject.linkedProjects || []).length > 0 && (
                <div style={{ 
                  marginTop: '16px', 
                  padding: '10px', 
                  background: 'rgba(245, 158, 11, 0.1)', 
                  borderRadius: '8px',
                  border: '1px solid rgba(245, 158, 11, 0.3)'
                }}>
                  <div style={{ fontSize: '11px', color: '#f59e0b', marginBottom: '6px' }}>
                    المشاريع المحددة ({(zettelForProject.linkedProjects || []).length})
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {(zettelForProject.linkedProjects || []).map(pId => {
                      const proj = alDhafarSystem.P?.subs?.[pId];
                      return proj ? (
                        <span key={pId} style={{
                          fontSize: '11px',
                          padding: '3px 8px',
                          background: 'rgba(245, 158, 11, 0.2)',
                          color: '#f59e0b',
                          borderRadius: '4px'
                        }}>
                          {proj.icon} {proj.nameAr}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>
              )}
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => { setShowZettelProjectModal(false); setZettelForProject(null); }}>
                إلغاء
              </button>
              <button 
                className="btn btn-primary" 
                onClick={() => linkZettelToProjects(zettelForProject.id, zettelForProject.linkedProjects || [])}
              >
                💾 حفظ الارتباط
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Help Modal */}
      {showKeyboardHelp && (
        <div className="modal-overlay" onClick={() => setShowKeyboardHelp(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <span className="modal-title">⌨️ اختصارات لوحة المفاتيح</span>
              <button className="panel-close" onClick={() => setShowKeyboardHelp(false)}>×</button>
            </div>
            <div className="modal-body" style={{ padding: '20px' }}>
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontWeight: 600, marginBottom: '12px', color: 'var(--accent)' }}>الأدوات</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 16px', fontSize: '13px' }}>
                  <kbd style={{ background: 'var(--bg-muted)', padding: '4px 8px', borderRadius: '4px', fontFamily: 'monospace' }}>H</kbd>
                  <span>🖍️ <strong>التظليل</strong> - حدد نصاً لتظليله بخلفية ملونة</span>
                  <kbd style={{ background: 'var(--bg-muted)', padding: '4px 8px', borderRadius: '4px', fontFamily: 'monospace' }}>S</kbd>
                  <span>⬜ <strong>التحديد</strong> - ارسم إطار حول الصور والأشكال</span>
                  <kbd style={{ background: 'var(--bg-muted)', padding: '4px 8px', borderRadius: '4px', fontFamily: 'monospace' }}>C</kbd>
                  <span>💬 <strong>التعليق</strong> - أضف تعليقاً على النص المحدد</span>
                </div>
              </div>
              
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontWeight: 600, marginBottom: '12px', color: 'var(--accent)' }}>الألوان</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 16px', fontSize: '13px' }}>
                  <kbd style={{ background: 'var(--bg-muted)', padding: '4px 8px', borderRadius: '4px', fontFamily: 'monospace' }}>1-9</kbd>
                  <span>اختيار لون التظليل/التحديد</span>
                </div>
              </div>
              
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontWeight: 600, marginBottom: '12px', color: 'var(--accent)' }}>التنقل</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 16px', fontSize: '13px' }}>
                  <kbd style={{ background: 'var(--bg-muted)', padding: '4px 8px', borderRadius: '4px', fontFamily: 'monospace' }}>←/→</kbd>
                  <span>الصفحة التالية/السابقة</span>
                </div>
              </div>
              
              <div>
                <div style={{ fontWeight: 600, marginBottom: '12px', color: 'var(--accent)' }}>العرض</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 16px', fontSize: '13px' }}>
                  <kbd style={{ background: 'var(--bg-muted)', padding: '4px 8px', borderRadius: '4px', fontFamily: 'monospace' }}>D</kbd>
                  <span>الوضع الداكن</span>
                  <kbd style={{ background: 'var(--bg-muted)', padding: '4px 8px', borderRadius: '4px', fontFamily: 'monospace' }}>B</kbd>
                  <span>إظهار/إخفاء الملاحظات</span>
                  <kbd style={{ background: 'var(--bg-muted)', padding: '4px 8px', borderRadius: '4px', fontFamily: 'monospace' }}>T</kbd>
                  <span>إظهار/إخفاء المصغرات</span>
                  <kbd style={{ background: 'var(--bg-muted)', padding: '4px 8px', borderRadius: '4px', fontFamily: 'monospace' }}>Ctrl++/-</kbd>
                  <span>تكبير/تصغير</span>
                  <kbd style={{ background: 'var(--bg-muted)', padding: '4px 8px', borderRadius: '4px', fontFamily: 'monospace' }}>?</kbd>
                  <span>عرض المساعدة</span>
                  <kbd style={{ background: 'var(--bg-muted)', padding: '4px 8px', borderRadius: '4px', fontFamily: 'monospace' }}>Esc</kbd>
                  <span>إغلاق</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Classification Modal */}
      {showClassifyModal && readerRef && (
        <div className="modal-overlay" onClick={() => setShowClassifyModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <span className="modal-title">
                🏛️ {classifySelection.isSecondary ? 'إضافة تصنيف ثانوي' : 'تصنيف الملف'}
              </span>
              <button className="panel-close" onClick={() => setShowClassifyModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {/* Current Classification Info */}
              <div style={{ 
                padding: '12px', 
                borderRadius: '8px', 
                background: 'var(--bg-muted)', 
                marginBottom: '16px',
                display: 'flex',
                gap: '20px',
                flexWrap: 'wrap'
              }}>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>التصنيف الرئيسي: </span>
                  {readerRef.category ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ color: '#22c55e' }}>✓</span>
                      <span style={{ fontWeight: 600 }}>{readerRef.category}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                        ({alDhafarSystem[readerRef.category?.charAt(0)]?.subs?.[readerRef.category]?.nameAr})
                      </span>
                    </span>
                  ) : (
                    <span style={{ color: 'var(--text-muted)' }}>غير مصنف</span>
                  )}
                </div>
                {readerRef.secondaryCategories?.length > 0 && (
                  <div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>تصنيفات ثانوية: </span>
                    {readerRef.secondaryCategories.map(cat => (
                      <span key={cat} style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '4px',
                        marginLeft: '8px',
                        padding: '2px 6px',
                        background: `${alDhafarSystem[cat?.charAt(0)]?.color}20`,
                        borderRadius: '4px',
                        fontSize: '11px'
                      }}>
                        {alDhafarSystem[cat?.charAt(0)]?.icon} {cat}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Main Categories Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
                {Object.entries(alDhafarSystem).map(([cat, info]) => {
                  const isCurrentMain = readerRef.category?.startsWith(cat);
                  const hasSecondaryCat = readerRef.secondaryCategories?.some(c => c.startsWith(cat));
                  
                  return (
                    <div
                      key={cat}
                      style={{
                        padding: '16px', borderRadius: '12px', cursor: 'pointer', textAlign: 'center',
                        border: classifySelection.section === cat ? `2px solid ${info.color}` : '2px solid var(--border-color)',
                        background: classifySelection.section === cat ? `${info.color}20` : 'var(--bg-card)',
                        position: 'relative'
                      }}
                      onClick={() => setClassifySelection(prev => ({ ...prev, section: cat, sub: null }))}
                    >
                      {/* Checkmark for classified categories */}
                      {(isCurrentMain || hasSecondaryCat) && (
                        <div style={{ 
                          position: 'absolute', 
                          top: '8px', 
                          left: '8px', 
                          fontSize: '14px',
                          color: isCurrentMain ? '#22c55e' : '#f59e0b'
                        }}>
                          {isCurrentMain ? '✓' : '◐'}
                        </div>
                      )}
                      <div style={{ fontSize: '28px', marginBottom: '8px' }}>{info.icon}</div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: info.color }}>{info.nameAr}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{cat}</div>
                    </div>
                  );
                })}
              </div>
              
              {/* Subcategories */}
              {classifySelection.section && (
                <div>
                  <div style={{ fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>{alDhafarSystem[classifySelection.section]?.icon}</span>
                    <span>{alDhafarSystem[classifySelection.section]?.nameAr}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>— اختر التصنيف الفرعي</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
                    {Object.entries(alDhafarSystem[classifySelection.section]?.subs || {}).map(([sub, subInfo]) => {
                      const isCurrentPrimary = readerRef.category === sub;
                      const isCurrentSecondary = readerRef.secondaryCategories?.includes(sub);
                      
                      return (
                        <div
                          key={sub}
                          style={{
                            padding: '12px', borderRadius: '8px', cursor: 'pointer',
                            border: classifySelection.sub === sub ? '2px solid var(--accent)' : '1px solid var(--border-color)',
                            background: classifySelection.sub === sub ? 'var(--accent-muted)' : isCurrentPrimary ? 'rgba(34, 197, 94, 0.1)' : isCurrentSecondary ? 'rgba(245, 158, 11, 0.1)' : 'transparent',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px'
                          }}
                          onClick={() => setClassifySelection(prev => ({ ...prev, sub }))}
                        >
                          {/* Status icon */}
                          <span style={{ 
                            fontSize: '14px', 
                            width: '20px', 
                            color: isCurrentPrimary ? '#22c55e' : isCurrentSecondary ? '#f59e0b' : 'var(--text-muted)'
                          }}>
                            {isCurrentPrimary ? '✓' : isCurrentSecondary ? '◐' : '○'}
                          </span>
                          <div style={{ flex: 1 }}>
                            <span style={{ fontWeight: 600, color: alDhafarSystem[classifySelection.section]?.color }}>
                              {sub}
                            </span>
                            <span style={{ marginRight: '8px' }}>{subInfo.nameAr}</span>
                            {subInfo.icon && <span style={{ marginRight: '4px' }}>{subInfo.icon}</span>}
                          </div>
                          {isCurrentPrimary && (
                            <span style={{ fontSize: '10px', padding: '2px 6px', background: '#22c55e', color: 'white', borderRadius: '4px' }}>رئيسي</span>
                          )}
                          {isCurrentSecondary && (
                            <span style={{ fontSize: '10px', padding: '2px 6px', background: '#f59e0b', color: 'white', borderRadius: '4px' }}>ثانوي</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => { setShowClassifyModal(false); setClassifySelection({ section: null, sub: null, isSecondary: false }); }}>
                إلغاء
              </button>
              <button 
                className="btn btn-primary" 
                disabled={!classifySelection.sub}
                onClick={applyClassification}
              >
                {classifySelection.isSecondary ? '+ إضافة تصنيف ثانوي' : '✓ تطبيق التصنيف الرئيسي'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Phase 8: Serendipity Discovery Modal */}
      {showSerendipityPanel && (
        <div className="modal-overlay" onClick={() => setShowSerendipityPanel(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <span className="modal-title">🎲 الاكتشاف العشوائي</span>
              <button className="panel-close" onClick={() => setShowSerendipityPanel(false)}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ textAlign: 'center', padding: '16px', background: 'rgba(192, 132, 252, 0.1)', borderRadius: '10px', marginBottom: '16px', border: '1px dashed rgba(192, 132, 252, 0.3)' }}>
                <div style={{ fontSize: '14px', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                  "الصدفة هي جوهر الإبداع" — نيكلاس لومان
                </div>
              </div>
              
              <button className="surprise-btn" onClick={discoverRandomZettel}>
                <span style={{ fontSize: '18px' }}>✨</span>
                فاجئني بفكرة أخرى!
              </button>
              
              {randomZettel && (
                <div className="random-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: '#c084fc', background: 'rgba(192, 132, 252, 0.15)', padding: '4px 8px', borderRadius: '4px' }}>
                      {randomZettel.zettelId}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {noteTypes[randomZettel.type]?.icon} {noteTypes[randomZettel.type]?.label}
                    </span>
                  </div>
                  
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '15px', fontWeight: 600 }}>{randomZettel.title}</h4>
                  <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {randomZettel.content?.substring(0, 200)}{randomZettel.content?.length > 200 && '...'}
                  </p>
                  
                  {randomZettel.tags?.length > 0 && (
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                      {randomZettel.tags.slice(0, 4).map((tag, i) => (
                        <span key={i} style={{ fontSize: '11px', color: 'var(--accent)', background: 'rgba(138, 180, 248, 0.15)', padding: '3px 8px', borderRadius: '4px' }}>#{tag}</span>
                      ))}
                    </div>
                  )}
                  
                  <div style={{ display: 'flex', gap: '16px', marginBottom: '12px', fontSize: '12px', color: 'var(--text-muted)' }}>
                    <span>🔗 {randomZettel.links?.length || 0} صادرة</span>
                    <span>↩️ {randomZettel.backlinks?.length || 0} واردة</span>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { startEditingZettel(randomZettel); setShowSerendipityPanel(false); }}>
                      ✏️ تعديل
                    </button>
                    {selectedZettel && selectedZettel.id !== randomZettel.id && (
                      <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { linkTwoZettels(selectedZettel.id, randomZettel.zettelId); }}>
                        🔗 ربط بالمحددة
                      </button>
                    )}
                  </div>
                </div>
              )}
              
              {serendipityHistory.length > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px', paddingTop: '12px', borderTop: '1px dashed var(--border-default)', fontSize: '11px', color: 'var(--text-muted)' }}>
                  <span>آخر الاكتشافات:</span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {serendipityHistory.slice(-5).map((_, i) => (
                      <div key={i} style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#c084fc', opacity: 0.4 + (i * 0.15) }} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Phase 8: Orphan Notes Panel */}
      {showOrphansPanel && (
        <div className="modal-overlay" onClick={() => setShowOrphansPanel(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px', maxHeight: '80vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="modal-header">
              <span className="modal-title">📊 البطاقات اليتيمة</span>
              <button className="panel-close" onClick={() => setShowOrphansPanel(false)}>×</button>
            </div>
            <div className="modal-body" style={{ overflow: 'auto', flex: 1 }}>
              <div className={`orphan-alert ${orphanZettelsList.length > 0 ? 'warning' : 'success'}`}>
                <span style={{ fontSize: '24px' }}>{orphanZettelsList.length > 0 ? '⚠️' : '✅'}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>
                    {orphanZettelsList.length > 0 
                      ? `${orphanZettelsList.length} بطاقة يتيمة (${Math.round((orphanZettelsList.length / zettels.length) * 100)}%)`
                      : 'ممتاز! لا توجد بطاقات يتيمة'
                    }
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {orphanZettelsList.length > 0 ? 'بطاقات بدون أي روابط صادرة أو واردة' : 'جميع البطاقات مترابطة في الشبكة'}
                  </div>
                </div>
              </div>
              
              {orphanZettelsList.length > 0 && orphanZettelsList.slice(0, 10).map(orphan => {
                const suggestion = getBestLinkSuggestionForOrphan(orphan);
                return (
                  <div key={orphan.id} className="orphan-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: '#fb923c', background: 'rgba(251, 146, 60, 0.15)', padding: '3px 8px', borderRadius: '4px' }}>
                        {orphan.zettelId}
                      </span>
                      <span>{noteTypes[orphan.type]?.icon} {noteTypes[orphan.type]?.label}</span>
                    </div>
                    
                    <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>{orphan.title}</div>
                    
                    {orphan.tags?.length > 0 && (
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '10px' }}>
                        {orphan.tags.slice(0, 3).map((tag, i) => (
                          <span key={i} style={{ fontSize: '10px', color: 'var(--text-secondary)', background: 'var(--bg-muted)', padding: '2px 6px', borderRadius: '4px' }}>#{tag}</span>
                        ))}
                      </div>
                    )}
                    
                    {suggestion && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', padding: '8px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '6px', margin: '10px 0' }}>
                        <span>💡 اقتراح:</span>
                        <span style={{ color: 'var(--accent)', fontWeight: 500 }}>{suggestion.zettel.title.substring(0, 25)}...</span>
                        <span style={{ color: 'var(--text-muted)' }}>({suggestion.similarity}%)</span>
                      </div>
                    )}
                    
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-secondary" style={{ flex: 1, fontSize: '12px' }} onClick={() => { startEditingZettel(orphan); setShowOrphansPanel(false); }}>
                        ✏️ تعديل
                      </button>
                      {suggestion && (
                        <button className="btn btn-primary" style={{ flex: 1, fontSize: '12px', background: '#fb923c', borderColor: '#fb923c' }} onClick={() => { linkTwoZettels(orphan.id, suggestion.zettel.zettelId); }}>
                          🔗 ربط
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              
              {orphanZettelsList.length > 10 && (
                <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', marginTop: '12px' }}>
                  +{orphanZettelsList.length - 10} بطاقات أخرى
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Phase 8: Thinking Trail Modal - يستخدم overlay مخصص لمنع التداخل */}
      {showThinkingTrail && trailZettel && (
        <div 
          className="trail-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeThinkingTrail();
            }
          }}
        >
          <div 
            className="modal" 
            style={{ maxWidth: '700px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <span className="modal-title">📈 مسار التفكير: {trailZettel.title}</span>
              <button 
                className="panel-close" 
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  closeThinkingTrail();
                }}
              >×</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div className="trail-stats">
                  <span>🔗 {currentThinkingTrail.nodes.length} بطاقة</span>
                  <span>📊 {currentThinkingTrail.depth} مستويات</span>
                  <span>➡️ {currentThinkingTrail.edges.length} روابط</span>
                </div>
                
                <div className="direction-toggle">
                  {[
                    { key: 'forward', icon: '➡️', title: 'الروابط الصادرة' },
                    { key: 'both', icon: '↔️', title: 'الكل' },
                    { key: 'backward', icon: '⬅️', title: 'الروابط الواردة' },
                  ].map(d => (
                    <button
                      key={d.key}
                      className={`direction-btn ${trailDirection === d.key ? 'active' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setTrailDirection(d.key);
                      }}
                      title={d.title}
                    >
                      {d.icon}
                    </button>
                  ))}
                </div>
              </div>
              
              {currentThinkingTrail.nodes.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  {Object.entries(
                    currentThinkingTrail.nodes.reduce((acc, node) => {
                      if (!acc[node.depth]) acc[node.depth] = [];
                      acc[node.depth].push(node);
                      return acc;
                    }, {})
                  ).sort(([a], [b]) => a - b).map(([depth, nodes], idx, arr) => (
                    <div key={depth} className="trail-level">
                      <div className="depth-label">{depth === '0' ? '🎯 البداية' : `المستوى ${depth}`}</div>
                      <div className="trail-nodes">
                        {nodes.map(node => (
                          <div
                            key={node.id}
                            className={`trail-node ${node.isRoot ? 'root' : ''}`}
                            style={{
                              borderColor: 
                                node.type === 'permanent' ? '#10b981' :
                                node.type === 'literature' ? '#6366f1' :
                                node.type === 'fleeting' ? '#f59e0b' :
                                node.type === 'hub' ? '#8b5cf6' :
                                'var(--border-default)'
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              const zettel = zettels.find(z => z.id === node.id);
                              if (zettel) {
                                setTrailZettel(zettel);
                                trackZettelVisit(zettel.id);
                              }
                            }}
                          >
                            <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{node.zettelId}</span>
                            <span style={{ fontSize: '11px', fontWeight: 500, textAlign: 'center' }}>
                              {node.title?.substring(0, 18)}{node.title?.length > 18 && '...'}
                            </span>
                            <span>{noteTypes[node.type]?.icon || '📝'}</span>
                          </div>
                        ))}
                      </div>
                      {idx < arr.length - 1 && (
                        <div className="trail-connector">
                          <div className="connector-line" />
                          <span className="connector-arrow">▼</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: '32px', marginBottom: '12px' }}>🔗</div>
                  <div>لا توجد روابط لهذه البطاقة</div>
                </div>
              )}
              
              <div className="trail-legend">
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span className="legend-dot" style={{ background: '#10b981' }} /> دائمة
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span className="legend-dot" style={{ background: '#6366f1' }} /> أدبية
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span className="legend-dot" style={{ background: '#f59e0b' }} /> عابرة
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span className="legend-dot" style={{ background: '#8b5cf6' }} /> محور
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Phase 9: Analytics Panel */}
      {showAnalyticsPanel && (
        <div className="modal-overlay" onClick={() => setShowAnalyticsPanel(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '800px', maxHeight: '85vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="modal-header">
              <span className="modal-title">📊 تحليلات Zettelkasten</span>
              <button className="panel-close" onClick={() => setShowAnalyticsPanel(false)}>×</button>
            </div>
            <div className="modal-body" style={{ overflow: 'auto', flex: 1 }}>
              {/* Main Stats */}
              <div className="analytics-grid">
                <div className="analytics-card">
                  <div className="big-number">{zettelAnalytics.total}</div>
                  <div className="label">إجمالي البطاقات</div>
                </div>
                <div className="analytics-card">
                  <div className="big-number">{zettelAnalytics.thisWeek}</div>
                  <div className="label">هذا الأسبوع</div>
                  <div className={`trend ${zettelAnalytics.weeklyGrowth > 0 ? 'up' : zettelAnalytics.weeklyGrowth < 0 ? 'down' : 'neutral'}`}>
                    {zettelAnalytics.weeklyGrowth > 0 ? '↑' : zettelAnalytics.weeklyGrowth < 0 ? '↓' : '→'} {Math.abs(zettelAnalytics.weeklyGrowth)}%
                  </div>
                </div>
                <div className="analytics-card">
                  <div className="big-number">{zettelAnalytics.totalLinks}</div>
                  <div className="label">إجمالي الروابط</div>
                </div>
                <div className="analytics-card">
                  <div className="big-number">{zettelAnalytics.avgLinks}</div>
                  <div className="label">متوسط الروابط/بطاقة</div>
                </div>
              </div>
              
              {/* Weekly Chart */}
              <div style={{ marginBottom: '24px' }}>
                <h4 style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--text-secondary)' }}>📈 النشاط الأسبوعي (آخر 8 أسابيع)</h4>
                <div style={{ background: 'var(--bg-card)', padding: '16px', borderRadius: '10px', border: '1px solid var(--border-default)' }}>
                  <div className="mini-chart" style={{ height: '80px' }}>
                    {zettelAnalytics.weeklyData.map((count, i) => (
                      <div 
                        key={i} 
                        className="bar" 
                        style={{ 
                          height: `${Math.max(10, (count / Math.max(...zettelAnalytics.weeklyData, 1)) * 100)}%`,
                          background: i === zettelAnalytics.weeklyData.length - 1 ? '#22c55e' : 'var(--accent)'
                        }}
                        title={`${count} بطاقة`}
                      />
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '10px', color: 'var(--text-muted)' }}>
                    <span>قبل 8 أسابيع</span>
                    <span>هذا الأسبوع</span>
                  </div>
                </div>
              </div>
              
              {/* Type Distribution */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <div>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--text-secondary)' }}>📂 حسب النوع</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {zettelAnalytics.byType.map(item => (
                      <div key={item.type} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', background: 'var(--bg-card)', borderRadius: '6px' }}>
                        <span>{item.icon}</span>
                        <span style={{ flex: 1, fontSize: '13px' }}>{item.label}</span>
                        <span style={{ fontWeight: 600, color: 'var(--accent)' }}>{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--text-secondary)' }}>🌱 حسب النمو</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {zettelAnalytics.byGrowth.map(item => (
                      <div key={item.stage} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', background: 'var(--bg-card)', borderRadius: '6px' }}>
                        <span>{item.icon}</span>
                        <span style={{ flex: 1, fontSize: '13px' }}>{item.label}</span>
                        <span style={{ fontWeight: 600, color: item.color }}>{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Top Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--text-secondary)' }}>👀 الأكثر زيارة</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {zettelAnalytics.mostVisited.slice(0, 5).map((z, i) => (
                      <div key={z.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', background: 'var(--bg-card)', borderRadius: '6px', fontSize: '12px' }}>
                        <span style={{ color: 'var(--text-muted)', minWidth: '20px' }}>#{i + 1}</span>
                        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{z.title}</span>
                        <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{z.visits || 0}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--text-secondary)' }}>🔗 الأكثر ربطاً</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {zettelAnalytics.mostLinked.slice(0, 5).map((z, i) => (
                      <div key={z.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', background: 'var(--bg-card)', borderRadius: '6px', fontSize: '12px' }}>
                        <span style={{ color: 'var(--text-muted)', minWidth: '20px' }}>#{i + 1}</span>
                        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{z.title}</span>
                        <span style={{ color: '#22c55e', fontWeight: 600 }}>{(z.links?.length || 0) + (z.backlinks?.length || 0)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Phase 9: Review Panel */}
      {showReviewPanel && (
        <div className="modal-overlay" onClick={() => setShowReviewPanel(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px', maxHeight: '80vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="modal-header">
              <span className="modal-title">🔄 المراجعة المتباعدة</span>
              <button className="panel-close" onClick={() => setShowReviewPanel(false)}>×</button>
            </div>
            <div className="modal-body" style={{ overflow: 'auto', flex: 1 }}>
              {/* Stats */}
              <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                <div style={{ flex: 1, textAlign: 'center', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px' }}>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: '#ef4444' }}>
                    {reviewQueue.filter(r => r.status === 'overdue').length}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>متأخرة</div>
                </div>
                <div style={{ flex: 1, textAlign: 'center', padding: '12px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '8px' }}>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: '#f59e0b' }}>
                    {reviewQueue.filter(r => r.status === 'due-today').length}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>اليوم</div>
                </div>
                <div style={{ flex: 1, textAlign: 'center', padding: '12px', background: 'rgba(34, 197, 94, 0.1)', borderRadius: '8px' }}>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: '#22c55e' }}>
                    {reviewQueue.filter(r => r.status === 'upcoming').length}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>قادمة</div>
                </div>
              </div>
              
              {/* Queue */}
              <div className="review-queue">
                {reviewQueue.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: '48px', marginBottom: '12px' }}>🎉</div>
                    <div>لا توجد بطاقات للمراجعة حالياً</div>
                    <div style={{ fontSize: '12px', marginTop: '8px' }}>جميع البطاقات محدّثة!</div>
                  </div>
                ) : (
                  reviewQueue.slice(0, 10).map(z => (
                    <div key={z.id} className={`review-card ${z.status}`}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{z.zettelId}</span>
                        <span className={`review-badge ${z.status}`}>
                          {z.status === 'overdue' && `متأخرة ${Math.abs(z.daysUntilReview)} يوم`}
                          {z.status === 'due-today' && 'اليوم'}
                          {z.status === 'upcoming' && `بعد ${z.daysUntilReview} أيام`}
                        </span>
                      </div>
                      
                      <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>{z.title}</div>
                      
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                        {z.content?.substring(0, 100)}{z.content?.length > 100 && '...'}
                      </div>
                      
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                        📅 آخر مراجعة: {z.lastReview ? new Date(z.lastReview).toLocaleDateString('ar-SA') : 'لم تُراجع بعد'}
                        {' • '}
                        🔁 المراجعات: {z.reviewCount || 0}
                      </div>
                      
                      <div className="review-actions">
                        <button className="review-btn again" onClick={() => handleReview(z.id, 'again')}>
                          🔄 مرة أخرى
                        </button>
                        <button className="review-btn hard" onClick={() => handleReview(z.id, 'hard')}>
                          😓 صعبة
                        </button>
                        <button className="review-btn good" onClick={() => handleReview(z.id, 'good')}>
                          👍 جيدة
                        </button>
                        <button className="review-btn easy" onClick={() => handleReview(z.id, 'easy')}>
                          ⚡ سهلة
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Phase 9: Templates Management Panel - إدارة القوالب */}
      {showTemplatesPanel && (
        <div className="modal-overlay" onClick={() => { setShowTemplatesPanel(false); setEditingTemplate(null); setShowIconPicker(false); setNewTemplateData({ icon: '📄', name: '', nameEn: '', type: 'fleeting', template: { title: '', content: '', tags: [] } }); }}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '800px', maxHeight: '85vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="modal-header">
              <span className="modal-title">📝 إدارة القوالب ({allTemplates.length} قالب)</span>
              <button className="panel-close" onClick={() => { setShowTemplatesPanel(false); setEditingTemplate(null); setShowIconPicker(false); }}>×</button>
            </div>
            <div className="modal-body" style={{ overflow: 'auto', flex: 1 }}>
              
              {/* Add New Template Section */}
              <div style={{ marginBottom: '24px', padding: '16px', background: 'var(--bg-elevated)', borderRadius: '10px', border: '1px dashed var(--accent)' }}>
                <h4 style={{ margin: '0 0 12px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>➕</span> إضافة قالب جديد
                </h4>
                
                <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 1fr 120px', gap: '10px', marginBottom: '12px' }}>
                  <div style={{ position: 'relative' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>الأيقونة</label>
                    <button
                      type="button"
                      onClick={() => setShowIconPicker(!showIconPicker)}
                      style={{ 
                        width: '100%', 
                        padding: '8px', 
                        borderRadius: '6px', 
                        border: '2px solid ' + (showIconPicker ? 'var(--accent)' : 'var(--border-color)'), 
                        background: 'var(--bg-card)', 
                        textAlign: 'center', 
                        fontSize: '24px',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      title="اختر أيقونة"
                    >
                      {newTemplateData.icon}
                    </button>
                    
                    {/* Icon Picker Popup */}
                    {showIconPicker && (
                      <div style={{
                        position: 'absolute',
                        top: '100%',
                        right: '0',
                        marginTop: '4px',
                        width: '320px',
                        maxHeight: '350px',
                        overflowY: 'auto',
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '10px',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                        zIndex: 100,
                        padding: '12px'
                      }}>
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center', 
                          marginBottom: '10px',
                          paddingBottom: '8px',
                          borderBottom: '1px solid var(--border-default)'
                        }}>
                          <span style={{ fontSize: '13px', fontWeight: 600 }}>🎨 اختر أيقونة</span>
                          <button
                            onClick={() => setShowIconPicker(false)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: 'var(--text-muted)' }}
                          >
                            ✕
                          </button>
                        </div>
                        
                        {TEMPLATE_ICONS.map(category => (
                          <div key={category.category} style={{ marginBottom: '10px' }}>
                            <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 600 }}>
                              {category.category}
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                              {category.icons.map(icon => (
                                <button
                                  key={icon}
                                  type="button"
                                  onClick={() => {
                                    setNewTemplateData(prev => ({ ...prev, icon }));
                                    setShowIconPicker(false);
                                  }}
                                  style={{
                                    width: '32px',
                                    height: '32px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '18px',
                                    background: newTemplateData.icon === icon ? 'var(--accent)' : 'var(--bg-muted)',
                                    border: '1px solid ' + (newTemplateData.icon === icon ? 'var(--accent)' : 'transparent'),
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s'
                                  }}
                                  onMouseEnter={(e) => {
                                    if (newTemplateData.icon !== icon) {
                                      e.target.style.background = 'rgba(138, 180, 248, 0.2)';
                                      e.target.style.transform = 'scale(1.1)';
                                    }
                                  }}
                                  onMouseLeave={(e) => {
                                    if (newTemplateData.icon !== icon) {
                                      e.target.style.background = 'var(--bg-muted)';
                                      e.target.style.transform = 'scale(1)';
                                    }
                                  }}
                                >
                                  {icon}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>اسم القالب (عربي)</label>
                    <input
                      type="text"
                      value={newTemplateData.name}
                      onChange={(e) => setNewTemplateData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="مثال: ملاحظة يومية"
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-card)' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>اسم القالب (إنجليزي)</label>
                    <input
                      type="text"
                      value={newTemplateData.nameEn}
                      onChange={(e) => setNewTemplateData(prev => ({ ...prev, nameEn: e.target.value }))}
                      placeholder="Daily Note"
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-card)' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>النوع</label>
                    <select
                      value={newTemplateData.type}
                      onChange={(e) => setNewTemplateData(prev => ({ ...prev, type: e.target.value }))}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-card)' }}
                    >
                      {Object.entries(noteTypes).map(([type, config]) => (
                        <option key={type} value={type}>{config.icon} {config.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>عنوان البطاقة الافتراضي</label>
                  <input
                    type="text"
                    value={newTemplateData.template.title}
                    onChange={(e) => setNewTemplateData(prev => ({ ...prev, template: { ...prev.template, title: e.target.value } }))}
                    placeholder="📄 [عنوان البطاقة]"
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-card)' }}
                  />
                </div>
                
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>محتوى القالب</label>
                  <textarea
                    value={newTemplateData.template.content}
                    onChange={(e) => setNewTemplateData(prev => ({ ...prev, template: { ...prev.template, content: e.target.value } }))}
                    placeholder="## القسم الأول&#10;[المحتوى هنا]&#10;&#10;## القسم الثاني&#10;- نقطة 1&#10;- نقطة 2"
                    rows={5}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-card)', resize: 'vertical', fontFamily: 'inherit' }}
                  />
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      if (newTemplateData.name && newTemplateData.template.title) {
                        addCustomTemplate(newTemplateData);
                      } else {
                        showToast('⚠️ يرجى إدخال اسم القالب والعنوان');
                      }
                    }}
                    disabled={!newTemplateData.name || !newTemplateData.template.title}
                    style={{ padding: '8px 20px' }}
                  >
                    ➕ إضافة القالب
                  </button>
                </div>
              </div>
              
              {/* Default Templates */}
              <h4 style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--text-secondary)' }}>📦 القوالب الافتراضية ({DEFAULT_TEMPLATES.length})</h4>
              <div className="templates-grid" style={{ marginBottom: '24px' }}>
                {DEFAULT_TEMPLATES.map(template => (
                  <div 
                    key={template.id} 
                    className="template-card"
                    onClick={() => applyTemplate(template)}
                    style={{ position: 'relative' }}
                  >
                    <div className="icon">{template.icon}</div>
                    <div className="name">{template.name}</div>
                    <div className="desc">{template.nameEn}</div>
                    <span style={{ position: 'absolute', top: '8px', left: '8px', fontSize: '9px', background: 'var(--bg-muted)', padding: '2px 6px', borderRadius: '4px', color: 'var(--text-muted)' }}>
                      افتراضي
                    </span>
                  </div>
                ))}
              </div>
              
              {/* Custom Templates */}
              {customTemplates.length > 0 && (
                <>
                  <h4 style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--text-secondary)' }}>✨ قوالبي المخصصة ({customTemplates.length})</h4>
                  <div className="templates-grid">
                    {customTemplates.map(template => (
                      <div 
                        key={template.id} 
                        className="template-card"
                        style={{ position: 'relative' }}
                      >
                        <div className="icon">{template.icon}</div>
                        <div className="name">{template.name}</div>
                        <div className="desc">{template.nameEn}</div>
                        
                        {/* Actions */}
                        <div style={{ 
                          display: 'flex', 
                          gap: '4px', 
                          marginTop: '10px',
                          paddingTop: '10px',
                          borderTop: '1px solid var(--border-default)'
                        }}>
                          <button
                            onClick={(e) => { e.stopPropagation(); applyTemplate(template); }}
                            className="btn btn-primary"
                            style={{ flex: 1, padding: '4px 8px', fontSize: '11px' }}
                          >
                            استخدام
                          </button>
                          <button
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              if (confirm(`هل تريد حذف قالب "${template.name}"؟`)) {
                                deleteCustomTemplate(template.id);
                              }
                            }}
                            className="btn"
                            style={{ padding: '4px 8px', fontSize: '11px', background: '#ef4444', color: 'white', border: 'none' }}
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              
              {/* Tips */}
              <div style={{ marginTop: '20px', padding: '12px', background: 'var(--bg-muted)', borderRadius: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                <strong>💡 نصائح:</strong>
                <ul style={{ margin: '8px 0 0 0', paddingRight: '20px' }}>
                  <li>القوالب الافتراضية لا يمكن تعديلها أو حذفها</li>
                  <li>يمكنك إنشاء قوالب مخصصة تناسب احتياجاتك</li>
                  <li>استخدم Markdown في محتوى القالب (## للعناوين، - للقوائم)</li>
                  <li>القوالب محفوظة محلياً في متصفحك</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Phase 9: Tag Manager */}
      {showTagManager && (
        <div className="modal-overlay" onClick={() => { setShowTagManager(false); setSelectedTagsForMerge([]); setTagRenameInput(''); }}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '700px', maxHeight: '80vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div className="modal-header">
              <span className="modal-title">🏷️ إدارة الوسوم ({allTags.length} وسم)</span>
              <button className="panel-close" onClick={() => { setShowTagManager(false); setSelectedTagsForMerge([]); setTagRenameInput(''); }}>×</button>
            </div>
            <div className="modal-body" style={{ overflow: 'auto', flex: 1 }}>
              {/* Actions Bar */}
              {selectedTagsForMerge.length > 0 && (
                <div className="tag-actions" style={{ marginBottom: '16px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    تم تحديد {selectedTagsForMerge.length} وسوم
                  </span>
                  <div style={{ flex: 1 }} />
                  
                  {selectedTagsForMerge.length >= 2 && (
                    <>
                      <input
                        type="text"
                        value={tagRenameInput}
                        onChange={(e) => setTagRenameInput(e.target.value)}
                        placeholder="اسم الوسم الجديد..."
                        style={{
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: '1px solid var(--border-color)',
                          background: 'var(--bg-card)',
                          fontSize: '12px',
                          width: '150px'
                        }}
                      />
                      <button 
                        className="btn btn-primary"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                        onClick={() => mergeTags(selectedTagsForMerge, tagRenameInput)}
                        disabled={!tagRenameInput.trim()}
                      >
                        🔗 دمج
                      </button>
                    </>
                  )}
                  
                  {selectedTagsForMerge.length === 1 && (
                    <>
                      <input
                        type="text"
                        value={tagRenameInput}
                        onChange={(e) => setTagRenameInput(e.target.value)}
                        placeholder="الاسم الجديد..."
                        style={{
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: '1px solid var(--border-color)',
                          background: 'var(--bg-card)',
                          fontSize: '12px',
                          width: '150px'
                        }}
                      />
                      <button 
                        className="btn btn-primary"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                        onClick={() => {
                          renameTag(selectedTagsForMerge[0], tagRenameInput);
                          setSelectedTagsForMerge([]);
                          setTagRenameInput('');
                        }}
                        disabled={!tagRenameInput.trim()}
                      >
                        ✏️ تغيير
                      </button>
                      <button 
                        className="btn"
                        style={{ padding: '6px 12px', fontSize: '12px', background: '#ef4444', color: 'white', border: 'none' }}
                        onClick={() => {
                          if (window.confirm(`هل تريد حذف الوسم "${selectedTagsForMerge[0]}"؟`)) {
                            deleteTag(selectedTagsForMerge[0]);
                            setSelectedTagsForMerge([]);
                          }
                        }}
                      >
                        🗑️ حذف
                      </button>
                    </>
                  )}
                  
                  <button 
                    className="btn btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '12px' }}
                    onClick={() => { setSelectedTagsForMerge([]); setTagRenameInput(''); }}
                  >
                    إلغاء
                  </button>
                </div>
              )}
              
              {/* Tag Cloud */}
              <div className="tag-cloud">
                {allTags.length === 0 ? (
                  <div style={{ width: '100%', textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
                    لا توجد وسوم حالياً
                  </div>
                ) : (
                  allTags.map(({ tag, count }) => (
                    <div
                      key={tag}
                      className={`tag-item ${selectedTagsForMerge.includes(tag) ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedTagsForMerge(prev => 
                          prev.includes(tag) 
                            ? prev.filter(t => t !== tag)
                            : [...prev, tag]
                        );
                      }}
                      style={{
                        fontSize: `${Math.min(16, 11 + Math.log(count + 1) * 2)}px`
                      }}
                    >
                      <span>#{tag}</span>
                      <span className="count">{count}</span>
                    </div>
                  ))
                )}
              </div>
              
              {/* Instructions */}
              <div style={{ marginTop: '16px', padding: '12px', background: 'var(--bg-muted)', borderRadius: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                <strong>💡 نصائح:</strong>
                <ul style={{ margin: '8px 0 0 0', paddingRight: '20px' }}>
                  <li>انقر على وسم واحد لتغيير اسمه أو حذفه</li>
                  <li>انقر على وسمين أو أكثر لدمجهم في وسم واحد</li>
                  <li>الوسوم الأكبر حجماً تعني استخداماً أكثر</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Phase 10: Export Panel */}
      {showExportPanel && (
        <div className="modal-overlay" onClick={() => setShowExportPanel(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <span className="modal-title">📤 تصدير البطاقات</span>
              <button className="panel-close" onClick={() => setShowExportPanel(false)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: '16px', color: 'var(--text-secondary)', fontSize: '13px' }}>
                {activeFiltersCount > 0 
                  ? `سيتم تصدير ${advancedFilteredZettels.length} بطاقة (حسب الفلاتر النشطة)`
                  : `سيتم تصدير جميع البطاقات (${zettels.length} بطاقة)`
                }
              </p>
              
              <div className="export-grid">
                <div className="export-card" onClick={() => { exportToMarkdown(activeFiltersCount > 0 ? advancedFilteredZettels : zettels); setShowExportPanel(false); }}>
                  <span className="icon">📝</span>
                  <span className="format">Markdown</span>
                  <span className="desc">ملف .md للتحرير</span>
                </div>
                <div className="export-card" onClick={() => { exportToJSON(activeFiltersCount > 0 ? advancedFilteredZettels : zettels); setShowExportPanel(false); }}>
                  <span className="icon">📦</span>
                  <span className="format">JSON</span>
                  <span className="desc">للنسخ الاحتياطي</span>
                </div>
                <div className="export-card" onClick={() => { exportToHTML(activeFiltersCount > 0 ? advancedFilteredZettels : zettels); setShowExportPanel(false); }}>
                  <span className="icon">🌐</span>
                  <span className="format">HTML</span>
                  <span className="desc">للعرض في المتصفح</span>
                </div>
                <div className="export-card" onClick={() => { exportToCSV(activeFiltersCount > 0 ? advancedFilteredZettels : zettels); setShowExportPanel(false); }}>
                  <span className="icon">📊</span>
                  <span className="format">CSV</span>
                  <span className="desc">لـ Excel</span>
                </div>
              </div>
              
              <div className="export-settings">
                <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '12px' }}>⚙️ خيارات التصدير</div>
                <div className="export-checkbox">
                  <input type="checkbox" id="exp-meta" checked={exportSettings.includeMetadata} onChange={e => setExportSettings(p => ({...p, includeMetadata: e.target.checked}))} />
                  <label htmlFor="exp-meta">تضمين البيانات الوصفية (النوع، النمو، التاريخ)</label>
                </div>
                <div className="export-checkbox">
                  <input type="checkbox" id="exp-tags" checked={exportSettings.includeTags} onChange={e => setExportSettings(p => ({...p, includeTags: e.target.checked}))} />
                  <label htmlFor="exp-tags">تضمين الوسوم</label>
                </div>
                <div className="export-checkbox">
                  <input type="checkbox" id="exp-links" checked={exportSettings.includeLinks} onChange={e => setExportSettings(p => ({...p, includeLinks: e.target.checked}))} />
                  <label htmlFor="exp-links">تضمين الروابط الصادرة</label>
                </div>
                <div className="export-checkbox">
                  <input type="checkbox" id="exp-back" checked={exportSettings.includeBacklinks} onChange={e => setExportSettings(p => ({...p, includeBacklinks: e.target.checked}))} />
                  <label htmlFor="exp-back">تضمين الروابط الواردة</label>
                </div>
                <div className="export-checkbox">
                  <input type="checkbox" id="exp-src" checked={exportSettings.includeSourceRef} onChange={e => setExportSettings(p => ({...p, includeSourceRef: e.target.checked}))} />
                  <label htmlFor="exp-src">تضمين مرجع المصدر</label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
