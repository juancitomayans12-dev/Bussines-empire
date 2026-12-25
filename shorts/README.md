# Villa Cuadra: shorts "En este pueblo..."

Diez shorts verticales (1080x1920, 30 fps) con personajes, pueblo e historias originales, en estilo de muñecos de bloques.

- `stories.js`: guiones y puesta en escena. Es lo que se edita para crear nuevos episodios.
- `engine.js`: motor 3D (three.js): personajes, escenarios, objetos, cámara y subtítulos.
- `tts.py`: voces en español (edge-tts, necesita internet).
- `audio.py`: música y efectos sintetizados por código, sin samples de terceros.
- `render.js`, `one.sh`, `build.sh`: render y montaje.

`bash build.sh` genera todo en `out/`. `bash one.sh 03` rehace un solo video.
`node render.js --stills 03` crea una hoja de vista previa en `work/sheet03.jpg`.
