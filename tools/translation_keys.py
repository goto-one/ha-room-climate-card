"""Validate the finite translation sources of Room Temp & Humidity Card.

The shared lexical scanner follows this repository's JavaScript conventions;
it is not a general JavaScript parser. Dynamic forwarding is accepted only at
known paths backed by validated templates or finite source registries.
"""
import ast
import re
from collections import defaultdict
from html.parser import HTMLParser
from typing import NamedTuple


class Token(NamedTuple):
    kind: str
    value: str
    line: int


IDENTIFIER = re.compile(r'[A-Za-z_$][\w$]*')
QUOTED = re.compile(r"'(?:\\[\s\S]|[^'\\\r\n])*'|\"(?:\\[\s\S]|[^\"\\\r\n])*\"")
REGEX = re.compile(r'/(?:\\[^\n]|\[(?:\\[^\n]|[^\]\\\n])*\]|[^/\\\[\n])+/[A-Za-z]*')
# A slash after these tokens may begin a regex, rather than division.
REGEX_PREFIXES = {'', '(', '[', '{', ',', ':', ';', '=', '=>', '?', '!', '&', '|', 'return'}


def tokens(source):
    """Tokenize source while skipping comments and scanning template interpolations."""
    i = 0
    line = 1
    result = []

    def advance(end):
        nonlocal i, line
        line += source.count('\n', i, end)
        i = end

    def scan(interpolation=False):
        nonlocal i, line
        depth = 0
        previous = ''
        while i < len(source):
            c = source[i]
            if c.isspace():
                advance(i + 1)
                continue
            if source.startswith('//', i):
                end = source.find('\n', i)
                advance(len(source) if end < 0 else end)
                continue
            if source.startswith('/*', i):
                end = source.find('*/', i + 2)
                if end < 0:
                    raise ValueError(f'line {line}: unterminated comment')
                advance(end + 2)
                continue
            if c == '`':
                result.append(Token('template', '`', line))
                advance(i + 1)
                start, start_line = i, line
                while i < len(source) and source[i] != '`':
                    if source[i] == '\\':
                        advance(min(i + 2, len(source)))
                    elif source.startswith('${', i):
                        if i > start:
                            result.append(Token('template_text', source[start:i], start_line))
                        result.append(Token('punct', '{', line))
                        advance(i + 2)
                        scan(interpolation=True)
                        start, start_line = i, line
                    else:
                        advance(i + 1)
                if i > start:
                    result.append(Token('template_text', source[start:i], start_line))
                if i == len(source):
                    raise ValueError(f'line {line}: unterminated template')
                result.append(Token('template', '`', line))
                advance(i + 1)
                previous = '`'
                continue
            if c in "'\"":
                match = QUOTED.match(source, i)
                if not match:
                    raise ValueError(f'line {line}: unterminated string')
                result.append(Token('string', match.group(), line))
                advance(match.end())
                previous = 'string'
                continue
            if c == '/' and previous in REGEX_PREFIXES:
                match = REGEX.match(source, i)
                if match:
                    result.append(Token('regex', match.group(), line))
                    advance(match.end())
                    previous = 'regex'
                    continue
            match = IDENTIFIER.match(source, i)
            if match:
                previous = match.group()
                result.append(Token('identifier', previous, line))
                advance(match.end())
                continue
            value = '=>' if source.startswith('=>', i) else c
            result.append(Token('punct', value, line))
            advance(i + len(value))
            if c == '{':
                depth += 1
            elif c == '}':
                if interpolation and depth == 0:
                    return
                depth -= 1
            previous = value
        if interpolation:
            raise ValueError(f'line {line}: unterminated interpolation')

    scan()
    return result


# The editor deliberately preserves language endonyms and the product name.
# Numeric sample values and missing-data markers do not need translations.
EDITOR_INVARIANTS = frozenset({
    'Room Temp & Humidity Card', 'Deutsch', 'English', 'Français', 'Español',
    'Italiano', 'Nederlands', 'Polski', '0 %', '100 %', '22.4 °C',
})
CARD_INVARIANTS = frozenset({'–', '– %'})
TRANSLATED_ATTRIBUTES = frozenset({'data-label', 'placeholder', 'aria-label', 'title'})
LANGUAGE_ORDER = ('de', 'en', 'fr', 'es', 'it', 'nl', 'pl')


