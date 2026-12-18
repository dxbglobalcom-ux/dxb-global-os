"""Fictional H7 records. Reference values are independent of the desk modules."""
from contextlib import contextmanager
import hashlib
import json
from pathlib import Path
import re
import sys
import unittest

DESK = Path(__file__).resolve().parents[3] / 'sales-desk'
sys.path.insert(0, str(DESK))
DAY = '2026-12-18'
UNTIL = '2026-12-23'
MONTHLY = 'monthly-cancel-before-renewal'
PUBLIC = {'rehearsal': True, 'sendable': False, 'effects': 0}
LANGUAGES = ('en', 'tr', 'de', 'fr', 'es', 'ar')

# Buyer-facing labels and billing units, independent of the renderer's resources.
LABELS = {
    'site': ('Company website', 'Kurumsal web sitesi', 'Unternehmenswebsite',
             'Site d’entreprise', 'Sitio web de empresa', 'موقع الشركة'),
    'shop': ('Online shop', 'İnternet mağazası', 'Onlineshop',
             'Boutique en ligne', 'Tienda en línea', 'المتجر الإلكتروني'),
    'booking': ('Booking website', 'Randevu sitesi', 'Website zur Terminbuchung',
                'Site de prise de rendez-vous', 'Sitio web de reservas', 'موقع حجز المواعيد'),
    'photos': ('Product photos', 'Ürün fotoğrafları', 'Produktfotos',
               'Photos de produits', 'Fotos de producto', 'صور المنتجات'),
    'film': ('Product film', 'Ürün filmi', 'Produktfilm',
             'Film produit', 'Vídeo de producto', 'فيديو المنتج'),
    'ads': ('Campaign management', 'Reklam yönetimi', 'Kampagnenbetreuung',
            'Gestion de campagne', 'Gestión de campaña', 'إدارة حملة إعلانية'),
    'care': ('Website maintenance', 'Site bakımı', 'Websitepflege',
             'Maintenance du site', 'Mantenimiento web', 'صيانة الموقع'),
    'search': ('Search and content', 'Arama ve içerik', 'Suche und Redaktion',
               'Référencement et rédaction', 'Búsquedas y contenidos', 'البحث والمحتوى'),
    'guide': ('Digital guide', 'Dijital rehber', 'Digitaler Leitfaden',
              'Guide numérique', 'Guía digital', 'الدليل الرقمي'),
    'rights': ('Distribution licence', 'Dağıtım lisansı', 'Vertriebslizenz',
               'Licence de diffusion', 'Licencia de distribución', 'ترخيص التوزيع'),
    'dub': ('German narration', 'Almanca seslendirme', 'Deutsche Vertonung',
            'Narration en allemand', 'Locución en alemán', 'تعليق صوتي بالألمانية'),
}
PERIODS = {
    'once': ('once', 'tek seferlik', 'einmalig', 'en une fois', 'una sola vez', 'لمرة واحدة'),
    'month': ('per month', 'aylık', 'monatlich', 'par mois', 'al mes', 'شهريًا'),
}


def billed_amount(cents, period, language):
    unit = PERIODS[period][LANGUAGES.index(language)]
    return rf'{cents // 100}[.,٫]{cents % 100:02d} EUR {re.escape(unit)}'


def digest(value):
    encoded = json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(',', ':'))
    return hashlib.sha256(encoded.encode('utf-8')).hexdigest()


def offer_ref(record, customer):
    keys = ('binding company client contact owner channel language scope intent '
            'directory_hash catalog_hash terms').split()
    return digest({**{k: record[k] for k in keys}, 'customer': customer, 'phrasing_version': 1})


def proof(item='shop'):
    identifier, kind = {'shop': ('shoe-demo', 'demo'), 'film': ('film-demo', 'concept')}[item]
    return dict(item=item, id=identifier, kind=kind, company='demo', client='sample',
                channel='direct', until=UNTIL, permitted=True)


