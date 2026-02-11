// Mapbox token (optional, can use default Leaflet tiles too)
const MAPBOX_TOKEN = "pk.eyJ1IjoiY2xhaXJlaXJxIiwiYSI6ImNpeXNqYWRibDAwMTQzMnBkZjFxOGpxeGMifQ.wPozz_70P3cixmKD1ceFyg";

// Initialize map centered near your points
const map = L.map('map').setView([17.62, 121.72], 13);

// Mapbox Streets tiles (Google Maps style)
L.tileLayer(`https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/{z}/{x}/{y}?access_token=${MAPBOX_TOKEN}`, {
    attribution: '© Mapbox © OpenStreetMap',
    tileSize: 512,
    zoomOffset: -1
}).addTo(map);

// Reference points (red markers)
const referencePoints = [
    { name: "Airport", lat: 17.6436350907459, lng: 121.73536252419152 },
    { name: "Ugac Sur Barangay Hall", lat: 17.610234564092462, lng: 121.71763884615729 }
];

// Hotels
const hotels = [
    {
        name: "Go Hotel",
        lat: 17.627214353267274,
        lng: 121.73476170951446,
        fbpage: "https://www.gohotels.ph",
        phone: "(0998) 840 1760",
        amenities: ["Robinsons Mall (50 m)", "Yellow Cab (170 m)", "Rabbit Hole (200 m)", "Jollibee Tanza (220 m)", "Chowking Tanza (230 m)", "Rotonda Food Park (290 m)", "McDonald's Tanza(350 m)"],
    }, {
        name: "Hotel Roma",
        lat: 17.613287250666378,
        lng: 121.72867845923604,
        fbpage: "#",
        phone: "",
        amenities: ["Mang Inasal Bonifacio (91 m)", "McDonald's Citymall (160 m)", "7-Eleven (250 m)", "Tuguegarao City Cathedral (260 m)", "Jollibee Bonifacio (270 m)", "Rizal's Park (280 m)", "Cagayan Museum and Historical Research Center (350 m)", "SM Downtown Center Tuguegarao (550 m)"],
    }, {
        name: "Pulsar Hotel Buntun",
        lat: 17.614109998170242,
        lng: 121.70057346503121,
        fbpage: "https://www.pulsarhotel.com/",
        phone: "(078) 377 0038, (078) 304 0024, (078) 304 1118, (0917) 822 5752",
        amenities: ["SM City Tuguegarao (3.1 km)", "7-Eleven (600 m)", "Jollibee Buntun (600 m)", "Chowking Buntun (600 m)", "Lujo Bar and Restaurant (1.6 km)", "SM Downtown Center Tuguegarao (2.5 km)"],
    }, {
        name: "Seed Hotel",
        lat: 17.614579344198713,
        lng: 121.69625408549841,
        fbpage: "https://www.facebook.com/p/SEED-HOTEL-61553695490538/",
        phone: "(0917) 164 6611",
        amenities: ["SM City Tuguegarao (3.5 km)", "7-Eleven (1 km)", "Jollibee (1 km)", "Chowking (1 km)", "Lujo Bar and Restaurant (1.2 km)", "SM Downtown Center Tuguegarao (2.9 km)"],
    }
];


// Precomputed distances for instant display
const distances = {
    "Go Hotel": [
        { from: "Airport", distance: "2.8 km", duration: "7 mins" },
        { from: "Ugac Sur Barangay Hall", distance: "3.7 km", duration: "9 mins" }
    ],
    "Hotel Roma": [
        { from: "Airport", distance: "4.2 km", duration: "11 mins" },
        { from: "Ugac Sur Barangay Hall", distance: "1.6 km", duration: "5 mins" }
    ],
    "Pulsar Hotel Buntun": [
        { from: "Airport", distance: "6.7 km", duration: "15 mins" },
        { from: "Ugac Sur Barangay Hall", distance: "2.1 km", duration: "6 mins" }
    ],
    "Seed Hotel": [
        { from: "Airport", distance: "7.2 km", duration: "15 mins" },
        { from: "Ugac Sur Barangay Hall", distance: "2.6 km", duration: "6 mins" }
    ]
};

// Custom red icon for reference points
const redIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Add reference point markers
referencePoints.forEach(p => L.marker([p.lat, p.lng], { icon: redIcon }).addTo(map)
    .bindPopup(`<b>${p.name}</b>`));

// Modal setup
const modal = document.getElementById("hotel-modal");
const spanClose = document.getElementsByClassName("close")[0];
const hotelInfoDiv = document.getElementById("hotel-info");

spanClose.onclick = () => { modal.style.display = "none"; clearRoutes(); }
window.onclick = (event) => { if(event.target===modal){ modal.style.display="none"; clearRoutes(); } }

// Routing control array to remove old routes
let routingControls = [];
function clearRoutes() {
    routingControls.forEach(c => map.removeControl(c));
    routingControls = [];
}

// Add hotel markers
hotels.forEach(hotel => {
    L.marker([hotel.lat, hotel.lng]).addTo(map)
        .on('click', () => showHotelDetails(hotel));
});

function showHotelDetails(hotel) {
    // Show modal
    modal.style.display = "block";

    // Build HTML with precomputed distances + extra details
    let html = `<h3></strong><a href = " ${hotel.fbpage} ">${hotel.name}</a></h3>`;

    html += `<p><strong>Phone:</strong> ${hotel.phone}</p>`;

    // Amenities
    if (hotel.amenities && hotel.amenities.length > 0) {
        html += `<p><strong>Nearby Establishments:</strong><br/> &#9&#9 ${hotel.amenities.join("<br/>")}</p>`;
    }

    // Precomputed distances
    html += `<h4>Distance from:</h4><ul>`;
    distances[hotel.name].forEach(d => {
        html += `<li><b>${d.from}:</b> ${d.distance} (${d.duration})</li>`;
    });
    html += '</ul>';

    hotelInfoDiv.innerHTML = html;

    // Remove old routes
    clearRoutes();

    // Draw routes from reference points
    referencePoints.forEach((point, i) => {
        const control = L.Routing.control({
            waypoints: [ L.latLng(point.lat, point.lng), L.latLng(hotel.lat, hotel.lng) ],
            routeWhileDragging: false,
            draggableWaypoints: false,
            addWaypoints: false,
            show: false,
            lineOptions: { styles: [{ color: i === 0 ? 'blue' : 'green', weight: 4 }] }
        }).addTo(map);
        routingControls.push(control);
    });

    // Auto-zoom to fit hotel + reference points
    const bounds = L.latLngBounds([
        [hotel.lat, hotel.lng],
        ...referencePoints.map(p => [p.lat, p.lng])
    ]);
    map.fitBounds(bounds, { padding: [50, 50] });
}

