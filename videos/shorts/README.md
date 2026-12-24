# Shorts de Ika (verticales, 1080×1920)

Siete shorts de unos 30 a 45 segundos. Los guiones están en `guiones.json`; los MP4 no se suben al repo.

## Rehacer uno
```
python3 armar.py <id> <carpeta>            # voces, tiempos, música y mezcla
cp render.html lib.js personajes.js map.js <carpeta>/
node capture.js <carpeta>                  # deja <carpeta>/short.mp4
```

## Fuentes consultadas (por buscador, a partir de resúmenes; no se leyeron los papers completos)
- Hombre de Cheddar: preguntas frecuentes del Natural History Museum. Color inferido por ADN, "probablemente" oscuro.
  https://www.nhm.ac.uk/our-science/our-work/origins-evolution-and-futures/human-adaptation-diet-disease/cheddar-man-faq.html
- Europa hasta hace unos 3.000 años: Perretti y otros, 2025 (348 genomas). La cobertura consultada lo describe como preprint, sin revisión por pares.
  https://www.livescience.com/archaeology/most-ancient-europeans-had-dark-skin-eyes-and-hair-up-until-3-000-years-ago-new-research-finds
- Piel clara bajo el pelaje: Understanding Evolution, Berkeley. https://evolution.berkeley.edu/evolibrary/news/140305_skincolor
- Melanocitos y melanosomas: https://www.histology.leeds.ac.uk/skin/pigmentation.php
- Variantes en África: Crawford, Tishkoff y otros, Science 2017.
  https://www.nih.gov/news-events/news-releases/new-regions-human-genome-linked-skin-color-variation-some-african-populations

Sin confirmar en esa búsqueda: la fecha de "más de un millón de años" para la piel oscura (short 3).
Los números de generación y las caras de la línea de tiempo son ilustrativos.

### Shorts 6 y 7 ("¿Sabías que...?")
- Brazo dormido: la búsqueda no encontró pruebas de que mover la cabeza lo despierte. Lo habitual es un nervio comprimido.
  https://www.uclahealth.org/news/article/waking-with-numb-limbs-often-result-sleep-position
- Paloma: que cuentan los pasos es un dato **inventado a propósito**, y el video lo aclara.
  Lo real (Frost, 1978, cinta de correr): https://www.livescience.com/why-pigeons-bob-heads.html
- Efecto de verdad ilusoria (Hasher y otros, 1977): https://en.wikipedia.org/wiki/Illusory_truth_effect

### Versiones `-v2`
Los ids terminados en `-v2` activan el modo "pro": cámara en movimiento, transiciones, partículas, música a 132 bpm y efectos.
Etiquetas de `guiones.json`: `sh` (segundo del sacudón), `em` (confeti, lineas, estrellas) y `snd` (efecto de sonido).
