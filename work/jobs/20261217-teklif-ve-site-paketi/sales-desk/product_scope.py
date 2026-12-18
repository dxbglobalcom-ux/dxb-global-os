"""Reviewed meanings behind the trial wording, independent of input digests."""
import office_data


LANGUAGES = frozenset(('en', 'tr', 'de', 'fr', 'es', 'ar'))
_PRODUCTS = {
    'site': ('Single-language company site, up to five pages', 'once'),
    'shop': ('Single-language store with size selection, cart and checkout, up to 20 styles', 'once'),
    'booking': ('Appointment site with availability, booking and confirmation', 'once'),
    'photos': ('Two product images per style, up to 20 styles', 'once'),
    'film': ('One 15-second vertical product film', 'once'),
    'ads': ('Manage one campaign, media spend excluded', 'month'),
    'care': ('Maintenance, weekly backup and monthly restore test', 'month'),
    'search': ('Monthly search review and two new articles', 'month'),
    'guide': ('Digital guide, one copy', 'once'),
    'rights': ('Distribution licence, up to ten named readers', 'once'),
    'dub': ('German narration of one two-minute companion video, subject to rights', 'once'),
}
ITEMS = frozenset(_PRODUCTS)


def valid_period(code, period):
    return type(code) is str and code in ITEMS and _PRODUCTS[code][1] == period


def valid_product(item):
    return _PRODUCTS.get(item['id']) == (item['title'], item['period'])


def valid_details(details, explicit):
    """Omitted facts keep the generic offer. Confirmed facts must fit the product."""
    if details is None:
        return True
    if not office_data.valid_details_shape(details, explicit):
        return False
    if 'shop' in details:
        shop = details['shop']
        if shop['styles'] > 20 or shop['language'] not in LANGUAGES:
            return False
    return 'guide' not in details or details['guide']['readers'] <= 10


def multiple_readers(details):
    """A confirmed audience beyond one reader needs distribution rights."""
    return details is not None and 'guide' in details and details['guide']['readers'] > 1
