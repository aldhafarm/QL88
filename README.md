# QL8 - المكتبة العلمية | Scientific Library

<div align="center">

![Version](https://img.shields.io/badge/version-10.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![React](https://img.shields.io/badge/React-18.2.0-61DAFB)
![Vite](https://img.shields.io/badge/Vite-5.0.8-646CFF)

**تطبيق شامل لإدارة المعرفة الشخصية يجمع بين نظام Zettelkasten وتصنيف الظفر**

*A comprehensive personal knowledge management application combining Zettelkasten and Al-Dhafar classification systems*

[العربية](#arabic) | [English](#english)

</div>

---

<a name="arabic"></a>
## 🇸🇦 النسخة العربية

### 📖 نظرة عامة

QL8 (المكتبة العلمية) هو تطبيق متقدم لإدارة المعرفة الشخصية يجمع بين:
- **نظام تصنيف الظفر** (Al-Dhafar Classification) - نظام تصنيف عربي/إنجليزي ثنائي اللغة
- **نظام Zettelkasten** - منهجية الملاحظات المترابطة من نيكلاس لومان
- **قارئ PDF متقدم** - مع التظليل والتعليقات

### ✨ المميزات الرئيسية

#### 📚 المكتبة
- عرض صور الغلاف للمصادر
- دعم أنواع متعددة: كتب، أوراق بحثية، مقالات، رسائل علمية، تقارير، روابط، فيديو، بودكاست
- تصنيفات متعددة للمرجع الواحد
- استيراد/تصدير البيانات (Excel, JSON)
- جلب معلومات DOI تلقائياً

#### 📖 قارئ PDF المتقدم
- التنقل بين الصفحات مع عرض صفحة/صفحتين
- 9 ألوان تظليل قابلة للتخصيص
- اختصارات لوحة المفاتيح (H, S, C, 1-9, D, B, Esc)
- تصدير الملاحظات (Markdown, HTML)
- الوضع الداكن

#### 🗃️ نظام Zettelkasten
- صندوق الوارد (Inbox) لتجميع التظليلات
- تحويل تلقائي للتظليلات إلى بطاقات
- ترقيم Folgezettel (1, 1a, 1a1, 1b...)
- أنواع البطاقات: عابرة، أدبية، دائمة، مشروع، محور، هيكلية
- حالات النمو: 🌱 بذرة، 🌿 برعم، 🌸 مزهر، 🌳 مثمر
- شبكة الروابط (Graph View)
- اقتراحات روابط ذكية (TF-IDF)

#### 📊 لوحة المعلومات
- إحصائيات حسب النوع والتصنيف
- تتبع حالات النمو
- البطاقات اليتيمة

#### 📝 الاقتباسات
- دعم أنماط متعددة: APA, MLA, Chicago, Harvard, IEEE, Vancouver

### 🏛️ نظام تصنيف الظفر

| الرمز | الفئة | الفئات الفرعية |
|-------|-------|----------------|
| **A** | العلوم التطبيقية 🔬 | الزراعة، وقاية النبات، الصحة، البيئة، الهندسة |
| **B** | العلوم الأساسية 🧬 | علوم النبات، الحيوان، الكيمياء، الفيزياء، الرياضيات |
| **C** | العلوم الاجتماعية 👥 | التاريخ، علم النفس، الاقتصاد، التربية، الإعلام |
| **H** | الإنسانيات 📖 | الفلسفة، اللغة، الفنون، الموسيقى، الثقافة الغذائية |
| **P** | المشاريع 🎯 | مشاريع العمل، الجانبية، الشخصية، المسودات، الأرشيف |
| **Q** | جودة الحياة ⚖️ | الأساس الداخلي، الحيوية، المساحة الشخصية، العلاقات، النجاح |

### 🚀 التشغيل

```bash
# استنساخ المشروع
git clone https://github.com/yourusername/QL8.git
cd QL8

# تثبيت الاعتمادات
npm install

# تشغيل وضع التطوير
npm run dev

# بناء للإنتاج
npm run build
```

---

<a name="english"></a>
## 🇬🇧 English Version

### 📖 Overview

QL8 (Scientific Library) is an advanced personal knowledge management application that combines:
- **Al-Dhafar Classification System** - A bilingual Arabic/English classification framework
- **Zettelkasten System** - Niklas Luhmann's interconnected note-taking methodology
- **Advanced PDF Reader** - With highlighting and annotation capabilities

### ✨ Key Features

#### 📚 Library
- Cover image display for sources
- Multiple source types: books, papers, articles, theses, reports, links, videos, podcasts
- Multiple classifications per reference
- Import/Export data (Excel, JSON)
- Automatic DOI metadata fetching

#### 📖 Advanced PDF Reader
- Page navigation with single/dual page view
- 9 customizable highlight colors
- Keyboard shortcuts (H, S, C, 1-9, D, B, Esc)
- Export notes (Markdown, HTML)
- Dark mode support

#### 🗃️ Zettelkasten System
- Inbox for collecting highlights
- Automatic highlight-to-card conversion
- Folgezettel numbering (1, 1a, 1a1, 1b...)
- Card types: Fleeting, Literature, Permanent, Project, Hub, Structure
- Growth states: 🌱 Seedling, 🌿 Budding, 🌸 Blooming, 🌳 Evergreen
- Graph View for link visualization
- Smart link suggestions (TF-IDF similarity)

#### 📊 Dashboard
- Statistics by type and classification
- Growth state tracking
- Orphan cards identification

#### 📝 Citations
- Multiple styles supported: APA, MLA, Chicago, Harvard, IEEE, Vancouver

### 🏛️ Al-Dhafar Classification System

| Code | Category | Subcategories |
|------|----------|---------------|
| **A** | Applied Sciences 🔬 | Agriculture, Plant Protection, Health, Ecology, Engineering |
| **B** | Basic Sciences 🧬 | Plant Science, Zoology, Chemistry, Physics, Math & CS |
| **C** | Social Sciences 👥 | History, Psychology, Economics, Education, Media |
| **H** | Humanities 📖 | Philosophy, Language, Arts, Music, Food Culture |
| **P** | Projects 🎯 | Work, Side, Personal Projects, Drafts, Archive |
| **Q** | Quality of Life ⚖️ | Internal Foundation, Vitality, Personal Space, Relationships, Success |

### 🚀 Getting Started

```bash
# Clone the repository
git clone https://github.com/yourusername/QL8.git
cd QL8

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

### ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `H` | Toggle highlights panel |
| `S` | Toggle sidebar |
| `C` | Toggle table of contents |
| `1-9` | Select highlight color |
| `D` | Dark mode toggle |
| `B` | Toggle bookmark |
| `Esc` | Close modals/panels |

---

## 📁 Project Structure

```
QL8/
├── index.html          # Entry HTML file
├── package.json        # Dependencies and scripts
├── vite.config.js      # Vite configuration
├── src/
│   ├── main.jsx        # React entry point
│   ├── App.jsx         # Main application component
│   └── styles/
│       └── index.css   # Base styles
└── public/             # Static assets
```

## 🛠️ Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite 5
- **PDF Rendering**: PDF.js 3.11
- **Styling**: CSS-in-JS with CSS Variables
- **Storage**: LocalStorage (browser-based)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

<div align="center">

**Made with ❤️ for knowledge management enthusiasts**

المعرفة قوة | Knowledge is Power

</div>
