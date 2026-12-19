/* Room Climate Card 1.5.0 - standalone Home Assistant dashboard card, no additional custom card dependencies. */
(() => {
  'use strict';
  const VERSION = '1.5.0';
  const CARD_TYPE = 'room-climate-card';
  const LEGACY_CARD_TYPE = 'klima-card';
  const EDITOR_TYPE = 'room-climate-card-editor';
  const LEGACY_EDITOR_TYPE = 'klima-card-editor';
  // Keep the historical script filename, configuration keys and CSS variables for compatibility.
  const configType = (type) => type === `custom:${LEGACY_CARD_TYPE}` ? `custom:${LEGACY_CARD_TYPE}` : `custom:${CARD_TYPE}`;
  const DEFAULT_LEVELS = Object.freeze([
    { from: 50, color: '#228b22' },
    { from: 60, color: '#ffa500' },
    { from: 65, color: '#ff4500' },
    { from: 70, color: '#ff0000' },
    { from: 75, color: '#8a2be2' },
  ]);
  const DEFAULTS = Object.freeze({
    type: `custom:${CARD_TYPE}`, name: 'Klima', language: 'auto',
    temperature_entity: '', humidity_entity: '',
    outdoor_temperature_entity: '', outdoor_humidity_entity: '',
    show_ventilation: true, show_absolute_humidity: false,
    minimum_difference: 0, minimum_indoor_humidity: 60,
    humidity_base_color: '#006400', humidity_levels: DEFAULT_LEVELS,
    humidity_color_mode: 'steps',
    humidity_gradient_start: 60, humidity_gradient_middle: 70, humidity_gradient_end: 80,
    humidity_gradient_start_color: '#228b22', humidity_gradient_middle_color: '#ffa500', humidity_gradient_end_color: '#ff0000',
    text_color: '#ffffff', room_icon: 'mdi:thermometer', room_icon_color: '#ffa500',
    humidity_icon: 'mdi:water-percent', humidity_icon_color: '#00bfff',
    background_color: '#000000', background_opacity: 0,
    border_color: '#ffffff', border_opacity: 100, border_width: 0, border_radius: 12,
    show_shadow: true,
    ventilation_yes_color: '#ff0000', ventilation_no_color: '#008000',
    ventilation_unknown_color: '#808080',
    ventilation_yes_text: 'Lüften empfohlen',
    ventilation_no_text: 'Lüften nicht notwendig',
    ventilation_unknown_text: 'Status unbekannt',
  });
  // All card-owned strings are embedded; no external locale files or network requests.
  const LANGUAGES = ['de','en','fr','es','it','nl','pl'];
  const TRANSLATIONS = Object.freeze({
    "Sprache": ["Language", "Langue", "Idioma", "Lingua", "Taal", "Język"],
    "Automatisch (Home Assistant)": ["Automatic (Home Assistant)", "Automatique (Home Assistant)", "Automático (Home Assistant)", "Automatico (Home Assistant)", "Automatisch (Home Assistant)", "Automatycznie (Home Assistant)"],
    "Raum und Sensoren": ["Room and sensors", "Pièce et capteurs", "Habitación y sensores", "Stanza e sensori", "Ruimte en sensoren", "Pomieszczenie i czujniki"],
    "Raumname": ["Room name", "Nom de la pièce", "Nombre de la habitación", "Nome della stanza", "Naam van de ruimte", "Nazwa pomieszczenia"],
    "Wähle die beiden Sensoren für diesen Raum. Tippen auf die Temperatur oder den Balken öffnet die Sensorinformationen.": ["Select both sensors for this room. Tap the temperature or bar to open the sensor details.", "Sélectionnez les deux capteurs de cette pièce. Touchez la température ou la barre pour afficher les détails du capteur.", "Selecciona los dos sensores de la habitación. Pulsa la temperatura o la barra para abrir los detalles del sensor.", "Seleziona entrambi i sensori della stanza. Tocca la temperatura o la barra per aprire i dettagli del sensore.", "Selecteer beide sensoren voor deze ruimte. Tik op de temperatuur of balk om de sensorgegevens te openen.", "Wybierz oba czujniki dla tego pomieszczenia. Dotknij temperatury lub paska, aby otworzyć szczegóły czujnika."],
    "Lüftungsempfehlung": ["Ventilation advice", "Conseil d'aération", "Recomendación de ventilación", "Consiglio di aerazione", "Ventilatieadvies", "Zalecenie wietrzenia"],
    "Lüftungsempfehlung anzeigen": ["Show ventilation advice", "Afficher le conseil d'aération", "Mostrar recomendación de ventilación", "Mostra consiglio di aerazione", "Ventilatieadvies tonen", "Pokaż zalecenie wietrzenia"],
    "Schwellwert der Raumluftfeuchtigkeit (%)": ["Indoor humidity threshold (%)", "Seuil d'humidité intérieure (%)", "Umbral de humedad interior (%)", "Soglia di umidità interna (%)", "Drempelwaarde luchtvochtigheid binnen (%)", "Próg wilgotności wewnętrznej (%)"],
    "Unterhalb der Schwelle wird Lüften nicht empfohlen. Ab der Schwelle entscheidet der Vergleich der absoluten Feuchte. 0 % deaktiviert die Schwelle.": ["Below the threshold, ventilation is not recommended. At or above it, absolute humidity is compared. 0% disables the threshold.", "Sous le seuil, l'aération n'est pas recommandée. À partir du seuil, l'humidité absolue est comparée. 0 % désactive le seuil.", "Por debajo del umbral no se recomienda ventilar. A partir del umbral se compara la humedad absoluta. El 0 % desactiva el umbral.", "Sotto la soglia non è consigliato aerare. A partire dalla soglia si confronta l'umidità assoluta. Lo 0% disattiva la soglia.", "Onder de drempel wordt ventileren niet aanbevolen. Vanaf de drempel wordt de absolute luchtvochtigheid vergeleken. 0% schakelt de drempel uit.", "Poniżej progu wietrzenie nie jest zalecane. Od progu porównywana jest wilgotność bezwzględna. 0% wyłącza próg."],
    "Mindestdifferenz der absoluten Feuchte (g/m³)": ["Minimum absolute humidity difference (g/m³)", "Écart minimal d'humidité absolue (g/m³)", "Diferencia mínima de humedad absoluta (g/m³)", "Differenza minima di umidità assoluta (g/m³)", "Minimaal verschil in absolute luchtvochtigheid (g/m³)", "Minimalna różnica wilgotności bezwzględnej (g/m³)"],
    "Ab der Schwelle wird Lüften empfohlen, wenn die absolute Feuchte innen die Außenfeuchte um mehr als diesen Wert übersteigt. 0 = direkter Vergleich; 0,5 vermeidet sehr kleine Unterschiede. Keine Helfer erforderlich.": ["At or above the threshold, ventilation is recommended if indoor absolute humidity exceeds outdoor humidity by more than this value. 0 = direct comparison; 0.5 avoids very small differences. No helpers needed.", "À partir du seuil, l'aération est recommandée si l'humidité absolue intérieure dépasse celle de l'extérieur de plus de cette valeur. 0 = comparaison directe ; 0,5 évite les très petits écarts. Aucun assistant requis.", "A partir del umbral, se recomienda ventilar si la humedad absoluta interior supera a la exterior en más de este valor. 0 = comparación directa; 0,5 evita diferencias muy pequeñas. No requiere ayudantes.", "A partire dalla soglia, si consiglia di aerare se l'umidità assoluta interna supera quella esterna di più di questo valore. 0 = confronto diretto; 0,5 evita differenze minime. Non servono aiutanti.", "Vanaf de drempel wordt ventileren aanbevolen als de absolute luchtvochtigheid binnen meer dan deze waarde hoger is dan buiten. 0 = directe vergelijking; 0,5 voorkomt zeer kleine verschillen. Geen helpers nodig.", "Od progu wietrzenie jest zalecane, jeśli wilgotność bezwzględna wewnątrz przewyższa zewnętrzną o więcej niż tę wartość. 0 = bezpośrednie porównanie; 0,5 pomija bardzo małe różnice. Bez encji pomocniczych."],
    "Absolute Feuchte innen / außen zusätzlich anzeigen": ["Also show indoor / outdoor absolute humidity", "Afficher aussi l'humidité absolue intérieure / extérieure", "Mostrar también la humedad absoluta interior / exterior", "Mostra anche l'umidità assoluta interna / esterna", "Ook absolute luchtvochtigheid binnen / buiten tonen", "Pokaż także wilgotność bezwzględną wewnątrz / na zewnątrz"],
    "Text: Lüften empfohlen": ["Text: ventilation recommended", "Texte : aération recommandée", "Texto: se recomienda ventilar", "Testo: aerazione consigliata", "Tekst: ventileren aanbevolen", "Tekst: zalecane wietrzenie"],
    "Text: Lüften nicht notwendig": ["Text: ventilation not necessary", "Texte : aération non nécessaire", "Texto: no es necesario ventilar", "Testo: aerazione non necessaria", "Tekst: ventileren niet nodig", "Tekst: wietrzenie nie jest konieczne"],
    "Text: Status unbekannt": ["Text: status unknown", "Texte : état inconnu", "Texto: estado desconocido", "Testo: stato sconosciuto", "Tekst: status onbekend", "Tekst: stan nieznany"],
    "Farbe: Lüften empfohlen": ["Color: ventilation recommended", "Couleur : aération recommandée", "Color: se recomienda ventilar", "Colore: aerazione consigliata", "Kleur: ventileren aanbevolen", "Kolor: zalecane wietrzenie"],
    "Farbe: Lüften nicht notwendig": ["Color: ventilation not necessary", "Couleur : aération non nécessaire", "Color: no es necesario ventilar", "Colore: aerazione non necessaria", "Kleur: ventileren niet nodig", "Kolor: wietrzenie nie jest konieczne"],
    "Farbe: Status unbekannt": ["Color: status unknown", "Couleur : état inconnu", "Color: estado desconocido", "Colore: stato sconosciuto", "Kleur: status onbekend", "Kolor: stan nieznany"],
    "Standard-Lüftungstexte wiederherstellen": ["Restore default ventilation texts", "Rétablir les textes d'aération par défaut", "Restaurar textos de ventilación predeterminados", "Ripristina i testi di aerazione predefiniti", "Standaardteksten ventilatie herstellen", "Przywróć domyślne teksty wietrzenia"],
    "Eigene Texte bleiben in jeder Sprache erhalten. Standardtexte werden automatisch übersetzt.": ["Custom texts are kept in every language. Default texts are translated automatically.", "Les textes personnalisés sont conservés dans toutes les langues. Les textes par défaut sont traduits automatiquement.", "Los textos personalizados se conservan en todos los idiomas. Los textos predeterminados se traducen automáticamente.", "I testi personalizzati restano invariati in ogni lingua. I testi predefiniti vengono tradotti automaticamente.", "Eigen teksten blijven in elke taal behouden. Standaardteksten worden automatisch vertaald.", "Własne teksty pozostają bez zmian w każdym języku. Teksty domyślne są tłumaczone automatycznie."],
    "Luftfeuchtigkeit – Farbbewertung": ["Humidity – color evaluation", "Humidité – évaluation par couleur", "Humedad – evaluación por colores", "Umidità – valutazione per colore", "Luchtvochtigheid – kleurbeoordeling", "Wilgotność – ocena kolorystyczna"],
    "Farbmodus": ["Color mode", "Mode de couleur", "Modo de color", "Modalità colore", "Kleurmodus", "Tryb kolorów"],
    "Feste Bewertungsstufen": ["Fixed color thresholds", "Seuils de couleur fixes", "Umbrales de color fijos", "Soglie di colore fisse", "Vaste kleurdrempels", "Stałe progi kolorów"],
    "Fließender Farbwechsel (3 Farben, ab Startwert)": ["Smooth color transition (3 colors, from start value)", "Transition progressive (3 couleurs, à partir du seuil initial)", "Transición suave (3 colores, desde el valor inicial)", "Transizione graduale (3 colori, dal valore iniziale)", "Vloeiende kleurovergang (3 kleuren, vanaf startwaarde)", "Płynne przejście (3 kolory, od wartości początkowej)"],
    "Grundfarbe (unterhalb der ersten Stufe)": ["Base color (below first threshold)", "Couleur de base (sous le premier seuil)", "Color base (por debajo del primer umbral)", "Colore base (sotto la prima soglia)", "Basiskleur (onder eerste drempel)", "Kolor bazowy (poniżej pierwszego progu)"],
    "Ab (%)": ["From (%)", "À partir de (%)", "Desde (%)", "Da (%)", "Vanaf (%)", "Od (%)"],
    "Farbe": ["Color", "Couleur", "Color", "Colore", "Kleur", "Kolor"],
    "+ Stufe hinzufügen": ["+ Add threshold", "+ Ajouter un seuil", "+ Añadir umbral", "+ Aggiungi soglia", "+ Drempel toevoegen", "+ Dodaj próg"],
    "Standardwerte": ["Defaults", "Valeurs par défaut", "Valores predeterminados", "Valori predefiniti", "Standaardwaarden", "Wartości domyślne"],
    "Die jeweils höchste erreichte Grenze gilt. Grenzen können beliebig angeordnet, hinzugefügt oder entfernt werden.": ["The highest reached threshold applies. Thresholds can be reordered, added or removed.", "Le seuil le plus élevé atteint s'applique. Les seuils peuvent être réordonnés, ajoutés ou supprimés.", "Se aplica el umbral más alto alcanzado. Los umbrales se pueden reordenar, añadir o eliminar.", "Si applica la soglia più alta raggiunta. Le soglie si possono riordinare, aggiungere o eliminare.", "De hoogste bereikte drempel geldt. Drempels kunnen worden herschikt, toegevoegd of verwijderd.", "Obowiązuje najwyższy osiągnięty próg. Progi można dowolnie porządkować, dodawać i usuwać."],
    "Startwert (%)": ["Start value (%)", "Valeur initiale (%)", "Valor inicial (%)", "Valore iniziale (%)", "Startwaarde (%)", "Wartość początkowa (%)"],
    "Mittelwert (%)": ["Middle value (%)", "Valeur intermédiaire (%)", "Valor intermedio (%)", "Valore intermedio (%)", "Middenwaarde (%)", "Wartość pośrednia (%)"],
    "Endwert (%)": ["End value (%)", "Valeur finale (%)", "Valor final (%)", "Valore finale (%)", "Eindwaarde (%)", "Wartość końcowa (%)"],
    "Startwert < Mittelwert < Endwert. Zwischen den drei Punkten wird die Farbe des gesamten gefüllten Balkens stufenlos gemischt. Unterhalb gilt die Startfarbe, oberhalb die Endfarbe. Die Lüftungslogik bleibt davon unabhängig.": ["Start < middle < end. Between the three points, the entire filled bar changes color smoothly. Below the start and above the end, the respective color remains constant. Ventilation advice is independent.", "Début < milieu < fin. Entre les trois points, la couleur de toute la partie remplie de la barre évolue progressivement. En dessous et au-dessus, la couleur reste constante. Le conseil d'aération est indépendant.", "Inicio < medio < fin. Entre los tres puntos cambia suavemente el color de toda la parte llena de la barra. Por debajo y por encima se mantiene el color correspondiente. La recomendación de ventilación es independiente.", "Inizio < centro < fine. Tra i tre punti il colore dell'intera parte piena della barra cambia gradualmente. Prima e dopo rimane costante. Il consiglio di aerazione è indipendente.", "Start < midden < eind. Tussen de drie punten verandert de kleur van de hele gevulde balk geleidelijk. Daaronder en daarboven blijft de kleur constant. Het ventilatieadvies staat hier los van.", "Początek < środek < koniec. Między trzema punktami kolor całej wypełnionej części paska zmienia się płynnie. Poniżej i powyżej kolor pozostaje stały. Zalecenie wietrzenia jest niezależne."],
    "0 % – Startfarbe": ["0% – start color", "0 % – couleur initiale", "0 % – color inicial", "0% – colore iniziale", "0% – startkleur", "0% – kolor początkowy"],
    "ab Startwert fließend": ["smooth from start", "progressif dès le début", "gradual desde el inicio", "graduale dall'inizio", "vloeiend vanaf start", "płynnie od początku"],
    "Vorschau: Luftfeuchtigkeit": ["Preview: humidity", "Aperçu : humidité", "Vista previa: humedad", "Anteprima: umidità", "Voorbeeld: luchtvochtigheid", "Podgląd: wilgotność"],
    "Standard-Farbpunkte": ["Default color points", "Points de couleur par défaut", "Puntos de color predeterminados", "Punti colore predefiniti", "Standaardkleurpunten", "Domyślne punkty kolorów"],
    "Darstellung – Hintergrund und Rahmen": ["Appearance – background and border", "Apparence – arrière-plan et bordure", "Apariencia – fondo y borde", "Aspetto – sfondo e bordo", "Weergave – achtergrond en rand", "Wygląd – tło i obramowanie"],
    "Textfarbe": ["Text color", "Couleur du texte", "Color del texto", "Colore del testo", "Tekstkleur", "Kolor tekstu"],
    "Hintergrundfarbe": ["Background color", "Couleur d'arrière-plan", "Color de fondo", "Colore di sfondo", "Achtergrondkleur", "Kolor tła"],
    "Deckkraft Hintergrund": ["Background opacity", "Opacité de l'arrière-plan", "Opacidad del fondo", "Opacità dello sfondo", "Dekking achtergrond", "Krycie tła"],
    "0 % Deckkraft = vollständig transparent, 100 % = vollständig deckend. Text, Icons und Messwerte bleiben unverändert sichtbar.": ["0% opacity = fully transparent, 100% = fully opaque. Text, icons and readings remain fully visible.", "0 % d'opacité = totalement transparent, 100 % = totalement opaque. Les textes, icônes et mesures restent visibles.", "0 % de opacidad = totalmente transparente, 100 % = totalmente opaco. Los textos, iconos y valores permanecen visibles.", "0% di opacità = completamente trasparente, 100% = completamente opaco. Testi, icone e valori restano visibili.", "0% dekking = volledig transparant, 100% = volledig ondoorzichtig. Tekst, pictogrammen en meetwaarden blijven zichtbaar.", "0% krycia = pełna przezroczystość, 100% = pełne krycie. Tekst, ikony i pomiary pozostają widoczne."],
    "Rahmenfarbe": ["Border color", "Couleur de bordure", "Color del borde", "Colore del bordo", "Randkleur", "Kolor obramowania"],
    "Deckkraft Rahmen": ["Border opacity", "Opacité de la bordure", "Opacidad del borde", "Opacità del bordo", "Dekking rand", "Krycie obramowania"],
    "Rahmenbreite (px)": ["Border width (px)", "Épaisseur de la bordure (px)", "Grosor del borde (px)", "Spessore del bordo (px)", "Randbreedte (px)", "Grubość obramowania (px)"],
    "Eckenradius (px)": ["Corner radius (px)", "Rayon des angles (px)", "Radio de las esquinas (px)", "Raggio degli angoli (px)", "Hoekradius (px)", "Promień narożników (px)"],
    "Rahmenbreite 0 = kein Rahmen. Eckenradius 0 = eckige Karte.": ["Border width 0 = no border. Corner radius 0 = square corners.", "Épaisseur 0 = sans bordure. Rayon 0 = angles droits.", "Grosor 0 = sin borde. Radio 0 = esquinas rectas.", "Spessore 0 = nessun bordo. Raggio 0 = angoli retti.", "Randbreedte 0 = geen rand. Hoekradius 0 = rechte hoeken.", "Grubość 0 = brak obramowania. Promień 0 = ostre narożniki."],
    "Schatten anzeigen": ["Show shadow", "Afficher l'ombre", "Mostrar sombra", "Mostra ombra", "Schaduw tonen", "Pokaż cień"],
    "Vorschau": ["Preview", "Aperçu", "Vista previa", "Anteprima", "Voorbeeld", "Podgląd"],
    "Standarddarstellung wiederherstellen": ["Restore default appearance", "Rétablir l'apparence par défaut", "Restaurar apariencia predeterminada", "Ripristina aspetto predefinito", "Standaardweergave herstellen", "Przywróć domyślny wygląd"],
    "Icons und Farben": ["Icons and colors", "Icônes et couleurs", "Iconos y colores", "Icone e colori", "Pictogrammen en kleuren", "Ikony i kolory"],
    "Wähle ein Symbol aus den Vorschlägen oder ein beliebiges Home-Assistant-Icon (z. B. mdi:sofa). Die Farben gelten nur für diese Karte.": ["Choose a suggested icon or any Home Assistant icon (e.g. mdi:sofa). Colors apply only to this card.", "Choisissez une icône proposée ou une icône Home Assistant (p. ex. mdi:sofa). Les couleurs ne concernent que cette carte.", "Elige un icono sugerido o cualquier icono de Home Assistant (p. ej., mdi:sofa). Los colores solo se aplican a esta tarjeta.", "Scegli un'icona suggerita o una qualsiasi icona di Home Assistant (es. mdi:sofa). I colori si applicano solo a questa scheda.", "Kies een voorgesteld pictogram of een Home Assistant-pictogram (bijv. mdi:sofa). De kleuren gelden alleen voor deze kaart.", "Wybierz proponowaną ikonę lub dowolną ikonę Home Assistant (np. mdi:sofa). Kolory dotyczą tylko tej karty."],
    "Standard-Icons und Farben": ["Default icons and colors", "Icônes et couleurs par défaut", "Iconos y colores predeterminados", "Icone e colori predefiniti", "Standaardpictogrammen en kleuren", "Domyślne ikony i kolory"],
    "Temperatur innen": ["Indoor temperature", "Température intérieure", "Temperatura interior", "Temperatura interna", "Temperatuur binnen", "Temperatura wewnętrzna"],
    "Luftfeuchtigkeit innen": ["Indoor humidity", "Humidité intérieure", "Humedad interior", "Umidità interna", "Luchtvochtigheid binnen", "Wilgotność wewnętrzna"],
    "Temperatur außen": ["Outdoor temperature", "Température extérieure", "Temperatura exterior", "Temperatura esterna", "Temperatuur buiten", "Temperatura zewnętrzna"],
    "Luftfeuchtigkeit außen": ["Outdoor humidity", "Humidité extérieure", "Humedad exterior", "Umidità esterna", "Luchtvochtigheid buiten", "Wilgotność zewnętrzna"],
    "Startfarbe": ["Start color", "Couleur initiale", "Color inicial", "Colore iniziale", "Startkleur", "Kolor początkowy"],
    "Mittelfarbe": ["Middle color", "Couleur intermédiaire", "Color intermedio", "Colore intermedio", "Middenkleur", "Kolor pośredni"],
    "Endfarbe": ["End color", "Couleur finale", "Color final", "Colore finale", "Eindkleur", "Kolor końcowy"],
    "Farbskala": ["Color scale", "Échelle de couleurs", "Escala de colores", "Scala colori", "Kleurschaal", "Skala kolorów"],
    "Feuchtigkeit simulieren": ["Simulate humidity", "Simuler l'humidité", "Simular humedad", "Simula umidità", "Luchtvochtigheid simuleren", "Symuluj wilgotność"],
    "Darstellungsvorschau auf Schachbrettmuster": ["Appearance preview on checkerboard", "Aperçu sur fond quadrillé", "Vista previa sobre fondo cuadriculado", "Anteprima su sfondo a scacchi", "Voorbeeld op schaakbordpatroon", "Podgląd na tle szachownicy"],
    "Raum-Icon": ["Room icon", "Icône de pièce", "Icono de habitación", "Icona della stanza", "Ruimtepictogram", "Ikona pomieszczenia"],
    "Farbe des Raum-Icons": ["Room icon color", "Couleur de l'icône de pièce", "Color del icono de habitación", "Colore dell'icona della stanza", "Kleur ruimtepictogram", "Kolor ikony pomieszczenia"],
    "Raum-Icon Vorschläge": ["Suggested room icons", "Icônes de pièce suggérées", "Iconos de habitación sugeridos", "Icone della stanza suggerite", "Voorgestelde ruimtepictogrammen", "Proponowane ikony pomieszczeń"],
    "Luftfeuchtigkeits-Icon": ["Humidity icon", "Icône d'humidité", "Icono de humedad", "Icona dell'umidità", "Luchtvochtigheidspictogram", "Ikona wilgotności"],
    "Farbe des Luftfeuchtigkeits-Icons": ["Humidity icon color", "Couleur de l'icône d'humidité", "Color del icono de humedad", "Colore dell'icona dell'umidità", "Kleur luchtvochtigheidspictogram", "Kolor ikony wilgotności"],
    "Feuchtigkeits-Icon Vorschläge": ["Suggested humidity icons", "Icônes d'humidité suggérées", "Iconos de humedad sugeridos", "Icone dell'umidità suggerite", "Voorgestelde luchtvochtigheidspictogrammen", "Proponowane ikony wilgotności"],
    "Temperatur": ["Temperature", "Température", "Temperatura", "Temperatura", "Temperatuur", "Temperatura"],
    "Wohnen": ["Living room", "Salon", "Salón", "Soggiorno", "Woonkamer", "Salon"],
    "Schlafen": ["Bedroom", "Chambre", "Dormitorio", "Camera da letto", "Slaapkamer", "Sypialnia"],
    "Bad": ["Bathroom", "Salle de bains", "Baño", "Bagno", "Badkamer", "Łazienka"],
    "Küche": ["Kitchen", "Cuisine", "Cocina", "Cucina", "Keuken", "Kuchnia"],
    "Büro": ["Office", "Bureau", "Despacho", "Ufficio", "Kantoor", "Biuro"],
    "Flur": ["Hallway", "Couloir", "Pasillo", "Corridoio", "Hal", "Korytarz"],
    "Keller": ["Basement", "Cave", "Sótano", "Cantina", "Kelder", "Piwnica"],
    "Außen": ["Outside", "Extérieur", "Exterior", "Esterno", "Buiten", "Na zewnątrz"],
    "Garage": ["Garage", "Garage", "Garaje", "Garage", "Garage", "Garaż"],
    "Kinderzimmer": ["Children's room", "Chambre d'enfant", "Habitación infantil", "Camera dei bambini", "Kinderkamer", "Pokój dziecięcy"],
    "Feuchte": ["Humidity", "Humidité", "Humedad", "Umidità", "Vochtigheid", "Wilgotność"],
    "Tropfen": ["Drop", "Goutte", "Gota", "Goccia", "Druppel", "Kropla"],
    "Kontur": ["Outline", "Contour", "Contorno", "Contorno", "Omtrek", "Kontur"],
    "Wasser / Temperatur": ["Water / temperature", "Eau / température", "Agua / temperatura", "Acqua / temperatura", "Water / temperatuur", "Woda / temperatura"],
    "Entität auswählen …": ["Select entity …", "Sélectionner une entité …", "Seleccionar entidad …", "Seleziona entità …", "Entiteit selecteren …", "Wybierz encję …"],
    "Passende Sensoren": ["Matching sensors", "Capteurs correspondants", "Sensores coincidentes", "Sensori corrispondenti", "Passende sensoren", "Pasujące czujniki"],
    "Weitere Entitäten": ["Other entities", "Autres entités", "Otras entidades", "Altre entità", "Overige entiteiten", "Pozostałe encje"],
    "{value} (nicht in der Liste)": ["{value} (not in list)", "{value} (hors liste)", "{value} (no está en la lista)", "{value} (non in elenco)", "{value} (niet in de lijst)", "{value} (brak na liście)"],
    "Stufe {n}: ab Prozent": ["Threshold {n}: from percent", "Seuil {n} : à partir de (%)", "Umbral {n}: desde (%)", "Soglia {n}: da (%)", "Drempel {n}: vanaf (%)", "Próg {n}: od (%)"],
    "Stufe {n}: Farbe": ["Threshold {n}: color", "Seuil {n} : couleur", "Umbral {n}: color", "Soglia {n}: colore", "Drempel {n}: kleur", "Próg {n}: kolor"],
    "Stufe {n} entfernen": ["Remove threshold {n}", "Supprimer le seuil {n}", "Eliminar umbral {n}", "Rimuovi soglia {n}", "Drempel {n} verwijderen", "Usuń próg {n}"],
    "Klima": ["Climate", "Climat", "Clima", "Clima", "Klimaat", "Klimat"],
    "Luftfeuchtigkeit": ["Humidity", "Humidité", "Humedad", "Umidità", "Luchtvochtigheid", "Wilgotność"],
    "Lüften empfohlen": ["Ventilation recommended", "Aération recommandée", "Se recomienda ventilar", "Aerazione consigliata", "Ventileren aanbevolen", "Zalecane wietrzenie"],
    "Lüften nicht notwendig": ["Ventilation not necessary", "Aération non nécessaire", "No es necesario ventilar", "Aerazione non necessaria", "Ventileren niet nodig", "Wietrzenie nie jest konieczne"],
    "Status unbekannt": ["Status unknown", "État inconnu", "Estado desconocido", "Stato sconosciuto", "Status onbekend", "Stan nieznany"],
    "Innen {indoor} · Außen {outdoor} g/m³": ["Indoor {indoor} · Outdoor {outdoor} g/m³", "Int. {indoor} · Ext. {outdoor} g/m³", "Int. {indoor} · Ext. {outdoor} g/m³", "Int. {indoor} · Est. {outdoor} g/m³", "Binnen {indoor} · Buiten {outdoor} g/m³", "Wew. {indoor} · Zew. {outdoor} g/m³"],
    "Raumluftfeuchtigkeit {rh} % liegt unter dem Schwellwert von {threshold} %. Keine feuchtebedingte Lüftungsempfehlung.": ["Indoor humidity {rh}% is below the {threshold}% threshold. No moisture-based ventilation advice.", "L'humidité intérieure de {rh} % est sous le seuil de {threshold} %. Pas de conseil d'aération lié à l'humidité.", "La humedad interior del {rh} % está por debajo del umbral del {threshold} %. No se recomienda ventilar por humedad.", "L'umidità interna del {rh}% è sotto la soglia del {threshold}%. Nessun consiglio di aerazione legato all'umidità.", "De luchtvochtigheid binnen ({rh}%) ligt onder de drempel van {threshold}%. Geen vochtgerelateerd ventilatieadvies.", "Wilgotność wewnętrzna {rh}% jest poniżej progu {threshold}%. Brak zalecenia wietrzenia ze względu na wilgotność."],
    "Lüftungsempfehlung: Sensor fehlt, ist nicht verfügbar oder hat eine ungeeignete Einheit.": ["Ventilation advice: sensor missing, unavailable or using an unsuitable unit.", "Conseil d'aération : capteur manquant, indisponible ou unité inadaptée.", "Recomendación de ventilación: sensor ausente, no disponible o con una unidad inadecuada.", "Consiglio di aerazione: sensore mancante, non disponibile o con unità non adatta.", "Ventilatieadvies: sensor ontbreekt, is niet beschikbaar of heeft een ongeschikte eenheid.", "Zalecenie wietrzenia: czujnik nie istnieje, jest niedostępny lub ma nieodpowiednią jednostkę."],
    "Raumluftfeuchtigkeit: {rh} %. Schwellwert: {threshold} %. Absolute Feuchte: innen {indoor} g/m³, außen {outdoor} g/m³. Differenz: {difference} g/m³. Mindestdifferenz: {minimum} g/m³.": ["Indoor humidity: {rh}%. Threshold: {threshold}%. Absolute humidity: indoor {indoor} g/m³, outdoor {outdoor} g/m³. Difference: {difference} g/m³. Minimum difference: {minimum} g/m³.", "Humidité intérieure : {rh} %. Seuil : {threshold} %. Humidité absolue : int. {indoor} g/m³, ext. {outdoor} g/m³. Écart : {difference} g/m³. Écart minimal : {minimum} g/m³.", "Humedad interior: {rh} %. Umbral: {threshold} %. Humedad absoluta: interior {indoor} g/m³, exterior {outdoor} g/m³. Diferencia: {difference} g/m³. Diferencia mínima: {minimum} g/m³.", "Umidità interna: {rh}%. Soglia: {threshold}%. Umidità assoluta: interna {indoor} g/m³, esterna {outdoor} g/m³. Differenza: {difference} g/m³. Differenza minima: {minimum} g/m³.", "Luchtvochtigheid binnen: {rh}%. Drempel: {threshold}%. Absolute luchtvochtigheid: binnen {indoor} g/m³, buiten {outdoor} g/m³. Verschil: {difference} g/m³. Minimaal verschil: {minimum} g/m³.", "Wilgotność wewnętrzna: {rh}%. Próg: {threshold}%. Wilgotność bezwzględna: wew. {indoor} g/m³, zew. {outdoor} g/m³. Różnica: {difference} g/m³. Minimalna różnica: {minimum} g/m³."],
    "Ungültige Konfiguration": ["Invalid configuration", "Configuration non valide", "Configuración no válida", "Configurazione non valida", "Ongeldige configuratie", "Nieprawidłowa konfiguracja"]
  });
  function normalizeLanguage(value) {
    const base=String(value ?? '').trim().toLowerCase().split(/[-_]/)[0];
    return LANGUAGES.includes(base) ? base : 'en';
  }
  function resolveLanguage(config,hass) {
    const selected=String(config?.language ?? 'auto').trim().toLowerCase();
    return selected && selected!=='auto' ? normalizeLanguage(selected) : normalizeLanguage(hass?.language || hass?.locale?.language || 'en');
  }
  function translate(lang,key,vars={}) {
    const i=LANGUAGES.indexOf(lang);
    const variants=Object.prototype.hasOwnProperty.call(TRANSLATIONS,key) ? TRANSLATIONS[key] : undefined;
    const text=lang==='de' ? key : (variants?.[i-1] ?? variants?.[0] ?? key);
    return text.replace(/\{(\w+)\}/g,(token,name)=>Object.prototype.hasOwnProperty.call(vars,name)?String(vars[name]):token);
  }
  const VENT_TEXT_KEYS=['ventilation_yes_text','ventilation_no_text','ventilation_unknown_text'];
  function localizedValue(raw,key,lang) {
    // Never translate explicit user-entered names or status text, including an empty string.
    return raw?.[key] == null ? translate(lang,DEFAULTS[key]) : String(raw[key]);
  }
  // Capture original static strings once. Updating language does not replace controls or input values.
  function captureTranslations(root) {
    const entries=[];
    const known=k=>Object.prototype.hasOwnProperty.call(TRANSLATIONS,k);
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()) {
      const node=walker.currentNode, raw=node.nodeValue, key=raw.trim();
      if(node.parentElement?.tagName==='STYLE' || !known(key)) continue;
      entries.push(lang=>{node.nodeValue=raw.replace(key,()=>translate(lang,key));});
    }
    for(const element of root.querySelectorAll('[data-label],[placeholder],[aria-label],[title]')) {
      for(const attr of ['data-label','placeholder','aria-label','title']) {
        const key=element.getAttribute(attr);
        if(key && known(key)) entries.push(lang=>element.setAttribute(attr,translate(lang,key)));
      }
    }
    return entries;
  }
  const cloneLevels = (levels) => levels.map((level) => ({ ...level }));
  const number = (v) => {
    if (v === null || v === undefined || typeof v === 'boolean' || String(v).trim() === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const validColor = (value, fallback) => typeof value === 'string' && CSS.supports('color', value) ? value : fallback;
  const validIcon = (value, fallback) => typeof value === 'string' && /^[a-z][a-z0-9_-]*:[a-z0-9][a-z0-9_-]*$/i.test(value.trim()) ? value.trim() : fallback;
  // Appearance colors are six-digit RGB; opacity is independently stored as 0–100 percent.
  const APPEARANCE_NUMBERS = { background_opacity: [0,100], border_opacity: [0,100], border_width: [0,8], border_radius: [0,40] };
  const APPEARANCE_KEYS = ['background_color','background_opacity','border_color','border_opacity','border_width','border_radius','show_shadow','text_color'];
  const hexColor = (value, fallback) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value.trim()) ? value.trim().toLowerCase() : fallback;
  function rgba(hex, opacity) {
    const rgb = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
    return `rgba(${rgb.join(', ')}, ${opacity/100})`;
  }
  function applyAppearance(element, c) {
    element.style.setProperty('--klima-background',rgba(c.background_color,c.background_opacity));
    element.style.setProperty('--klima-border-color',rgba(c.border_color,c.border_opacity));
    element.style.setProperty('--klima-border-width',`${c.border_width}px`);
    element.style.setProperty('--klima-radius',`${c.border_radius}px`);
    element.style.setProperty('--klima-shadow',c.show_shadow ? '0 0 5px black' : 'none');
  }
  const GRADIENT_POINTS = ['start','middle','end'];
  const gradientPositionKey = (point) => `humidity_gradient_${point}`;
  const gradientColorKey = (point) => `humidity_gradient_${point}_color`;
  const GRADIENT_KEYS = GRADIENT_POINTS.flatMap(p=>[gradientPositionKey(p),gradientColorKey(p)]);
  function gradientStops(c) {
    return GRADIENT_POINTS.map(p=>({from:c[gradientPositionKey(p)],color:c[gradientColorKey(p)]}));
  }
  function blendHex(a,b,t) {
    const channels = [1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t));
    return '#'+channels.map(n=>n.toString(16).padStart(2,'0')).join('');
  }
  function gradientColor(value,c) {
    const [a,b,d] = gradientStops(c);
    if(value<=a.from) return a.color;
    if(value>=d.from) return d.color;
    if(value<=b.from) return blendHex(a.color,b.color,(value-a.from)/(b.from-a.from));
    return blendHex(b.color,d.color,(value-b.from)/(d.from-b.from));
  }
  function configWithDefaults(config = {}) {
    const result = { ...DEFAULTS, ...config };
    // Preserve all v1.0.0 icon colors; room_icon_color wins when explicitly set.
    result.room_icon_color = validColor(config.room_icon_color ?? config.temperature_icon_color, DEFAULTS.room_icon_color);
    result.humidity_icon_color = validColor(result.humidity_icon_color, DEFAULTS.humidity_icon_color);
    result.room_icon = validIcon(result.room_icon, DEFAULTS.room_icon);
    result.humidity_icon = validIcon(result.humidity_icon, DEFAULTS.humidity_icon);
    for (const key of ['background_color','border_color']) result[key] = hexColor(result[key],DEFAULTS[key]);
    for (const [key,[min,max]] of Object.entries(APPEARANCE_NUMBERS)) {
      const n = number(result[key]);
      result[key] = n === null ? DEFAULTS[key] : clamp(Math.round(n),min,max);
    }
    result.show_shadow = typeof result.show_shadow === 'boolean' ? result.show_shadow : DEFAULTS.show_shadow;
    result.humidity_levels = Array.isArray(config.humidity_levels)
      ? config.humidity_levels.flatMap((level) => {
          const from = number(level?.from);
          if (from === null || from < 0 || from > 100) return [];
          return [{ from, color: validColor(level?.color, DEFAULTS.humidity_base_color) }];
        })
      : cloneLevels(DEFAULT_LEVELS);
    result.humidity_color_mode = result.humidity_color_mode === 'gradient' ? 'gradient' : 'steps';
    for (const point of GRADIENT_POINTS) {
      const pos=gradientPositionKey(point), color=gradientColorKey(point);
      const n=number(result[pos]);
      result[pos]=n===null ? DEFAULTS[pos] : clamp(Math.round(n*10)/10,0,100);
      result[color]=hexColor(result[color],DEFAULTS[color]);
    }
    const stops=gradientStops(result);
    if (!(stops[0].from<stops[1].from && stops[1].from<stops[2].from)) {
      for(const point of GRADIENT_POINTS) result[gradientPositionKey(point)]=DEFAULTS[gradientPositionKey(point)];
    }
    const difference = number(result.minimum_difference);
    result.minimum_difference = difference === null ? 0 : Math.max(0, difference);
    const minHumidity = number(result.minimum_indoor_humidity);
    result.minimum_indoor_humidity = minHumidity === null ? DEFAULTS.minimum_indoor_humidity : clamp(minHumidity,0,100);
    return result;
  }
  function stateFor(hass, id) { return id ? hass?.states?.[id] : undefined; }
  function readTemperature(hass, id) {
    const state = stateFor(hass, id);
    const raw = number(state?.state);
    const unit = String(state?.attributes?.unit_of_measurement || '°C');
    if (raw === null) return { raw: null, celsius: null, unit, display: '–' };
    const normalized = unit.trim().toUpperCase().replace(/\s/g, '');
    let celsius = null;
    if (['°C', 'C', 'CELSIUS'].includes(normalized)) celsius = raw;
    else if (['°F', 'F', 'FAHRENHEIT'].includes(normalized)) celsius = (raw - 32) * 5 / 9;
    else if (['K', 'KELVIN'].includes(normalized)) celsius = raw - 273.15;
    return { raw, celsius, unit, display: `${state.state} ${unit}` };
  }
  function readHumidity(hass, id) {
    const state = stateFor(hass, id);
    const raw = number(state?.state);
    const unit = String(state?.attributes?.unit_of_measurement || '%');
    const percent = raw !== null && raw >= 0 && raw <= 100 && unit.trim() === '%' ? raw : null;
    return { raw, percent, unit, display: raw === null ? `– ${unit}` : `${raw.toFixed(1)} ${unit}` };
  }
  // Magnus approximation. RH is in percent, T in Celsius, result in g/m³.
  function absoluteHumidity(t, rh) {
    if (t === null || rh === null || !Number.isFinite(t) || !Number.isFinite(rh) || t < -80 || t > 80 || rh < 0 || rh > 100) return null;
    const saturation = 6.112 * Math.exp((17.62 * t) / (243.12 + t));
    return 216.7 * saturation * (rh / 100) / (273.15 + t);
  }
  function humidityColor(value, config) {
    let color = validColor(config.humidity_base_color, DEFAULTS.humidity_base_color);
    if (value === null) return 'transparent';
    if (config.humidity_color_mode === 'gradient') return gradientColor(value,config);
    const levels = [...config.humidity_levels].sort((a, b) => a.from - b.from);
    for (const level of levels) if (value >= level.from) color = level.color;
    return color;
  }
  function getVentilation(relative, indoor, outdoor, config) {
    if (relative === null) return 'unknown';
    // Below the user-defined RH threshold, no humidity-driven ventilation is needed.
    if (relative < config.minimum_indoor_humidity) return 'no';
    if (indoor === null || outdoor === null) return 'unknown';
    return indoor - outdoor > config.minimum_difference ? 'yes' : 'no';
  }
  function moreInfo(host, entityId) {
    if (!entityId) return;
    host.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }));
  }
  const CARD_TEMPLATE = `
    <style>
      :host { display:block; min-width:0; --klima-text:#fff; --klima-temp:#ffa500; --klima-hum:#00bfff; }
      ha-card { display:block; box-sizing:border-box; color:var(--klima-text); background:var(--klima-background,transparent); box-shadow:var(--klima-shadow,0 0 5px black); border:var(--klima-border-width,0px) solid var(--klima-border-color,transparent); border-radius:var(--klima-radius,12px); padding:12px 12px 10px; min-height:118px; overflow:hidden; --ha-card-border-width:var(--klima-border-width,0px); --ha-card-border-color:var(--klima-border-color,transparent); --ha-card-border-radius:var(--klima-radius,12px); }
      button { appearance:none; border:0; background:none; color:inherit; font:inherit; padding:0; margin:0; text-align:left; width:100%; cursor:pointer; box-sizing:border-box; }
      button:disabled { cursor:default; opacity:1; }
      button:focus-visible { outline:2px solid var(--primary-color,#03a9f4); outline-offset:3px; border-radius:4px; }
      .top { display:grid; grid-template-columns:26px minmax(0,1fr) auto; gap:8px; align-items:center; height:30px; margin-bottom:14px; }
      .top ha-icon { color:var(--klima-temp); --mdc-icon-size:20px; width:22px; height:22px; display:flex; align-items:center; justify-content:flex-start; }
      .name,.temperature { font-size:18px; font-weight:700; line-height:20px; white-space:nowrap; }
      .name { min-width:0; overflow:hidden; text-overflow:ellipsis; }
      .temperature { text-align:right; }
      .humidity-button { display:block; height:20px; }
      .bar { display:block; box-sizing:border-box; position:relative; width:100%; height:18px; border-radius:999px; border:1px solid rgba(255,255,255,.16); overflow:hidden; }
      .fill { position:absolute; inset:0 auto 0 0; width:0%; border-radius:999px; transition:width .35s ease,background-color .2s ease; z-index:1; }
      .bar-left,.bar-right { position:absolute; top:50%; transform:translateY(-50%); height:18px; display:flex; align-items:center; z-index:3; pointer-events:none; }
      .bar-left { left:8px; line-height:0; }
      .bar-left ha-icon { --mdc-icon-size:15px; color:var(--klima-hum); filter:drop-shadow(0 0 2px rgba(0,0,0,.9)); }
      .bar-right { right:7px; font-size:12px; font-weight:700; line-height:1; color:var(--klima-text); text-shadow:0 0 2px rgba(0,0,0,.9),0 0 4px rgba(0,0,0,.9); }
      .vent { text-align:center; font-size:13px; font-weight:600; line-height:15px; min-height:18px; margin-top:8px; display:flex; align-items:center; justify-content:center; }
      .absolute { text-align:center; font-size:11px; opacity:.8; line-height:15px; margin-top:3px; }
      [hidden] { display:none !important; }
      @media (prefers-reduced-motion: reduce) { .fill { transition:none; } }
    </style>
    <ha-card>
      <button class="top" type="button">
        <ha-icon icon="mdi:thermometer"></ha-icon><span class="name"></span><span class="temperature">–</span>
      </button>
      <button class="humidity-button" type="button">
        <span class="bar"><span class="fill"></span><span class="bar-left"><ha-icon icon="mdi:water-percent"></ha-icon></span><span class="bar-right">– %</span></span>
      </button>
      <div class="vent" role="status" aria-live="polite"></div>
      <div class="absolute" hidden></div>
    </ha-card>`;
  class RoomClimateCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = CARD_TEMPLATE;
      this._els = Object.fromEntries(['top','name','temperature','humidity-button','bar','fill','bar-right','vent','absolute'].map(k => [k,this.shadowRoot.querySelector('.'+k)]));
      this._els.roomIcon = this.shadowRoot.querySelector('.top ha-icon');
      this._els.humidityIcon = this.shadowRoot.querySelector('.bar-left ha-icon');
      this._els.top.addEventListener('click', () => moreInfo(this, this._config?.temperature_entity));
      this._els['humidity-button'].addEventListener('click', () => moreInfo(this, this._config?.humidity_entity));
    }
    static getConfigElement() { return document.createElement(EDITOR_TYPE); }
    static getStubConfig() { return { type: `custom:${CARD_TYPE}`, language: 'auto', temperature_entity: '', humidity_entity: '', outdoor_temperature_entity: '', outdoor_humidity_entity: '', humidity_color_mode: 'gradient' }; }
    setConfig(config) {
      if (!config || typeof config !== 'object') throw new Error('Room Climate Card: '+translate(resolveLanguage(null,this._hass),'Ungültige Konfiguration'));
      this._rawConfig = {...config};
      this._config = configWithDefaults(config);
      this._update();
    }
    set hass(hass) { this._hass = hass; this._update(); }
    getCardSize() { return this._config?.show_ventilation && this._config?.show_absolute_humidity ? 3 : 2; }
    getGridOptions() {
      const rows = this._config?.show_ventilation && this._config?.show_absolute_humidity ? 3 : 2;
      return { columns: 6, min_columns: 3, rows, min_rows: rows };
    }
    _update() {
      if (!this._config) return;
      const c = this._config, e = this._els;
      const lang=resolveLanguage(c,this._hass), tr=(key,vars)=>translate(lang,key,vars);
      const name=localizedValue(this._rawConfig,'name',lang);
      applyAppearance(this,c);
      this.style.setProperty('--klima-text', validColor(c.text_color, DEFAULTS.text_color));
      this.style.setProperty('--klima-temp', c.room_icon_color);
      this.style.setProperty('--klima-hum', c.humidity_icon_color);
      if (e.roomIcon.getAttribute('icon') !== c.room_icon) e.roomIcon.setAttribute('icon', c.room_icon);
      if (e.humidityIcon.getAttribute('icon') !== c.humidity_icon) e.humidityIcon.setAttribute('icon', c.humidity_icon);
      const t = readTemperature(this._hass, c.temperature_entity), h = readHumidity(this._hass, c.humidity_entity);
      e.name.textContent = name;
      e.name.title = name;
      e.temperature.textContent = t.display;
      e.top.disabled = !c.temperature_entity;
      e.top.setAttribute('aria-label', `${name || tr('Klima')}: ${tr('Temperatur')} ${t.display}`);
      e['humidity-button'].disabled = !c.humidity_entity;
      e['humidity-button'].setAttribute('aria-label', `${tr('Luftfeuchtigkeit')} ${h.display}`);
      e['bar-right'].textContent = h.display;
      e.fill.style.width = `${h.percent === null ? 0 : clamp(h.percent, 0, 100)}%`;
      e.fill.style.backgroundColor = humidityColor(h.percent, c);
      e.vent.hidden = !c.show_ventilation;
      e.absolute.hidden = !c.show_ventilation || !c.show_absolute_humidity;
      if (!c.show_ventilation) return;
      const outsideT = readTemperature(this._hass, c.outdoor_temperature_entity);
      const outsideH = readHumidity(this._hass, c.outdoor_humidity_entity);
      const indoor = absoluteHumidity(t.celsius, h.percent), outdoor = absoluteHumidity(outsideT.celsius, outsideH.percent);
      const status = getVentilation(h.percent, indoor, outdoor, c);
      const statusText = localizedValue(this._rawConfig,`ventilation_${status}_text`,lang);
      if (e.vent.textContent !== statusText) e.vent.textContent = statusText;
      e.vent.style.color = validColor(c[`ventilation_${status}_color`], DEFAULTS[`ventilation_${status}_color`]);
      const fmt = (n) => n === null ? '–' : n.toFixed(1);
      e.absolute.textContent = tr('Innen {indoor} · Außen {outdoor} g/m³',{indoor:fmt(indoor),outdoor:fmt(outdoor)});
      e.vent.title = h.percent !== null && h.percent < c.minimum_indoor_humidity
        ? tr('Raumluftfeuchtigkeit {rh} % liegt unter dem Schwellwert von {threshold} %. Keine feuchtebedingte Lüftungsempfehlung.',{rh:h.percent,threshold:c.minimum_indoor_humidity})
        : indoor === null || outdoor === null
          ? tr('Lüftungsempfehlung: Sensor fehlt, ist nicht verfügbar oder hat eine ungeeignete Einheit.')
          : tr('Raumluftfeuchtigkeit: {rh} %. Schwellwert: {threshold} %. Absolute Feuchte: innen {indoor} g/m³, außen {outdoor} g/m³. Differenz: {difference} g/m³. Mindestdifferenz: {minimum} g/m³.',{rh:h.percent,threshold:c.minimum_indoor_humidity,indoor:fmt(indoor),outdoor:fmt(outdoor),difference:fmt(indoor-outdoor),minimum:c.minimum_difference});
    }
  }
  const EDITOR_TEMPLATE = `
    <style>
      :host{display:block;color:var(--primary-text-color);font-family:var(--paper-font-body1_-_font-family,inherit);}
      *{box-sizing:border-box;} .editor{display:grid;gap:14px;}
      fieldset{margin:0;border:1px solid var(--divider-color,#8886);border-radius:12px;padding:12px;min-width:0;display:grid;gap:12px;}
      legend{font-weight:600;padding:0 6px;} label{font-size:13px;display:grid;gap:5px;min-width:0;}
      input[type=text],input[type=number],select{font:inherit;width:100%;min-width:0;min-height:40px;padding:9px 10px;border:1px solid var(--divider-color,#8888);border-radius:6px;color:var(--primary-text-color);background:var(--secondary-background-color,transparent);}
      input[type=color]{width:44px;height:36px;border:1px solid var(--divider-color,#8888);padding:3px;border-radius:6px;background:var(--secondary-background-color,transparent);cursor:pointer;}
      input[type=checkbox]{width:18px;height:18px;accent-color:var(--primary-color,#03a9f4);margin:0;}
      .check{display:flex;align-items:center;gap:9px;min-height:28px;}
      .hint{font-size:12px;line-height:1.45;color:var(--secondary-text-color,#888);margin:0;}
      .pair{display:grid;grid-template-columns:1fr 1fr;gap:10px;min-width:0;}
      .level{display:grid;grid-template-columns:minmax(0,1fr) 44px auto;gap:8px;align-items:center;}
      .level input[type=number]{min-height:36px;}
      .level-head{font-size:12px;color:var(--secondary-text-color,#888);}
      .humidity-mode-panel{display:grid;gap:10px;} .humidity-mode-panel[hidden]{display:none!important;}
      .gradient-point{display:grid;grid-template-columns:minmax(0,1fr) 44px;gap:8px;align-items:end;}
      .gradient-point input[type=color]{height:40px;}
      .gradient-scale{height:16px;border:1px solid var(--divider-color,#8888);border-radius:99px;}
      .gradient-labels{display:flex;justify-content:space-between;font-size:11px;color:var(--secondary-text-color,#888);}
      .gradient-preview{position:relative;height:20px;border:1px solid var(--divider-color,#8888);border-radius:99px;overflow:hidden;}
      .gradient-preview-fill{position:absolute;inset:0 auto 0 0;border-radius:99px;}
      .gradient-preview-value{position:absolute;right:7px;top:50%;transform:translateY(-50%);font-size:12px;font-weight:700;color:white;text-shadow:0 0 3px black,0 0 4px black;}
      .level-list{display:grid;gap:8px;} button{font:inherit;font-size:13px;cursor:pointer;background:transparent;color:var(--primary-color,#03a9f4);border:1px solid var(--divider-color,#8888);border-radius:6px;padding:7px 10px;}
      .remove{color:var(--error-color,#db4437);min-width:32px;min-height:36px;padding:5px;}
      button:disabled{opacity:.5;cursor:default;} .actions{display:flex;flex-wrap:wrap;gap:8px;}
      .color-row{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;}
      .color-row label{flex:1;} .text-color{display:grid;grid-template-columns:minmax(0,1fr) 44px;gap:8px;align-items:end;}
      .text-color input[type=color]{height:40px;} .conditional[hidden]{display:none!important;}
      ha-entity-picker,ha-icon-picker{display:block;width:100%;min-width:0;}
      .icon-row{display:grid;grid-template-columns:30px minmax(0,1fr) 44px;gap:8px;align-items:end;}
      .icon-sample{display:flex;align-items:center;justify-content:center;height:40px;border-radius:6px;--mdc-icon-size:24px;}
      .icon-row input[type=color]{height:40px;}
      .icon-field{min-width:0;}
      .icon-presets{display:flex;flex-wrap:wrap;gap:5px;}
      .icon-presets button{display:inline-flex;align-items:center;gap:4px;padding:5px 7px;color:var(--primary-text-color);}
      .icon-presets button[aria-pressed=true]{border-color:var(--primary-color,#03a9f4);color:var(--primary-color,#03a9f4);}
      .icon-presets ha-icon{--mdc-icon-size:18px;}
      .opacity-field{display:grid;gap:4px;}
      .opacity-field label{display:flex;justify-content:space-between;align-items:center;}
      .opacity-field output{font-weight:600;white-space:nowrap;}
      input[type=range]{width:100%;margin:0;min-height:28px;accent-color:var(--primary-color,#03a9f4);cursor:pointer;}
      .appearance-preview{padding:10px;border-radius:8px;background:repeating-conic-gradient(#4b4b4b 0% 25%,#737373 0% 50%) 0 0 / 20px 20px;}
      .appearance-sample{padding:10px;min-height:58px;background:var(--klima-background,transparent);border:var(--klima-border-width,0px) solid var(--klima-border-color,transparent);border-radius:var(--klima-radius,12px);box-shadow:var(--klima-shadow,0 0 5px black);color:var(--klima-text,#fff);display:grid;gap:6px;}
      .appearance-sample div{display:flex;justify-content:space-between;font-size:13px;font-weight:600;}
      .appearance-sample span{height:8px;border-radius:99px;background:linear-gradient(to right,#228b22 56%,transparent 56%);border:1px solid #ffffff50;}
      @media(max-width:420px){.pair{grid-template-columns:1fr;}}
    </style>
    <div class="editor">
      <fieldset><legend>Raum und Sensoren</legend>
        <label>Sprache<select data-key="language"><option value="auto">Automatisch (Home Assistant)</option><option value="de">Deutsch</option><option value="en">English</option><option value="fr">Français</option><option value="es">Español</option><option value="it">Italiano</option><option value="nl">Nederlands</option><option value="pl">Polski</option></select></label>
        <label>Raumname<input type="text" data-key="name" placeholder="Wohnen"></label>
        <div data-picker="temperature_entity" data-label="Temperatur innen"></div>
        <div data-picker="humidity_entity" data-label="Luftfeuchtigkeit innen"></div>
        <p class="hint">Wähle die beiden Sensoren für diesen Raum. Tippen auf die Temperatur oder den Balken öffnet die Sensorinformationen.</p>
      </fieldset>
      <fieldset><legend>Lüftungsempfehlung</legend>
        <label class="check"><input type="checkbox" data-key="show_ventilation"> Lüftungsempfehlung anzeigen</label>
        <div class="conditional" style="display:grid;gap:12px">
          <div data-picker="outdoor_temperature_entity" data-label="Temperatur außen"></div>
          <div data-picker="outdoor_humidity_entity" data-label="Luftfeuchtigkeit außen"></div>
          <label>Schwellwert der Raumluftfeuchtigkeit (%)<input type="number" data-key="minimum_indoor_humidity" min="0" max="100" step="0.1" inputmode="decimal"></label>
          <p class="hint">Unterhalb der Schwelle wird Lüften nicht empfohlen. Ab der Schwelle entscheidet der Vergleich der absoluten Feuchte. 0 % deaktiviert die Schwelle.</p>
          <label>Mindestdifferenz der absoluten Feuchte (g/m³)<input type="number" data-key="minimum_difference" min="0" step="0.1" inputmode="decimal"></label>
          <p class="hint">Ab der Schwelle wird Lüften empfohlen, wenn die absolute Feuchte innen die Außenfeuchte um mehr als diesen Wert übersteigt. 0 = direkter Vergleich; 0,5 vermeidet sehr kleine Unterschiede. Keine Helfer erforderlich.</p>
          <label class="check"><input type="checkbox" data-key="show_absolute_humidity"> Absolute Feuchte innen / außen zusätzlich anzeigen</label>
          <div class="text-color"><label>Text: Lüften empfohlen<input type="text" data-key="ventilation_yes_text"></label><input type="color" data-key="ventilation_yes_color" aria-label="Farbe: Lüften empfohlen"></div>
          <div class="text-color"><label>Text: Lüften nicht notwendig<input type="text" data-key="ventilation_no_text"></label><input type="color" data-key="ventilation_no_color" aria-label="Farbe: Lüften nicht notwendig"></div>
          <div class="text-color"><label>Text: Status unbekannt<input type="text" data-key="ventilation_unknown_text"></label><input type="color" data-key="ventilation_unknown_color" aria-label="Farbe: Status unbekannt"></div>
          <p class="hint">Eigene Texte bleiben in jeder Sprache erhalten. Standardtexte werden automatisch übersetzt.</p>
          <div class="actions"><button type="button" class="reset-vent-texts">Standard-Lüftungstexte wiederherstellen</button></div>
        </div>
      </fieldset>
      <fieldset><legend>Luftfeuchtigkeit – Farbbewertung</legend>
        <label>Farbmodus<select data-key="humidity_color_mode"><option value="steps">Feste Bewertungsstufen</option><option value="gradient">Fließender Farbwechsel (3 Farben, ab Startwert)</option></select></label>
        <div class="humidity-mode-panel" data-humidity-mode="steps">
          <div class="color-row"><label for="base-color">Grundfarbe (unterhalb der ersten Stufe)</label><input id="base-color" type="color" data-key="humidity_base_color"></div>
          <div class="level level-head"><span>Ab (%)</span><span>Farbe</span><span></span></div>
          <div class="level-list"></div>
          <div class="actions"><button type="button" class="add-level">+ Stufe hinzufügen</button><button type="button" class="reset-levels">Standardwerte</button></div>
          <p class="hint">Die jeweils höchste erreichte Grenze gilt. Grenzen können beliebig angeordnet, hinzugefügt oder entfernt werden.</p>
        </div>
        <div class="humidity-mode-panel" data-humidity-mode="gradient" hidden>
          <div class="gradient-point"><label>Startwert (%)<input type="number" min="0" max="100" step="0.1" data-key="humidity_gradient_start"></label><input type="color" aria-label="Startfarbe" data-key="humidity_gradient_start_color"></div>
          <div class="gradient-point"><label>Mittelwert (%)<input type="number" min="0" max="100" step="0.1" data-key="humidity_gradient_middle"></label><input type="color" aria-label="Mittelfarbe" data-key="humidity_gradient_middle_color"></div>
          <div class="gradient-point"><label>Endwert (%)<input type="number" min="0" max="100" step="0.1" data-key="humidity_gradient_end"></label><input type="color" aria-label="Endfarbe" data-key="humidity_gradient_end_color"></div>
          <p class="hint">Startwert &lt; Mittelwert &lt; Endwert. Zwischen den drei Punkten wird die Farbe des gesamten gefüllten Balkens stufenlos gemischt. Unterhalb gilt die Startfarbe, oberhalb die Endfarbe. Die Lüftungslogik bleibt davon unabhängig.</p>
          <div class="gradient-scale" aria-label="Farbskala"></div><div class="gradient-labels"><span>0 % – Startfarbe</span><span>ab Startwert fließend</span><span>100 %</span></div>
          <label>Vorschau: Luftfeuchtigkeit <input type="range" min="0" max="100" step="0.1" value="55" class="gradient-test" aria-label="Feuchtigkeit simulieren"></label>
          <div class="gradient-preview"><span class="gradient-preview-fill"></span><span class="gradient-preview-value"></span></div>
          <div class="actions"><button type="button" class="reset-gradient">Standard-Farbpunkte</button></div>
        </div>
      </fieldset>
      <fieldset><legend>Darstellung – Hintergrund und Rahmen</legend>
        <div class="color-row"><label for="text-color">Textfarbe</label><input id="text-color" type="color" data-key="text_color"></div>
        <div class="color-row"><label for="bg-color">Hintergrundfarbe</label><input id="bg-color" type="color" data-key="background_color"></div>
        <div class="opacity-field"><label for="bg-opacity">Deckkraft Hintergrund <output data-opacity="background_opacity">0 %</output></label><input id="bg-opacity" type="range" min="0" max="100" step="1" data-key="background_opacity"></div>
        <p class="hint">0 % Deckkraft = vollständig transparent, 100 % = vollständig deckend. Text, Icons und Messwerte bleiben unverändert sichtbar.</p>
        <div class="color-row"><label for="border-color">Rahmenfarbe</label><input id="border-color" type="color" data-key="border_color"></div>
        <div class="opacity-field"><label for="border-opacity">Deckkraft Rahmen <output data-opacity="border_opacity">100 %</output></label><input id="border-opacity" type="range" min="0" max="100" step="1" data-key="border_opacity"></div>
        <div class="pair">
          <label>Rahmenbreite (px)<input type="number" data-key="border_width" min="0" max="8" step="1" inputmode="numeric"></label>
          <label>Eckenradius (px)<input type="number" data-key="border_radius" min="0" max="40" step="1" inputmode="numeric"></label>
        </div>
        <p class="hint">Rahmenbreite 0 = kein Rahmen. Eckenradius 0 = eckige Karte.</p>
        <label class="check"><input type="checkbox" data-key="show_shadow"> Schatten anzeigen</label>
        <div class="appearance-preview" aria-label="Darstellungsvorschau auf Schachbrettmuster"><div class="appearance-sample"><div><b>Vorschau</b><b>22.4 °C</b></div><span></span></div></div>
        <div class="actions"><button type="button" class="reset-appearance">Standarddarstellung wiederherstellen</button></div>
      </fieldset>
      <fieldset><legend>Icons und Farben</legend>
        <div class="icon-row">
          <span class="icon-sample"><ha-icon data-preview-icon="room_icon" icon="mdi:thermometer"></ha-icon></span>
          <div class="icon-field" data-icon-picker="room_icon" data-label="Raum-Icon"></div>
          <input type="color" data-key="room_icon_color" aria-label="Farbe des Raum-Icons" title="Farbe des Raum-Icons">
        </div>
        <div class="icon-presets" data-presets="room_icon" aria-label="Raum-Icon Vorschläge"></div>
        <div class="icon-row">
          <span class="icon-sample"><ha-icon data-preview-icon="humidity_icon" icon="mdi:water-percent"></ha-icon></span>
          <div class="icon-field" data-icon-picker="humidity_icon" data-label="Luftfeuchtigkeits-Icon"></div>
          <input type="color" data-key="humidity_icon_color" aria-label="Farbe des Luftfeuchtigkeits-Icons" title="Farbe des Luftfeuchtigkeits-Icons">
        </div>
        <div class="icon-presets" data-presets="humidity_icon" aria-label="Feuchtigkeits-Icon Vorschläge"></div>
        <p class="hint">Wähle ein Symbol aus den Vorschlägen oder ein beliebiges Home-Assistant-Icon (z. B. mdi:sofa). Die Farben gelten nur für diese Karte.</p>
        <div class="actions"><button type="button" class="reset-icons">Standard-Icons und Farben</button></div>
      </fieldset>
    </div>`;
  const ICON_PRESETS = {
    room_icon: [['mdi:thermometer','Temperatur'],['mdi:sofa','Wohnen'],['mdi:bed','Schlafen'],['mdi:shower','Bad'],['mdi:stove','Küche'],['mdi:desk','Büro'],['mdi:door','Flur'],['mdi:home-floor-negative-1','Keller'],['mdi:tree','Außen'],['mdi:garage','Garage'],['mdi:baby-face-outline','Kinderzimmer']],
    humidity_icon: [['mdi:water-percent','Feuchte'],['mdi:water','Tropfen'],['mdi:water-outline','Kontur'],['mdi:water-thermometer','Wasser / Temperatur']]
  };
  // Native HA entity and icon pickers when already loaded; standalone fallbacks otherwise.
  // The fallback keeps the editor independent of private HA frontend imports.
  class RoomClimateCardEditor extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode:'open' });
      this.shadowRoot.innerHTML = EDITOR_TEMPLATE;
      this._staticTranslations=captureTranslations(this.shadowRoot);
      this._config = { type: DEFAULTS.type };
      this._pickers = new Map();
      this._iconPickers = new Map();
      this._lastLevelSignature = '';
      this._buildPickers();
      this._buildIconPickers();
      this.shadowRoot.querySelector('.reset-vent-texts').addEventListener('click',()=>this._emit({},VENT_TEXT_KEYS));
      this.shadowRoot.querySelector('.reset-icons').addEventListener('click', () => this._emit({room_icon:DEFAULTS.room_icon,room_icon_color:DEFAULTS.room_icon_color,humidity_icon:DEFAULTS.humidity_icon,humidity_icon_color:DEFAULTS.humidity_icon_color}));
      this.shadowRoot.querySelector('.reset-appearance').addEventListener('click', () => this._emit(Object.fromEntries(APPEARANCE_KEYS.map(key=>[key,DEFAULTS[key]]))));
      // Preview during dragging; only publish a config change on release.
      this.shadowRoot.addEventListener('input', (event) => {
        const input = event.target;
        if (this._syncing || !(input instanceof HTMLInputElement) || !APPEARANCE_KEYS.includes(input.dataset.key)) return;
        const key = input.dataset.key;
        const value = input.type === 'checkbox' ? input.checked : input.value;
        this._syncAppearance(configWithDefaults({...this._config,[key]:value}));
      });
      this.shadowRoot.querySelector('.reset-gradient').addEventListener('click',()=>this._emit(Object.fromEntries(GRADIENT_KEYS.map(k=>[k,DEFAULTS[k]]))));
      this.shadowRoot.querySelector('.gradient-test').addEventListener('input',()=>this._syncGradient(configWithDefaults(this._config)));
      this.shadowRoot.addEventListener('input',event=>{
        const key=event.target.dataset?.key;
        if(!this._syncing && GRADIENT_KEYS.includes(key) && key.endsWith('_color')) this._syncGradient(configWithDefaults({...this._config,[key]:event.target.value}));
      });
      this.shadowRoot.addEventListener('change', (event) => this._change(event));
      this.shadowRoot.querySelector('.add-level').addEventListener('click', () => this._addLevel());
      this.shadowRoot.querySelector('.reset-levels').addEventListener('click', () => this._emit({ humidity_base_color:DEFAULTS.humidity_base_color, humidity_levels:cloneLevels(DEFAULT_LEVELS) }));
      this._sync();
    }
    setConfig(config) { this._config = { ...config, type: configType(config?.type) }; this._sync(); }
    set hass(hass) {
      this._hass = hass;
      for (const picker of [...this._pickers.values(), ...this._iconPickers.values()]) if (picker.native) picker.element.hass = hass;
      if (resolveLanguage(this._config,hass)!==this._lang) this._sync();
      else this._syncOptions();
    }
    _tr(key,vars) { return translate(this._lang || 'en',key,vars); }
    _localize(lang) {
      if(this._lang===lang) return;
      this._lang=lang;
      for(const apply of this._staticTranslations) apply(lang);
      for(const [key,picker] of [...this._pickers,...this._iconPickers]) {
        const slot=picker.element.closest('[data-picker],[data-icon-picker]');
        const label=slot.dataset.label;
        if(picker.native) picker.element.label=label;
        else picker.element.parentElement.firstChild.nodeValue=label;
      }
      for(const picker of this._pickers.values()) if(!picker.native) {
        for(const option of picker.element.options) {
          if(option.value==='') option.textContent=this._tr('Entität auswählen …');
          else if(option.dataset.missing==='true') option.textContent=this._tr('{value} (nicht in der Liste)',{value:option.value});
        }
      }
      for(const button of this.shadowRoot.querySelectorAll('[data-presets] button')) {
        const name=button.dataset.i18nName;
        if(name) button.lastChild.nodeValue=this._tr(name);
      }
      this._entitySignature=null;
      this._syncOptions();
    }
    _buildPickers() {
      for (const slot of this.shadowRoot.querySelectorAll('[data-picker]')) {
        const key = slot.dataset.picker, label = slot.dataset.label;
        if (customElements.get('ha-entity-picker')) {
          const picker = document.createElement('ha-entity-picker');
          picker.label = label;
          picker.includeDomains = ['sensor','input_number'];
          picker.allowCustomEntity = true;
          picker.addEventListener('value-changed', (event) => {
            if (this._syncing) return;
            const value = event.detail?.value ?? '';
            if (typeof value === 'string' && value !== (this._config[key] || '')) this._emit({[key]:value});
          });
          slot.append(picker);
          this._pickers.set(key,{native:true,element:picker});
        } else {
          const wrapper = document.createElement('label'); wrapper.textContent = label;
          const select = document.createElement('select'); select.dataset.key = key;
          const empty = document.createElement('option'); empty.value = ''; empty.textContent = this._tr('Entität auswählen …'); select.append(empty);
          wrapper.append(select); slot.append(wrapper);
          this._pickers.set(key,{native:false,element:select});
        }
      }
    }
    _buildIconPickers() {
      for (const slot of this.shadowRoot.querySelectorAll('[data-icon-picker]')) {
        const key = slot.dataset.iconPicker, label = slot.dataset.label;
        if (customElements.get('ha-icon-picker')) {
          const picker = document.createElement('ha-icon-picker');
          picker.label = label;
          picker.addEventListener('value-changed', (event) => {
            if (this._syncing) return;
            const value = validIcon(event.detail?.value, DEFAULTS[key]);
            if (value !== configWithDefaults(this._config)[key]) this._emit({[key]:value});
            else if (picker.value !== value) picker.value = value;
          });
          slot.append(picker);
          this._iconPickers.set(key,{native:true,element:picker});
        } else {
          const wrapper = document.createElement('label'); wrapper.textContent = label;
          const input = document.createElement('input'); input.type='text'; input.dataset.key=key; input.placeholder=DEFAULTS[key]; input.autocapitalize='none'; input.spellcheck=false;
          wrapper.append(input); slot.append(wrapper);
          this._iconPickers.set(key,{native:false,element:input});
        }
        const presets = this.shadowRoot.querySelector(`[data-presets="${key}"]`);
        for (const [icon,name] of ICON_PRESETS[key]) {
          const button = document.createElement('button'); button.type='button'; button.dataset.iconValue=icon; button.title=icon; button.setAttribute('aria-pressed','false');
          const symbol = document.createElement('ha-icon'); symbol.setAttribute('icon',icon);
          button.dataset.i18nName=name;
          button.append(symbol,document.createTextNode(name));
          button.addEventListener('click',()=>this._emit({[key]:icon}));
          presets.append(button);
        }
      }
    }
    _syncOptions() {
      if (!this._hass || !Array.from(this._pickers.values()).some(p => !p.native)) return;
      const entities = Object.entries(this._hass.states || {}).filter(([id]) => id.startsWith('sensor.') || id.startsWith('input_number.'))
        .map(([id,s]) => [id,String(s.attributes?.friendly_name || id),s.attributes?.device_class || '',s.attributes?.unit_of_measurement || ''])
        .sort((a,b) => a[1].localeCompare(b[1],this._lang || 'en'));
      const signature = JSON.stringify(entities);
      if (signature === this._entitySignature) return;
      this._entitySignature = signature;
      for (const [key,picker] of this._pickers) {
        if (picker.native) continue;
        const kind = key.includes('temperature') ? 'temperature' : 'humidity';
        const rank = (v) => v[2] === kind || (kind === 'temperature' && ['°C','°F','K'].includes(v[3])) || (kind === 'humidity' && v[3] === '%') ? 0 : 1;
        const sorted = [...entities].sort((a,b) => rank(a)-rank(b));
        const frag = document.createDocumentFragment();
        const empty = document.createElement('option'); empty.value = ''; empty.textContent = this._tr('Entität auswählen …'); frag.append(empty);
        const matching = document.createElement('optgroup'); matching.label = this._tr('Passende Sensoren');
        const other = document.createElement('optgroup'); other.label = this._tr('Weitere Entitäten');
        for (const item of sorted) {
          const [id,name] = item;
          const opt = document.createElement('option'); opt.value = id; opt.textContent = `${name} (${id})`;
          (rank(item) === 0 ? matching : other).append(opt);
        }
        if (matching.children.length) frag.append(matching);
        if (other.children.length) frag.append(other);
        picker.element.replaceChildren(frag);
        this._setSelectValue(picker.element,this._config[key] || '');
      }
    }
    _setSelectValue(select, value) {
      if (value && !Array.from(select.options).some(option => option.value === value)) {
        const option = document.createElement('option'); option.value = value; option.dataset.missing='true'; option.textContent = this._tr('{value} (nicht in der Liste)',{value}); select.append(option);
      }
      if (select.value !== value) select.value = value;
    }
    _emit(patch,removeKeys=[]) {
      this._config = { ...this._config, ...patch, type: configType(this._config.type) };
      for(const key of removeKeys) delete this._config[key];
      this._sync();
      this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:{...this._config}},bubbles:true,composed:true}));
    }
    _sync() {
      this._syncing = true;
      const c = configWithDefaults(this._config);
      this._localize(resolveLanguage(this._config,this._hass));
      const langSelect=this.shadowRoot.querySelector('[data-key="language"]');
      const selected=String(this._config.language ?? 'auto').trim().toLowerCase();
      langSelect.value=selected && selected!=='auto' ? normalizeLanguage(selected) : 'auto';
      for (const input of this.shadowRoot.querySelectorAll('input[data-key]')) {
        const key = input.dataset.key;
        const value = key==='name' || VENT_TEXT_KEYS.includes(key) ? localizedValue(this._config,key,this._lang) : c[key];
        if (input.type === 'checkbox') input.checked = !!value;
        else if (input.type === 'color') {
          const hex = this._hex(value,DEFAULTS[key]);
          if (input.value !== hex) input.value = hex;
        } else if (input.value !== String(value ?? '')) input.value = String(value ?? '');
      }
      for (const [key,picker] of this._pickers) {
        if (picker.native) {
          if (this._hass) picker.element.hass = this._hass;
          if (picker.element.value !== (c[key] || '')) picker.element.value = c[key] || '';
        } else this._setSelectValue(picker.element,c[key] || '');
      }
      for (const [key,picker] of this._iconPickers) {
        if (picker.native) {
          if (this._hass) picker.element.hass = this._hass;
          if (picker.element.value !== c[key]) picker.element.value = c[key];
        }
        const icon = this.shadowRoot.querySelector(`[data-preview-icon="${key}"]`);
        if (icon.getAttribute('icon') !== c[key]) icon.setAttribute('icon',c[key]);
        icon.style.color = c[`${key}_color`];
        for (const button of this.shadowRoot.querySelectorAll(`[data-presets="${key}"] button`)) button.setAttribute('aria-pressed',String(button.dataset.iconValue===c[key]));
      }
      this.shadowRoot.querySelector('.conditional').hidden = !c.show_ventilation;
      this._renderLevels(c.humidity_levels);
      this.shadowRoot.querySelector('[data-key="humidity_color_mode"]').value=c.humidity_color_mode;
      for(const panel of this.shadowRoot.querySelectorAll('[data-humidity-mode]')) panel.hidden=panel.dataset.humidityMode!==c.humidity_color_mode;
      this._syncGradient(c);
      this._syncAppearance(c);
      this._syncing = false;
    }
    _syncGradient(c) {
      const stops=gradientStops(c);
      const selector=k=>this.shadowRoot.querySelector(`[data-key="${k}"]`);
      for(let i=0;i<GRADIENT_POINTS.length;i++) {
        const input=selector(gradientPositionKey(GRADIENT_POINTS[i]));
        input.min=i===0?'0':String(Math.round((stops[i-1].from+0.1)*10)/10);
        input.max=i===2?'100':String(Math.round((stops[i+1].from-0.1)*10)/10);
      }
      const [a,b,d]=stops;
      this.shadowRoot.querySelector('.gradient-scale').style.background=`linear-gradient(to right, ${a.color} 0%, ${a.color} ${a.from}%, ${b.color} ${b.from}%, ${d.color} ${d.from}%, ${d.color} 100%)`;
      const value=Number(this.shadowRoot.querySelector('.gradient-test').value);
      const fill=this.shadowRoot.querySelector('.gradient-preview-fill');
      fill.style.width=`${value}%`; fill.style.backgroundColor=gradientColor(value,c);
      this.shadowRoot.querySelector('.gradient-preview-value').textContent=`${value.toFixed(1)} %`;
    }
    _syncAppearance(c) {
      const sample = this.shadowRoot.querySelector('.appearance-sample');
      applyAppearance(sample,c);
      sample.style.setProperty('--klima-text',validColor(c.text_color,DEFAULTS.text_color));
      for (const output of this.shadowRoot.querySelectorAll('[data-opacity]')) output.textContent = `${c[output.dataset.opacity]} %`;
    }
    _hex(color,fallback='#006400') {
      // HTML color inputs need six-digit hex. Resolve named or rgb colors if necessary.
      if (/^#[0-9a-f]{6}$/i.test(color || '')) return color.toLowerCase();
      if (typeof color !== 'string' || !CSS.supports('color',color)) return fallback;
      const ctx = document.createElement('canvas').getContext('2d');
      if (!ctx) return fallback;
      ctx.fillStyle = fallback; ctx.fillStyle = color;
      return /^#[0-9a-f]{6}$/i.test(ctx.fillStyle) ? ctx.fillStyle : fallback;
    }
    _renderLevels(levels) {
      const signature = JSON.stringify([this._lang,levels]);
      if (signature === this._lastLevelSignature) return;
      this._lastLevelSignature = signature;
      const list = this.shadowRoot.querySelector('.level-list');
      list.replaceChildren();
      levels.forEach((level,index) => {
        const row = document.createElement('div'); row.className='level';
        const threshold = document.createElement('input'); threshold.type='number'; threshold.min='0'; threshold.max='100'; threshold.step='0.1'; threshold.value=level.from; threshold.dataset.level=String(index); threshold.dataset.part='from'; threshold.setAttribute('aria-label',this._tr('Stufe {n}: ab Prozent',{n:index+1}));
        const color = document.createElement('input'); color.type='color'; color.value=this._hex(level.color); color.dataset.level=String(index); color.dataset.part='color'; color.setAttribute('aria-label',this._tr('Stufe {n}: Farbe',{n:index+1}));
        const remove = document.createElement('button'); remove.className='remove'; remove.type='button'; remove.textContent='×'; remove.setAttribute('aria-label',this._tr('Stufe {n} entfernen',{n:index+1}));
        remove.addEventListener('click',()=> {const next=configWithDefaults(this._config).humidity_levels; next.splice(index,1); this._emit({humidity_levels:next});});
        row.append(threshold,color,remove); list.append(row);
      });
    }
    _change(event) {
      if (this._syncing) return;
      const input=event.target;
      if (!(input instanceof HTMLInputElement) && !(input instanceof HTMLSelectElement)) return;
      if (input.dataset.level !== undefined) {
        const levels=configWithDefaults(this._config).humidity_levels, idx=Number(input.dataset.level);
        if (!levels[idx]) return;
        if (input.dataset.part === 'from') {
          const n=number(input.value);
          if (n === null) {input.value=levels[idx].from;return;}
          levels[idx].from=clamp(n,0,100); input.value=levels[idx].from;
        } else levels[idx].color=input.value;
        this._emit({humidity_levels:levels}); return;
      }
      const key=input.dataset.key;
      if (!key) return;
      let value=input.value;
      if (input.type==='checkbox') value=input.checked;
      else if (Object.prototype.hasOwnProperty.call(APPEARANCE_NUMBERS,key)) {
        const n = number(value), [min,max] = APPEARANCE_NUMBERS[key];
        value = n === null ? configWithDefaults(this._config)[key] : clamp(Math.round(n),min,max);
      }
      else if (GRADIENT_POINTS.some(p=>gradientPositionKey(p)===key)) {
        const n=number(value), current=configWithDefaults(this._config);
        if(n===null){input.value=current[key];return;}
        value=clamp(Math.round(n*10)/10,Number(input.min),Number(input.max));
        // Store all normalized points when correcting a manually invalid YAML configuration.
        this._emit({...Object.fromEntries(GRADIENT_POINTS.map(p=>[gradientPositionKey(p),current[gradientPositionKey(p)]])),[key]:value});return;
      }
      else if (key === 'minimum_indoor_humidity') {
        const n = number(value);
        value = n === null ? configWithDefaults(this._config)[key] : clamp(n,0,100);
      }
      else if (input.type==='number') { const n=number(value); value=n===null?0:Math.max(0,n); }
      else if (key.endsWith('_entity')) value=value.trim();
      else if (key === 'room_icon' || key === 'humidity_icon') value=validIcon(value, DEFAULTS[key]);
      this._emit({[key]:value});
    }
    _addLevel() {
      const levels=configWithDefaults(this._config).humidity_levels;
      const used=new Set(levels.map(v=>v.from));
      let from=levels.length ? Math.min(100,Math.max(...levels.map(v=>v.from))+5) : 50;
      if (used.has(from)) for (let i=0;i<=100;i++) {if(!used.has(i)){from=i;break;}}
      levels.push({from,color:'#ff0000'});
      this._emit({humidity_levels:levels});
    }
  }
  // Backward-compatible aliases. Separate constructors are required by the Custom Elements registry.
  class LegacyKlimaCard extends RoomClimateCard {
    static getStubConfig() { return { ...super.getStubConfig(), type: `custom:${LEGACY_CARD_TYPE}` }; }
  }
  class LegacyKlimaCardEditor extends RoomClimateCardEditor {
    constructor() { super(); this._config.type = `custom:${LEGACY_CARD_TYPE}`; }
  }
  if (!customElements.get(EDITOR_TYPE)) customElements.define(EDITOR_TYPE,RoomClimateCardEditor);
  if (!customElements.get(CARD_TYPE)) customElements.define(CARD_TYPE,RoomClimateCard);
  if (!customElements.get(LEGACY_EDITOR_TYPE)) customElements.define(LEGACY_EDITOR_TYPE,LegacyKlimaCardEditor);
  if (!customElements.get(LEGACY_CARD_TYPE)) customElements.define(LEGACY_CARD_TYPE,LegacyKlimaCard);
  window.customCards = window.customCards || [];
  if (!window.customCards.some(card=>card.type===CARD_TYPE)) window.customCards.push({type:CARD_TYPE,name:'Room Climate Card',description:'Room temperature, humidity and moisture-based ventilation advice without template helpers.',preview:true});
  console.info(`%c ROOM CLIMATE CARD %c ${VERSION} `,'background:#006400;color:white;font-weight:bold;','background:#444;color:white;');
})();
