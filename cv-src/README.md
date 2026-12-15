# Fuentes del CV

`cv-es.html` y `cv-en.html` son la fuente de `assets/CV_Mario_Rodriguez_{ES,EN}.pdf` (A4, 1 página). Usan Roboto desde `../assets/fonts/` y la foto `photo.jpg` (la misma incrustada en el PDF original).

## Regenerar los PDF (desde la raíz del repo)

```
"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=3000 --print-to-pdf=assets/CV_Mario_Rodriguez_ES.pdf "file:///$(pwd -W)/cv-src/cv-es.html"
"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=3000 --print-to-pdf=assets/CV_Mario_Rodriguez_EN.pdf "file:///$(pwd -W)/cv-src/cv-en.html"
```

El título del PDF sale del `<title>` del HTML. Comprueba que cada PDF tenga 1 página.

## Regenerar las vistas previas

El visor del sitio usa `assets/img/cv-{es,en}.webp` (1800 px de ancho) y `cv-{es,en}-hd.webp` (3600 px, se carga al acercar). Se renderizan desde el PDF, así que el texto sale nítido.

```
pip install pymupdf pillow
python - <<'PY'
import pymupdf, tempfile, os
from PIL import Image
for l in ('es', 'en'):
    p = pymupdf.open(f'assets/CV_Mario_Rodriguez_{l.upper()}.pdf')[0]
    for name, w, q in (('', 1800, 82), ('-hd', 3600, 78)):
        t = os.path.join(tempfile.gettempdir(), f'cv-{l}{name}.png')
        p.get_pixmap(matrix=pymupdf.Matrix(w / p.rect.width, w / p.rect.width), alpha=False).save(t)
        Image.open(t).convert('RGB').save(f'assets/img/cv-{l}{name}.webp', 'WEBP', quality=q, method=6)
PY
```
