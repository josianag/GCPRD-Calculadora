// Inicializar proj4 para conversiones de coordenadas
proj4.defs('EPSG:4326', '+proj=longlat +datum=WGS84 +no_defs');
proj4.defs('EPSG:32619', '+proj=utm +zone=19 +datum=WGS84 +units=m +no_defs');

// Variables globales
let calculationHistory = [];
let currentResults = null;
let map = null;

// Elementos del DOM
const conversionType = document.getElementById('conversionType');
const utmFields = document.getElementById('utmFields');
const decimalFields = document.getElementById('decimalFields');
const dmsFields = document.getElementById('dmsFields');
const calcBtn = document.getElementById('calcBtn');
const resetBtn = document.getElementById('resetBtn');
const resultsDiv = document.getElementById('results');
const noResultsDiv = document.getElementById('noResults');
const errorDiv = document.getElementById('error');
const historyList = document.getElementById('historyList');
const contactForm = document.getElementById('contactForm');
const mapModal = document.getElementById('mapModal');
const mapModalClose = document.querySelector('.modal-close');

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
    updateFields();
    setupEventListeners();
    setupNavigation();
});

// Setup de eventos
function setupEventListeners() {
    conversionType.addEventListener('change', updateFields);
    calcBtn.addEventListener('click', calculate);
    resetBtn.addEventListener('click', reset);
    
    document.getElementById('clearHistory').addEventListener('click', clearHistory);
    document.getElementById('exportHistory').addEventListener('click', exportHistory);
    document.getElementById('downloadCSV').addEventListener('click', downloadCSV);
    document.getElementById('downloadPDF').addEventListener('click', downloadPDF);
    document.getElementById('showMap').addEventListener('click', showMap);
    document.getElementById('copyResult').addEventListener('click', copyResult);
    
    contactForm.addEventListener('submit', handleContactSubmit);
    
    mapModalClose.addEventListener('click', closeMap);
    mapModal.addEventListener('click', (e) => {
        if (e.target === mapModal) closeMap();
    });

    // Enter para calcular
    document.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
            calculate();
        }
    });
}

// Navegación activa
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    window.addEventListener('scroll', () => {
        let current = '';
        const sections = document.querySelectorAll('section');
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (scrollY >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').slice(1) === current) {
                link.classList.add('active');
            }
        });
    });
}

// Actualizar campos visibles
function updateFields() {
    const type = conversionType.value;
    utmFields.style.display = type.includes('utm') ? 'block' : 'none';
    decimalFields.style.display = type.includes('decimal') ? 'block' : 'none';
    dmsFields.style.display = type.includes('dms') ? 'block' : 'none';
}

// Conversión DMS a Decimal
function dmsToDecimal(deg, min, sec) {
    return parseFloat(deg) + parseFloat(min) / 60 + parseFloat(sec) / 3600;
}

// Conversión Decimal a DMS
function decimalToDMS(decimal) {
    const absDec = Math.abs(decimal);
    const deg = Math.floor(absDec);
    const min = Math.floor((absDec - deg) * 60);
    const sec = parseFloat(((absDec - deg) * 60 - min) * 60).toFixed(2);
    return { deg, min, sec };
}

// Limpiar error
function clearError() {
    errorDiv.style.display = 'none';
    errorDiv.textContent = '';
}

// Mostrar error
function showError(msg) {
    errorDiv.textContent = msg;
    errorDiv.style.display = 'block';
}

// Formatear número
function formatNumber(num, decimals = 6) {
    return parseFloat(num.toFixed(decimals)).toString();
}

// Calcular conversión
function calculate() {
    clearError();
    resultsDiv.style.display = 'none';
    noResultsDiv.style.display = 'block';

    try {
        const type = conversionType.value;
        let lat, lon, zone = 19;
        let easting, northing;

        if (type.includes('utm')) {
            zone = parseInt(document.getElementById('utmZone').value) || 19;
            easting = parseFloat(document.getElementById('easting').value);
            northing = parseFloat(document.getElementById('northing').value);

            if (isNaN(easting) || isNaN(northing)) {
                showError('Ingrese valores válidos para Easting y Northing');
                return;
            }

            // Convertir UTM a lat/lon
            const p = proj4('EPSG:32619', 'EPSG:4326', [easting, northing]);
            lon = p[0];
            lat = p[1];
        } else if (type.includes('decimal')) {
            lat = parseFloat(document.getElementById('latDecimal').value);
            lon = parseFloat(document.getElementById('lonDecimal').value);

            if (isNaN(lat) || isNaN(lon)) {
                showError('Ingrese valores válidos para Latitud y Longitud');
                return;
            }

            // Convertir lat/lon a UTM
            const p = proj4('EPSG:4326', 'EPSG:32619', [lon, lat]);
            easting = p[0];
            northing = p[1];
        } else if (type.includes('dms')) {
            const latDeg = parseFloat(document.getElementById('latDeg').value) || 0;
            const latMin = parseFloat(document.getElementById('latMin').value) || 0;
            const latSec = parseFloat(document.getElementById('latSec').value) || 0;
            const lonDeg = parseFloat(document.getElementById('lonDeg').value) || 0;
            const lonMin = parseFloat(document.getElementById('lonMin').value) || 0;
            const lonSec = parseFloat(document.getElementById('lonSec').value) || 0;

            lat = dmsToDecimal(latDeg, latMin, latSec);
            lon = -dmsToDecimal(lonDeg, lonMin, lonSec);

            if (type === 'dms-to-utm') {
                const p = proj4('EPSG:4326', 'EPSG:32619', [lon, lat]);
                easting = p[0];
                northing = p[1];
            } else {
                const p = proj4('EPSG:4326', 'EPSG:32619', [lon, lat]);
                easting = p[0];
                northing = p[1];
            }
        }

        // Crear objeto de resultados
        currentResults = {
            timestamp: new Date(),
            type: type,
            lat: lat,
            lon: lon,
            easting: easting,
            northing: northing,
            zone: zone,
            latDMS: decimalToDMS(lat),
            lonDMS: decimalToDMS(Math.abs(lon))
        };

        // Mostrar resultados
        displayResults(currentResults);
        
        // Guardar en historial
        addToHistory(currentResults);

    } catch (e) {
        showError('Error en la conversión: ' + e.message);
    }
}

