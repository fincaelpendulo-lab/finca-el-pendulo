# Newsletter for the Familia and Pareja packages, 11-14 December 2026 (data confirmed by Carlos 2026-12-07,
# marketing/contenidos/2026-12/2026-12-07-paquetes-whatsapp/texto.txt). Prices are per night. Booking by WhatsApp.
# Images come from paquetes-diciembre-images.mjs.
# Run: python3 worker/emails/paquetes-diciembre.py   → worker/emails/paquetes-diciembre/paquetes.html + subjects.json
import json, os, sys, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from build import ARENA, AGAVE_DEEP, IMG, INK, LINE, MUTED, SERIF, WA, button, email, h2, label, p, question, row

OUT = os.path.join(HERE, 'paquetes-diciembre')
LANG = 'es'
VERSION = 1  # bump when images change, so Gmail's image proxy and the CDN fetch them again
HI = 'Hola, {{contact.first_name}}:'
SIGN = 'Con cariño,<br>Finca El Péndulo'
wa = lambda text: WA + '?text=' + urllib.parse.quote(text)
money = lambda n: f'${n:,.0f}'

def banner(name, alt):
    return f'<tr><td style="padding:0;"><img src="{IMG}{name}.jpg" width="600" alt="{alt}" style="width:100%;max-width:600px;height:auto;"></td></tr>\n'

def options(items):
    # Two price options side by side: [(kicker, price, unit, note)].
    cell = lambda i, k, n, unit, note: (
        f'<td class="col" width="50%" valign="top" style="padding:0 {0 if i else 10}px 20px {10 if i else 0}px;">'
        f'<p style="margin:0 0 8px;font-size:12px;letter-spacing:0.28em;text-transform:uppercase;color:{MUTED};">{k}</p>'
        f'<p style="margin:0 0 2px;{SERIF}font-size:34px;line-height:1.1;color:{INK};">{money(n)}</p>'
        f'<p style="margin:0 0 6px;font-size:13px;color:{MUTED};">{unit}</p>'
        f'<p style="margin:0;font-size:15px;line-height:1.5;color:{MUTED};">{note}</p></td>')
    return (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" '
            f'style="table-layout:fixed;margin:8px 0 8px;border-top:1px solid {LINE};padding-top:20px;"><tr>'
            + ''.join(cell(i, *x) for i, x in enumerate(items)) + '</tr></table>\n')

def includes(text):
    return (f'<p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:{INK};">'
            f'<span style="font-size:12px;letter-spacing:0.28em;text-transform:uppercase;color:{MUTED};">Incluye&nbsp;&nbsp;</span>{text}</p>\n')

familia = row(
    label('Paquete Familia') + h2('Un fin de semana en familia') +
    p('Para 2 adultos y 2 niños. Los menores de 15 años no pagan hospedaje.', mb=8) +
    options([('Sin comidas', 2300, 'por noche', 'Hospedaje con desayuno.'),
             ('Con comida y cena', 3500, 'por noche', 'Comida y cena: $400 por adulto y $200 por niño.')]) +
    includes('desayuno, paseo a caballo, fogata con bombones el sábado en la noche y asadores sin costo, por si traen su comida.') +
    button('Reserva el Paquete Familia', wa('Hola, quiero reservar el Paquete Familia del 11 al 14 de diciembre en Finca El Péndulo')),
    '#ffffff', '36px 48px 28px')

pareja = row(
    label('Paquete Pareja · 10 % de descuento') + h2('El penthouse con jacuzzi, para dos') +
    p('El penthouse con jacuzzi con 10 % de descuento y desayuno. Agrega una cena romántica si quieres.', mb=8) +
    options([('Sin cena', 2450, 'por noche', 'Hospedaje con desayuno.'),
             ('Con cena romántica', 3250, 'por noche', 'Cena: $400 por persona.')]) +
    includes('desayuno y asadores sin costo, por si traen su comida.') +
    button('Reserva el Paquete Pareja', wa('Hola, quiero reservar el Paquete Pareja del 11 al 14 de diciembre en Finca El Péndulo')),
    ARENA, '36px 48px 28px')

taller = row(
    label('Extra para los dos paquetes', '#f1d9b9') + h2('Taller de arte', '#ffffff') +
    f'<p style="margin:0 0 4px;{SERIF}font-size:40px;line-height:1;color:#ffffff;">{money(250)}</p>\n' +
    p('por persona', '#f1d9b9', 13, 14) +
    p('Pinten juntos en el taller de la Finca. Pídelo al reservar.', '#ffffff', 16, 24) +
    button('Reserva por WhatsApp', wa('Hola, quiero reservar un paquete del 11 al 14 de diciembre en Finca El Péndulo'), 'light'),
    AGAVE_DEEP, '40px 48px')

SUBJECT = 'Del 11 al 14 de diciembre: paquetes Familia y Pareja en la Finca'
PREVIEW = 'Paseo a caballo y fogata para la familia, o el penthouse con jacuzzi con 10 % de descuento. Desde $2,300 por noche.'
BODY = (
    row(label('Del 11 al 14 de diciembre') +
        f'<h1 class="h1" style="margin:0 0 20px;{SERIF}font-size:44px;line-height:1.06;color:{INK};">Dos paquetes, tú eliges</h1>\n' +
        p(HI) +
        p('Del viernes 11 al lunes 14 de diciembre tenemos dos formas de venir a la Finca: con tu familia, '
          'o en pareja en el penthouse con jacuzzi. Los precios son por noche, y reservas por WhatsApp.', mb=0),
        '#ffffff', '36px 48px 32px') +
    banner('pk-familia', 'Paquete Familia del 11 al 14 de diciembre: paseo a caballo, cabaña con literas y fogata. Desde $2,300 por noche.') +
    familia +
    banner('pk-pareja', 'Paquete Pareja del 11 al 14 de diciembre: penthouse con jacuzzi y cena romántica, 10 % de descuento. Desde $2,450 por noche.') +
    pareja +
    banner('pk-taller', 'Pinturas en el taller de arte de la Finca') + taller +
    row(p(SIGN, size=16, mb=0), '#ffffff', '36px 48px 8px') + question(LANG))

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    html = email(LANG, SUBJECT, PREVIEW, BODY, marketing=True).replace('.jpg"', f'.jpg?v={VERSION}"')
    open(os.path.join(OUT, 'paquetes.html'), 'w', encoding='utf-8').write(html)
    open(os.path.join(OUT, 'subjects.json'), 'w', encoding='utf-8').write(json.dumps({'paquetes': SUBJECT}, indent=1, ensure_ascii=False) + '\n')
    print(SUBJECT)
