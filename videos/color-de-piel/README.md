# Video: La verdad sobre el color de la piel

Video animado de unos 17 minutos (1920×1080, 30 fps), con 5 personajes que tienen voz propia:

| Personaje | Rol | Voz (Microsoft Edge TTS) |
|---|---|---|
| Lucía | científica, narradora | es-AR-ElenaNeural |
| Tomi | el curioso que pregunta | es-AR-TomasNeural |
| Sol | el "villano" necesario | es-MX-JorgeNeural (más grave) |
| Mela | la melanina | es-CO-SalomeNeural (más aguda) |
| Vita | la vitamina D | es-CL-CatalinaNeural |

## Cómo se genera

1. `guion.txt`: el guion. Cada línea es `LETRA: texto {b=tablero s=paso stamp=SELLO}`; `== Título | Subtítulo` abre un capítulo.
2. `python3 build_audio.py <trabajo>`: genera las voces, mide sus tiempos y escribe `timeline.js` y `voces.wav`.
3. Mapa: `map.js` se arma con `world-atlas` + `d3-geo` (Natural Earth, dominio público).
4. `render.html`: dibuja cada cuadro en SVG a partir del tiempo (`render(t)`). Los personajes mueven la boca según el volumen de su voz.
5. `node capture.js <trabajo> 4`: graba los cuadros en paralelo (Playwright + ffmpeg).
6. `python3 build_music.py <trabajo>`: música sintetizada propia, efectos y voces, con la música que baja cuando alguien habla.
7. Se unen los tramos de video y se le agrega el audio con ffmpeg.

## Fuentes de los datos científicos

_Nota: esta lista se escribió de memoria; las citas no se cotejaron con los trabajos originales. Conviene revisarlas antes de publicarlas._

- Jablonski y Chaplin (2000), *The evolution of human skin coloration*: equilibrio folato / vitamina D.
- Rogers, Iltis y Wooding (2004): MC1R y piel oscura hace más de 1,2 millones de años.
- Brace y otros (2019) y el análisis del Hombre de Cheddar (2018): piel oscura y ojos claros probables.
- Mathieson y otros (2015), ADN antiguo: expansión de SLC24A5 y SLC45A2 en Europa.
- Crawford, Tishkoff y otros (2017), *Science*: variantes antiguas en MFSD12, OCA2, HERC2 en África.
- Lewontin (1972) y estudios posteriores: la mayor parte de la variación genética está dentro de las poblaciones.
- Sjoding y otros (2020), *NEJM*: los oxímetros de pulso sobrestiman el oxígeno en pacientes negros.