// Mostrar resultados
function displayResults(results) {
    document.getElementById('resultZone').textContent = results.zone.toString();
    document.getElementById('resultEasting').textContent = formatNumber(results.easting, 2);
    document.getElementById('resultNorthing').textContent = formatNumber(results.northing, 2);
    document.getElementById('resultLatDec').textContent = formatNumber(results.lat, 6);
    document.getElementById('resultLonDec').textContent = formatNumber(results.lon, 6);
    
    const latDMS = results.latDMS;
    const lonDMS = results.lonDMS;
    document.getElementById('resultLatDMS').textContent = `${latDMS.deg}° ${latDMS.min}' ${latDMS.sec}"`;
    document.getElementById('resultLonDMS').textContent = `${lonDMS.deg}° ${lonDMS.min}' ${lonDMS.sec}"`;

    noResultsDiv.style.display = 'none';
    resultsDiv.style.display = 'block';
}

// Restablecer formulario
function reset() {
    clearError();
    resultsDiv.style.display = 'none';
    noResultsDiv.style.display = 'block';
    document.querySelectorAll('input[type="number"]').forEach(input => input.value = '');
}

// Historial
function addToHistory(results) {
    const historyItem = {
        id: Date.now(),
        ...results
    };

    calculationHistory.unshift(historyItem);
    if (calculationHistory.length > 20) {
        calculationHistory.pop();
    }

    saveHistory();
    updateHistoryDisplay();
}

function saveHistory() {
    localStorage.setItem('coordinateHistory', JSON.stringify(calculationHistory));
}

function loadHistory() {
    const saved = localStorage.getItem('coordinateHistory');
    if (saved) {
        calculationHistory = JSON.parse(saved);
        updateHistoryDisplay();
    }
}

function updateHistoryDisplay() {
    if (calculationHistory.length === 0) {
        historyList.innerHTML = '<p class="history-empty">Sin cálculos recientes</p>';
        return;
    }

    historyList.innerHTML = calculationHistory.map(item => `
        <div class="history-item" onclick="loadFromHistory(${item.id})">
            <div class="history-item-title">
                ${item.lat.toFixed(4)}°N, ${Math.abs(item.lon).toFixed(4)}°W
            </div>
            <div class="history-item-time">
                ${new Date(item.timestamp).toLocaleString('es-DO')}
            </div>
        </div>
    `).join('');
}

function loadFromHistory(id) {
    const item = calculationHistory.find(h => h.id === id);
    if (item) {
        currentResults = item;
        displayResults(item);
    }
}

function clearHistory() {
    if (confirm('¿Está seguro de que desea limpiar el historial?')) {
        calculationHistory = [];
        saveHistory();
        updateHistoryDisplay();
    }
}

