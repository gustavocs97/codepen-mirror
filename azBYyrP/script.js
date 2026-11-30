let map;
let drawnItems;
let hexLayerGroup;
let centroidLayerGroup;
let currentHexes = null;

document.addEventListener('DOMContentLoaded', () => {
    initMap();
    initDrawControl();
    initEventListeners();
});

function initMap() {
    map = L.map('map').setView([41.1579, -8.6291], 13);
    
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(map);

    drawnItems = new L.FeatureGroup().addTo(map);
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
                allowIntersection: true
            }
        },
        edit: {
            featureGroup: drawnItems,
            remove: true
        }
    });
    map.addControl(drawControl);

    // EVENTO ALTERADO: Permite acumular múltiplos desenhos no mapa
    map.on(L.Draw.Event.CREATED, (e) => {
        const layer = e.layer;
        
        layer.setStyle({
            color: '#888',
            weight: 2,
            fillOpacity: 0.1,
            dashArray: '5, 5'
        });
        
        drawnItems.addLayer(layer);
        generateHexGrid(); // Atualiza a malha automaticamente com o novo desenho
    });

    map.on(L.Draw.Event.EDITED, () => {
        generateHexGrid();
    });

    map.on(L.Draw.Event.DELETED, () => {
        generateHexGrid();
    });
}

function initEventListeners() {
    document.getElementById('generateGridBtn').addEventListener('click', generateHexGrid);
    document.getElementById('clearGridBtn').addEventListener('click', clearGrid);
    document.getElementById('exportGeoJsonBtn').addEventListener('click', () => exportData('geojson'));
    document.getElementById('exportCsvBtn').addEventListener('click', () => exportData('csv'));

    document.getElementById('gridMode').addEventListener('change', generateHexGrid);
    document.getElementById('hexSize').addEventListener('change', generateHexGrid);
}

// Função auxiliar para extrair e unir todos os desenhos ativos em uma única geometria
function getCombinedDrawnPolygon() {
    let features = [];
    drawnItems.eachLayer(layer => {
        if (layer instanceof L.Polygon || layer instanceof L.Rectangle) {
            features.push(turf.rewind(layer.toGeoJSON(), {mutate: false}));
        }
    });

    if (features.length === 0) return null;
    if (features.length === 1) return features[0];

    // Une múltiplos polígonos (mesmo distantes) em um MultiPolygon unificado
    let unioned = features[0];
    for (let i = 1; i < features.length; i++) {
        try {
            unioned = turf.union(turf.featureCollection([unioned, features[i]]));
        } catch (e) {
            try {
                unioned = turf.union(unioned, features[i]);
            } catch (e2) {
                console.warn("Erro ao fundir geometrias.", e2);
            }
        }
    }
    return unioned;
}

