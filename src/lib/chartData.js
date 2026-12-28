// 豆カード（2枚目）のレーダーチャートから読み取った数値と色。2026-12-29 に全カードの画像を測って作成（0.25刻み）。
// 並びは Flavor, Aroma, Mouthfeel, Sweetness, Acidity, Aftertaste。カードに記載の無い項目は null。
// プロファイルアプリに数値（score_*）が入っている豆は、そちらを優先する（lib/chart.js）
export const CHART_DATA = {
  '2': { values: [4.25, 4.25, 3.5, 4, 4, 4], color: '#c5b64b' }, // Tamiru Tadesse Chilaka
  '3': { values: [4.5, 4.5, 5, 4.5, 4.5, 5], color: '#e3bca8' }, // Esmeralda Mario
  '4': { values: [4.5, 4.5, 4.5, 4.5, 4.5, 4.5], color: '#a484a1' }, // Esmeralda Reina
  '5': { values: [5, 4.5, 4.5, 4.5, 4.5, 4.5], color: '#68797c' }, // Flying Pumas White-Faced Capuchin Monkey 2.3
  '6': { values: [4.5, 4.5, 4, 4.5, 4.5, 4.5], color: '#dce385' }, // San Isidro Labrador Geisha Honey
  '7': { values: [4.5, 4.5, 4, 4.5, 4, 4], color: '#83a75b' }, // Gesha Village SURMA　Natural
  '8': { values: [4.5, 4.25, 4.5, 4, 4, 4.5], color: '#e2d76c' }, // Don Eduardo illumination
  '9': { values: [4.75, 4.5, 4.5, 4.5, 4.5, 4.5], color: '#e37e6f' }, // Los Nogales Pink Bourbon PW
  '10': { values: [4.5, 4, 4.5, 4.5, 4, 4.5], color: '#7db780' }, // Los Nogales Caturra PW
  '11': { values: [4.5, 5, 4, 4, 4, 5], color: '#8128fe' }, // Alo Village Yabai
  '12': { values: [4.5, 4.25, 3.75, 4.5, 4, 4.25], color: '#727233' }, // Nigussei Gemeda Mude Natural 2026
  '13': { values: [4.5, 4, 3.5, 4.5, 4, 4], color: '#c0dc4e' }, // Bona JH Washed
  '14': { values: [4.5, 4, 3.5, 4, 4, 4], color: '#a7eba5' }, // El Pinal
  '15': { values: [5, null, 4, 4.5, 4.5, 4.5], color: '#b7c763' }, // ALO Village White Honey
  '16': { values: [3.5, 3.5, 3.5, 4, 4, 3.5], color: '#978c8f' }, // Simbi CWS
  '18': { values: [4, 4.5, 4, 4.5, 4.5, 4.5], color: '#71273c' }, // Kii AB Washed
  '19': { values: [5, 4.5, 4.5, 4.25, 4.25, 4.5], color: '#8582b3' }, // Los Nogales Orange Bourbon Lavender Fusion
  '20': { values: [4.5, 4.5, 4, 5, 5, 4.5], color: '#e7826a' }, // La Terraza Chiroso Washed
  '21': { values: [4.25, 4.5, 4, 4, 4, 4], color: '#8d3aa3' }, // Dula Mazoria Anaerobic Natural
  '22': { values: [4.5, 4, 3.5, 4.5, 4, 4], color: '#d76a2f' }, // Wene Mariwo "Soil Project"
  '23': { values: [4, 4, 4, 4, 4, 4], color: '#935872' }, // ALO Coffee Hadessa Anaerobic Natural
  '24': { values: [4.5, 4, 4, 4, 3.5, 4.5], color: '#7db881' }, // Aroma Nativo Papayo Hydro Honey
  '25': { values: [4.5, 4.5, 4, 4.25, 4.5, 4.5], color: '#81859a' }, // Don Eduardo Estate Symmetry
  '1756900001001': { values: [4.25, 4, 3, 4.5, 4.5, 4.5], color: '#dac533' }, // Fortunato Arenas Anampa NW #1
  '1756900001002': { values: [4.5, 4, 3.5, 4, 4, 4.5], color: '#934c69' }, // Gicumbi Nova
  '1756900001004': { values: [4.5, 4, 4, 4.5, 4.5, 4], color: '#c4d854' }, // Finca La Noria
  '1756900001005': { values: [4.5, 4.5, 4, 4.5, 4.5, 4.5], color: '#93505c' }, // Thunguri
  '1756900001006': { values: [4.5, 4.5, 4, 4.5, 4.5, 4.75], color: '#ecff96' }, // El Pergamino
  '1756900001007': { values: [4.5, 4.5, 4, 4.5, 4.5, 4.5], color: '#bade25' }, // Danche
  '1782057214049': { values: [5, 4.5, 4, 5, 4, 4.5], color: '#ce896f' }, // Marquesa Special Experimental Lot
  '1782609010003': { values: [4.25, 4.25, 3.5, 4.5, 4, 4.25], color: '#f4ba98' }, // Nigussie Gemeda Washed
  '1784704071727': { values: [4.5, 4, 3.5, 4.5, 4.5, 4], color: '#62b065' }, // Marquesa Sidra CM
  '1784704071728': { values: [4.25, 4, 4, 4.25, 4.25, 4], color: '#bfab38' }, // La Maravilla Parainema
  '1784878971543': { values: [4.5, 4.5, 4, 4.5, 4, 4], color: '#b4ff4b' }, // Gesha Village SURMA Honey
  '1785120605640': { values: [5, null, 3.5, 4.5, 4.5, 3.5], color: '#86b45a' }, // Lerida Estate Lot0369
  '1787549045658': { values: [4.5, 5, 4, 4.5, 4, 5], color: '#a118de' }, // Alo Village Cold River Fermentation 120h
  '1787626773943': { values: [5, 4.5, 4.5, 4.5, 4.5, 4.75], color: '#fac37f' }, // Finca Alto Bambito Lot0405
  '1788502256910': { values: [4.5, 4, 4.5, 4.5, 4, 4], color: '#d61f75' }, // Alejandro Males "Vermilion Blaze"
  '1788502404909': { values: [4.5, 4.5, 4, 4, 4, 4.5], color: '#a1d164' }, // Alo Village "Infinity"
  '1788582358319': { values: [4.25, 4, 4, 4.5, 4, 4.25], color: '#84bd6b' }, // Finca Llavicocha
  '1790043794526': { values: [5, 5, 4, 5, 4, 5], color: '#65ee08' }, // finca Milan Geisha Nitro Washed
  '1790045507009': { values: [4.5, 4.25, 3.75, 4.5, 4, 4.25], color: '#727233' }, // Nigussie Natural 2026
  '1792538804334': { values: [4, 4, 4.5, 4, 4, 4], color: '#e5553b' }, // El Origen
  '1792538804335': { values: [4, 4, 4.5, 4, 4, 4], color: '#f18e5c' }, // Finca Tres Cedros
  '1792538804336': { values: [4.5, 4.5, 4, 4.5, 4.5, 4.5], color: '#991e40' }, // Kagunyu AA
  '1792538804337': { values: [5, 4.5, 4, 4.5, 4, 5], color: '#81ff7c' }, // Campo Hermoso "BH Amber Bloom"
  '1792538804338': { values: [5, 4.5, 4, 4.5, 4, 5], color: '#7186fe' }, // Campo Hermoso "Honey Bio Termal"
  '1792538804339': { values: [5, 5, 4, 4.5, 4, 5], color: '#570067' }, // Campo Hermoso "WH Mosto Lactic"
  '1792538804340': { values: [5, 5, 4, 5, 3.5, 5], color: '#911923' }, // Campo Hermoso "Raspberry"
  '1792538804341': { values: [5, 5, 4, 4.5, 4, 5], color: '#570067' }, // Campo Hermoso "Honey Sangria Red Wine"
  '1792538804342': { values: [5, 4.5, 4, 4.5, 4, 5], color: '#78b494' }, // Campo Hermoso "Sidra Washed Bio"
  '1792664719343': { values: [4, 4, 4.5, 4.5, 3.5, 4.5], color: '#be7ef4' }, // Aborigen
  '1792664720320': { values: [4.5, 4.5, 4.5, 4.5, 4.25, 4], color: '#c889fe' }, // Flying Pumas Jaguar -Iconic series- Lot 34.1
  '1792664720659': { values: [5, 4.5, 4.5, 4.5, 4.25, 4], color: '#fea897' }, // Flying Pumas Hummingbird -Iconic series- Lot18.4
  '1793940665082': { values: [5, 5, 4, 4.5, 4.5, 4.5], color: '#8f6fa1' }, // Floral Symphony
  '1795659757025': { values: [4, 3.5, 4, 4, 3.5, 4], color: '#af6b34' }, // Imperio Rojo El Higueronal
  '1795659757259': { values: [4.5, 4, 4, 4, 4, 4.25], color: '#986b51' }, // Sol Naciente Los Eucaliptos
  '1795940804155': { values: [4.5, 4, 4.5, 4.5, 4, 4.5], color: '#d586a5' }, // Mil Cumbres
  '1796028278253': { values: [5, 4.5, 4.5, 4.5, 4, 4.5], color: '#fea897' }, // Strasilova Estate
  '1796057356987': { values: [4.25, 4, 4, 4.25, 4.25, 4.25], color: '#f0884e' }, // Finca Las Flores
  '1797211514535': { values: [4.75, 4.75, 4, 4.5, 4, 4.5], color: '#f08d8e' }, // Gogogu
  '1797224147331': { values: [4.75, 4.75, 4, 4.5, 4.5, 4.5], color: '#babc51' }, // Chelbessa
};
