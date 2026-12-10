# AmazTaskEr

Чеклист для часов Amazfit. Два отдельных проекта:

- `gts4mini/` — Amazfit GTS 4 mini (Zepp OS 1.0);
- `bip6/` — Amazfit Bip 6 (Zepp OS 5.0), с виджетом и системной клавиатурой (нужен API 4.0);

Сборка: в папке нужной модели `zeus build`.

Логика задач (`utils/core.js`) и страницы в обеих папках одинаковые: правки нужно вносить в обе. Различаются `utils/zos.js`, `app.json`, иконка и виджет.
