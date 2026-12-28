# Newsletter for volunteers only: openings in January and February 2027 (asked by Carlos 2026-12-28, "muy visual y sencillo").
# One email in Spanish and English: about a third of the registered volunteers only list English.
# Terms (one month minimum, 5 hours a day, $2,000 MXN fee, lodging and 3 meals) come from src/views/Voluntariado.astro.
# Images come from voluntarios-images.mjs.
# Run: python3 worker/emails/voluntarios.py   → worker/emails/voluntarios/voluntarios.html + subjects.json
import json, os, sys, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from build import GROUND, IMG, INK, LINE, MUTED, SERIF, WA, email, row

OUT = os.path.join(HERE, 'voluntarios')
VERSION = 1  # bump when images change, so Gmail's image proxy and the CDN fetch them again
APPLY = WA + '?text=' + urllib.parse.quote('Hola, me interesa el voluntariado en la Finca en enero o febrero')

def full(name, alt):
    return (f'<tr><td style="padding:0;"><a href="{APPLY}"><img src="{IMG}{name}.jpg" width="600" alt="{alt}" '
            f'style="width:100%;max-width:600px;height:auto;"></a></td></tr>\n')

def fact(value, es, en):
    return (f'<td width="33%" align="center" valign="top" style="padding:22px 4px;">'
            f'<p style="margin:0 0 6px;{SERIF}font-size:32px;line-height:1;color:{GROUND};">{value}</p>'
            f'<p style="margin:0;font-size:14px;line-height:1.45;color:{INK};">{es}<br><span style="color:{MUTED};">{en}</span></p></td>')

message = row(
    f'<h2 class="h2" style="margin:0 0 14px;{SERIF}font-size:44px;line-height:1.04;letter-spacing:-0.01em;color:{INK};text-align:center;">Enero y febrero</h2>\n'
    f'<p style="margin:0 0 6px;font-size:18px;line-height:1.55;color:{INK};text-align:center;">Tenemos vacantes para voluntarios. Escríbenos por WhatsApp.</p>\n'
    f'<p style="margin:0 0 28px;font-size:16px;line-height:1.55;color:{MUTED};text-align:center;">We have volunteer openings for January and February. Message us on WhatsApp.</p>\n'
    f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="background:{GROUND};">'
    f'<a href="{APPLY}" style="display:block;padding:21px 16px;font-size:18px;color:#ffffff;text-decoration:none;">Escríbenos por WhatsApp</a></td></tr></table>\n',
    '#ffffff', '44px 48px 44px')

terms = row(
    f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed;border-top:1px solid {LINE};border-bottom:1px solid {LINE};"><tr>'
    + fact('1 mes', 'mínimo', 'minimum') + fact('5 horas', 'al día,<br>6 días a la semana', 'a day, 6 days a week') + fact('$2,000', 'MXN por mes<br>o fracción', 'MXN per month or part') + '</tr></table>\n'
    f'<p style="margin:22px 0 0;font-size:16px;line-height:1.55;color:{INK};text-align:center;">Incluye hospedaje y 3 comidas al día.<br>'
    f'<span style="color:{MUTED};">Includes lodging and 3 meals a day.</span></p>\n',
    '#ffffff', '40px 32px 48px')

SUBJECT = 'Hay lugar para voluntarios en enero y febrero'
PREVIEW = 'Volunteer openings for January and February. Escríbenos por WhatsApp.'
BODY = (full('vo-hero', 'Hay lugar para ti en la Finca. Voluntarios reunidos frente a la casa') + message +
        full('vo-mosaico', 'La vida en la Finca: el jardín de lavanda, una tarde con ukulele y el burro') + terms)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    html = email('es', SUBJECT, PREVIEW, BODY, marketing=True).replace('.jpg"', f'.jpg?v={VERSION}"')
    open(os.path.join(OUT, 'voluntarios.html'), 'w', encoding='utf-8').write(html)
    open(os.path.join(OUT, 'subjects.json'), 'w', encoding='utf-8').write(json.dumps({'voluntarios': SUBJECT}, indent=1, ensure_ascii=False) + '\n')
    print(SUBJECT)
