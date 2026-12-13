import json, re, subprocess, html, pathlib

ROOT = pathlib.Path('/Users/manavtyagi/Documents/Manav Folder/Projects/PulseCare')
out = subprocess.run(
    ['node', '-e', "global.window={}; require('./js/data.js'); console.log(JSON.stringify(window.PULSECARE_DATA))"],
    cwd=ROOT, capture_output=True, text=True, check=True)
DATA = json.loads(out.stdout)

index_html = (ROOT / 'index.html').read_text()
s0 = index_html.index('<svg width="0" height="0"')
s1 = index_html.index('</svg>', s0) + len('</svg>')
SPRITE = index_html[s0:s1]
FAVICON = re.search(r'<link rel="icon"[^>]*>', index_html).group(0)

def esc(x): return html.escape(str(x), quote=True)
def inr(n):
    s = str(int(n))
    if len(s) <= 3:
        return '₹' + s
    head, tail = s[:-3], s[-3:]
    parts = []
    while len(head) > 2:
        parts.append(head[-2:]); head = head[:-2]
    parts.append(head)
    return '₹' + ','.join(reversed(parts)) + ',' + tail
def off(item): return round((1 - item['price'] / item['mrp']) * 100)
def min_price(g): return min(t['price'] for t in g['tests'])
def fastest(groups):
    hrs = []
    for g in groups:
        for t in g['tests']:
            m = re.search(r'(\d+)\s*hrs', t['time'])
            if m: hrs.append(int(m.group(1)))
    return min(hrs) if hrs else 2

FONTS = '''  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=Hanken+Grotesk:wght@700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">'''

def header(p, active=''):
    def navcls(key):
        return ' is-active' if active == key else ''
    def cur(key):
        return ' aria-current="page"' if active == key else ''
    return f'''  <header class="site-header" id="site-header">
    <div class="container header-inner">
      <a class="brand" href="{p}index.html" aria-label="PulseCare home">
        <span class="brand-mark" aria-hidden="true"><svg class="icon"><use href="#i-pulse"/></svg></span>
        <span class="brand-word"><span class="brand-name-pulse">Pulse</span><span class="brand-name-care">Care</span></span>
      </a>
      <nav class="main-nav" aria-label="Primary">
        <a class="nav-link{navcls('home')}" href="{p}index.html"{cur('home')}>Home</a>
        <a class="nav-link{navcls('about')}" href="{p}about.html"{cur('about')}>About Us</a>
        <a class="nav-link{navcls('pathology')}" href="{p}pathology.html"{cur('pathology')}>Pathology Tests</a>
        <a class="nav-link{navcls('radiology')}" href="{p}radiology.html"{cur('radiology')}>Radiology Tests</a>
        <a class="nav-link" href="{p}packages.html">Health Packages</a>
      </nav>
      <div class="header-actions">
        <a class="icon-btn" href="{p}index.html?basket=1" aria-label="Open booking basket">
          <svg class="icon" aria-hidden="true"><use href="#i-basket"/></svg>
          <span class="basket-count mono" data-basket-count hidden>0</span>
        </a>
        <span class="header-divider" aria-hidden="true"></span>
        <a class="header-login" id="header-login" href="{p}login.html">Login</a>
        <a class="btn btn-sm header-cta" href="tel:+919876543210" aria-label="Call PulseCare at +91 98765 43210 (placeholder number)"><svg class="icon" aria-hidden="true"><use href="#i-phone"/></svg> <span class="cta-full mono">+91 98765 43210</span><span class="cta-short">Call</span></a>
        <button class="icon-btn menu-btn" id="menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav">
          <svg class="icon" aria-hidden="true"><use href="#i-menu"/></svg>
        </button>
      </div>
    </div>
    <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile" hidden>
      <a href="{p}index.html">Home</a>
      <a href="{p}about.html">About Us</a>
      <a href="{p}pathology.html">Pathology Tests</a>
      <a href="{p}radiology.html">Radiology Tests</a>
      <a href="{p}packages.html">Health Packages</a>
      <a href="{p}index.html#steps">How it works</a>
      <a href="{p}index.html#stories">Patient stories</a>
      <a href="{p}index.html#blogs">Blogs</a>
      <a href="{p}index.html#cities">Tests by city</a>
      <a href="{p}index.html#faq">FAQs</a>
      <a href="{p}login.html" id="mobile-login">Login</a>
    </nav>
  </header>'''

def footer(p):
    return f'''  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="{p}index.html#top" aria-label="PulseCare home">
            <span class="brand-mark" aria-hidden="true"><svg class="icon"><use href="#i-pulse"/></svg></span>
            <span class="brand-word">Pulse<span class="brand-name-care">Care</span></span>
          </a>
          <p>From booking to reports, we're here to support your journey to a healthier you. Our network of accredited labs and imaging centres has years of experience and expertise.</p>
          <form class="footer-newsletter" id="newsletter-form" novalidate>
            <label class="visually-hidden" for="newsletter-email">Email address for health reminders</label>
            <div class="footer-newsletter-field">
              <input class="input" id="newsletter-email" name="email" type="email" autocomplete="email" placeholder="Your Email Address" aria-describedby="newsletter-note newsletter-error">
              <button class="btn footer-newsletter-btn" type="submit" aria-label="Subscribe"><svg class="icon" aria-hidden="true"><use href="#i-bell"/></svg></button>
            </div>
            <p class="footer-newsletter-note" id="newsletter-note">Health reminders, without the noise. No spam.</p>
            <p class="field-error" id="newsletter-error" role="alert" hidden></p>
          </form>
        </div>
        <nav aria-label="Useful links">
          <h3>Useful Links</h3>
          <ul>
            <li><a href="{p}index.html#top">Home</a></li>
            <li><a href="{p}about.html">About Us</a></li>
            <li><a href="{p}pathology.html">Pathology Tests</a></li>
            <li><a href="{p}radiology.html">Radiology Tests</a></li>
            <li><a href="{p}packages.html">Health Packages</a></li>
            <li><a href="{p}index.html#membership">Gold Membership</a></li>
            <li><a href="{p}index.html#blogs">Blogs</a></li>
            <li><a href="{p}index.html#faq">FAQs</a></li>
          </ul>
        </nav>
        <nav aria-label="Our services">
          <h3>Our Services</h3>
          <ul>
            <li><a href="{p}pathology.html">Pathology Tests at Home</a></li>
            <li><a href="{p}radiology.html">MRI and CT Radiology</a></li>
            <li><a href="{p}packages.html">Full-Body Checkups</a></li>
            <li><a href="{p}index.html#steps">How Booking Works</a></li>
            <li><a href="{p}index.html#cities">Centres by City</a></li>
          </ul>
        </nav>
        <div class="footer-hours">
          <h3>Opening Hours</h3>
          <ul>
            <li><span>Mon – Fri</span><span class="mono">8:00 AM – 10:00 PM</span></li>
            <li><span>Saturday</span><span class="mono">8:00 AM – 10:00 PM</span></li>
            <li><span>Sunday</span><span class="mono">9:00 AM – 6:00 PM</span></li>
            <li><span>Holidays</span><span class="mono">Reports online</span></li>
          </ul>
        </div>
      </div>
      <div class="footer-band">
        <div class="footer-band-item">
          <svg class="icon" aria-hidden="true"><use href="#i-pin"/></svg>
          <div>
            <span class="footer-band-label">Medical Address</span>
            <span class="footer-band-value">2nd Floor, Tower B, Golf Course Road, Gurugram 122002</span>
          </div>
        </div>
        <div class="footer-band-item">
          <svg class="icon" aria-hidden="true"><use href="#i-mail"/></svg>
          <div>
            <span class="footer-band-label">Email Address</span>
            <a class="footer-band-value" href="mailto:care@pulsecare.example">care@pulsecare.example</a>
          </div>
        </div>
        <div class="footer-band-item">
          <svg class="icon" aria-hidden="true"><use href="#i-phone"/></svg>
          <div>
            <span class="footer-band-label">Call Us <span class="footer-band-tag mono">(placeholder)</span></span>
            <a class="footer-band-value" href="tel:+919876543210">+91 98765 43210</a>
          </div>
        </div>
      </div>
      <div class="footer-bar">
        <p class="footer-copy">© 2026 PulseCare. All rights reserved.</p>
        <p class="footer-demo">Design recreation demo — prices, people, phone numbers and centre counts are placeholders. Replace with verified content before production.</p>
        <div class="footer-legal"><a href="{p}index.html#top">Privacy</a><a href="{p}index.html#top">Terms</a><a href="{p}index.html#faq">FAQs</a></div>
        <div class="footer-bar-right">
          <div class="footer-social">
            <a href="{p}index.html#top" aria-label="PulseCare on Instagram (demo link)"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor"/></svg></a>
            <a href="{p}index.html#top" aria-label="PulseCare on X (demo link)"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 4l16 16M20 4 4 20"/></svg></a>
            <a href="{p}index.html#top" aria-label="PulseCare on LinkedIn (demo link)"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5M12 13.2c0-1.2 1-2.2 2.2-2.2S16 12 16 13.2V16"/></svg></a>
            <a href="{p}index.html#top" aria-label="PulseCare on YouTube (demo link)"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10.5 9.5 4.5 2.5-4.5 2.5z" fill="currentColor" stroke="none"/></svg></a>
          </div>
          <a class="to-top" href="{p}index.html#top" aria-label="Back to top"><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
        </div>
      </div>
    </div>
  </footer>'''

