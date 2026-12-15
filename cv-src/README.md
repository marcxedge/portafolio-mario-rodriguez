# Fuentes del CV

`cv-es.html` y `cv-en.html` son la fuente de `assets/CV_Mario_Rodriguez_{ES,EN}.pdf` (A4, 1 página). Usan Roboto desde `../assets/fonts/` y la foto `photo.jpg` (la misma incrustada en el PDF original).

## Regenerar los PDF (desde la raíz del repo)

```
"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=3000 --print-to-pdf=assets/CV_Mario_Rodriguez_ES.pdf "file:///$(pwd -W)/cv-src/cv-es.html"
"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless --disable-gpu --no-pdf-header-footer --virtual-time-budget=3000 --print-to-pdf=assets/CV_Mario_Rodriguez_EN.pdf "file:///$(pwd -W)/cv-src/cv-en.html"
```

El título del PDF sale del `<title>` del HTML. Comprueba que cada PDF tenga 1 página.

## Regenerar las vistas previas (1000 px de ancho)

```
pip install pymupdf pillow
python - <<'PY'
import pymupdf
from PIL import Image
for l in ('es', 'en'):
    p = pymupdf.open(f'assets/CV_Mario_Rodriguez_{l.upper()}.pdf')[0]
    z = 1000 / p.rect.width
    p.get_pixmap(matrix=pymupdf.Matrix(z, z), alpha=False).save(f'{__import__("tempfile").gettempdir()}/cv-{l}.png')
    Image.open(f'{__import__("tempfile").gettempdir()}/cv-{l}.png').convert('RGB').resize((1000, 1415), Image.LANCZOS).save(f'assets/img/cv-{l}.webp', 'WEBP', quality=85, method=6)
PY
```
