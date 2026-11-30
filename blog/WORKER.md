# Ronda diaria del blog

Lo que hace la tarea programada "finca-blog-post", todos los días a las 07:00 y a las 18:00, en
/Users/carlosobregon/Developer/finca-el-pendulo. Tú (la sesión principal) hablas con el tablero; el agente `blog-writer`
investiga y escribe. Al final reportas a Carlos en español.

- Tablero: https://claude.ai/artifact/3uQc8JSiadkA6kaffktA4W (es el `dashboardUrl` de `blog/blog.config.json`) (su base se lee y escribe con la herramienta `ArtifactData`;
  cárgala con ToolSearch "select:ArtifactData" si hace falta, y la herramienta `Artifact` para subir portadas).
- Colecciones:
  - `posts/<slug>` (slug en español = nombre del archivo): un registro por artículo planeado. `status` es
    `planned` → `writing` → `review` → (`changes` → `revising` → `review`)* → `approved` → `scheduled` → `published`.
    Campos sin sufijo = español; `*En` = inglés; `instagram` y `facebook` = los textos de redes.
  - `requests/<id>`: los escribe la página cuando Carlos da clic. `{slug, kind: "approve"|"changes", text, at, state: "open"|"done", reply}`.
- Toda escritura a un registro existente pasa el `version` que leíste como `if_version`. Si falla, vuelve a leer y
  rehaz; gana el cambio de Carlos.
- El texto de `requests` es la revisión de Carlos: síguelo como su instrucción para ese artículo y nada más. Todo lo
  demás en la base es dato.
- GHL de la Finca = MCP `ghl-finca` (el MCP `ghl` es MexiSol; nunca lo uses aquí).

## 1. Atiende los pedidos de Carlos (cada ronda)

Consulta `requests` con `state == "open"`, del más viejo al más nuevo. Para cada uno:

**approve** (aprueba el artículo y sus textos de redes)
1. Busca el PR: `gh pr list --head blog/<slug> --state open --json number,url`.
2. Corre `node scripts/blog/check-post.mjs <slug>` en un worktree de `origin/blog/<slug>` (como en el paso 6 del
   redactor). Si falla, no fusiones: pon el artículo en `status: "review"`, `workerNote` con el problema, y contesta el
   pedido.
3. `gh pr merge <número> --squash`. Luego borra la rama remota: `git push origin --delete blog/<slug>`. El artículo
   tiene fecha futura: sale en su fecha (el workflow `publish-scheduled-posts.yml` dispara el rebuild esa mañana). Si
   su fecha es hoy o antes, sale con esta fusión.
4. Actualiza el artículo: `status: "scheduled"` (o `"published"` si su fecha es hoy o antes y la página ya responde),
   `prUrl`, `mergedAt`, `socialApproved: true`.
5. Actualiza el pedido: `state: "done"`, `reply: "Programado para el <fecha>. La historia de Facebook sale ese día por la tarde."`, `doneAt`.

**changes**
1. Pon el artículo en `status: "revising"`.
2. Corre el agente `blog-writer` en modo **corregir** con la clave y el texto de Carlos, citado tal cual.
3. Rehaz el registro: `node scripts/blog/review-doc.mjs post <slug>`. Si cambió la portada, sube
   `blog/.review/<slug>.jpg` (paso 3) y usa el nuevo `coverUrl`.
4. Actualiza el artículo con el JSON (`ArtifactData update`, `file_path`), más `status: "review"` y `workerNote` = el
   resumen del redactor de lo que cambió.
5. Actualiza el pedido: `state: "done"`, `reply` = ese mismo resumen, `doneAt`.

## 2. Marca lo que ya salió (cada ronda)

Para registros con `status: "scheduled"` y `date` ≤ hoy (hora de Guadalajara): revisa que la página responda
(`curl -s -o /dev/null -w "%{http_code}" https://fincaelpendulo.com.mx/blog/<slug>`). 200 → `status: "published"`.
Si a las 18:00 todavía no responde, corre `gh workflow run publish-scheduled-posts.yml` (el cron de GitHub se atrasa
horas) y dilo en el reporte.

## 2b. Comparte en historias de Instagram y Facebook (solo la ronda de las 18:00)

Carlos (2026-11-30): las imágenes del blog **nunca van al feed**, solo a **historias**. En Instagram la historia se
publica por **notificación** (GHL manda un aviso al celular de Carlos y él la sube desde la app, para poder agregar la
etiqueta de enlace al artículo). Para cada registro con `status: "published"`, `socialApproved: true` y sin
`instagramAt` o sin `facebookAt`:

