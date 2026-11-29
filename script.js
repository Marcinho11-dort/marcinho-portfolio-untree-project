// координаты Узбекистана
const uzbekistan = [
    [37.0, 55.9], // широта, долгота
    [45.6, 73.2]
];

// ограничение карты 
const map = L.map('map', {
    // ограничение карты / авто настр Leaflet
    maxBounds: uzbekistan,
    // ограничен перемещение границы
    maxBoundsViscosity: 1.0,
    // ограничен отдаление карты
    minZoom: 6,
    maxZoom: 18 
    // координаты центра карты / 6 - маштаб приближения
});map.setView([41.3, 64.6], 6); 

// загрузка изображений карты с OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map); 

// Указываю источник границы.
map.attributionControl.addAttribution('Граница &copy; geoBoundaries');

// Беру подробную границу Узбекистана.
fetch('https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/UZB/ADM0/geoBoundaries-UZB-ADM0.geojson')
    .then(response => {
        // Проверяю ответ.
        if (!response.ok) {
            throw new Error(`Не удалось загрузить границу Узбекистана: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // Ищу контур страны.
        const uzbekistanFeature = data.features.find(feature =>
            feature.properties && feature.properties.shapeISO === 'UZB'
        );
        if (!uzbekistanFeature) {
            throw new Error('В GeoJSON не найден контур Узбекистана');
        }

        // Перевожу контур для маски Leaflet.
        const geometry = uzbekistanFeature.geometry;
        const polygons = geometry.type === 'Polygon'
            ? [geometry.coordinates]
            : geometry.type === 'MultiPolygon'
                ? geometry.coordinates
                : null;
        if (!polygons) {
            throw new Error(`Неподдерживаемый тип контура: ${geometry.type}`);
        }
        const uzbekistanRings = polygons.flatMap(polygon =>
            polygon.map(ring =>
                ring.map(([longitude, latitude]) => [latitude, longitude])
            )
        );

        // Приглушаю всё за границей.
        L.polygon([
            [
                [0.0, 0.0],
                [70.0, 0.0],
                [70.0, 130.0],
                [0.0, 130.0],
                [0.0, 0.0]
            ],
            ...uzbekistanRings
        ], {
            stroke: false,
            fillColor: '#ffffff',
            fillOpacity: 0.55,
            fillRule: 'evenodd',
            smoothFactor: 0,
            interactive: false
        }).addTo(map);

        // Убираю заливку внутри страны.
        L.geoJSON(uzbekistanFeature, {
            smoothFactor: 0,
            style: {
                stroke: false,
                // Делаю фон полигона прозрачным.
                fillOpacity: 0
            },
            interactive: false
        }).addTo(map);

        // Обвожу страну.
        L.geoJSON(uzbekistanFeature, {
            smoothFactor: 0,
            style: {
                // Возвращаю чёрный цвет границы.
                color: '#000000',
                weight: 2,
                fillOpacity: 0
            },
            interactive: false
        }).addTo(map);
    })
    .catch(error => {
        // Вывожу ошибку.
        console.error(error);
    });

// Собираю плоскую круглую SVG-иконку для метки.
function createMapIcon(color, symbol, label) {
    return L.divIcon({
        className: 'map-category-icon',
        html: `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" role="img" aria-label="${label}"><circle cx="20" cy="20" r="19" fill="${color}"/>${symbol}</svg>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
    });
}

// Добавляю круглые SVG-иконки для типов меток.
const mapIcons = {
    water: createMapIcon('black',
        '<path d="M20 8c-3 5-7 9-7 14a7 7 0 0 0 14 0c0-5-4-9-7-14Z" fill="#fff"/>',
        'Вода'),
    // Убираю синюю заливку значка засухи.
    drought: createMapIcon('none',
        '<path d="M16 9c-2.5 4-5.5 7.5-5.5 12a5.5 5.5 0 0 0 11 0c0-4.5-3-8-5.5-12Z" fill="#fff"/><path d="M28 11v16m-5-5 5 5 5-5" fill="none" stroke="#E53935" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
        'Нехватка воды'),
    deforestation: createMapIcon('#E53935',
        '<path d="m19 14 3 2-7 13-3-2z" fill="#111"/><path d="M19 14c-1-5-5-7-10-6l-3 3c2 5 7 7 13 5z" fill="#111"/>',
        'Вырубка леса'),
    fire: createMapIcon('#FF9800',
        '<path d="M21 7c1 5-2 7-1 10 2-1 4-4 4-6 4 4 7 9 5 14-1 4-5 7-10 7s-9-3-10-8c-1-5 2-9 5-12 0 4 1 5 3 6 0-4 1-8 4-11Z" fill="#111"/>',
        'Пожар'),
    livestock: createMapIcon('#FDD835',
        '<path d="M10 15 7 12l1-2 5 3h12l4-3 3 2-3 5v4h-3v7h-3v-7h-7v7h-3v-7h-2v-6Zm19 2h3l2 2-2 3h-4zM13 14l-2-3m13 3 2-3" fill="#111" stroke="#111" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
        'Скот и пастбища')
};
    






