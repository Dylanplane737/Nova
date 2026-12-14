# Nova – Smart Web Launcher

A fun little web app I made. Search the web, explore topics, find images and videos, save useful sites, and maybe even get rickrolled.

---

## 🎮 Search Now

[**Click here to use Nova in your browser**](https://dylanplane737.github.io/Nova/)

No download needed — Nova runs online through GitHub Pages.

---

## ✨ Features

- **Web search** with paginated results.
- **Wikipedia summaries** and search suggestions.
- **Images and videos** from supported online sources.
- **Topic timelines** that pull dated details from Wikipedia summaries.
- **Maps** using OpenStreetMap, including location searches and nearby-place lookups.
- **Research Mode** with source filters and a stricter source-filter option.
- **Academic search** for scholarly publication records.
- **Citation tools** for creating MLA citations, saving them locally, and exporting a Works Cited list.
- **Home and bookmarks** for shortcuts and saved websites.
- **Tab groups and workspace restoration:** reorder tabs, drag tabs into groups, and save tab/group metadata locally with IndexedDB.
- **Contextual side panels:** a responsive left panel for Search Timeline and a Home integration launcher, with an extensible panel registration API.
- **Customizable appearance** with themes, accent colors, font sizing, custom backgrounds, and **Nova Lite Mode** to disable blur, shadows, and heavy visual effects on lower-spec devices.
- **Advanced Appearance** for custom content colors, corner roundness, blur, shadows, and reusable theme profiles.
- **Connection Test** to check the browser connection signal, Wikipedia API reachability, and the Tiago, cl0q, and Purili search providers, with clear results when browser security prevents verification.
- **Developer Mode (Ctrl + Shift + 4):** open a recovery menu even when the tab bar is hidden. Includes a confirmed factory reset for Nova's browser-stored data.
- **Winter seasonal features (26.5):** optional falling snow, a first-opening holiday greeting, and subtle winter styling. Each effect can be controlled from the Seasonal section in Settings.
- **Search resilience (26.5):** web search tries Tiago, then cl0q, then Purili. Nova can also show up to 24 previously successful result pages saved on the device when all live providers fail; saved results are clearly dated and labeled as potentially out of date.
- **Search history and backups**, managed from Settings.
- **Easter eggs**, including the Rickroll, Matrix, Flip, Portal-inspired cake joke, 42 reference, fake command warning, random greetings, and Konami-code achievement.
- **Offline play:** Nova Dash is a locally rendered mini-game. After Nova has been opened online and its app shell cached, Nova can reopen with a connection notice and the game when the device is offline.

Try typing exact phrases in Nova's search box: `the cake is a lie`, `42`, `hello world`, `sudo rm -rf /`, `easter egg`, or `nova dash`. Type `konami` for the hint, then enter ↑ ↑ ↓ ↓ ← → ← → B A, followed by Enter. Existing triggers include `rickroll`, `matrix`, and `flip`.

Nova uses third-party online services for search, summaries, media, maps, and academic records. Those services need an internet connection and may occasionally be unavailable. The first visit still needs internet so the app can load and cache itself; offline search results are not available.

---

## 💻 Run Locally

1. Click the green **Code** button on this repository.
2. Choose **Download ZIP**.
3. Unzip the downloaded project.

You can try opening `index.html` in your browser. Some online requests may not work from a local file, though. For the best local test, serve the project through a local web server and open its localhost address.

---

## 🔒 Local Data

Settings, bookmarks, search history, saved citations, research preferences, saved tabs, and advanced appearance profiles are stored in your browser on your device. They are not automatically synced between browsers or devices. Export a backup from Settings if you need to move or keep a copy of your data.

Open Developer Mode with **Ctrl + Shift + 4** to reach the recovery menu, including Factory Reset Nova. A factory reset clears Nova's saved browser data and restores default settings; it does not change the live website or GitHub repository. The cached app files are kept so Nova can still launch offline.

Nova sends web search queries to external search providers. It tries search.tiago.zip first, cl0q.com second, and Purili's independent index third if an earlier provider fails or returns no parseable results. The provider used for a search receives the query needed to return results. These independent services may have different coverage or availability. Nova keeps up to 24 successful result pages in local browser storage for use when all live providers fail. Cached results are labeled with the date they were saved; they can be out of date. Use Clear cache in Settings to remove them. Avoid entering sensitive information into web searches.

---

## 📜 License

No license (all rights reserved). Feel free to play with Nova, but please don't redistribute it without permission.