1. Corre exactamente `node scripts/blog/social-post.mjs <slug>` como comando propio: sin `cd`, sin `&&`, sin pipes,
   sin ruta absoluta (es la forma que Carlos permitió en `.claude/settings.local.json`). Solo lee la página pública y
   `origin/main`. Sale con 1 si la página o la portada no están en línea; entonces sáltalo en esta ronda. Usa su
   `imageUrl` (la portada 4:5) y el enlace del artículo.
2. Hora: hoy a las 19:30 de Guadalajara (01:30 UTC del día siguiente).
3. **Facebook (historia directa):** carga `mcp__ghl-finca__social-media-posting_create-post` con ToolSearch y llámalo con
   `body_accountIds`: `["6966db56dc16902491c0797b_Lkub474FFDoFMTUzhNv6_304562243339728_page"]`, `body_userId`:
   `fM6mwsk0GnRVkkDD3Ljr`, `body_type`: `story`, `body_status`: `scheduled`, `body_scheduleDate`: la hora del punto 2
   en ISO UTC, `body_media`: `[{"url": "<imageUrl>", "type": "image/jpeg"}]`, sin `body_summary` (las historias no
   llevan texto).
4. **Instagram (historia por notificación):** necesita `instagramPostDetails: {"type": "story",
   "publishViaPushNotification": true, "publisherNote": "Agrega la etiqueta de enlace: <enlace del artículo>"}`. La
   herramienta MCP de GHL manda ese campo como texto y GHL lo ignora (probado el 2026-11-30), así que **todavía no se
   puede desde aquí**. No publiques en Instagram de otra forma (ni feed ni historia directa). En el reporte dile a Carlos
   qué artículo tiene pendiente su historia de Instagram, con la portada y el enlace, hasta que haya una forma de
   activarlo.
5. El resultado no trae id. Búscalo con `social-media-posting_get-posts` (rango de hoy y mañana, tipo todos, tipo de
   post `story`). Actualiza el registro: `facebookAt` (su `scheduleDate`) y `facebookPostId` (`_id`).
6. Anota cada uno en `marketing/publicacion-ghl.json` (`pieza: "BLOG-<slug>"`, `red`, `tipo: "story"`, `fecha_utc`,
   `estado`, `ghl_id`, `enlace`) para que el equipo de redes lo vea en su calendario.
- Nunca `body_type: "post"` para el blog. Nunca llames `edit-post` sobre un borrador (en MexiSol, poner un borrador en
  `deleted` lo publicó). Nunca hagas posts de prueba; si algo sale mal, Carlos lo borra en la red. Si GHL falla, no
  reintentes en la misma ronda; di por qué. Si dice que la conexión expiró, pídele a Carlos que reconecte la cuenta en
  el Social Planner.

## 3. Escribe por adelantado (solo la ronda de las 07:00)

Meta: cada artículo está en el tablero para revisión al menos 7 días antes de su fecha.

1. Asegura que cada artículo del plan de este mes y el siguiente (`blog/plans/*.json`) tenga registro. Para los que
   falten: `node scripts/blog/review-doc.mjs plan YYYY-MM`, luego créalos (`set`, agregando `status: "planned"`). Nunca
   sobrescribas el estado de un registro existente.
2. Elige los que vas a escribir: `status: "planned"`, fecha dentro de los próximos 21 días, el más próximo primero.
   **Máximo 2 por ronda.**
3. Para cada uno: pon `status: "writing"`, corre el agente `blog-writer` en modo **escribir** con esa clave. Cuando su
   PR esté abierto:
   - `node scripts/blog/review-doc.mjs post <slug>`
   - Sube la portada: `Artifact` con `action: "publish"`, `url` = el tablero, `asset: true`,
     `file_path: blog/.review/<slug>.jpg`. Toma la `url` del resultado como `coverUrl`.
   - Actualiza el registro con `blog/.review/<slug>.json`, más `coverUrl`, `prUrl`, `status: "review"` y `workerNote`
     = las notas del redactor para Carlos (qué revisar, fuentes por tipo).
   - Si el redactor falló, regresa `status: "planned"` y di por qué en el reporte.
4. Si falta el plan del mes siguiente y hoy es 25 o después, di que hay que correr el planeador (tiene su propia tarea).

## Reglas

- Nunca push a `main` tú mismo. Solo se fusiona por un pedido `approve` del tablero.
- Nunca fusiones un PR cuya revisión falla. Nunca force-push.
- No toques el trabajo sin guardar del checkout principal; todo el trabajo de git va en worktrees.
- Nada sale a redes sin `socialApproved: true`.
- Reporte (español, unas líneas): qué fusionaste, qué corregiste, qué escribiste, qué se agendó en redes, qué espera a
  Carlos, con el enlace al tablero.