@contextmanager
def no_pricing(*, allow_preparation=False):
    """Observe calls even where the target imported the function by name."""
    import offer
    import portfolio
    watched = {portfolio.worksheet.__code__, offer.prepare.__code__}
    if not allow_preparation:
        import commercial
        watched.add(commercial.prepare.__code__)
    calls = []

    def observe(frame, event, arg):
        if event == 'call' and frame.f_code in watched:
            calls.append(f"{frame.f_globals['__name__']}.{frame.f_code.co_name}")

    previous = sys.getprofile()
    try:
        sys.setprofile(observe)
        yield
    finally:
        sys.setprofile(previous)
    if calls:
        raise AssertionError(f'Unexpected pricing calls: {calls}')


class OfficeCase(unittest.TestCase):
    def setUp(self):
        self.directory, self.catalog = [
            json.loads((DESK / 'examples' / f'{name}.json').read_text(encoding='utf-8'))
            for name in ('directory', 'catalog')]
        self.message = dict(source='trial', key='inquiry', revision=1, kind='text',
                            language='en', body='Quote a store and campaign. A film may help.')
        self.scope = dict(origin='text', source_binding=digest(self.message), main='shop',
                          requested=['ads'], required=[], conditions=[], extras=True,
                          needs=['launch-video'], supplied=['photos'], declined=['care'],
                          reference='supplied', gap='none', ask=None)
        standard = dict(revisions=2, acceptance_days=7, prerequisites=['scope-confirmed'],
                        exclusions=['external-fees', 'media-spend'], buyer_inputs=['materials'])
        self.terms = dict(seller='demo', policy=True, standard=standard, capacity=True,
                          until=UNTIL, delivery_days=13, payment='on-delivery',
                          renewal=MONTHLY, version=1)
        self.record = dict(source='trial', as_of=DAY, binding=digest(self.message), company='demo',
                           client='sample', contact='contact-one', channel='direct', market='DE',
                           currency='EUR', language='en', owner='sales', authorized=True,
                           contact_allowed=True, screen='clear', intent='offer', voice=None,
                           scope=self.scope, directory_hash=digest(self.directory),
                           catalog_hash=digest(self.catalog), terms=self.terms,
                           proof=[proof(), proof('film')], events=[], follow_up=None)
        self.args = (self.message, self.record, self.directory, self.catalog)

    def bind_message(self, **fields):
        self.message.update(fields)
        self.scope['source_binding'] = self.record['binding'] = digest(self.message)

    def bind_data(self):
        self.record.update(directory_hash=digest(self.directory), catalog_hash=digest(self.catalog))

    def item(self, code):
        return next(x for x in self.catalog['items'] if x['id'] == code)

    def row(self, code):
        return next(x for x in self.directory['rows'] if x['id'] == code)

    def check_billed_line(self, draft, language, item):
        label = LABELS[item['id']][LANGUAGES.index(language)]
        amount = billed_amount(item['price'], item['period'], language)
        self.assertRegex(draft, rf'(?m)^{re.escape(label)} · {amount}$')

    def expect(self, decision, reason):
        import office
        result = office.evaluate(*self.args)
        self.assertEqual((result['decision'], result['reason']), (decision, reason))
        for key, value in PUBLIC.items():
            self.assertIs(type(result[key]), type(value))
            self.assertEqual(result[key], value)
        if decision == 'invalid':
            self.assertEqual(result['internal'], {})
        else:
            owner = 'account' if decision == 'support' else self.record['owner']
            self.assertEqual(result['internal']['owner'], owner)
        if decision in ('price', 'offer', 'selected'):
            self.assertEqual(result['customer']['kind'], decision)
            self.assertRegex(result['ref'], r'^[0-9a-f]{64}$')
        else:
            self.assertIsNone(result['customer'])
            self.assertIsNone(result['ref'])
        return result

    def invalid(self):
        return self.expect('invalid', 'invalid_input')
