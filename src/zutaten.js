// Zutaten- und Artikelkatalog für Einkaufsliste, Vorrat und Rezepte.
// Jede Zutat aus src/katalog/*.txt steht hier mit genau diesem Namen, damit sie in der richtigen Kategorie landet.
const L = s => s.split(',').map(x => x.trim()).filter(Boolean);

export const CATALOG = {
  'Obst & Gemüse': L(`Äpfel, Bananen, Birnen, Orangen, Zitronen, Limetten, Beeren, Trauben, Avocado, Tomaten, Cherrytomaten, Gurke, Paprika rot, Paprika gelb, Paprika grün, Zucchini, Aubergine, Brokkoli, Blumenkohl, Spinat, Rucola, Salat, Möhren, Kartoffeln, Süßkartoffel, Zwiebeln, Rote Zwiebeln, Knoblauch, Ingwer, Champignons, Lauch, Frühlingszwiebeln, Kürbis, Rote Bete, Petersilie, Basilikum, Koriander, Chili,
    Ananas, Aprikosen, Blaubeeren, Brombeeren, Cranberrys, Datteln frisch, Drachenfrucht, Erdbeeren, Feigen, Granatapfel, Grapefruit, Guave, Himbeeren, Holunderbeeren, Honigmelone, Johannisbeeren, Kaki, Kirschen, Kiwi, Kumquats, Litschi, Mandarinen, Clementinen, Mango, Maracuja, Mirabellen, Nashi-Birne, Nektarinen, Papaya, Pfirsiche, Pflaumen, Physalis, Pomelo, Quitten, Rhabarber, Stachelbeeren, Wassermelone, Yuzu, Zwetschgen, Kochbananen, Jackfrucht, Sternfrucht, Blutorangen, Kokosnuss,
    Artischocken, Babymais, Babyspinat, Bambussprossen, Bärlauch, Bataviasalat, Bittermelone, Bohnensprossen, Mungosprossen, Butternut-Kürbis, Chicorée, Chinakohl, Chinesischer Brokkoli, Dicke Bohnen, Eisbergsalat, Endivie, Erbsen frisch, Feldsalat, Fenchel, Friséesalat, Gemüsezwiebel, Grüne Bohnen, Grüner Spargel, Weißer Spargel, Grünkohl, Hokkaidokürbis, Kohlrabi, Kopfsalat, Kresse, Lollo Rosso, Lotuswurzel, Maiskolben, Mangold, Maniok, Meerrettich, Minigurken, Okraschoten, Pak Choi, Palmkohl, Pastinaken, Perlzwiebeln, Petersilienwurzel, Radicchio, Radieschen, Rettich, Daikon, Romanasalat, Romanesco, Rosenkohl, Rotkohl, Schalotten, Schwarzwurzeln, Sellerieknolle, Spaghettikürbis, Spitzkohl, Spitzpaprika, Sprossen, Staudensellerie, Steckrüben, Strauchtomaten, Fleischtomaten, Romatomaten, Suppengrün, Tomatillos, Topinambur, Wasserspinat, Weißkohl, Wirsing, Yams, Zuckermais, Zuckerschoten, Drillinge, Frühkartoffeln, Mehlige Kartoffeln, Festkochende Kartoffeln, Wasserkastanien,
    Austernpilze, Enoki, Kräuterseitlinge, Pfifferlinge, Portobello, Shiitake, Steinpilze, Buchenpilze, Maitake,
    Bohnenkraut, Curryblätter, Dill, Estragon, Kerbel, Knoblauch-Schnittlauch, Lavendel, Liebstöckel, Limettenblätter, Majoran frisch, Minze, Pandanblätter, Rosmarin, Salbei, Sauerampfer, Schnittlauch, Shiso, Thai-Basilikum, Thymian, Zitronengras, Zitronenmelisse, Galgant, Kurkumawurzel,
    Habanero, Jalapeño, Poblano, Serrano-Chili, Thai-Chili,
    Choi Sum, Grüne Papaya, Nopales, Thai-Auberginen, Schlangenbohnen, Bananenblüte, Sivri-Paprika, Tamarindenschoten`),

  'Brot & Backwaren': L(`Vollkornbrot, Brötchen, Toast, Wraps, Fladenbrot, Knäckebrot, Bagels,
    Baguette, Baguettebrötchen, Brioche, Brezeln, Burgerbrötchen, Ciabatta, Croissants, Dinkelbrot, Eiweißbrot, English Muffins, Focaccia, Graubrot, Hotdog-Brötchen, Kartoffelbrötchen, Körnerbrot, Laugenstangen, Maistortillas, Mandarin-Pfannkuchen, Milchbrötchen, Mischbrot, Naan, Paratha, Pitabrot, Pumpernickel, Roggenbrot, Rosinenbrot, Roti, Sandwichtoast, Sauerteigbrot, Schwarzbrot, Taco-Shells, Tortillas, Vollkornbrötchen, Vollkorntoast, Weißbrot, Weizentortillas, Zwieback, Zwiebelbrot, Bao Buns, Glutenfreies Brot, Hefezopf, Tortenboden,
    Simit, Yufka, Bazlama`),

  'Milch & Käse': L(`Milch, Hafermilch, Skyr, Joghurt, Quark, Butter, Sahne, Schmand, Eier, Feta, Mozzarella, Parmesan, Gouda, Hüttenkäse, Frischkäse, Halloumi,
    Ayran, Buttermilch, Butterschmalz, Crème fraîche, Crème double, Dickmilch, Eigelb, Eiweiß, Fettarme Milch, Fruchtjoghurt, Ghee, Griechischer Joghurt, H-Milch, Kakaotrunk, Kefir, Laktosefreie Milch, Magerquark, Mandelmilch, Margarine, Milchreis fertig, Molke, Proteinpudding, Reismilch, Saure Sahne, Schlagsahne, Kochsahne, Sojajoghurt, Sojamilch, Kokosjoghurt, Hafersahne, Vegane Butter, Wachteleier,
    Appenzeller, Bergkäse, Blauschimmelkäse, Brie, Burrata, Büffelmozzarella, Camembert, Cheddar, Comté, Edamer, Emmentaler, Fontina, Gorgonzola, Grana Padano, Gruyère, Harzer Käse, Kräuterfrischkäse, Manchego, Mascarpone, Mimolette, Obatzda, Paneer, Pecorino, Pizzakäse, Provolone, Raclettekäse, Reibekäse, Ricotta, Roquefort, Schafskäse, Schmelzkäse, Scamorza, Taleggio, Tilsiter, Veganer Käse, Ziegenfrischkäse, Ziegenkäse,
    Kaşar, Beyaz Peynir, Tulum-Käse, Kaymak, Süzme-Joghurt, Queso Fresco, Oaxaca-Käse, Cotija`),

  'Fleisch, Fisch & Tofu': L(`Hähnchenbrust, Hackfleisch, Putenbrust, Lachsfilet, Thunfisch, Garnelen, Schinken, Tofu, Tempeh,
    Ganzes Hähnchen, Hähnchenflügel, Hähnchenhackfleisch, Hähnchenschenkel, Hähnchenschenkelfilet, Hähnchenunterschenkel, Hähncheninnenfilet, Hähnchencurry, Hühnerleber, Suppenhuhn, Putenhackfleisch, Putenschnitzel, Putenkeule, Entenbrust, Ganze Ente, Entenkeule, Gans, Wachteln,
    Rinderbrust, Rinderfilet, Rindergulasch, Rinderhackfleisch, Rinderrippen, Rindersteak, Rinderbraten, Rinderrouladen, Beinscheibe, Entrecôte, Flank Steak, Rumpsteak, Tafelspitz, Ochsenschwanz, Markknochen, Suppenfleisch, Kalbsschnitzel, Kalbshaxe, Kalbsleber, Beef Jerky, Corned Beef, Pastrami, Roastbeef,
    Schweinebauch, Schweinebraten, Schweinefilet, Schweinegeschnetzeltes, Schweinehackfleisch, Schweinekotelett, Schweineleber, Schweinelende, Schweinenacken, Schweineschnitzel, Schweineschulter, Schweinshaxe, Spareribs, Kassler, Gemischtes Hackfleisch,
    Lammfleisch, Lammhackfleisch, Lammhaxe, Lammkeule, Lammkoteletts, Lammrippchen, Lammschulter, Lammfilet, Wildgulasch, Hirschrücken, Kaninchen,
    Bacon, Bratwurst, Bresaola, Cabanossi, Char Siu, Chinesische Wurst, Chorizo, Cocktailwürstchen, Fleischwurst, Frühstücksfleisch, Geflügelwurst, Guanciale, Kochschinken, Leberkäse, Leberwurst, Lyoner, Merguez, Mettwurst, Mortadella, Nduja, Pancetta, Parmaschinken, Prosciutto, Putenaufschnitt, Räucherwurst, Rohschinken, Salami, Salsiccia, Serranoschinken, Speck, Teewurst, Weißwurst, Wiener, Würstchen,
    Austern, Calamari, Dorade, Fischfilet weiß, Fischkuchen, Forelle, Ganzer Fisch, Heilbutt, Hering, Jakobsmuscheln, Kabeljaufilet, Karpfen, Krabben, Lachsforelle, Makrele, Matjes, Miesmuscheln, Oktopus, Pangasius, Räucherforelle, Räucherlachs, Riesengarnelen, Rotbarsch, Schollenfilet, Seelachsfilet, Seeteufel, Surimi, Thunfischsteak, Tintenfisch, Venusmuscheln, Wolfsbarsch, Zander, Fischrogen,
    Räuchertofu, Seidentofu, Tofu-Puffs, Fermentierter Tofu, Seitan, Falafel, Sojaschnetzel, Veganes Hack, Veganer Burgerpatty, Vegane Würstchen,
    Sucuk, Pastırma, Dönerfleisch`),

  'Tiefkühl': L(`Beeren (TK), Erbsen (TK), Spinat (TK), Edamame, Gemüsemix (TK), Pizza, Eis,
    Baguettes (TK), Blumenkohl (TK), Bohnen (TK), Brokkoli (TK), Brötchen (TK), Chicken Nuggets, Eiswürfel, Fischstäbchen, Frühlingsrollen (TK), Garnelen (TK), Gyoza (TK), Himbeeren (TK), Kräuter (TK), Kroketten, Lachs (TK), Mais (TK), Mango (TK), Pommes, Rahmspinat, Rosenkohl (TK), Suppengemüse (TK), Süßkartoffelpommes, Wan Tan (TK), Wildlachs (TK), Wokgemüse (TK), Rösti, Seelachs (TK), Sorbet, Vanilleeis, Schokoladeneis, Blaubeeren (TK), Erdbeeren (TK), Flammkuchen, Lasagne (TK), Kuchen (TK), Meeresfrüchte (TK)`),

  'Nudeln, Reis & Getreide': L(`Spaghetti, Penne, Gnocchi, Reis, Basmatireis, Couscous, Bulgur, Quinoa, Haferflocken, Müsli, Mehl, Rote Linsen, Kichererbsen, Kidneybohnen,
    Bandnudeln, Bucatini, Cannelloni, Conchiglie, Farfalle, Fettuccine, Fusilli, Glutenfreie Nudeln, Lasagneplatten, Linguine, Linsennudeln, Makkaroni, Orecchiette, Pappardelle, Ravioli, Rigatoni, Risoni, Schupfnudeln, Spätzle, Suppennudeln, Tagliatelle, Tortellini, Vollkornnudeln, Frische Pasta, Kichererbsennudeln,
    Chow-Mein-Nudeln, Eiernudeln, Glasnudeln, Instantnudeln, Lo-Mein-Nudeln, Mie-Nudeln, Ramen-Nudeln, Reisnudeln, Reiskuchen koreanisch, Soba-Nudeln, Somen-Nudeln, Süßkartoffelnudeln, Udon-Nudeln, Weizennudeln, Shirataki-Nudeln, Reispapier, Gyoza-Teigblätter, Wan-Tan-Blätter, Frühlingsrollenteig,
    Arborio-Reis, Jasminreis, Klebreis, Langkornreis, Milchreis, Naturreis, Parboiled-Reis, Risottoreis, Roter Reis, Schwarzer Reis, Sushireis, Wildreis, Paellareis,
    Amaranth, Buchweizen, Dinkel, Freekeh, Gerstengraupen, Grünkern, Hirse, Polenta, Maisgrieß, Weichweizengrieß, Hartweizengrieß, Ebly, Haferkleie, Weizenkleie, Leinsamen geschrotet, Cornflakes, Granola, Porridge,
    Buchweizenmehl, Dinkelmehl, Hafermehl, Kichererbsenmehl, Klebreismehl, Kokosmehl, Maismehl, Maismehl vorgekocht, Mandelmehl, Pizzamehl Tipo 00, Reismehl, Roggenmehl, Vollkornmehl, Weizenmehl Type 405, Weizenmehl Type 550, Paniermehl, Panko, Semmelbrösel,
    Ackerbohnen, Belugalinsen, Berglinsen, Borlottibohnen, Braune Linsen, Butterbohnen, Chana Dal, Cannellini-Bohnen, Grüne Linsen, Kichererbsen getrocknet, Linsen, Mungbohnen, Schälerbsen, Schwarze Bohnen, Sojabohnen, Toor Dal, Urad Dal, Weiße Bohnen, Pintobohnen, Hominy-Mais,
    Masa Harina, Kadayıf, Mantı, Tapiokaperlen`),

  'Vorrat & Konserven': L(`Tomaten (Dose), Passierte Tomaten, Tomatenmark, Kokosmilch, Kokosmilch light, Gemüsebrühe, Mais, Erdnussbutter, Honig, Marmelade, Nüsse, Walnüsse, Mandeln, Sesam, Chiasamen, Proteinpulver,
    Hühnerbrühe, Hühnerbrühpulver, Rinderbrühe, Fischfond, Lammfond, Wildfond, Bratensoße, Dashi, Misosuppe, Tütensuppe, Kokoscreme, Kokoswasser, Kondensmilch, Kondensmilch gezuckert, Milchpulver, Pilze (Dose), Ananas (Dose), Pfirsiche (Dose), Erbsen (Dose), Sauerkraut, Rotkohl (Glas), Rote Bete (Glas), Apfelmus, Pizzasoße, Pesto, Pesto Rosso, Pastasoße, Baked Beans, Gebackene Kichererbsen, Bohnen (Dose), Linsen (Dose), Gehackte Tomaten, Cherrytomaten (Dose), Jackfrucht (Dose),
    Artischockenherzen, Bambussprossen sauer, Cornichons, Eingelegter Rettich, Eingelegter Ingwer, Gegrillte Paprika (Glas), Getrocknete Tomaten, Gewürzgurken, Kapern, Kimchi, Oliven, Kalamata-Oliven, Peperoni eingelegt, Silberzwiebeln, Umeboshi, Ya Cai, Jalapeños (Glas), Weinblätter, Sardellen, Sardinen, Thunfisch (Dose), Makrele (Dose), Getrocknete Sardellen, Getrocknete Jakobsmuscheln, Getrocknete Garnelen, Bonitoflocken,
    Getrocknete Shiitake, Getrocknete Steinpilze, Mu-Err-Pilze, Silberohr-Pilze, Kombu, Nori, Wakame, Getrocknete Mandarinenschale,
    Cashewkerne, Erdnüsse, Haselnüsse, Kürbiskerne, Leinsamen, Macadamianüsse, Mandelblättchen, Gemahlene Mandeln, Gemahlene Haselnüsse, Mandelstifte, Maronen, Mohn, Paranüsse, Pekannüsse, Pinienkerne, Pistazien, Sonnenblumenkerne, Hanfsamen, Schwarzer Sesam, Kokosflocken, Kokosraspel, Flohsamenschalen,
    Aprikosen getrocknet, Cranberrys getrocknet, Datteln, Feigen getrocknet, Rosinen, Sultaninen, Pflaumen getrocknet, Preiselbeeren,
    Agavendicksaft, Ahornsirup, Dattelsirup, Granatapfelsirup, Zuckerrübensirup, Mandelmus, Cashewmus, Nuss-Nougat-Creme, Tahin, Sesampaste, Lotus-Creme, Erdbeermarmelade, Aprikosenmarmelade, Himbeermarmelade,
    Agar-Agar, Backkakao, Backpulver, Blätterteig, Brauner Zucker, Filoteig, Gelatine, Hefe frisch, Kakaopulver, Kandiszucker, Kartoffelstärke, Kuvertüre, Löffelbiskuits, Marzipan, Mürbeteig, Natron, Palmzucker, Pizzateig, Puddingpulver Vanille, Puddingpulver Schokolade, Puderzucker, Rohrzucker, Rote Lebensmittelfarbe, Schokotropfen, Speisestärke, Streusel bunt, Tapiokastärke, Tortenguss, Trockenhefe, Vanilleextrakt, Vanilleschote, Vanillezucker, Zitronensaft, Zucker, Zuckerguss, Zitronat, Orangeat, Erythrit, Stevia, Xylit, Kartoffelpüree, Kartoffelknödel, Semmelknödel, Röstzwiebeln, Croûtons,
    Refried Beans, Maisblätter, Rosenwasser, Orangenblütenwasser, Tomatillos (Dose), Lokum, Tahin-Halva, Bananenblätter`),

  'Gewürze & Öle': L(`Olivenöl, Rapsöl, Essig, Sojasauce, Salz, Pfeffer, Paprikapulver, Kreuzkümmel, Currypulver, Zimt, Oregano, Senf, Ketchup, Sriracha,
    Avocadoöl, Chiliöl, Erdnussöl, Knoblauchöl, Kokosöl, Kürbiskernöl, Leinöl, Rindertalg, Schmalz, Senföl, Sesamöl, Sonnenblumenöl, Szechuanpfefferöl, Traubenkernöl, Trüffelöl, Walnussöl, Bratöl, Ölspray,
    Apfelessig, Balsamico, Heller Balsamico, Kokosessig, Malzessig, Reisessig, Rotweinessig, Schwarzer Reisessig, Sherryessig, Weißweinessig, Branntweinessig,
    Ancho-Chili, Anis, Annattosamen, Bockshornkleeblätter, Bockshornkleesamen, Cajun-Gewürz, Cayennepfeffer, Chiliflocken, Chilipulver, Chipotle, Dukkah, Fenchelsamen, Fleur de Sel, Fünf-Gewürze-Pulver, Furikake, Garam Masala, Getrocknete Chilis, Gochugaru, Grüner Pfeffer, Guajillo-Chili, Gulaschgewürz, Hähnchengewürz, Italienische Kräuter, Kardamom, Kardamomkapseln, Kashmiri-Chilipulver, Knoblauchpulver, Koriandersamen, Koriandersamen gemahlen, Kräuter der Provence, Kreuzkümmelsamen, Kümmel, Kurkuma, Lebkuchengewürz, Lorbeerblätter, Majoran, Meersalz, Muskatnuss, Nelken, Old-Bay-Gewürz, Oregano mexikanisch, Paprikapulver geräuchert, Paprikapulver scharf, Pasilla-Chili, Pfefferkörner, Piment, Piment d’Espelette, Pizzagewürz, Pommesgewürz, Pul Biber, Rauchsalz, Ras el-Hanout, Rosa Pfeffer, Röstknoblauch, Safran, Schabzigerklee, Schwarzer Kardamom, Schwarzer Pfeffer, Schwarzkümmel, Selleriesalz, Senfkörner, Shichimi Togarashi, Steakgewürz, Sternanis, Sumach, Szechuanpfeffer, Tajín, Tandoori-Gewürz, Taco-Gewürz, Thymian getrocknet, Wacholderbeeren, Wasabi, Weißer Pfeffer, Za’atar, Zimtstange, Zitronenpfeffer, Zwiebelpulver, Glutamat, Hefeflocken, Kala Namak,
    Adobo-Sauce, Aioli, Aji-Amarillo-Paste, Ajvar, Austernsauce, Barbecuesauce, Burgersauce, Chili Crisp, Chilisauce, Cocktailsauce, Currypaste gelb, Currysauce, Dijonsenf, Doubanjiang, Dunkle Sojasauce, Fermentierte schwarze Bohnen, Fischsauce, Garnelenpaste, Gelbe Bohnenpaste, Gochujang, Grüne Currypaste, Harissa, Helle Sojasauce, Hoisinsauce, Honigsenf, Hummus, Japanische Currypaste, Kecap Manis, Körniger Senf, Laksapaste, Maggi, Mangochutney, Mayonnaise, Misopaste, Nam Prik Pao, Pflaumensauce, Ponzu, Remoulade, Rote Currypaste, Rote Misopaste, Salatdressing, Salsa, Sambal Oelek, Sojabohnenpaste, Ssamjang, Süße Bohnenpaste, Süße Chilisauce, Süßer Senf, Tabasco, Tamari, Tamarindenpaste, Tatarsauce, Teriyakisauce, Tonkatsu-Sauce, Tom-Yum-Paste, Tzatziki, Vegetarische Austernsauce, Weiße Misopaste, Worcestersauce, XO-Sauce, Mirin, Shaoxing-Wein,
    Paprikamark, Paprikamark scharf, Achiote-Paste, Salsa Verde, Salsa Roja, Mole-Paste, Epazote, Isot, Köfte-Gewürz, Nam Jim, Thai-Sojasauce, Massaman-Currypaste, Panang-Currypaste`),

  'Snacks & Süßes': L(`Dunkle Schokolade, Reiswaffeln, Proteinriegel, Chips, Kekse, Trockenobst,
    Apfelringe, Beef-Snack, Bonbons, Butterkekse, Cracker, Erdnussflips, Fruchtgummi, Gemüsechips, Gebrannte Mandeln, Grissini, Haferkekse, Kaugummi, Kinderschokolade, Lakritz, Lebkuchen, Maiswaffeln, Marshmallows, Milchschokolade, Müsliriegel, Nachos, Popcorn, Pralinen, Reiscracker, Salzstangen, Schokoriegel, Seetang-Snack, Studentenfutter, Tortillachips, Waffeln, Weiße Schokolade, Wasabi-Erdnüsse, Pudding, Götterspeise, Muffins, Linsenchips, Geröstete Kichererbsen`),

  'Getränke': L(`Mineralwasser, Kaffee, Tee, Orangensaft, Bier, Kombucha,
    Alkoholfreies Bier, Apfelsaft, Apfelschorle, Aperol, Cappuccinopulver, Champagner, Cidre, Cola, Cola Zero, Eistee, Energydrink, Espresso, Früchtetee, Gin, Ginger Ale, Ginger Beer, Grapefruitsaft, Grüner Tee, Ingwershot, Instantkaffee, Isodrink, Kaffeebohnen, Kaffeelikör, Kaffeekapseln, Kakao, Kamillentee, Kirschsaft, Kräutertee, Limonade, Matcha, Multivitaminsaft, Pfefferminztee, Proteinshake, Prosecco, Rotwein, Rum, Sake, Schorle, Schwarzer Tee, Sekt, Smoothie, Soju, Spezi, Sprudelwasser, Stilles Wasser, Tomatensaft, Tonic Water, Traubensaft, Wein, Weinbrand, Weißwein, Whisky, Wodka, Rosé, Portwein, Sherry, Holundersirup, Chai,
    Türkischer Kaffee, Çay, Şalgam, Agua Fresca, Mezcal, Tequila, Thai-Tee`),

  'Haushalt & Drogerie': L(`Spülmittel, Müllbeutel, Küchenrolle, Klopapier, Waschmittel, Zahnpasta, Duschgel, Shampoo, Alufolie, Backpapier,
    Allzweckreiniger, Badreiniger, Batterien, Binden, Bodylotion, Brotbeutel, Conditioner, Deo, Desinfektionsmittel, Entkalker, Feuchttücher, Feuerzeug, Frischhaltefolie, Gefrierbeutel, Geschirrtabs, Gesichtscreme, Glasreiniger, Grillkohle, Gummihandschuhe, Haargel, Handcreme, Handseife, Kaffeefilter, Kerzen, Klarspüler, Kondome, Lippenpflege, Mundspülung, Pflaster, Putzlappen, Rasierer, Rasierschaum, Schwämme, Servietten, Sonnencreme, Spülmaschinensalz, Staubsaugerbeutel, Strohhalme, Tampons, Taschentücher, Weichspüler, Wattepads, Wattestäbchen, WC-Reiniger, Zahnbürste, Zahnseide, Zündhölzer, Blumenerde, Glühbirnen, Katzenfutter, Katzenstreu, Hundefutter`),
};

