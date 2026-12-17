# Newsletter "Hospédate de aquí a fin de año" (Dec 2026). Data from Carlos (2026-12-17): every night includes
# breakfast and a horseback ride; yoga class or art workshop $250 per person; children 50 % off. Booking by WhatsApp.
# New Year block: package 3 plus the celebration without lodging ($700, as in suprahumano.py) (marketing/plan/ano-nuevo-2027.md, src/data/proximos.json); no ceremonies.
# Images (headlines set on the photo) come from fin-de-ano-images.mjs.
# Run: python3 worker/emails/fin-de-ano.py   → worker/emails/fin-de-ano/fin-de-ano.html + subjects.json
import json, os, sys, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from build import ARENA, AGAVE_DEEP, GROUND, IMG, INK, LINE, MUTED, SERIF, WA, email, label, p, question, row

OUT = os.path.join(HERE, 'fin-de-ano')
LANG = 'es'
VERSION = 2  # bump when images change, so Gmail's image proxy and the CDN fetch them again
NIGHT = '#26261d'
SAND = '#f1d9b9'
wa = lambda text: WA + '?text=' + urllib.parse.quote(text)
STAY = wa('Hola, quiero hospedarme en Finca El Péndulo antes de fin de año')
NYE = wa('Hola, quiero reservar Año Nuevo 2027 en Finca El Péndulo')

def img(name, alt, width=600, style=''):
    return f'<img src="{IMG}{name}.jpg" width="{width}" alt="{alt}" style="width:100%;max-width:{"600" if width < 600 else width}px;height:auto;{style}">'

def full(name, alt):
    return f'<tr><td style="padding:0;">{img(name, alt)}</td></tr>\n'

def cta(text, href, bg=GROUND, ink='#ffffff'):
    # Full-width button.
    return (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>'
            f'<td align="center" style="background:{bg};"><a href="{href}" style="display:block;padding:19px 24px;font-size:15px;'
            f'letter-spacing:0.16em;text-transform:uppercase;color:{ink};text-decoration:none;">{text} &rarr;</a></td></tr></table>\n')

def title(text, color=INK, size=40):
    return f'<h2 class="h2" style="margin:0 0 16px;{SERIF}font-size:{size}px;line-height:1.05;letter-spacing:-0.01em;color:{color};">{text}</h2>\n'

def cols(cells, gap=12):
    n = len(cells)
    td = lambda i, c: (f'<td class="col" width="{100 // n}%" valign="top" '
                       f'style="padding:0 {0 if i == n - 1 else gap // 2}px 0 {0 if i == 0 else gap // 2}px;">{c}</td>')
    return (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed;"><tr>'
            + ''.join(td(i, c) for i, c in enumerate(cells)) + '</tr></table>\n')

def perk(num, image, alt, name, text):
    return (img(image, alt, 300, 'margin:0 0 14px;') +
            f'<p style="margin:0 0 6px;font-size:12px;letter-spacing:0.28em;color:{GROUND};">{num}</p>'
            f'<p style="margin:0 0 6px;{SERIF}font-size:22px;line-height:1.15;color:{INK};">{name}</p>'
            f'<p style="margin:0;font-size:14px;line-height:1.5;color:{MUTED};">{text}</p>')

def extra(image, alt, name):
    return (img(image, alt, 300, 'margin:0 0 14px;') +
            f'<p style="margin:0;{SERIF}font-size:24px;line-height:1.15;color:{INK};">{name}</p>')

def prices(items):
    cell = lambda k, v: (f'<tr><td style="padding:11px 0;border-top:1px solid rgba(255,255,255,0.18);font-size:15px;color:#ffffff;">{k}</td>'
                         f'<td align="right" style="padding:11px 0;border-top:1px solid rgba(255,255,255,0.18);{SERIF}font-size:20px;color:#ffffff;">{v}</td></tr>')
    return (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;border-bottom:1px solid rgba(255,255,255,0.18);">'
            + ''.join(cell(k, v) for k, v in items) + '</table>\n')

intro = row(
    p('Hola, {{contact.first_name}}:') +
    p('Si quieres despedir el año con calma, ven a la Finca. Desde hoy y hasta el 31 de diciembre, '
      'cada noche que te hospedes incluye desayuno y un paseo a caballo.', mb=0),
    '#ffffff', '40px 48px 8px')

incluye = row(
    label('Cada noche incluye') + title('Lo que ya viene con tu estancia') +
    '<div style="height:12px;line-height:12px;">&nbsp;</div>' +
    cols([perk('01', 'fa-desayuno', 'Tortillas hechas a mano en la cocina de la Finca', 'Desayuno', 'Cada mañana, hecho en la cocina de la Finca.'),
          perk('02', 'fa-caballo', 'Paseo a caballo en la Finca', 'Paseo a caballo', 'Recorre la Finca a caballo durante tu estancia.'),
          perk('03', 'fa-ninos', 'Niña pintando con acuarelas', 'Niños, 50 % menos', 'Ven en familia: los niños pagan la mitad.')]),
    '#ffffff', '40px 48px 44px')