def crumbs(items):
    lis = []
    for label, href in items:
        if href:
            lis.append(f'<li><a href="{href}">{esc(label)}</a></li>')
        else:
            lis.append(f'<li><span aria-current="page">{esc(label)}</span></li>')
    return ('<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>' + ''.join(lis) + '</ol></nav>')

def _index_header_html():
    s = index_html.index('<header class="site-header"')
    e = index_html.index('</header>', s) + len('</header>')
    return index_html[s:e]

INDEX_HEADER = _index_header_html()

def _index_app_section_html():
    s = index_html.index('<section class="container" aria-labelledby="app-title">')
    e = index_html.index('</section>', s) + len('</section>')
    return index_html[s:e]

APP_SECTION = _index_app_section_html()

PRELOADER_HTML = '''  <div class="preloader" id="preloader" role="status" aria-label="Loading PulseCare">
    <div class="preloader-inner">
      <svg class="preloader-heart" viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <clipPath id="preloader-heart-clip"><path d="M12 20.5S3.5 15.4 3.5 9.6A4.6 4.6 0 0 1 8.1 5c1.7 0 3.1.9 3.9 2.2A4.6 4.6 0 0 1 15.9 5a4.6 4.6 0 0 1 4.6 4.6c0 5.8-8.5 10.9-8.5 10.9z"/></clipPath>
          <linearGradient id="preloader-fill-grad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stop-color="#0B3D91"/>
            <stop offset="1" stop-color="#3BA7F2"/>
          </linearGradient>
        </defs>
        <g clip-path="url(#preloader-heart-clip)">
          <rect class="preloader-heart-fill" x="0" y="24" width="24" height="22" fill="url(#preloader-fill-grad)"/>
        </g>
        <path d="M12 20.5S3.5 15.4 3.5 9.6A4.6 4.6 0 0 1 8.1 5c1.7 0 3.1.9 3.9 2.2A4.6 4.6 0 0 1 15.9 5a4.6 4.6 0 0 1 4.6 4.6c0 5.8-8.5 10.9-8.5 10.9z" fill="none" stroke="#0B3D91" stroke-width="1.6" stroke-linejoin="round"/>
        <path class="preloader-pulse-line" d="M5 12h3.5L10.5 8l2 6 1.5-2H19" fill="none" stroke="#7FE7D6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <p class="preloader-brand">Pulse<span>Care</span></p>
      <div class="preloader-bar" aria-hidden="true"><span></span></div>
      <p class="preloader-text">Loading your reports</p>
      <a class="preloader-call" href="tel:+919876543210" aria-label="Call PulseCare at +91 98765 43210 (placeholder number)"><svg class="icon" aria-hidden="true"><use href="#i-phone"/></svg> +91 98765 43210 <small>(placeholder)</small></a>
    </div>
  </div>
  <noscript><style>.preloader{display:none!important}</style></noscript>'''


def header(p, active=''):
    """Full homepage navbar (mega menus included), hrefs re-based to this
    page's depth; basket button becomes a link to the homepage drawer."""
    h = INDEX_HEADER.replace(' is-active', '').replace(' aria-current="location"', '')
    h = re.sub(r'href="#([^"]+)"', rf'href="{p}index.html#\1"', h)
    h = re.sub(r'href="[^"]*index\.html#(i-[^"]+)"', r'href="#\1"', h)  # keep SVG <use> icon refs local
    h = re.sub(r'href="(about|pathology|radiology|login|packages)\.html"', rf'href="{p}\1.html"', h)
    h = h.replace('href="pathology/', f'href="{p}pathology/').replace('href="radiology/', f'href="{p}radiology/')
    basket_anchor = (f'<a class="icon-btn" href="{p}index.html?basket=1" aria-label="Open booking basket">'
                     f'<svg class="icon" aria-hidden="true"><use href="#i-basket"/></svg>'
                     f'<span class="basket-count mono" data-basket-count hidden>0</span></a>')
    h = re.sub(r'<button class="icon-btn" id="basket-btn".*?</button>', basket_anchor, h, flags=re.S)
    if active == 'about':
        h = h.replace(f'class="nav-link" href="{p}about.html" data-nav="about"',
                      f'class="nav-link is-active" href="{p}about.html" data-nav="about" aria-current="page"')
    if active == 'pathology':
        h = h.replace('class="nav-link nav-mega-btn" id="pathology-menu-btn"',
                      'class="nav-link nav-mega-btn is-active" id="pathology-menu-btn" aria-current="page"')
    if active == 'radiology':
        h = h.replace('class="nav-link nav-mega-btn" id="radiology-menu-btn"',
                      'class="nav-link nav-mega-btn is-active" id="radiology-menu-btn" aria-current="page"')
    if active == 'packages':
        h = h.replace(f'class="nav-link" href="{p}packages.html" data-nav="packages"',
                      f'class="nav-link is-active" href="{p}packages.html" data-nav="packages" aria-current="page"')
    return h