def literal(token):
    """Decode an ordinary quoted source string, rejecting computed values."""
    if len(token) != 1 or token[0].kind != 'string':
        raise ValueError('Expected a literal string')
    value = ast.literal_eval(token[0].value)
    if not isinstance(value, str) or not value.strip():
        raise ValueError('Expected a non-empty literal string')
    return value


def values(stream):
    return tuple(token.value for token in stream)


def fields(stream, start):
    """Split comma-separated arguments, array items or object entries."""
    pairs = {'(': ')', '[': ']', '{': '}'}
    stack = [pairs[stream[start].value]]
    result = []
    item = []
    for i in range(start + 1, len(stream)):
        token = stream[i]
        v = token.value
        if token.kind == 'punct':
            if v in pairs:
                stack.append(pairs[v])
            elif v in pairs.values():
                if v != stack[-1]:
                    raise ValueError(f'line {token.line}: mismatched delimiter')
                stack.pop()
                if not stack:
                    if item:
                        result.append(item)
                    return result, i
            elif v == ',' and len(stack) == 1:
                result.append(item)
                item = []
                continue
        item.append(token)
    raise ValueError('Unterminated source expression')


def registry(stream, name, prefix):
    """Find one explicitly declared finite array or object in constants.js."""
    matches = [i for i in range(len(stream))
               if values(stream[i:i + 3 + len(prefix)]) == ('const', name, '=', *prefix)]
    if len(matches) != 1:
        raise ValueError(f'constants.js: expected one declaration of {name}')
    return fields(stream, matches[0] + 2 + len(prefix))[0]


def source_registries(source):
    """Read localized defaults and every icon preset label from source."""
    stream = tokens(source)
    languages = tuple(literal(item) for item in registry(stream, 'LANGUAGES', ('[',)))
    if languages != LANGUAGE_ORDER:
        raise ValueError('constants.js: language order must match the translation columns')
    default_fields = registry(stream, 'DEFAULTS', ('Object', '.', 'freeze', '(', '{'))
    default_map = {}
    for item in default_fields:
        if len(item) < 3 or item[0].kind != 'identifier' or item[1].value != ':':
            raise ValueError('constants.js: unsupported DEFAULTS entry')
        name = item[0].value
        if name in default_map:
            raise ValueError(f'constants.js: duplicate default {name}')
        default_map[name] = item[2:]
    vent_keys = [literal(item) for item in registry(stream, 'VENT_TEXT_KEYS', ('[',))]
    if set(vent_keys) != {'ventilation_yes_text', 'ventilation_no_text', 'ventilation_unknown_text'} or len(vent_keys) != 3:
        raise ValueError('constants.js: update the validator when ventilation status keys change')
    locations = defaultdict(list)
    for name in ['name', *vent_keys]:
        item = default_map.get(name, [])
        key = literal(item)
        locations[key].append(f'constants.js:{item[0].line} (DEFAULTS.{name})')
    groups = registry(stream, 'ICON_PRESETS', ('{',))
    for group in groups:
        if len(group) < 4 or group[0].kind != 'identifier' or values(group[1:3]) != (':', '['):
            raise ValueError('constants.js: unsupported icon preset group')
        items, end = fields(group, 2)
        if end != len(group) - 1:
            raise ValueError('constants.js: computed icon preset group')
        for item in items:
            if not item or item[0].value != '[':
                raise ValueError('constants.js: expected literal icon/label pair')
            pair, end = fields(item, 0)
            if end != len(item) - 1 or len(pair) != 2:
                raise ValueError('constants.js: expected literal icon/label pair')
            literal(pair[0])
            key = literal(pair[1])
            locations[key].append(f'constants.js:{pair[1][0].line} (ICON_PRESETS)')
    return locations, set(default_map) & {'name', *vent_keys}


class TemplateKeys(HTMLParser):
    """Collect the same static text and attributes as captureTranslations."""

    def __init__(self, filename):
        super().__init__(convert_charrefs=True)
        self.filename = filename
        self.locations = defaultdict(list)
        self.invariants = EDITOR_INVARIANTS if filename == 'templates/editor.html' else CARD_INVARIANTS
        self.editor = filename == 'templates/editor.html'

    def record(self, key):
        if key and key not in self.invariants:
            if not self.editor:
                raise ValueError(f'{self.filename}:{self.getpos()[0]}: card template text {key!r} must use runtime localization')
            self.locations[key].append(f'{self.filename}:{self.getpos()[0]}')

    def handle_data(self, data):
        self.record(data.strip())

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name in TRANSLATED_ATTRIBUTES and value:
                # Attributes are not trimmed by the browser localizer.
                self.record(value)