habitaciones = (
    full('fa-mosaico', 'Penthouse con jacuzzi frente al ventanal, terraza entre agaves y la alberca de la Finca') +
    row(title('Del penthouse con jacuzzi a las aldeas para la familia', INK, 30) +
        p('Elige tus fechas y cuántas personas vienen, y te decimos qué habitaciones tenemos libres.', MUTED, 15, 24) +
        cta('Reserva tu estancia', STAY),
        '#ffffff', '28px 48px 44px'))

extras = row(
    label('Agrega a tu estancia') + title('Yoga o taller de arte') +
    p('Suma una clase de yoga o un taller de arte. Pídelo al reservar.', mb=24) +
    cols([extra('fa-yoga', 'Clase de yoga en la terraza de la Finca', 'Clase de yoga'),
          extra('fa-taller', 'Taller de cerámica en la Finca', 'Taller de arte')], 20) +
    f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 0;border-top:1px solid {LINE};"><tr>'
    f'<td style="padding:22px 0 0;"><p style="margin:0;{SERIF}font-size:56px;line-height:1;color:{INK};">$250</p></td>'
    f'<td align="right" valign="bottom" style="padding:22px 0 4px;font-size:13px;letter-spacing:0.2em;text-transform:uppercase;color:{MUTED};">por persona<br>cada actividad</td>'
    '</tr></table>\n',
    ARENA, '44px 48px 44px')

anonuevo = (
    full('fa-anonuevo', 'Año Nuevo en la Finca: cena de año nuevo, fogata y el concierto Mitos y mantras, con hospedaje') +
    row(label('Una noche · 31 dic al 1 ene', SAND) +
        title('Desde $1,650 por persona', '#ffffff', 36) +
        p('Cena de año nuevo, celebración con fogata y el concierto “Mitos y mantras”, con hospedaje. Precio por persona según la habitación:', '#ffffff', 15, 22) +
        prices([('Hostal', '$1,650'), ('Aldea para 4', '$1,690'), ('Aldea para 3', '$1,820'),
                ('Habitación privada (2 personas)', '$2,020'), ('Aldea para 2', '$2,080'), ('Habitación deluxe (2 personas)', '$2,320')]) +
        f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;"><tr><td style="padding:22px 24px;border:1px solid rgba(255,255,255,0.35);">'
        f'<p style="margin:0 0 10px;font-size:12px;letter-spacing:0.28em;text-transform:uppercase;color:{SAND};">Solo el festejo, sin hospedaje</p>'
        f'<p style="margin:0 0 8px;{SERIF}font-size:34px;line-height:1;color:#ffffff;">$700 <span style="font-family:Arial,sans-serif;font-size:13px;letter-spacing:0.1em;color:{SAND};">POR PERSONA</span></p>'
        f'<p style="margin:0;font-size:15px;line-height:1.55;color:#ffffff;">Cena y celebración de Año Nuevo el 31 de diciembre, a partir de las 6:00 pm, sin quedarte a dormir.</p>'
        '</td></tr></table>\n' +
        cta('Reserva Año Nuevo', NYE, '#ffffff', INK),
        NIGHT, '36px 48px 44px'))

cierre = row(
    f'<p style="margin:0 0 20px;{SERIF}font-size:30px;line-height:1.2;color:{INK};">Te esperamos para cerrar el año en la Finca.</p>' +
    p('Con cariño,<br>Finca El Péndulo', MUTED, 15, 0),
    '#ffffff', '44px 48px 8px')

SUBJECT = 'Cierra el año en la Finca: desayuno y paseo a caballo incluidos'
PREVIEW = 'Hospédate antes del 31 de diciembre. Niños con 50 % de descuento, y Año Nuevo con hospedaje desde $1,650 o solo el festejo por $700.'
BODY = (full('fa-hero', 'Cierra el año en el campo. Hasta el 31 de diciembre, desayuno y paseo a caballo incluidos en cada noche.') +
        intro + incluye + habitaciones + extras + anonuevo + cierre + question(LANG))

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    html = email(LANG, SUBJECT, PREVIEW, BODY, marketing=True).replace('.jpg"', f'.jpg?v={VERSION}"')
    open(os.path.join(OUT, 'fin-de-ano.html'), 'w', encoding='utf-8').write(html)
    open(os.path.join(OUT, 'subjects.json'), 'w', encoding='utf-8').write(json.dumps({'fin-de-ano': SUBJECT}, indent=1, ensure_ascii=False) + '\n')
    print(SUBJECT)