LIGHT_WORDS = ['Pathology Tests', 'Radiology Tests', 'Health Packages', 'Home Collection', 'Same-Day Reports', 'NABL Labs']
DARK_WORDS = ['Trusted Partners', 'Transparent Prices', 'Free Rescheduling', 'Reports Explained', '120+ Centres', 'Care Coordinators']

def marquee_block(theme, direction, words):
    icon = '<svg class="icon marquee-icon"><use href="#i-stethoscope"/></svg>'
    items = '\n'.join(f'            <span class="marquee-item">{w}</span>{icon}' for w in words)
    return (f'    <div class="marquee marquee-{theme}" aria-hidden="true">\n'
            f'      <div class="marquee-viewport">\n'
            f'        <div class="marquee-track marquee-{direction}">\n'
            f'          <div class="marquee-group">\n{items}\n          </div>\n'
            f'          <div class="marquee-group">\n{items}\n          </div>\n'
            f'        </div>\n      </div>\n    </div>')

def insert_strips(body):
    """Insert the alternating marquee strips after every 2nd </section>
    (exactly 1 section -> one light strip after it), like the homepage."""
    ends = [m.end() for m in re.finditer(r'</section>', body)]
    if not ends:
        return body
    if len(ends) == 1:
        points = [(ends[0], 'light', 'ltr', LIGHT_WORDS)]
    else:
        points = []
        themes = [('light', 'ltr', LIGHT_WORDS), ('dark', 'rtl', DARK_WORDS)]
        for i, end in enumerate(ends):
            if (i + 1) % 2 == 0:
                theme, direction, words = themes[(len(points)) % 2]
                points.append((end, theme, direction, words))
    for end, theme, direction, words in reversed(points):
        body = body[:end] + '\n' + marquee_block(theme, direction, words) + '\n' + body[end:]
    return body

def page(prefix, title, desc, active, body, extra_head=''):
    body = insert_strips(body) + '\n\n' + APP_SECTION
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}">
  <meta name="robots" content="index, follow">
  {FAVICON}
{FONTS}
  <link rel="stylesheet" href="{prefix}css/tokens.css">
  <link rel="stylesheet" href="{prefix}css/base.css">
  <link rel="stylesheet" href="{prefix}css/app.css">
  <link rel="stylesheet" href="{prefix}css/category.css">
  <link rel="stylesheet" href="{prefix}css/preloader.css">
  <script>document.documentElement.classList.add('js');</script>
{extra_head}</head>
<body>
  {PRELOADER_HTML}
  <a class="skip-link" href="#main">Skip to content</a>
  {SPRITE}
{header(prefix, active)}
  <main id="main">
{body}
  </main>
{footer(prefix)}
  <div class="toast" id="toast" role="status" aria-live="polite" hidden></div>
  <script src="{prefix}js/data.js"></script>
  <script src="{prefix}js/category.js"></script>
  <script src="{prefix}js/nav.js"></script>
  <script src="{prefix}js/preloader.js"></script>
