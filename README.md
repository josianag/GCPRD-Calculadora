# Calculador de Coordenadas - GCPRD

Herramienta web profesional para conversión de coordenadas UTM, decimales y angulares, diseñada especialmente para profesionales de geomatics y topografía en la República Dominicana.

## 📋 Características

✅ **Conversiones de Coordenadas**
- UTM ↔ Coordenadas Decimales
- UTM ↔ Grados/Minutos/Segundos (DMS)
- Decimales ↔ DMS
- Zona UTM 19 (República Dominicana)

✅ **Funcionalidades Avanzadas**
- Historial automático de cálculos (guardado en navegador)
- Descarga de resultados en CSV y PDF
- Visualización de ubicaciones en mapa interactivo
- Copia rápida de resultados
- Formulario de contacto

✅ **Diseño Profesional**
- Interfaz moderna y responsiva
- Compatible con móviles, tablets y computadoras
- Branding GCPRD (colores Navy y Lima)
- Experiencia de usuario optimizada

## 📁 Estructura de Archivos

```
calculador-coordenadas/
├── index.html          # Página principal (HTML)
├── styles.css          # Estilos (CSS)
├── app.js              # Lógica de aplicación (JavaScript)
├── README.md           # Este archivo
└── .gitignore          # (Opcional) Para ignorar archivos en Git
```

## 🚀 Instalación Local

### Opción 1: Descargar los archivos

1. Descarga los 3 archivos principales:
   - `index.html`
   - `styles.css`
   - `app.js`

2. Colócalos en una carpeta en tu computadora

3. Abre `index.html` en tu navegador web

### Opción 2: Usar un servidor local (Python)

Si tienes Python instalado:

```bash
# Python 3.x
python -m http.server 8000

# Python 2.x
python -m SimpleHTTPServer 8000
```

Luego abre: `http://localhost:8000`

### Opción 3: Usar Live Server (VS Code)

1. Instala la extensión "Live Server" en VS Code
2. Click derecho en `index.html` → "Open with Live Server"

## 🌐 Despliegue en Línea

### Opción A: GitHub Pages (Gratuito)

