# تصليحات في قائمة Goethe A2 (`tools/a2-words.json`)

القائمة الأصلية فيها ١١٣١ مدخل أساسي، مستخرجة من Wortliste الرسمي. استخراج الـPDF كسر ٤٠ مدخل: كلمات اتقطعت على سطرين، وملاحظات استخدام اتقرت كأنها مداخل («z. B. …»، «hat wollen als Modalverb»)، وأدوات تعريف مكرّرة («der/das Blog»). المداخل المكسورة دي عمرها ما هتتطابق مع كلام حقيقي، فكانت بتتحسب ناقصة غلط.

اتصلّحت كلها: المدخل المكسور اترجّع لصيغته الحقيقية، والملاحظة اللي مش مدخل اتشالت. العدد بقى **١١٠٧ مدخل حقيقي** (كان ١١٣١). الأداة `tools/check-a2.mjs` بقت كمان بتدور على المداخل اللي من أكتر من كلمة كجملة جوه محتوى التطبيق، لأن مقارنة الكلمة الواحدة ماكانتش هتلاقيها أبدًا.

## مداخل اترجعت لصيغتها الحقيقية (٢٥)

| المدخل المكسور | بقى | السبب |
|---|---|---|
| auf jeden | auf jeden Fall | قطعة من تعبير |
| der/das Blog | Blog | أداة تعريف مكرّرة |
| der/das Comic | Comic | أداة تعريف مكرّرة |
| der/das Laptop | Laptop | أداة تعريف مكرّرة |
| darüber) | darüber | قوس زيادة من الاستخراج |
| dabei (sein) | dabei sein | قوس شرح |
| dafür/dagegen sein | dafür sein | مدخلين في سطر واحد |
| Durst (Sing.) | Durst | ملاحظة «مفرد» |
| Entschuldi | Entschuldigung | الكلمة اتقطعت (و«gung» بقى مدخل لوحده) |
| z. B. Feierabend | Feierabend | «z. B.» علامة مثال مش جزء من الكلمة |
| Geburts | Geburtstag | الكلمة اتقطعت |
| her/her-/-her | her | شكل البادئة في القائمة |
| heraus/raus | heraus | صيغتين في مدخل واحد |
| herein/rein | herein | صيغتين في مدخل واحد |
| hin/hin-/-hin | hin | شكل البادئة في القائمة |
| Lebens | Lebensmittel | الكلمة اتقطعت (و«mittel» بقى مدخل لوحده) |
| leidtun/leid tun | leidtun | كتابتين لنفس الفعل |
| Postleit | Postleitzahl | الكلمة اتقطعت (و«zahl» بقى مدخل لوحده) |
| Sehens | Sehenswürdigkeit | الكلمة اتقطعت (و«würdigkeit» بقى مدخل لوحده) |
| Spazier | Spaziergang | الكلمة اتقطعت (و«gang» بقى مدخل لوحده) |
| Stipen | Stipendium | الكلمة اتقطعت (و«dium» بقى مدخل لوحده) |
| Veranstal | Veranstaltung | الكلمة اتقطعت (و«tung» بقى مدخل لوحده) |
| weg/weg | weg | شكل البادئة في القائمة |
| ort | Ort | اسم اتقطع من «Geburts-ort» |
| wer (wen | wer | القوس اتقطع |

## مداخل اتشالت لأنها ملاحظة أو مكرّرة (٢٤)

`schein` (مكرّر لـscheinen)، `bekommen/ geben/sagen` (ملاحظة تحت Bescheid)، `da(r)`، `ist fit` (مثال تحت fit sein)، `mit (+ mitbringen/ …)` (شكل البادئة)، `See (Sg)` (ملاحظة)، `z. B. Infotafel` (مثال تحت Tafel)، `sich umziehen` (مكرّر لـumziehen)، `haben/machen` (ملاحظة)، `wegbringen/ -fahren/ …` (شكل البادئة)، `z. B. weiter- machen/-helfen` (ملاحظة)، `hat wollen als Modalverb` (ملاحظة)، `(an-)/(aus)ziehen`، `(an/aus)gezogen`، `hört zu` (مثال تحت zuhören)، `wem)`، والقطع المكسورة `gung`، `jahr`، `mittel`، `zahl`، `würdigkeit`، `gang`، `dium`، `tung`.

## اللي التطبيق زوّده عشان يغطي الباقي

`heraus` و`herein` (وحدة a2-16)، و`darüber` و`dabei sein` و`dafür sein` (وحدة a2-43)، وخمس جمل بتستخدمهم.

**آخر قياس: ١١٠٧ من ١١٠٧ (١٠٠٪).**