# Exact forwarding expressions rather than filename-wide exemptions. The source
# keys for these calls are covered by the registries/templates above or by the
# literal call sites below. Changing one requires an explicit validator update.
FORWARDING = {
    ('i18n.js', 'translate', (('sLanguage',), ('sKey',), ('oVariables', '=', '{', '}'))),
    ('i18n.js', 'translate', (('sLanguage',), ('DEFAULTS', '[', 'sKey', ']'))),
    ('i18n.js', 'translate', (('sLanguage',), ('sKey',))),
    ('card.js', 'translate', (('sLanguage',), ('sKey',), ('oVariables',))),
    ('editor.js', 'translate', (('this', '.', '_lang', '|', '|', "'en'"), ('sKey',), ('oVariables',))),
    ('editor.js', '_tr', (('sKey',), ('oVariables',))),
    ('editor.js', '_tr', (('sName',),)),
    ('i18n.js', 'localizedValue', (('oRawConfig',), ('sKey',), ('sLanguage',))),
    ('editor.js', 'localizedValue', (('this', '.', '_config'), ('sKey',), ('this', '.', '_lang'))),
    ('card.js', 'localizedValue', (('this', '.', '_rawConfig'), ('`', 'ventilation_', '{', 'sStatus', '}', '_text', '`'), ('sLanguage',))),
}


def collect_keys(source, filename, default_keys):
    """Validate literal translation calls and known finite forwarding paths."""
    stream = tokens(source)
    found = defaultdict(list)
    for i, token in enumerate(stream[:-1]):
        if token.kind != 'identifier' or token.value not in {'translate', 'fnTranslate', '_tr', 'localizedValue'}:
            continue
        if stream[i + 1].value != '(':
            if filename == 'node-exports.js' and token.value in {'translate', 'localizedValue'} and stream[i + 1].value == ',':
                continue
            if filename == 'card.js' and token.value == 'fnTranslate' and i > 0 and stream[i - 1].value == 'const' and stream[i + 1].value == '=':
                continue
            raise ValueError(f'{filename}:{token.line}: unsupported translator reference {token.value!r}')
        args, _ = fields(stream, i + 1)
        signature = tuple(values(arg) for arg in args)
        if (filename, token.value, signature) in FORWARDING:
            continue
        index = 1 if token.value in {'translate', 'localizedValue'} else 0
        try:
            key = literal(args[index])
        except (IndexError, ValueError, SyntaxError) as error:
            raise ValueError(f'{filename}:{token.line}: unresolved translation key in {token.value}()') from error
        if token.value == 'localizedValue':
            if key not in default_keys:
                raise ValueError(f'{filename}:{token.line}: unvalidated localized default {key!r}')
            continue
        found[key].append(f'{filename}:{token.line}')
    return found


def referenced_keys(src):
    locations, default_keys = source_registries((src / 'constants.js').read_text(encoding='utf-8'))
    for path in sorted(src.rglob('*.js')):
        filename = path.relative_to(src).as_posix()
        for key, sites in collect_keys(path.read_text(encoding='utf-8'), filename, default_keys).items():
            locations[key].extend(sites)
    for filename in ('templates/card.html', 'templates/editor.html'):
        parser = TemplateKeys(filename)
        parser.feed((src / filename).read_text(encoding='utf-8'))
        parser.close()
        for key, sites in parser.locations.items():
            locations[key].extend(sites)
    return locations


def validate_coverage(messages, src):
    """Fail if any UI source key is absent or no longer referenced."""
    locations = referenced_keys(src)
    missing = locations.keys() - messages.keys()
    unused = messages.keys() - locations.keys()
    errors = [f'missing {key!r} ({", ".join(locations[key])})' for key in sorted(missing)]
    errors.extend(f'unused {key!r}' for key in sorted(unused))
    if errors:
        raise ValueError('Translation coverage failure:\n' + '\n'.join(errors))
    return locations
