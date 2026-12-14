# Художественные ресурсы R10b

## Использовано
- Font Awesome Free 5 — Fonticons, Inc. / Dave Gandy and contributors. https://fontawesome.com/license/free ; https://github.com/FortAwesome/Font-Awesome ; CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Из доступного локально открытого пакета Font Awesome 5 Solid извлечены векторные контуры, масштабированы, перекрашены и помещены в декоративные рамки. Исходные шрифтовые файлы не распространяются.
- Встроенные оригинальные векторные символы, градиенты и оформление созданы для проекта.
- Шесть коротких звуковых сигналов синтезируются Web Audio API из осцилляторов; внешние аудио и музыка не используются.

Векторные контуры Font Awesome: ankh, battery-full, bolt, book, box, briefcase, bug, cat, check, chess-rook, circle, cog, coins, crosshairs, crow, crown, cube, dog, dove, dragon, exclamation-triangle, eye, feather, fire, fist-raised, flask, gem, ghost, hammer, hat-wizard, heart, hippo, horse-head, khanda, landmark, leaf, lock, magic, mask, meteor, moon, mountain, otter, paw, ring, scroll, shield-alt, skull, skull-crossbones, snowflake, spider, star, sun, tree, tshirt, user-secret, volume-mute, volume-up.

Оригинальные символы: wolf, rat, fairy, golem, bat, owl, boar, blade, staff, boots, belt, helm, armor, hood, swords, castle.

## Рассмотрено, но не включено
- Game-icons.net https://game-icons.net/ — основной каталог CC BY 3.0, лицензии отдельных авторов могут различаться.
- Kenney Interface Sounds https://kenney.nl/assets/interface-sounds — CC0.
Архивы не удалось получить из среды (сетевой доступ/DNS и загрузка архивов заблокированы). Ни один файл этих двух наборов не включён в сборку.

## R11.ART — новые оригинальные ресурсы
41 изображение: 22 портрета, 18 эмблем, фон BG-01. Созданы для проекта с помощью генерации изображений ChatGPT; источники HR-01 V1, HR-02 V1, CL-01 V1, BG-01 V1. Не являются заимствованными изображениями Rappelz. Оригиналы и соответствие ID сохранены в QA-пакете. При публичном размещении сохраняются все прежние атрибуции; исключительные права на AI-графику не заявляются.

## V0.21 UI-A01
Original AI-generated artwork for Legacy of Summoners (ChatGPT image generation, 2026-12-12). Nine visual elements from one atlas, cropped and optimized as five WebP files (button state sprite, panel grain, title plaque, divider, resource track). No external game artwork used. Source image in project conversation; processed files in assets/ui-a01/.

## V0.24.3 UI.LEVEL.1
Оригинальные AI-изображения 150 уровней, предоставленные владельцем проекта. Атлас 121–150 заменён утверждённой генерацией с альфа-каналом, гербы выделены по связным областям и уложены в ячейки 96×96. Пять WebP в assets/hero-levels/. Источники сохранены в переписке проекта.

## Pulse audio — V0.27

The 16 mono WAV clips under assets/pulse/ are original procedurally rendered
audio, released under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/).
No samples, recordings, pre-existing music or external sound libraries are used.
Rebuild with python3 tools/pulse_audio.py (NumPy and SciPy). The source combines
shaped noise, resonant partials, short impacts and convolution tails. Game playback
uses local 24 kHz PCM buffers, with no runtime synthesis or internet dependency.
