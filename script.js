// ============================================================
// MODULE 4: Initialize Map — centered on Ormoc City
// ============================================================
const map = L.map('map').setView([11.005, 124.608], 12);

// ============================================================
// MODULE 5: Raster Tiles & Basemap Switching
// ============================================================
const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
}).addTo(map);

const esriImagery = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { attribution: 'Tiles &copy; Esri', maxZoom: 18 }
);

L.control.layers({
    "OpenStreetMap (Street)": osm,
    "Esri World Imagery (Satellite)": esriImagery
}).addTo(map);

// ============================================================
// MODULE 6: Plotting Reference Point with Coordinate Variables
// Ormoc City Hall / CDRRMO
// ============================================================
const referenceLat = 11.00476;
const referenceLng = 124.60835;
const referenceName = "Ormoc City Hall / CDRRMO Reference Point";

L.marker([referenceLat, referenceLng])
    .addTo(map)
    .bindPopup(`<b>${referenceName}</b><br>City Hall coordinates: ${referenceLat}, ${referenceLng}`)
    .openPopup();

// ============================================================
// MODULE 11: Conditional Styling (rule-based)
// ============================================================
function getStyle(feature) {
    const props = feature.properties;

    // Evacuation centers — distinct blue
    if (props.feature_type === 'Evacuation Center') {
        return { color: '#1f78b4', fillColor: '#1f78b4', weight: 2, fillOpacity: 0.9 };
    }

    // Hazard levels by risk
    switch (props.risk_level) {
        case 'High':
            return { color: '#d73027', fillColor: '#d73027', weight: 2, fillOpacity: 0.85 };
        case 'Moderate':
            return { color: '#fdae61', fillColor: '#fdae61', weight: 2, fillOpacity: 0.85 };
        case 'Low':
            return { color: '#1a9850', fillColor: '#1a9850', weight: 2, fillOpacity: 0.85 };
        default:
            return { color: '#999', fillColor: '#999', weight: 2, fillOpacity: 0.7 };
    }
}

// ============================================================
// MODULES 9 & 10: Load GeoJSON, Popups, Data Extraction
// ============================================================
fetch('data/ormoc_hazards.geojson')
    .then(res => res.json())
    .then(data => {
        L.geoJSON(data, {
            pointToLayer: (feature, latlng) => {
                const isEvac = feature.properties.feature_type === 'Evacuation Center';
                return L.circleMarker(latlng, {
                    radius: isEvac ? 10 : 8,
                    ...getStyle(feature)
                });
            },
            onEachFeature: (feature, layer) => {
                const p = feature.properties;
                const coords = feature.geometry.coordinates;

                // Choose color for risk level text
                const riskColor = p.risk_level === 'High' ? '#d73027'
                    : p.risk_level === 'Moderate' ? '#fdae61'
                    : p.risk_level === 'Low' ? '#1a9850'
                    : '#1f78b4';

                const popupHtml = `
                    <div style="min-width:230px;">
                        <h3>${p.name || 'N/A'}</h3>
                        <b>Type:</b> ${p.feature_type || 'N/A'}<br>
                        <b>Risk Level:</b>
                        <span style="color:${riskColor};font-weight:bold;">${p.risk_level || 'N/A'}</span><br>
                        <b>Coordinates:</b> ${coords[1].toFixed(5)}, ${coords[0].toFixed(5)}<br>
                        <b>Notes:</b> ${p.capacity_or_notes || 'No additional notes'}
                    </div>
                `;
                layer.bindPopup(popupHtml);
            }
        }).addTo(map);
    })
    .catch(err => console.error('GeoJSON load error:', err));

// ============================================================
// MODULE 11: Map Legend
// ============================================================
const legend = L.control({ position: 'bottomright' });

legend.onAdd = function () {
    const div = L.DomUtil.create('div', 'legend');
    div.innerHTML = `
        <h4>Legend</h4>
        <div><span class="dot" style="background:#d73027"></span> High Risk</div>
        <div><span class="dot" style="background:#fdae61"></span> Moderate Risk</div>
        <div><span class="dot" style="background:#1a9850"></span> Low Risk</div>
        <div><span class="dot" style="background:#1f78b4"></span> Evacuation Center</div>
    `;
    return div;
};

legend.addTo(map);