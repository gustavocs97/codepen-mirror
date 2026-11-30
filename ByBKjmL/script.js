// Variáveis globais
let map;
let drawnItems;
let drawnPolygon = null;
let hexLayerGroup;
let centroidLayerGroup;
let currentHexes = null;

// Inicializa o mapa
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    initDrawControl();
    initEventListeners();
});

function initMap() {
    map = L.map('map').setView([41.1579, -8.6291], 13); // Exemplo: Porto, Portugal
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19
    }).addTo(map);

    drawnItems = new L.FeatureGroup().addTo(map);

    // Usar FeatureGroup para poder usar getBounds()
    hexLayerGroup = L.featureGroup().addTo(map);
    centroidLayerGroup = L.featureGroup().addTo(map);
}

function initDrawControl() {
    const drawControl = new L.Control.Draw({
        draw: {
            polyline: false,
            rectangle: true,
            circle: false,
            marker: false,
            circlemarker: false,
            polygon: {
                showArea: true,
                allowIntersection: true,
                drawError: {
                    color: '#e1e100',
                    message: '<strong>Error:</strong> shape cannot intersect!'
                }
            }
        },
        edit: {
            featureGroup: drawnItems,
            remove: true
        }
    });
    map.addControl(drawControl);

    map.on(L.Draw.Event.CREATED, (e) => {
        drawnItems.clearLayers();
        hexLayerGroup.clearLayers();
        centroidLayerGroup.clearLayers();
        drawnPolygon = null;

        const layer = e.layer;
        drawnItems.addLayer(layer);

        // Salva o polígono para uso posterior
        if (layer instanceof L.Polygon) {
            drawnPolygon = layer.toGeoJSON();
        } else if (layer instanceof L.Rectangle) {
            drawnPolygon = layer.toGeoJSON();
        }
    });
}

function initEventListeners() {
    document.getElementById('generateGridBtn').addEventListener('click', generateHexGrid);
    document.getElementById('clearGridBtn').addEventListener('click', clearGrid);
    document.getElementById('exportHexBtn').addEventListener('click', exportHexGeoJSON);
    document.getElementById('exportCentroidsBtn').addEventListener('click', exportCentroidsCSV);
}

function generateHexGrid() {
    if (!drawnPolygon) {
        alert("Please draw a polygon or rectangle first.");
        return;
    }

    const hexSize = parseFloat(document.getElementById('hexSize').value);
    if (isNaN(hexSize) || hexSize <= 0) {
        alert("Please enter a valid hex size in kilometers.");
        return;
    }

    // Cria a grade hexagonal usando Turf
    const bbox = turf.bbox(drawnPolygon);
    const hexGrid = turf.hexGrid(bbox, hexSize, {units: 'kilometers'});

    // Filtra hexágonos que intersectam o polígono
    const polygon = turf.polygon(drawnPolygon.geometry.coordinates);
    const filteredHexes = hexGrid.features.filter((hex) => {
        return turf.booleanIntersects(hex, polygon);
    });

    currentHexes = filteredHexes;

    // Limpa camadas antigas
    hexLayerGroup.clearLayers();
    centroidLayerGroup.clearLayers();

    let centroidPoints = [];

    // Desenha hexágonos no mapa
    filteredHexes.forEach((hex) => {
        const coords = hex.geometry.coordinates[0].map(coord => [coord[1], coord[0]]);
        const poly = L.polygon(coords, {
            color: '#333',
            weight: 1,
            fillColor: '#ff00ff',
            fillOpacity: 0.2
        }).addTo(hexLayerGroup);

        // Calcula o centróide
        const center = turf.center(hex);
        const centerCoords = center.geometry.coordinates; // [lon, lat]
        centroidPoints.push({lat: centerCoords[1], lon: centerCoords[0]});

        L.circleMarker([centerCoords[1], centerCoords[0]], {
            radius: 3,
            fillColor: '#0000ff',
            color: '#000',
            weight: 1,
            opacity: 1,
            fillOpacity: 1
        }).addTo(centroidLayerGroup);
    });

    // Ajusta o mapa para a extensão dos hexágonos
    if (filteredHexes.length > 0) {
        map.fitBounds(hexLayerGroup.getBounds(), {padding: [20, 20]});
    }

    // Atualiza a lista de centróides
    updateCentroidList(centroidPoints);
}

function clearGrid() {
    hexLayerGroup.clearLayers();
    centroidLayerGroup.clearLayers();
    currentHexes = null;
    document.getElementById('centroidList').textContent = "No centroids yet.";
}

function exportHexGeoJSON() {
    if (!currentHexes) {
        alert("No hex grid available to export.");
        return;
    }
    const geojson = {
        type: "FeatureCollection",
        features: currentHexes
    };
    downloadFile(JSON.stringify(geojson), "hex_grid.geojson", "application/geo+json");
}

function exportCentroidsCSV() {
    if (!currentHexes) {
        alert("No hex grid available.");
        return;
    }

    let csv = "latitude,longitude\n";
    currentHexes.forEach(hex => {
        const center = turf.center(hex);
        const [lon, lat] = center.geometry.coordinates;
        csv += `${lat},${lon}\n`;
    });

    downloadFile(csv, "centroids.csv", "text/csv");
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], {type: mimeType});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

function updateCentroidList(points) {
    const listDiv = document.getElementById('centroidList');
    if (points.length === 0) {
        listDiv.textContent = "No centroids yet.";
        return;
    }

    let html = "<ul>";
    points.forEach((p, index) => {
        html += `<li>Point ${index+1}: Lat ${p.lat.toFixed(6)}, Lon ${p.lon.toFixed(6)}</li>`;
    });
    html += "</ul>";

    listDiv.innerHTML = html;
}
