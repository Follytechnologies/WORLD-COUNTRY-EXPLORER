# Atlas — World Country Explorer

> A beautifully designed encyclopedia of every country in the world. Powered by the free REST Countries API. No API key. No backend. Deploys to GitHub Pages.

---

## ✨ Features

- **250+ Countries** — Every country in the world with flags, stats, and details
- **Live Search** — Filter by country name, capital city, or spoken language
- **Region Filter** — Filter by Africa, Americas, Asia, Europe, Oceania
- **Sort Options** — Sort by name (A–Z / Z–A), population, or area
- **Grid & List View** — Toggle between layouts
- **Country Detail Modal** — Population, area, capital, languages, currencies, timezones, border countries
- **Clickable Borders** — Click any border country inside the modal to jump to it
- **Dark Mode** — Toggle with persistent localStorage preference
- **Skeleton Loaders** — Smooth loading state before data arrives

---

## 🖥️ Live Demo

> **[View Live Demo](#)** ← *(github.com/Follytechnologies)*

---

## 🚀 Getting Started

```bash
git clone https://github.com/Follytechnologies/atlas-country-explorer.git
cd atlas-country-explorer
open index.html
```

No `npm install`. No `.env` file. Just open and go.

---


## 📁 Project Structure

```
atlas-country-explorer/
│
├── index.html    ← Markup and structure
├── style.css     ← All styles (light + dark theme, responsive)
├── app.js        ← Fetch, filter, sort, render, modal logic
└── README.md
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Markup | HTML5 |
| Styles | CSS3 (custom properties, grid, dark mode, animations) |
| Logic | Vanilla JavaScript (ES6+, async/await) |
| Data | REST Countries API v3.1 (free, no key) |
| Storage | localStorage (theme preference) |
| Fonts | Google Fonts — Fraunces, DM Sans, DM Mono |

---

## 📡 API Used

**REST Countries API** — `https://restcountries.com/v3.1`

- ✅ Free and open — no API key
- ✅ CORS-friendly — works from browser
- ✅ Returns flags, population, area, languages, currencies, timezones, borders

---

## 🔍 Search Examples

| Query | Finds |
|---|---|
| `nigeria` | Nigeria |
| `abuja` | Nigeria (by capital) |
| `hausa` | Countries where Hausa is spoken |
| `europe` | All European countries |

---

## 📄 License

MIT — free to use and modify.

---

## 👤 Author

**Abdulhakeem Ahmad .F** — Pure Mathematics student & Software Developer  
🖨️ Founder of **Folly Technologies & D'BEST Design & Prints**

- GitHub: [@Abdulhakeem Ahmad Folorunso](https://github.com/Follytechnologies)