</body>
</html>
'''

def add_btn(t):
    return (f'<button class="btn btn-ghost add-btn add-btn-row" type="button" data-add="{esc(t["id"])}" aria-pressed="false">'
            f'<span class="add-state-icon"><svg class="icon" aria-hidden="true"><use href="#i-basket"/></svg></span>'
            f'<span data-add-label>Add to basket</span></button>')

def subtest_row(t, href):
    tag = f'<span class="test-tag mono">{esc(t["tag"])}</span>' if t.get('tag') else ''
    return f'''        <div class="subtest-row">
          <div class="subtest-body">
            <p class="test-code-row"><span class="test-code mono">{esc(t['code'])}</span>{tag}</p>
            <h4 class="subtest-name"><a href="{href}">{esc(t['name'])}</a></h4>
            <p class="subtest-desc">{esc(t['desc'])}</p>
            <p class="test-meta mono">{esc(t['sample'])} · {esc(t['time'])}</p>
          </div>
          <div class="subtest-buy">
            <p class="price-row"><span class="price">{inr(t['price'])}</span><span class="price-mrp">{inr(t['mrp'])}</span><span class="price-off">{off(t)}% off</span></p>
            {add_btn(t)}
          </div>
        </div>'''

def family_card(g, kind, prefix, href):
    alt = f"{g['name']} imaging at a PulseCare partner centre" if kind == 'radiology' else f"{g['name']} sample processing at a PulseCare partner laboratory"
    tag = f'<span class="test-tag mono">{esc(g["tag"])}</span>' if g.get('tag') else ''
    n = len(g['tests'])
    hours = []
    for t in g['tests']:
        m = re.search(r'(\d+)\s*hrs', t.get('time', ''))
        if m: hours.append(int(m.group(1)))
    report_range = f"Reports in {min(hours)}–{max(hours)} hrs" if hours and min(hours) != max(hours) else (f"Reports in {hours[0]} hrs" if hours else g['meta'])
    meta_icon = 'i-scan' if kind == 'radiology' else 'i-drop'
    return f'''      <article class="family-card">
        <a class="family-card-media" href="{href}"><img src="{esc(g['img'])}" alt="{esc(alt)}" width="800" height="600" loading="lazy" decoding="async"><span class="family-card-count mono">{n} test{"s" if n != 1 else ""}</span></a>
        <div class="family-card-body">
          <p class="test-code-row"><span class="test-code mono">{esc(g['code'])}</span>{tag}</p>
          <h3 class="family-card-name"><a href="{href}">{esc(g['name'])}</a></h3>
          <p class="family-card-desc">{esc(g['desc'])}</p>
          <div class="family-card-chips">
            <span class="family-card-chip"><svg class="icon" aria-hidden="true"><use href="#{meta_icon}"/></svg> {esc(g['meta'])}</span>
            <span class="family-card-chip"><svg class="icon" aria-hidden="true"><use href="#i-clock"/></svg> {esc(report_range)}</span>
          </div>
          <div class="family-card-foot">
            <span class="family-card-from">from <strong>{inr(min_price(g))}</strong></span>
            <a class="family-card-link" href="{href}">View tests <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
          </div>
        </div>
      </article>'''

CATS = {
  'pathology': dict(groups=DATA['pathologyGroups'], label='Pathology Tests', eyebrow='01 — Pathology tests',
    desc='Laboratory tests on blood, urine and other samples, collected at your home or at a partner centre.',
    kind_name='Pathology test', sample_note='Blood or urine sample · Home collection'),
  'radiology': dict(groups=DATA['radiologyGroups'], label='Radiology Tests', eyebrow='02 — Radiology tests',
    desc='MRI, CT, ultrasound and more at partner centres near you, read by radiologists and delivered to your phone.',
    kind_name='Radiology test', sample_note='Imaging · Centre visit'),
}

written = []
def write(rel, content):
    path = ROOT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content)
    written.append(rel)

# ---------- Category hubs ----------
for key, cat in CATS.items():
    p = ''
    groups = cat['groups']
    total_tests = sum(len(g['tests']) for g in groups)
    lowest = min(min_price(g) for g in groups)
    cards = '\n'.join(family_card(g, key, p, f'{key}/{g["id"]}.html') for g in groups)
    chips = '\n'.join(
        f'        <a class="hub-chip" href="{key}/{g["id"]}.html"><span class="mono">{esc(g["code"])}</span> {esc(g["name"])}</a>'
        for g in groups)
    popular = [(g, t) for g in groups for t in g['tests'] if t.get('tag') == 'Popular']
    popular_cards = '\n'.join(
        f'''          <article class="hub-pop-card">
            <img class="hub-pop-img" src="{esc(g['img'])}" alt="" width="800" height="600" loading="lazy" decoding="async">
            <div class="hub-pop-body">
              <p class="test-code-row"><span class="test-code mono">{esc(t['code'])}</span><span class="test-tag mono">Popular</span></p>
              <h4><a href="{key}/{g['id']}/{t['id']}.html">{esc(t['name'])}</a></h4>
              <p class="hub-pop-meta mono">{esc(t['sample'])} · {esc(t['time'])}</p>
              <div class="hub-pop-foot"><strong class="mono">{inr(t['price'])}</strong>{add_btn(t)}</div>
            </div>
          </article>''' for g, t in popular)
    index_groups = ''
    for g in groups:
        rows = []
        for t in g['tests']:
            search_blob = esc((t['name'] + ' ' + t['code'] + ' ' + g['name']).lower())
            tag = f'<span class="test-tag mono">{esc(t["tag"])}</span>' if t.get('tag') else ''
            rows.append(
                f'          <div class="test-index-row" data-search="{search_blob}">'
                f'<div class="test-index-main">'
                f'<p class="test-code-row"><span class="test-code mono">{esc(t["code"])}</span>{tag}</p>'
                f'<h4 class="test-index-name"><a href="{key}/{g["id"]}/{t["id"]}.html">{esc(t["name"])}</a></h4>'
                f'<p class="test-index-desc">{esc(t["desc"])}</p>'
                f'<p class="test-index-meta mono">{esc(t["sample"])} · {esc(t["time"])}</p>'
                f'</div>'
                f'<div class="test-index-buy">'
                f'<p class="price-row"><span class="price">{inr(t["price"])}</span><span class="price-mrp">{inr(t["mrp"])}</span><span class="price-off">{off(t)}% off</span></p>'
                f'{add_btn(t)}</div>'
                f'</div>')
        fam_hours = []
        for t in g['tests']:
            m = re.search(r'(\d+)\s*hrs', t.get('time', ''))
            if m: fam_hours.append(int(m.group(1)))
        fam_range = f"Reports in {min(fam_hours)}–{max(fam_hours)} hrs" if fam_hours and min(fam_hours) != max(fam_hours) else (f"Reports in {fam_hours[0]} hrs" if fam_hours else g['meta'])
        index_groups += f'''      <div class="test-index-group" data-index-group>
        <div class="test-index-head">
          <a href="{key}/{g["id"]}.html" tabindex="-1" aria-hidden="true"><img class="test-index-thumb" src="{esc(g['img'])}" alt="" width="800" height="600" loading="lazy" decoding="async"></a>
          <div class="test-index-head-main">
            <h3 id="idx-{key}-{g["id"]}-title"><a href="{key}/{g["id"]}.html">{esc(g['name'])}</a></h3>
            <span class="mono">{len(g['tests'])} tests · from {inr(min_price(g))} · {esc(fam_range)}</span>
          </div>
          <a class="btn btn-ghost btn-sm test-index-view" href="{key}/{g["id"]}.html">View family <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
          <button class="test-index-toggle" type="button" data-index-toggle aria-expanded="true" aria-controls="idx-{key}-{g["id"]}-panel"><span data-index-toggle-label>Hide tests</span><svg class="icon" aria-hidden="true"><use href="#i-chevron"/></svg></button>
        </div>
        <div class="test-index-panel" id="idx-{key}-{g["id"]}-panel" role="region" aria-labelledby="idx-{key}-{g["id"]}-title">
{chr(10).join(rows)}
        </div>
      </div>
