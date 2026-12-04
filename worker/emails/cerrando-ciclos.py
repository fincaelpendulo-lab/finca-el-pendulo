# Newsletter for the "Cerrando Ciclos" retreat at the Finca, 12-13 December 2026, from Carlos's two flyers
# (activities and six lodging options with price per person). Bookings go to the two WhatsApp numbers on the flyer.
# Photos come from cerrando-ciclos-images.mjs.
# Run: python3 worker/emails/cerrando-ciclos.py   → worker/emails/cerrando-ciclos/retiro.html + subjects.json
import json, os, sys, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from build import ARENA, AGAVE_DEEP, INK, LINE, MUTED, SERIF, button, email, h2, hero, label, p, question, row
from suprahumano import grid, money, photo

OUT = os.path.join(HERE, 'cerrando-ciclos')
LANG = 'es'
VERSION = 1  # bump when photos change, so Gmail's image proxy and the CDN fetch them again
HI = 'Hola, {{contact.first_name}}:'
SIGN = 'Con cariño,<br>Finca El Péndulo'
MSG = urllib.parse.quote('Hola, quiero reservar el retiro Cerrando Ciclos del 12 y 13 de diciembre en Finca El Péndulo')
PHONES = [('378 709 2824', '523787092824'), ('392 106 0410', '523921060410')]
wa = lambda n: f'https://wa.me/{n}?text={MSG}'

# Price per person: activities + lodging + meals (flyer "Detalles y precios"), cheapest first.
OPTIONS = [('Cabaña compartida', '', 3100), ('Habitación privada doble', 'compartida entre 2', 3350),
           ('Habitación deluxe doble', 'compartida entre 2', 3600), ('Cabaña semiprivada', '', 3650),
           ('Habitación privada sencilla', 'para una persona', 3850), ('Habitación deluxe sencilla', 'para una persona', 4100)]

def price_list(items):
    cells = ''.join(
        f'<tr><td style="padding:14px 0;border-top:1px solid {LINE};vertical-align:middle;">'
        f'<span style="{SERIF}font-size:19px;color:{INK};">{name}</span>'
        + (f'<br><span style="font-size:13px;color:{MUTED};">{note}</span>' if note else '') + '</td>'
        f'<td align="right" style="padding:14px 0 14px 12px;border-top:1px solid {LINE};vertical-align:middle;text-align:right;'
        f'white-space:nowrap;{SERIF}font-size:22px;color:{INK};">{money(n)}</td></tr>'
        for name, note, n in items)
    return f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;border-bottom:1px solid {LINE};">{cells}</table>\n'

when = row(
    label('12 y 13 de diciembre · Finca El Péndulo') +
    p(HI) +
    p('Antes de que termine el año, te invitamos a darte un espacio para honrar lo vivido, liberar lo que ya no es para ti '
      'y abrirte a lo nuevo. Dos días en la Finca, entre agaves y junto al lago, con hospedaje y alimentos incluidos.', mb=0))

activities = row(
    label('Lo que vivirás') + h2('Seis experiencias para cerrar el año') +
    grid([('cc-cacao', 'Ceremonia de cacao en la Finca', 'Ceremonia de cacao'),
          ('cc-caballos', 'Persona junto a un caballo blanco en el jardín', 'Barras de Access con caballos'),
          ('cc-tambores', 'Músico tocando un tambor', 'Círculo de tambores')], 160) +
    '<div style="height:8px;line-height:8px;font-size:0;">&nbsp;</div>' +
    grid([('cc-meditacion', 'Meditación en el Atrio del maestro', 'Meditación Renacer'),
          ('cc-temazcal', 'Temazcal de la Finca', 'Temazcal'),
          ('cc-constelaciones', 'Círculo de un grupo en el Osho Hut', 'Constelaciones familiares')], 160),
    ARENA, '40px 48px')

prices = row(
    label('Detalles y precios') + h2('Elige tu opción') +
    p('Todas incluyen las actividades del retiro, hospedaje y alimentos. Precios por persona.', mb=16) +
    price_list(OPTIONS), '#ffffff', '40px 48px')

book = row(
    label('Cupo limitado', '#f1d9b9') + h2('Aparta tu lugar', '#ffffff') +
    p('Agenda por WhatsApp en cualquiera de estos números:', '#ffffff', 16, 20) +
    ''.join(f'<p style="margin:0 0 6px;{SERIF}font-size:30px;line-height:1.2;">'
            f'<a href="{wa(n)}" style="color:#ffffff;text-decoration:none;">{shown}</a></p>\n' for shown, n in PHONES) +
    '<div style="height:20px;line-height:20px;font-size:0;">&nbsp;</div>' +
    button('Reserva por WhatsApp', wa(PHONES[0][1]), 'light'), AGAVE_DEEP, '44px 48px')

SUBJECT = 'Cerrando Ciclos: un retiro para despedir el año en la Finca'
PREVIEW = '12 y 13 de diciembre: cacao, temazcal, tambores, caballos y constelaciones familiares. Cupo limitado.'
BODY = (
    hero('cc-hero', 'Círculo de mujeres junto al lago de la Finca', '', 'Retiro Cerrando Ciclos').replace(label(''), '') +
    when + activities + photo('cc-hospedaje', 'Cabañas con techo de palapa de la Finca') + prices + book +
    row(p(SIGN, size=16, mb=0), '#ffffff', '36px 48px 8px') + question(LANG))

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    html = email(LANG, SUBJECT, PREVIEW, BODY, marketing=True).replace('.jpg"', f'.jpg?v={VERSION}"')
    open(os.path.join(OUT, 'retiro.html'), 'w', encoding='utf-8').write(html)
    open(os.path.join(OUT, 'subjects.json'), 'w', encoding='utf-8').write(json.dumps({'retiro': SUBJECT}, indent=1, ensure_ascii=False) + '\n')
    print(SUBJECT)