function generateHexGrid() {
    const combinedTarget = getCombinedDrawnPolygon();
    
    if (!combinedTarget) {
        hexLayerGroup.clearLayers();
        centroidLayerGroup.clearLayers();
        currentHexes = null;
        document.getElementById('totalCells').textContent = "0";
        document.getElementById('totalArea').textContent = "0.00";
        return;
    }

    const hexSize = parseFloat(document.getElementById('hexSize').value);
    const gridMode = document.getElementById('gridMode').value;

    if (isNaN(hexSize) || hexSize <= 0) {
        alert("Please enter a valid hex size.");
        return;
    }

    let bbox = turf.bbox(combinedTarget);

    // Expandir malha base para os modos de corte e preenchimento periférico
    if (['bbox', 'clip', 'gapfill', 'onlygap'].includes(gridMode)) {
        const bufferedPoly = turf.buffer(combinedTarget, hexSize * 1.5, {units: 'kilometers'});
        bbox = turf.bbox(bufferedPoly);
    }

    const baseHexGrid = turf.hexGrid(bbox, hexSize, {units: 'kilometers'});
    let finalFeatures = [];

    // --- 1. MODO BOUNDING BOX ---
    if (gridMode === 'bbox') {
        baseHexGrid.features.forEach(hex => {
            hex.properties = hex.properties || {};
            hex.properties.Layer = "BBox Hexagons";
            finalFeatures.push(hex);
        });
    } 
    // --- 2. MODO INTERSECT ---
    else if (gridMode === 'intersect') {
        baseHexGrid.features.forEach(hex => {
            if (turf.booleanIntersects(hex, combinedTarget)) {
                hex.properties = hex.properties || {};
                hex.properties.Layer = "Intersected Hexagons";
                finalFeatures.push(hex);
            }
        });
    } 
    // --- 3. MODO CLIPPED ---
    else if (gridMode === 'clip') {
        baseHexGrid.features.forEach(hex => {
            if (turf.booleanIntersects(hex, combinedTarget)) {
                const cleanHex = turf.rewind(hex, {mutate: false});
                let clipped = null;
                
                try {
                    clipped = turf.intersect(turf.featureCollection([combinedTarget, cleanHex]));
                } catch (e) {
                    try { clipped = turf.intersect(combinedTarget, cleanHex); } catch (e2) {}
                }

                if (clipped && clipped.geometry && ['Polygon', 'MultiPolygon'].includes(clipped.geometry.type)) {
                    clipped.properties = clipped.properties || {};
                    // Identifica se virou retalho ou continuou inteiro para criar subcamadas
                    const isFullyInside = turf.booleanWithin(hex, combinedTarget);
                    clipped.properties.Layer = isFullyInside ? "Complete Hexagons" : "Clipped Borders";
                    finalFeatures.push(clipped);
                }
            }
        });
    }
    // --- 4. MODO GAP FILL & 5. MODO ONLY GAP ---
    else if (gridMode === 'gapfill' || gridMode === 'onlygap') {
        let insideHexes = [];
        
        baseHexGrid.features.forEach(hex => {
            if (turf.booleanWithin(hex, combinedTarget)) {
                insideHexes.push(hex);
                // No Modo 5 (onlygap), NÃO adicionamos os hexágonos inteiros na lista visual
                if (gridMode === 'gapfill') {
                    hex.properties = hex.properties || {};
                    hex.properties.Layer = "Complete Hexagons";
                    finalFeatures.push(hex);
                }
            }
        });

        if (insideHexes.length > 0) {
            try {
                let unionedHexes;
                if (insideHexes.length === 1) {
                    unionedHexes = insideHexes[0];
                } else {
                    try {
                        unionedHexes = turf.union(turf.featureCollection(insideHexes));
                    } catch(e) {
                        unionedHexes = insideHexes[0];
                        for(let i = 1; i < insideHexes.length; i++) {
                            unionedHexes = turf.union(unionedHexes, insideHexes[i]);
                        }
                    }
                }

                let leftoverShape = null;
                try {
                    leftoverShape = turf.difference(turf.featureCollection([combinedTarget, unionedHexes]));
                } catch(e) {
                    try { leftoverShape = turf.difference(combinedTarget, unionedHexes); } catch(e2) {}
                }

                if (leftoverShape && leftoverShape.geometry) {
                    leftoverShape.properties = leftoverShape.properties || {};
                    leftoverShape.properties.Layer = "Gaps and Leftovers";
                    finalFeatures.push(leftoverShape);
                }
            } catch (err) {
                console.error("Erro no processamento topológico dos vazios.", err);
            }
        } else {
            // Se nenhum hexágono coube inteiro, a sobra é o próprio desenho consolidado
            const leftoverShape = JSON.parse(JSON.stringify(combinedTarget));
            leftoverShape.properties = { Layer: "Gaps and Leftovers" };
            finalFeatures.push(leftoverShape);
        }
    }

    currentHexes = finalFeatures;
    hexLayerGroup.clearLayers();
    centroidLayerGroup.clearLayers();

    // RENDERIZAÇÃO ESTILIZADA POR ATRIBUTO DE CAMADA
    finalFeatures.forEach(feature => {
        const layerName = feature.properties?.Layer || "Default";
        
        // Definição dinâmica de cores com base no nome da camada
        let layerColor = '#a3e635'; // Verde padrão para células normais
        let opacity = 0.1;
        let borderStyle = null;

        if (layerName === "Gaps and Leftovers") {
            layerColor = '#ef4444'; // Vermelho/Laranja para os Gaps destacados
            opacity = 0.3;
            borderStyle = '3, 4';
        } else if (layerName === "Clipped Borders") {
            layerColor = '#3b82f6'; // Azul para pedaços recortados das bordas
            opacity = 0.15;
        }

        L.geoJSON(feature, {
            style: {
                color: layerColor,
                weight: 1.5,
                fillColor: layerColor,
                fillOpacity: opacity,
                dashArray: borderStyle
            },
            interactive: false
        }).addTo(hexLayerGroup);

        // Pontos Centrais (Apenas para elementos geométricos mapeáveis, ignorando grandes vazios complexos se necessário)
        try {
            if (layerName !== "Gaps and Leftovers" || gridMode === 'onlygap') {
                const center = turf.pointOnFeature(feature);
                const coords = center.geometry.coordinates;

                L.circleMarker([coords[1], coords[0]], {
                    radius: 3,
                    fillColor: layerColor,
                    color: '#ffffff',
                    weight: 1,
                    opacity: 1,
                    fillOpacity: 1
                }).addTo(centroidLayerGroup);
            }
        } catch (e) {}
    });

    // Atualização de Estatísticas Globais
    if (finalFeatures.length > 0) {
        const fc = turf.featureCollection(finalFeatures);
        const areaSqKm = (turf.area(fc) / 1000000).toFixed(2);
        document.getElementById('totalCells').textContent = finalFeatures.length;
        document.getElementById('totalArea').textContent = areaSqKm;
    }
}

function clearGrid() {
    drawnItems.clearLayers();
    hexLayerGroup.clearLayers();
    centroidLayerGroup.clearLayers();
    currentHexes = null;
    document.getElementById('totalCells').textContent = "0";
    document.getElementById('totalArea').textContent = "0.00";
}

function exportData(type) {
    if (!currentHexes || currentHexes.length === 0) {
        alert("Generate a data grid first before exporting.");
        return;
    }

    let content = "";
    let filename = "";
    let mimeType = "";

    if (type === 'geojson') {
        const geojson = { type: "FeatureCollection", features: currentHexes };
        content = JSON.stringify(geojson, null, 2);
        filename = "honeycomb_layered_layers.geojson";
        mimeType = "application/geo+json";
    } 
    else if (type === 'csv') {
        // A coluna 'Layer' permite a separação imediata por classes em ferramentas como Excel ou QGIS
        content = "Cell_ID,Latitude,Longitude,Area_SqKm,Layer\n";
        currentHexes.forEach((feature, index) => {
            let lat = "0.0", lon = "0.0";
            try {
                const center = turf.pointOnFeature(feature);
                lat = center.geometry.coordinates[1].toFixed(6);
                lon = center.geometry.coordinates[0].toFixed(6);
            } catch(e){}
            const area = (turf.area(feature) / 1000000).toFixed(4);
            const layerAttr = feature.properties?.Layer || "Unknown";
            content += `${index + 1},${lat},${lon},${area},"${layerAttr}"\n`;
        });
        filename = "honeycomb_layered_centroids.csv";
        mimeType = "text/csv";
    }

    const blob = new Blob([content], {type: mimeType});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}