'''
    other_key = 'radiology' if key == 'pathology' else 'pathology'
    other = CATS[other_key]
    other_total = sum(len(g['tests']) for g in other['groups'])
    hero_main = next((g for g in groups if g['id'] == 'mri'), groups[0]) if key == 'radiology' else groups[0]
    hero_sub = groups[0] if hero_main['id'] == 'mri' else groups[1]
    search_hint = 'MRI, CT scan, ultrasound' if key == 'radiology' else 'thyroid, vitamin D, CBC'
    body = f'''    <section class="hub-hero-section" aria-labelledby="page-title">
      <div class="container">
        {crumbs([('Home', 'index.html'), (cat['label'], None)])}
        <div class="hub-hero-panel">
          <div class="hub-hero-copy">
            <span class="hub-eyebrow mono">{cat['eyebrow']}</span>
            <h1 class="page-title" id="page-title">{cat['label']}</h1>
            <p class="hub-hero-desc">{cat['desc']}</p>
            <form class="hub-search" id="hub-search-form" role="search">
              <label class="visually-hidden" for="hub-search">Search {cat['label'].lower()}</label>
              <svg class="icon hub-search-icon" aria-hidden="true"><use href="#i-search"/></svg>
              <input class="hub-search-input" id="hub-search" type="search" placeholder="Search {total_tests} tests — try {search_hint}…" autocomplete="off">
              <button class="btn btn-sm" type="submit">Search</button>
            </form>
            <p class="hub-search-count mono" id="hub-count">{total_tests} tests · {len(groups)} families · from {inr(lowest)}</p>
            <div class="hub-hero-actions">
              <a class="btn btn-light" href="#families">Browse families <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
              <a class="btn hub-btn-ghost" href="packages.html">Health packages</a>
            </div>
            <ul class="hub-stats">
              <li><strong>{len(groups)}</strong><span>Families</span></li>
              <li><strong>{total_tests}</strong><span>Bookable tests</span></li>
              <li><strong>{inr(lowest)}</strong><span>Lowest price</span></li>
              <li><strong>{fastest(groups)} hrs</strong><span>Fastest reports</span></li>
            </ul>
          </div>
          <div class="hub-hero-media">
            <img class="hub-hero-img-main" src="{esc(hero_main['img'])}" alt="{esc(hero_main['name'])} at a PulseCare partner centre" width="800" height="600" fetchpriority="high">
            <img class="hub-hero-img-sub" src="{esc(hero_sub['img'])}" alt="" aria-hidden="true" width="800" height="600" loading="lazy" decoding="async">
            <div class="hub-hero-card">
              <span class="mono">From {inr(lowest)}</span>
              <strong>{total_tests} tests</strong>
              <small>{esc(cat['sample_note'])}</small>
            </div>
          </div>
        </div>
        <nav class="hub-chips" aria-label="{esc(cat['label'])} families">
{chips}
        </nav>
      </div>
    </section>
    <section class="section" id="families" style="padding-top:0" aria-labelledby="families-title">
      <div class="container">
        <div class="section-head">
          <span class="section-index mono">Test families</span>
          <h2 id="families-title">Choose a test family</h2>
          <p class="section-desc">Each family opens its bookable tests with prices, sample types and report times.</p>
        </div>
        <div class="family-grid">
{cards}
        </div>
        <div class="hub-popular-head">
          <h3>Popular right now</h3>
          <span class="mono">Most-booked {cat['label'].lower()}</span>
        </div>
        <div class="hub-popular">
{popular_cards}
        </div>
      </div>
    </section>
    <section class="section section-alt" id="all-tests" aria-labelledby="alltests-title">
      <div class="container">
        <div class="section-head">
          <span class="section-index mono">All tests</span>
          <h2 id="alltests-title">Every {cat['label'].lower()} test</h2>
          <p class="section-desc">All {total_tests} tests across {len(groups)} families. Open any test for full details, or add it straight to your basket.</p>
        </div>
        <div class="bk-alert bk-alert-warn" id="hub-empty" role="alert" hidden>
          <strong>No tests match your search.</strong> Try a test name or code like “TSH” or “PC-P-004”.
          <button class="text-btn" type="button" id="hub-clear" style="margin-inline-start:var(--space-2)">Clear search</button>
        </div>
{index_groups}      </div>
    </section>
    <section class="container" aria-labelledby="more-title" style="padding-bottom:var(--space-16)">
      <div class="page-cta">
        <div>
          <h2 id="more-title">Looking for {other['label'].lower()}?</h2>
          <p>{other_total} imaging tests across {len(other['groups'])} families at AERB-approved partner centres.</p>
          <a class="btn btn-light" href="{other_key}.html">Browse {other['label']} <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
        </div>
        <div>
          <h2>Prefer one bundled checkup?</h2>
          <p>Full-body packages cover blood, urine, thyroid, vitamins and organ function in a single home visit.</p>
          <a class="btn btn-light" href="packages.html">See health packages <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
        </div>
      </div>
    </section>'''
    write(f'{key}.html', page(p, f"{cat['label']} — PulseCare", f"{cat['desc']} {total_tests} bookable tests in {len(groups)} families with transparent prices.", key, body))

# ---------- Family pages + sub-test pages ----------
for key, cat in CATS.items():
    groups = cat['groups']
    for g in groups:
        p = '../'
        rows = '\n'.join(subtest_row(t, f'{g["id"]}/{t["id"]}.html') for t in g['tests'])
        others = [x for x in groups if x['id'] != g['id']][:4]
        related = '\n'.join(family_card(x, key, p, f'{x["id"]}.html') for x in others)
        alt = f"{g['name']} imaging at a PulseCare partner centre" if key == 'radiology' else f"{g['name']} sample processing at a PulseCare partner laboratory"
        tag = f'<span class="test-tag mono">{esc(g["tag"])}</span>' if g.get('tag') else ''
        body = f'''    <section class="page-hero" aria-labelledby="page-title">
      <div class="container">
        {crumbs([('Home', p+'index.html'), (cat['label'], p+key+'.html'), (g['name'], None)])}
        <div class="detail-grid" style="margin-top:0">
          <div>
            <p class="test-code-row"><span class="test-code mono">{esc(g['code'])}</span>{tag}</p>
            <h1 class="page-title" id="page-title">{esc(g['name'])}</h1>
            <p class="page-desc">{esc(g['desc'])}</p>
            <ul class="detail-facts">
              <li><span>Tests in this family</span><strong class="mono">{len(g['tests'])}</strong></li>
              <li><span>Sample / visit</span><strong>{esc(g['meta'])}</strong></li>
              <li><span>Prices from</span><strong class="mono">{inr(min_price(g))}</strong></li>
              <li><span>Category</span><strong><a href="{p}{key}.html">{cat['label']}</a></strong></li>
            </ul>
          </div>
          <div class="detail-media"><img src="{esc(g['img'])}" alt="{esc(alt)}" width="800" height="600" fetchpriority="high"></div>
        </div>
      </div>
    </section>
    <section class="section" style="padding-top:0" aria-labelledby="tests-title">
      <div class="container">
        <div class="section-head">
          <span class="section-index mono">{esc(g['code'])}</span>
          <h2 id="tests-title">Tests in {esc(g['name'])}</h2>
          <p class="section-desc">Open any test for full details, or add it straight to your basket. Prices include centre fees where they apply.</p>
        </div>
        <div class="subtest-list">
{rows}
        </div>
      </div>
    </section>
    <section class="section section-alt" aria-labelledby="related-title">
      <div class="container">
        <div class="section-head">
          <span class="section-index mono">Related families</span>
          <h2 id="related-title">More {cat['label'].lower()}</h2>
        </div>
        <div class="family-grid">
{related}
        </div>
        <p style="margin-top:var(--space-8)"><a class="btn btn-ghost" href="{p}{key}.html"><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg> All {cat['label'].lower()}</a></p>
      </div>
    </section>'''
        write(f'{key}/{g["id"]}.html', page(p, f"{g['name']} tests ({len(g['tests'])}) — {cat['label']} | PulseCare", f"{g['desc']} {len(g['tests'])} bookable tests from {inr(min_price(g))} at PulseCare partner centres.", key, body))

        # ----- individual sub-test pages -----
        for t in g['tests']:
            tp = '../../'
            sib_rows = []
            for s in g['tests']:
                is_cur = s['id'] == t['id']
                cur_cls = ' is-current' if is_cur else ''
                cur_attr = ' aria-current="true"' if is_cur else ''
                view_chip = '<span class="sibling-viewing mono">Viewing</span>' if is_cur else ''
                stag = f'<span class="test-tag mono">{esc(s["tag"])}</span>' if s.get('tag') else ''
                sib_rows.append(
                    f'        <article class="sibling-card{cur_cls}"{cur_attr}>'
                    f'<p class="test-code-row"><span class="test-code mono">{esc(s["code"])}</span>{stag}{view_chip}</p>'
                    f'<h4 class="sibling-name"><a href="{tp}{key}/{g["id"]}/{s["id"]}.html">{esc(s["name"])}</a></h4>'
                    f'<p class="sibling-desc">{esc(s["desc"])}</p>'
                    f'<p class="sibling-meta mono">{esc(s["sample"])} · {esc(s["time"])}</p>'
                    f'<div class="sibling-foot"><p class="price-row"><span class="price">{inr(s["price"])}</span><span class="price-mrp">{inr(s["mrp"])}</span><span class="price-off">{off(s)}% off</span></p>{add_btn(s)}</div>'
                    f'</article>')
            siblings = '\n'.join(sib_rows)
            others2 = [x for x in groups if x['id'] != g['id']][:3]
            related2 = '\n'.join(family_card(x, key, tp, f'{tp}{key}/{x["id"]}.html') for x in others2)
            if key == 'pathology':
                para2 = 'A trained phlebotomist collects your sample at home or at a PulseCare partner centre, in the slot you choose. The sample is sealed and scanned in front of you, tracked to the laboratory bench, and your report is delivered to your phone with every value explained in plain words.'
                resched = 'Free rescheduling up to 2 hours before your slot.'
            else:
                para2 = 'This study is performed at an AERB-approved PulseCare partner imaging centre by appointment. A radiologist reports the images, and your report is delivered to your phone within the time shown for this test.'
                resched = 'Radiology appointments need 24 hours\' notice to reschedule.'
            tag2 = f'<span class="test-tag mono">{esc(t["tag"])}</span>' if t.get('tag') else ''
            ld = json.dumps({"@context": "https://schema.org", "@type": "MedicalTest", "name": t['name'], "description": t['desc']})
            extra = f'  <script type="application/ld+json">\n  {ld}\n  </script>\n'
            body2 = f'''    <section class="page-hero" aria-labelledby="page-title">
      <div class="container">
        {crumbs([('Home', tp+'index.html'), (cat['label'], tp+key+'.html'), (g['name'], tp+key+'/'+g['id']+'.html'), (t['name'], None)])}
        <div class="test-detail-panel">
        <div class="detail-grid test-detail-grid">
          <div class="detail-copy">
            <p class="test-code-row"><span class="test-code mono">{esc(t['code'])}</span>{tag2}</p>
            <h1 class="page-title" id="page-title">{esc(t['name'])}</h1>
            <p>{esc(t['desc'])}</p>
            <p>{para2}</p>
            <ul class="detail-facts">
              <li><span>Category</span><strong><a href="{tp}{key}.html">{cat['label']}</a></strong></li>
              <li><span>Test family</span><strong><a href="{tp}{key}/{g['id']}.html">{esc(g['name'])}</a></strong></li>
              <li><span>Sample / visit</span><strong>{esc(t['sample'])}</strong></li>
              <li><span>Report time</span><strong class="mono">{esc(t['time'])}</strong></li>
              <li><span>Accession code</span><strong class="mono">{esc(t['code'])}</strong></li>
            </ul>
          </div>
          <div class="test-side">
          <div class="detail-media test-media"><img src="{esc(g['img'])}" alt="{esc(alt)}" width="800" height="600" loading="lazy" decoding="async"></div>
          <aside class="buy-card test-buy-panel" aria-labelledby="buy-title">
            <h2 class="visually-hidden" id="buy-title">Book {esc(t['name'])}</h2>
            <p class="test-code-row"><span class="test-code mono">{esc(t['code'])}</span></p>
            <p class="price-row"><span class="price">{inr(t['price'])}</span><span class="price-mrp">{inr(t['mrp'])}</span><span class="price-off">{off(t)}% off</span></p>
            {add_btn(t)}
            <a class="btn btn-block" href="{tp}centres.html?test={t['id']}" style="margin-top:var(--space-3)">Book now — choose a centre</a>
            <p class="buy-note"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg><span>Pay online now, or pay at your centre visit. No centre fees added later.</span></p>
            <p class="buy-note"><svg class="icon" aria-hidden="true"><use href="#i-clock"/></svg><span>{resched}</span></p>
            <p class="buy-note"><svg class="icon" aria-hidden="true"><use href="#i-report"/></svg><span>{esc(t['time'])} — delivered to your phone, explained in plain words.</span></p>
          </aside>
          </div>
        </div>
        </div>
      </div>
    </section>
    <section class="section" style="padding-top:0" aria-labelledby="siblings-title">
      <div class="container">
        <div class="section-head">
          <span class="section-index mono">{esc(g['code'])}</span>
          <h2 id="siblings-title">More {esc(g['name'])} tests</h2>
        </div>
        <div class="sibling-grid">
{siblings}
        </div>
      </div>
    </section>
    <section class="section section-alt" aria-labelledby="related2-title">
      <div class="container">
        <div class="section-head">
          <span class="section-index mono">Related families</span>
          <h2 id="related2-title">More {cat['label'].lower()}</h2>
        </div>
        <div class="family-grid">
{related2}
        </div>
      </div>
    </section>'''
            write(f'{key}/{g["id"]}/{t["id"]}.html', page(tp, f"{t['name']} — {inr(t['price'])} | PulseCare", f"{t['desc']} Book {t['name']} ({t['code']}) for {inr(t['price'])} with PulseCare. {t['time']}.", key, body2, extra_head=extra))

# ---------- About page ----------
p = ''
path_groups = CATS['pathology']['groups']; rad_groups = CATS['radiology']['groups']
path_tests = sum(len(g['tests']) for g in path_groups); rad_tests = sum(len(g['tests']) for g in rad_groups)
about_body = f'''    <section class="page-hero" aria-labelledby="page-title">
      <div class="container">
        {crumbs([('Home', 'index.html'), ('About Us', None)])}
        <div class="about-grid">
          <div>
            <span class="section-index mono">About us</span>
            <h1 class="page-title" id="page-title">About PulseCare</h1>
            <p class="page-desc">PulseCare connects patients with accredited laboratories and imaging centres, so booking a test takes minutes — not phone calls and queues.</p>
            <p style="margin-top:var(--space-4);color:var(--ink-2);max-width:36rem">Every partner is checked for equipment, sample handling and reporting timelines before it lists a single test. Your sample is collected at home or at a centre, tracked to the lab bench, and your report arrives on your phone with every value explained in plain words.</p>
            <ul class="check-list">
              <li><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg> Transparent, all-inclusive prices shown upfront</li>
              <li><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg> Free rescheduling up to 2 hours before your slot</li>
              <li><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg> A care coordinator on call, 8 am to 10 pm every day</li>
            </ul>
          </div>
          <div class="about-card">
            <div class="about-card-head">
              <span class="brand-mark" aria-hidden="true"><svg class="icon"><use href="#i-pulse"/></svg></span>
              <span><strong>PulseCare</strong><span>Diagnostics, booked in minutes</span></span>
            </div>
            <ul class="about-rows">
              <li><span>Home collection</span><strong class="mono">8 am – 10 pm slots</strong></li>
              <li><span>Partner labs &amp; centres</span><strong class="mono">Reviewed quarterly</strong></li>
              <li><span>Reports</span><strong class="mono">On your phone, explained</strong></li>
              <li><span>Prices</span><strong class="mono">Upfront, all-inclusive</strong></li>
            </ul>
            <p class="about-note mono"><svg class="icon" aria-hidden="true"><use href="#i-pulse"/></svg> From booking to report, one steady pulse.</p>
          </div>
        </div>
        <div class="about-metrics" style="margin-top:var(--space-10)">
          <div class="about-metric"><strong>1M+</strong><span>Patients served</span></div>
          <div class="about-metric"><strong>120+</strong><span>Partner labs &amp; centres</span></div>
          <div class="about-metric"><strong>16</strong><span>Cities across India</span></div>
          <div class="about-metric"><strong>4.8<span class="about-metric-denom">/5</span></strong><span>Average patient rating</span></div>
        </div>
      </div>
    </section>
    <section class="section section-alt" aria-labelledby="how-title">
      <div class="container">
        <div class="section-head">
          <span class="section-index mono">How we work</span>
          <h2 id="how-title">Checked partners, tracked samples, explained reports</h2>
        </div>
        <div class="about-values">
          <div class="about-value">
            <svg class="icon" aria-hidden="true"><use href="#i-shield"/></svg>
            <h3>Partners vetted quarterly</h3>
            <p>Every listed laboratory is checked for accreditation, equipment and reporting timelines; every imaging centre for AERB approval and radiologist coverage — reviewed every quarter.</p>
          </div>
          <div class="about-value">
            <svg class="icon" aria-hidden="true"><use href="#i-home-sample"/></svg>
            <h3>Collected at your door</h3>
            <p>A trained phlebotomist visits in your chosen slot, seals the sample in front of you and scans it into the app. Scans and procedures happen at the partner centre nearest you.</p>
          </div>
          <div class="about-value">
            <svg class="icon" aria-hidden="true"><use href="#i-pulse"/></svg>
            <h3>Tracked to the bench</h3>
            <p>Follow your sample from pickup to the laboratory bench. Cold-chain transport keeps every tube at temperature, and every handover is logged against your booking.</p>
          </div>
          <div class="about-value">
            <svg class="icon" aria-hidden="true"><use href="#i-report"/></svg>
            <h3>Reports, explained</h3>
            <p>Reports arrive on your phone — most blood tests within hours, scans within a day — with every value explained in plain words and a coordinator on call if anything needs a second look.</p>
          </div>
        </div>
        <ul class="partner-badges" aria-label="Partner accreditations" style="margin-top:var(--space-10)">
          <li><svg class="icon" aria-hidden="true"><use href="#i-shield"/></svg><span><strong>NABL</strong> Accredited labs</span></li>
          <li><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg><span><strong>NABH</strong> Certified centres</span></li>
          <li><svg class="icon" aria-hidden="true"><use href="#i-scan"/></svg><span><strong>AERB</strong> Approved imaging</span></li>
          <li><svg class="icon" aria-hidden="true"><use href="#i-report"/></svg><span><strong>ISO 27001</strong> Data security</span></li>
        </ul>
      </div>
    </section>
    <section class="section" aria-labelledby="offer-title">
      <div class="container">
        <div class="section-head">
          <span class="section-index mono">What we offer</span>
          <h2 id="offer-title">Pathology, radiology and complete checkups</h2>
        </div>
        <div class="about-offer">
          <div class="about-offer-card">
            <span class="section-index mono">01 — Pathology tests</span>
            <h3>{path_tests} laboratory tests</h3>
            <p>Blood counts, diabetes, thyroid, lipid, vitamins, liver and kidney function, urine analysis and more — collected at home across {len(path_groups)} families.</p>
            <a class="btn" href="pathology.html">Browse pathology tests <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
          </div>
          <div class="about-offer-card is-dark">
            <span class="section-index mono" style="color:var(--aqua)">02 — Radiology tests</span>
            <h3>{rad_tests} imaging tests</h3>
            <p>MRI, CT scan, ultrasound, X-ray, mammography and DEXA at AERB-approved partner centres, reported by radiologists across {len(rad_groups)} families.</p>
            <a class="btn btn-light" href="radiology.html">Browse radiology tests <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
          </div>
        </div>
      </div>
    </section>
    <section class="section section-alt" aria-labelledby="stories-title">
      <div class="container">
        <div class="section-head-row">
          <div class="section-head">
            <span class="section-index mono">Patient stories</span>
            <h2 id="stories-title">Trusted by patients for quality healthcare services</h2>
            <p class="section-desc">What the booking and reporting experience feels like, in patients' own words.</p>
          </div>
          <div class="rating-summary">
            <span class="stars" role="img" aria-label="Rated 4.8 out of 5"><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg></span>
            <strong>4.8 / 5</strong>
            <span>12,480 verified ratings</span>
          </div>
        </div>
        <div class="story-grid">
          <figure class="story-card story-feature">
            <div class="stars" role="img" aria-label="Rated 5 out of 5"><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg></div>
            <blockquote>The coordinator guided me through every step of the process, even explained my report on a call. My reports reached my phone the same evening.</blockquote>
            <div class="story-feature-meta">
              <div><span class="mono">Booked</span><strong>Executive Total Body Profile</strong></div>
              <div><span class="mono">Report</span><strong>Same day · 6 hrs</strong></div>
            </div>
            <figcaption><span class="avatar" aria-hidden="true">SN</span><span><strong>Sunita Nair</strong><small>Bengaluru · Full-body checkup · Verified booking</small></span></figcaption>
          </figure>
          <div class="story-stack">
            <figure class="story-card">
              <div class="stars" role="img" aria-label="Rated 5 out of 5"><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg></div>
              <blockquote>The phlebotomist reached on time, samples were sealed in front of me, and I could track everything in the app. Nothing felt rushed or unclear.</blockquote>
              <figcaption><span class="avatar" aria-hidden="true">RK</span><span><strong>Rajesh Kumar</strong><small>Delhi NCR · Lipid profile · Verified booking</small></span></figcaption>
            </figure>
            <figure class="story-card">
              <div class="stars" role="img" aria-label="Rated 5 out of 5"><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg><svg class="icon"><use href="#i-star"/></svg></div>
              <blockquote>I compared prices at three labs before booking. PulseCare showed the price upfront, sent reminders before my fasting window, and the report explained each value.</blockquote>
              <figcaption><span class="avatar" aria-hidden="true">AM</span><span><strong>Ananya Mehta</strong><small>Pune · Diabetes care profile · Verified booking</small></span></figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
    <section class="container" style="padding-bottom:var(--space-16)" aria-labelledby="cta-title">
      <div class="page-cta">
        <div>
          <h2 id="cta-title">Book your next test</h2>
          <p>Pathology tests at home, radiology tests at a centre near you — transparent prices, reports explained.</p>
          <a class="btn btn-light" href="index.html#book">Quick test booking <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
        </div>
        <div>
          <h2>Talk to a coordinator</h2>
          <p>Not sure which test you need? A care coordinator can help you choose, 8 am to 10 pm every day.</p>
          <a class="btn btn-light" href="tel:+919876543210"><svg class="icon" aria-hidden="true"><use href="#i-phone"/></svg> +91 98765 43210</a>
        </div>
      </div>
    </section>'''
write('about.html', page(p, 'About Us — PulseCare', 'PulseCare connects patients with accredited laboratories and imaging centres, so booking a test takes minutes — not phone calls and queues.', 'about', about_body))

# ---------- Health Packages page ----------
pkg_list = DATA['packages']
pkg_best = {
    'executive-total-body': 'Complete annual screening',
    'comprehensive-basic-check': 'Routine yearly checkup',
    'essential-wellness-package': 'Regular monitoring on a budget',
    'diabetes-care-profile': 'Blood-sugar & kidney monitoring',
}
pkg_cards = ''
for pkg in pkg_list:
    is_pop = bool(pkg.get('popular'))
    pop_chip = '<span class="test-tag mono">Most booked</span>' if is_pop else ''
    feats = '\n'.join(
        f'              <li><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg> {esc(f)}</li>'
        for f in pkg['features'])
    pkg_cards += f'''      <article class="pkg-card{' is-popular' if is_pop else ''}">
        <p class="test-code-row"><span class="test-code mono">PC-H-00{pkg_list.index(pkg) + 1}</span>{pop_chip}<span class="pkg-tests mono">{pkg['testsCount']} tests</span></p>
        <h3 class="pkg-name">{esc(pkg['name'])}</h3>
        <p class="pkg-desc">{esc(pkg['desc'])}</p>
        <ul class="pkg-features">
{feats}
        </ul>
        <div class="pkg-foot">
          <p class="price-row"><span class="price">{inr(pkg['price'])}</span><span class="price-mrp">{inr(pkg['mrp'])}</span><span class="price-off">{off(pkg)}% off</span></p>
          <div class="pkg-actions">
            {add_btn(pkg)}
            <a class="btn btn-sm" href="centres.html?test={pkg['id']}">Book now</a>
          </div>
        </div>
      </article>