// Umlaute angleichen, damit "Apfel" die "Äpfel" findet.
const low = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const exact = new Map(), names = [];
for (const [c, a] of Object.entries(CATALOG)) for (const n of a) { const l = low(n); if (!exact.has(l)) exact.set(l, c); names.push([l, c]); }
const found = new Map();

// Kategorie zu einem frei getippten Namen: erst exakt, dann der längste passende Katalogname.
// Im Deutschen steht das Grundwort hinten ("Vollmilchjoghurt"), deshalb zählt ein Treffer am Ende mehr.
export function categoryOf(name) {
  const l = low(name).trim();
  if (l === 'ei') return 'Milch & Käse';
  if (exact.has(l)) return exact.get(l);
  if (found.has(l)) return found.get(l);
  let best = 0, cat = null;
  const words = l.split(/[^\p{L}]+/u);
  for (const [x, c] of names) {
    let score = 0;
    if (words.includes(x)) score = 100 + x.length;
    else if (x.startsWith(words.at(-1) + ' ') && !x.includes('(')) score = 60;
    else if (x.length > 3 && l.endsWith(x)) score = 50 + x.length;
    else if (x.length > 3 && l.includes(x)) score = 20 + x.length;
    else if (l.length > 3 && x.includes(l) && !x.includes('(')) score = 1 + l.length / x.length;
    if (score > best) { best = score; cat = c; }
  }
  if (found.size > 500) found.clear();
  found.set(l, cat);
  return cat;
}