function exportHistory() {
    if (calculationHistory.length === 0) {
        alert('No hay historial para exportar');
        return;
    }

    const csv = [
        ['Fecha', 'Tipo', 'Latitud', 'Longitud', 'UTM Zona', 'Easting', 'Northing'],
        ...calculationHistory.map(item => [
            new Date(item.timestamp).toLocaleString('es-DO'),
            item.type,
            item.lat.toFixed(6),
            item.lon.toFixed(6),
            item.zone,
            item.easting.toFixed(2),
            item.northing.toFixed(2)
        ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    downloadFile(csv, 'historial-coordenadas.csv', 'text/csv');
}

// Descargas
function downloadCSV() {
    if (!currentResults) {
        alert('No hay resultados para descargar');
        return;
    }

    const r = currentResults;
    const csv = [
        ['Campo', 'Valor'],
        ['Zona UTM', r.zone],
        ['Easting (m)', r.easting.toFixed(2)],
        ['Northing (m)', r.northing.toFixed(2)],
        ['Latitud (Decimal)', r.lat.toFixed(6)],
        ['Longitud (Decimal)', r.lon.toFixed(6)],
        ['Latitud (DMS)', `${r.latDMS.deg}° ${r.latDMS.min}' ${r.latDMS.sec}"`],
        ['Longitud (DMS)', `${r.lonDMS.deg}° ${r.lonDMS.min}' ${r.lonDMS.sec}"`],
        ['Fecha', new Date(r.timestamp).toLocaleString('es-DO')]
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    downloadFile(csv, 'coordenadas.csv', 'text/csv');
}

function downloadPDF() {
    if (!currentResults) {
        alert('No hay resultados para descargar');
        return;
    }

    const r = currentResults;
    const element = document.createElement('div');
    element.innerHTML = `
        <div style="padding: 20px; font-family: Arial;">
            <h2>Calculador de Coordenadas GCPRD</h2>
            <hr>
            <h3>Resultados de Conversión</h3>
            <p><strong>Fecha:</strong> ${new Date(r.timestamp).toLocaleString('es-DO')}</p>
            <p><strong>Tipo de conversión:</strong> ${r.type}</p>
            <hr>
            <h3>Coordenadas UTM</h3>
            <p><strong>Zona:</strong> ${r.zone}</p>
            <p><strong>Easting (Este):</strong> ${r.easting.toFixed(2)} m</p>
            <p><strong>Northing (Norte):</strong> ${r.northing.toFixed(2)} m</p>
            <hr>
            <h3>Coordenadas Decimales</h3>
            <p><strong>Latitud (N):</strong> ${r.lat.toFixed(6)}°</p>
            <p><strong>Longitud (W):</strong> ${r.lon.toFixed(6)}°</p>
            <hr>
            <h3>Coordenadas DMS (Grados/Minutos/Segundos)</h3>
            <p><strong>Latitud:</strong> ${r.latDMS.deg}° ${r.latDMS.min}' ${r.latDMS.sec}"</p>
            <p><strong>Longitud:</strong> ${r.lonDMS.deg}° ${r.lonDMS.min}' ${r.lonDMS.sec}"</p>
            <hr>
            <p style="font-size: 12px; color: #999;">
                Herramienta de conversión de coordenadas | GCPRD SRL<br>
                Todos los derechos reservados © 2026
            </p>
        </div>
    `;

    const opt = {
        margin: 10,
        filename: 'coordenadas.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
    };

    html2pdf().set(opt).from(element).save();
}

function downloadFile(content, filename, type) {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:' + type + ';charset=utf-8,' + encodeURIComponent(content));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

function copyResult() {
    if (!currentResults) {
        alert('No hay resultados para copiar');
        return;
    }

    const r = currentResults;
    const text = `UTM: Zona ${r.zone}, E: ${r.easting.toFixed(2)}m, N: ${r.northing.toFixed(2)}m | Lat: ${r.lat.toFixed(6)}°, Lon: ${r.lon.toFixed(6)}°`;
    
    navigator.clipboard.writeText(text).then(() => {
        alert('Resultados copiados al portapapeles');
    });
}

// Mapa
function showMap() {
    if (!currentResults) {
        alert('No hay resultados para mostrar');
        return;
    }

    mapModal.style.display = 'flex';
    
    setTimeout(() => {
        if (!map) {
            map = L.map('map').setView([currentResults.lat, currentResults.lon], 12);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
                maxZoom: 19
            }).addTo(map);
        } else {
            map.setView([currentResults.lat, currentResults.lon], 12);
        }

        // Limpiar marcadores anteriores
        map.eachLayer(layer => {
            if (layer instanceof L.Marker) {
                map.removeLayer(layer);
            }
        });

        // Agregar marcador
        L.marker([currentResults.lat, currentResults.lon]).addTo(map)
            .bindPopup(`<strong>Ubicación</strong><br>Lat: ${currentResults.lat.toFixed(6)}°<br>Lon: ${currentResults.lon.toFixed(6)}°`)
            .openPopup();

        document.getElementById('mapCoords').textContent = 
            `Latitud: ${currentResults.lat.toFixed(6)}° | Longitud: ${currentResults.lon.toFixed(6)}°`;
    }, 100);
}

function closeMap() {
    mapModal.style.display = 'none';
}

// Contacto
function handleContactSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const message = document.getElementById('contactMessage').value;

    // En una aplicación real, esto enviaría a un servidor
    // Por ahora, simularemos el envío
    const subject = 'Mensaje desde Calculador de Coordenadas';
    const body = `Nombre: ${name}\nEmail: ${email}\n\nMensaje:\n${message}`;

    // Opción 1: Mailto (funciona en navegadores)
    const mailtoLink = `mailto:info@gcprd.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    // Simular envío exitoso
    alert('Gracias por tu mensaje. Te responderemos pronto.');
    contactForm.reset();

    // Si deseas permitir envío automático, descomenta la siguiente línea:
    // window.location.href = mailtoLink;
}

// Scroll suave para navegación
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});