'''
compare_rows = ''
for pkg in pkg_list:
    code = f"PC-H-00{pkg_list.index(pkg) + 1}"
    row_cls = ' class="is-popular"' if pkg.get('popular') else ''
    compare_rows += f'''          <tr{row_cls}>
            <td><strong>{esc(pkg['name'])}</strong><br><small class="mono">{code}</small></td>
            <td class="mono">{pkg['testsCount']}</td>
            <td class="mono"><strong>{inr(pkg['price'])}</strong></td>
            <td class="mono">{inr(pkg['mrp'])}</td>
            <td class="mono pkg-save">{inr(pkg['mrp'] - pkg['price'])} ({off(pkg)}% off)</td>
            <td>{esc(pkg_best.get(pkg['id'], 'General screening'))}</td>
            <td><a class="btn btn-sm" href="centres.html?test={pkg['id']}">Book</a></td>
          </tr>
'''
pkg_lowest = min(x['price'] for x in pkg_list)
pkg_max_tests = max(x['testsCount'] for x in pkg_list)
packages_body = f'''    <section class="hub-hero-section" aria-labelledby="page-title">
      <div class="container">
        {crumbs([('Home', 'index.html'), ('Health Packages', None)])}
        <div class="hub-hero-panel">
          <div class="hub-hero-copy">
            <span class="hub-eyebrow mono">04 — Health packages</span>
            <h1 class="page-title" id="page-title">Health Packages</h1>
            <p class="hub-hero-desc">Bundled screening profiles with one home visit. Reports explained section by section, with a doctor summary call included.</p>
            <div class="hub-hero-actions">
              <a class="btn btn-light" href="#packages-grid">Compare packages <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
              <a class="btn hub-btn-ghost" href="centres.html?test=executive-total-body">Book a checkup</a>
            </div>
            <ul class="hub-stats">
              <li><strong>{len(pkg_list)}</strong><span>Packages</span></li>
              <li><strong>up to {pkg_max_tests}</strong><span>Tests in a profile</span></li>
              <li><strong>{inr(pkg_lowest)}</strong><span>Lowest price</span></li>
              <li><strong>1 visit</strong><span>Home collection</span></li>
            </ul>
          </div>
          <div class="hub-hero-media">
            <img class="hub-hero-img-main" src="{esc(CATS['pathology']['groups'][6]['img'])}" alt="Laboratory sample processing at a PulseCare partner laboratory" width="800" height="600" fetchpriority="high">
            <img class="hub-hero-img-sub" src="{esc(CATS['pathology']['groups'][0]['img'])}" alt="" aria-hidden="true" width="800" height="600" loading="lazy" decoding="async">
            <div class="hub-hero-card">
              <span class="mono">Save up to 50%</span>
              <strong>One home visit</strong>
              <small>Every package, fully explained</small>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="section" id="packages-grid" style="padding-top:0" aria-labelledby="packages-title">
      <div class="container">
        <div class="section-head">
          <span class="section-index mono">Choose your checkup</span>
          <h2 id="packages-title">Choose the right health checkup for your wellness journey</h2>
          <p class="section-desc">Every package includes home sample collection, transparent all-inclusive pricing and a doctor summary call.</p>
        </div>
        <div class="pkg-grid">
{pkg_cards}        </div>
      </div>
    </section>
    <section class="section section-alt" aria-labelledby="compare-title">
      <div class="container">
        <div class="section-head">
          <span class="section-index mono">Compare</span>
          <h2 id="compare-title">Which package fits you?</h2>
        </div>
        <div class="pkg-compare-wrap">
          <table class="pkg-compare">
            <thead><tr><th scope="col">Package</th><th scope="col">Tests</th><th scope="col">Price</th><th scope="col">MRP</th><th scope="col">You save</th><th scope="col">Best for</th><th scope="col"><span class="visually-hidden">Book</span></th></tr></thead>
            <tbody>
{compare_rows}            </tbody>
          </table>
        </div>
      </div>
    </section>
    <section class="section" aria-labelledby="how-title">
      <div class="container">
        <div class="section-head">
          <span class="section-index mono">How it works</span>
          <h2 id="how-title">One visit, explained reports</h2>
        </div>
        <div class="about-values">
          <div class="about-value">
            <svg class="icon" aria-hidden="true"><use href="#i-heart-pulse"/></svg>
            <h3>Pick your package</h3>
            <p>Choose by tests included and price — every package shows its full feature list and all-inclusive price upfront, no centre fees added later.</p>
          </div>
          <div class="about-value">
            <svg class="icon" aria-hidden="true"><use href="#i-home-sample"/></svg>
            <h3>We collect at home</h3>
            <p>A trained phlebotomist visits in your chosen slot. Samples are sealed and scanned in front of you, then tracked to the laboratory bench.</p>
          </div>
          <div class="about-value">
            <svg class="icon" aria-hidden="true"><use href="#i-report"/></svg>
            <h3>Reports explained</h3>
            <p>Your report arrives on your phone with every value explained in plain words against reference ranges for your age group.</p>
          </div>
          <div class="about-value">
            <svg class="icon" aria-hidden="true"><use href="#i-phone"/></svg>
            <h3>Doctor summary call</h3>
            <p>A coordinator walks you through anything that needs attention and helps you decide the next step — included with every package.</p>
          </div>
        </div>
      </div>
    </section>
    <section class="container" style="padding-bottom:var(--space-16)" aria-labelledby="more-title">
      <div class="page-cta">
        <div>
          <h2 id="more-title">Prefer individual tests?</h2>
          <p>Build your own checkup from 64 bookable pathology and radiology tests with upfront prices.</p>
          <a class="btn btn-light" href="pathology.html">Browse pathology tests <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
        </div>
        <div>
          <h2>Not sure which package?</h2>
          <p>A care coordinator can help you choose by age, family history and last checkup — 8 am to 10 pm every day.</p>
          <a class="btn btn-light" href="tel:+919876543210"><svg class="icon" aria-hidden="true"><use href="#i-phone"/></svg> +91 98765 43210 <small class="mono" style="font-size:var(--text-xs)">(placeholder)</small></a>
        </div>
      </div>
    </section>'''
write('packages.html', page(p, 'Health Packages — PulseCare', 'Bundled health checkup packages with one home visit, transparent prices and reports explained section by section.', 'packages', packages_body))

print(f'Wrote {len(written)} pages')
from collections import Counter
print(Counter(str(pathlib.Path(w).parts[0]) if '/' in w else '(root)' for w in written))