1. Crea un repositorio en [GitHub](https://github.com)
2. Sube los archivos al repositorio
3. Ve a Settings → Pages
4. Selecciona "Deploy from a branch"
5. Rama: `main`, carpeta: `root`
6. Tu sitio estará en: `https://tu-usuario.github.io/nombre-repo`

### Opción B: Netlify (Gratuito)

1. Ve a [Netlify.com](https://netlify.com)
2. Haz clic en "Deploy manually"
3. Arrastra la carpeta con los archivos
4. Tu sitio estará listo en minutos

### Opción C: Vercel (Gratuito)

1. Ve a [Vercel.com](https://vercel.com)
2. Importa tu repositorio de GitHub
3. Vercel desplegará automáticamente
4. Obtén un dominio personalizado

### Opción D: Tu Propio Servidor

1. Sube los archivos vía FTP/SSH a tu servidor web
2. Asegúrate de que `index.html` sea accesible
3. Configura un subdominio o carpeta en tu DNS

## 🔧 Personalización

### Cambiar Branding

**Edita `styles.css`:**
```css
:root {
    --primary-navy: #1B3A6B;    /* Tu color primario */
    --primary-lime: #8DC63F;     /* Tu color secundario */
    /* ... más colores ... */
}
```

### Cambiar Información de Contacto

**Edita `index.html` en la sección de Contacto:**
```html
<div class="contact-info">
    <h4>Tu Empresa</h4>
    <p><strong>Teléfono:</strong> +1 (XXX) XXX-XXXX</p>
    <p><strong>Email:</strong> tu-email@tudominio.com</p>
    <p><strong>Ubicación:</strong> Tu ubicación</p>
    <!-- ... -->
</div>
```

### Cambiar Zona UTM

**Edita `app.js`:**
```javascript
// Busca esta línea y cambia el número
proj4.defs('EPSG:32619', '+proj=utm +zone=19 +datum=WGS84 +units=m +no_defs');
// Para otra zona, cambia "19" al número correspondiente
```

### Configurar Email de Contacto Real

**Edita `app.js` en la función `handleContactSubmit`:**

Actualmente usa mailto. Para envío real, necesitarás un backend o servicio como:
- Formspree
- EmailJS
- Tu propio servidor

## 📱 Uso de la Herramienta

### Paso 1: Seleccionar tipo de conversión
Elige el tipo de conversión que necesitas en el dropdown

### Paso 2: Ingresar datos
Completa los campos según el tipo de conversión seleccionado

### Paso 3: Calcular
Click en "Calcular" o presiona Enter

### Paso 4: Ver resultados
Los resultados aparecerán en el panel derecho con múltiples formatos

### Paso 5: Exportar (Opcional)
- Descarga en CSV o PDF
- Ver ubicación en mapa
- Copiar resultados
- Los cálculos se guardan automáticamente en Historial

## 🛠️ Requisitos Técnicos

- Navegador moderno (Chrome, Firefox, Safari, Edge)
- Conexión a Internet (para mapas y librerías CDN)
- JavaScript habilitado

### Librerías Utilizadas

- **proj4js**: Conversión de proyecciones cartográficas
- **Leaflet**: Mapas interactivos (OpenStreetMap)
- **html2pdf**: Generación de PDFs
- Todas cargan desde CDN, sin instalación necesaria

## 🔐 Privacidad y Seguridad

- ✅ **Sin envío de datos**: Todos los cálculos se hacen localmente en el navegador
- ✅ **Historial local**: Se guarda en localStorage del navegador
- ✅ **Sin cookies de seguimiento**: Solo funcionales
- ✅ **HTTPS recomendado**: Para producción, usa HTTPS

## 📊 Soporte de Zonas UTM

Actualmente configurado para **Zona 19 (República Dominicana)**

Para otras zonas, edita en `app.js`:
```javascript
// Zona 18: Venezuela, Colombia occidental
proj4.defs('EPSG:32618', '+proj=utm +zone=18 +datum=WGS84 +units=m +no_defs');

// Zona 20: Centroamérica
proj4.defs('EPSG:32620', '+proj=utm +zone=20 +datum=WGS84 +units=m +no_defs');
```

## 🐛 Solución de Problemas

### "No funciona el mapa"
- Verifica conexión a Internet
- Abre la consola (F12) para ver errores

### "No se guardan los cálculos"
- Verifica que localStorage está habilitado en el navegador
- Intenta limpiar caché o usar pestaña privada

### "La conversión da resultados raros"
- Verifica que ingresaste valores válidos
- Para UTM: Easting 200000-800000, Northing 0-10000000
- Para Lat/Long: Lat 15-20°N, Lon -60 a -70°W (RD)

## 📞 Soporte y Contacto

Para soporte técnico o reportar bugs:
- Email: info@gcprd.com
- Teléfono: +1 (829) 123-4567
- Ubicación: Santo Domingo, República Dominicana

## 📄 Licencia

© 2026 GCPRD SRL. Todos los derechos reservados.

Herramienta desarrollada para profesionales de geomatics, topografía y agrimensura.

---

## 🚀 Tips para Optimizar

### Para mejor rendimiento:
1. Usa un servidor HTTP/HTTPS (no file://)
2. Minifica CSS y JS en producción
3. Considera usar CDN para servir archivos estáticos

### Para mejor UX:
1. Personaliza los colores con tu branding
2. Agrega tu logo en la navbar
3. Configura email de contacto real
4. Traduce si lo necesitas

## 📈 Características Futuras (Roadmap)

- [ ] Soporte para múltiples zonas UTM
- [ ] Conversión a Designación Catastral dominicana
- [ ] Export a formatos GIS (GeoJSON, Shapefile)
- [ ] App móvil nativa
- [ ] Base de datos de cálculos (requiere backend)
- [ ] Integración con APIs de mapas avanzados

---

**Última actualización:** 2026
**Versión:** 1.0.0
