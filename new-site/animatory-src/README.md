# Посадочные «Нафнафиков» по районам Сочи

Один шаблон (template.html), общие стили и скрипт, 31 география (areas.tsv). Четыре строки верхнего уровня соответствуют официальным внутригородским районам, остальные — микрорайоны и посёлки. Данные не обещают фиксированную стоимость выезда или работу на конкретной площадке без согласования.

Для закрытой сборки запускайте из `new-site/`:
```sh
python3 animatory-src/build.py --out . --origin https://example.com --home https://nafnafiki.ru/preview-home-live-2f63.html --adler adler.html
```
Замените example.com на реальный адрес развёртывания. Для отдельного закрытого сайта, где Адлер является входной страницей, используйте `--adler index.html` только в отдельной директории развёртывания; не перезаписывайте утверждённую главную `new-site/index.html`. Исходные фотографии переиспользуются из `new-site/assets/`.

Генератор по умолчанию ставит noindex. Он записывает свой canonical, OG, Twitter Card, метаописание и JSON-LD на каждой посадочной. Для предполагаемого запуска сначала согласуйте адреса, проверьте рабочую форму заявок, откройте URL и OG-изображение для обхода; только затем собирайте с `--indexable` для домена nafnafiki.ru и добавляйте отдельный area-sitemap.xml в карту сайта. Не заменяйте существующие URL, если это нарушит переходы из выдачи или рекламы. Светлые и прежние насыщенные палитры первого экрана доступны на отдельной странице закрытой сборки и не входят в индексируемую версию.

Местность сверена с паспортом города и муниципальными документами; для уровней Роза Хутор использовались сведения оператора курорта.
- https://sochi.ru/gorod/obshchaya-informatsiya/pasport-goroda-sochi/
- https://sochi.ru/upload/iblock/6c8/b3fasvo98c7mnmgvdj6os0cgtcvwsamd.pdf#page=128
- https://sochi.ru/upload/iblock/dce/ytr25jqowh1e1u4okjmmxklxj28dl96q.pdf#page=151
- https://rosakhutor.ru/contacts/

- https://rosakhutor.ru/what-to-do/gornaya-olimpiyskaya-derevnya/
- https://sochi.ru/upload/iblock/23e/ibgaovq6jth7i9uz1kd5k56rcoa9mp49.pdf#page=6

[Решение о палитрах и компоновках](../../new-site-mockups/animator-hero-palettes.md): первый экран посадочных использует фиолетовый #906DFF.
