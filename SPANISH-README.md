# EcoMonitor Pro - Plataforma de Monitoreo Ambiental Inteligente

## Visión General

EcoMonitor Pro es una aplicación empresarial de monitoreo ambiental e inteligencia artificial diseñada para edificios multi-piso. Proporciona predicción en tiempo real con IA, detección automática de anomalías y alertas inteligentes para optimizar las condiciones HVAC y reducir el consumo energético.

## Características Principales

### 1. Dashboard Empresarial en Tiempo Real
- **Tarjetas por piso** con estado actual (temperatura, humedad, energía)
- **Estadísticas agregadas** con indicadores visuales
- **Panel de estado del sistema** con información operativa
- **Actualización automática** cada 5 segundos en tiempo real

### 2. Motor de Predicción Inteligente
- **Predicción a 60 minutos** usando algoritmo de regresión lineal
- **Análisis de riesgo combinado** (temperatura + humedad + energía)
- **Recomendaciones accionables** personalizadas por condición
- **Pronósticos visuales** con gráficos de timeline interactivos

### 3. Sistema de Alertas Avanzado
- **Alertas automáticas** basadas en umbrales inteligentes configurables
- **4 niveles de severidad**: OK, Información, Precaución, Crítico
- **Recomendaciones detalladas** para cada alerta generada
- **Historial completo** con búsqueda, filtros y exportación

### 4. Notificaciones Multicanal
- **Notificaciones del navegador** en tiempo real (con permiso del usuario)
- **Notificaciones por correo** integrable con SendGrid, AWS SES
- **Centro de notificaciones** flotante con panel de alertas recientes
- **Configuración granular** de preferencias de notificación

### 5. Analítica y Reportes Avanzados
- **Gráficos de tendencias** para últimas 1-4 horas en tiempo real
- **Filtros avanzados** por piso, métrica y período
- **Estadísticas por piso**: mínimo, máximo, promedio y tendencia
- **Dashboard de reportes** con KPIs, gráficos comparativos y análisis de distribución
- **Exportación de datos** en CSV y JSON para análisis externo

### 6. Interfaz Empresarial Premium
- **Barra lateral navegable** con 7 secciones principales
- **Diseño responsive** adaptado a todos los dispositivos
- **Paleta de colores profesional** con azul corporativo y verde esmeralda
- **Componentes de alta fidelidad** con animaciones fluidas
- **Modo oscuro** completamente soportado

### 7. Exportación y Reportes
- **Exportar a CSV** con formato compatible con Excel
- **Exportar a JSON** para análisis programático avanzado
- **Datos históricos completos** con timestamps
- **Reportes por período** de tiempo configurables

## Estructura del Proyecto

\`\`\`
EcoMonitor Pro/
├── app/
│   ├── layout.tsx              # Layout principal con fuentes
│   ├── page.tsx                # Página principal con navegación
│   ├── globals.css             # Estilos globales y tema empresarial
│   ├── api/
│   │   ├── readings/route.ts   # API ingesta de datos de sensores
│   │   ├── alerts/route.ts     # API consulta de alertas
│   │   ├── export/route.ts     # API exportación de datos
│   │   └── notifications/      # Sistema de notificaciones por email
│   └── ...
├── components/
│   ├── sidebar.tsx             # Navegación lateral con 7 opciones
│   ├── dashboard.tsx           # Vista principal con KPIs
│   ├── floor-card.tsx          # Tarjetas por piso con estado
│   ├── prediction-panel.tsx    # Panel de predicción a 60 min
│   ├── alerts-table.tsx        # Tabla filtrable de alertas
│   ├── trends-charts.tsx       # Gráficos de tendencias
│   ├── advanced-reports.tsx    # Dashboard de reportes avanzados
│   ├── notification-center.tsx # Centro de notificaciones
│   ├── data-simulator.tsx      # Generador de datos de prueba
│   ├── user-settings.tsx       # Panel de configuración de usuario
│   ├── help-panel.tsx          # Panel de ayuda en español
│   └── ui/*                    # Componentes UI reutilizables
├── lib/
│   ├── types.ts                # Interfaces TypeScript
│   ├── db.ts                   # Base de datos en memoria
│   ├── predictions.ts          # Motor de predicción IA
│   └── notifications.ts        # Sistema de notificaciones
├── hooks/
│   └── use-floor-data.ts       # Hook personalizado para datos
└── public/                     # Archivos estáticos
\`\`\`

## API Endpoints

### POST /api/readings
Ingestar datos de sensores

\`\`\`bash
curl -X POST http://localhost:3000/api/readings \
  -H "Content-Type: application/json" \
  -d '{
    "timestamp": "2025-11-11T10:30:00Z",
    "building": "A",
    "floor": 1,
    "temp_C": 22.5,
    "humedad_pct": 52.3,
    "energia_kW": 8.5
  }'
\`\`\`

### GET /api/alerts
Obtener alertas con filtros

\`\`\`bash
# Todas las alertas
GET /api/alerts

# Por piso
GET /api/alerts?floor=1

# Por nivel de severidad
GET /api/alerts?level=critical

# Combinado
GET /api/alerts?floor=1&level=warning&limit=50
\`\`\`

### GET /api/export
Exportar datos en CSV o JSON

\`\`\`bash
# Exportar alertas a CSV
GET /api/export?type=alerts

# Exportar lecturas de piso específico
GET /api/export?type=readings&floor=1
\`\`\`

## Umbrales de Alertas

### Temperatura (°C)
- **Óptimo**: 18-28°C
- **Precaución**: > 28°C o < 18°C
- **Crítico**: > 30°C o < 16°C

### Humedad Relativa (%)
- **Óptimo**: 30-70%
- **Precaución**: > 70% o < 30%
- **Crítico**: > 80% o < 20%

### Consumo de Energía (kW)
- **Óptimo**: 0-15 kW
- **Precaución**: > 15 kW
- **Crítico**: > 20 kW

## Motor de Predicción IA

El algoritmo de predicción utiliza **regresión lineal** para proyectar condiciones 60 minutos adelante:

1. **Recolección**: últimas 10 lecturas de cada variable
2. **Análisis**: cálculo de pendiente de cambio
3. **Proyección**: extrapolación a 60 minutos
4. **Scoring de Riesgo**: evaluación combinada (0-3)
5. **Generación de Alertas**: si score excede umbral

## Cómo Usar

### Paso 1: Generar Datos de Prueba
- Presiona el botón "Generar Datos" en el header
- Genera 60 lecturas (1 por minuto para 3 pisos)
- Datos realistas con variación natural

### Paso 2: Explorar el Dashboard
- **Panel General**: resumen KPIs por piso
- **Monitoreo en Vivo**: estado actual en tiempo real
- **Alertas y Notificaciones**: historial filtrable
- **Análitica Avanzada**: gráficos de tendencias
- **Reportes**: análisis profundo con KPIs

### Paso 3: Configurar Notificaciones
- Click en la campana (Bell icon) en el header
- Ingresa tu correo para alertas por email
- Presiona "Probar" para enviar alerta de prueba
- Habilita "Notificaciones del Navegador"

### Paso 4: Exportar Datos
- En cualquier sección, presiona "CSV" o "JSON"
- Descarga automáticamente en tu dispositivo
- Abre en Excel o procesa programáticamente

## Niveles de Severidad

| Nivel | Color | Significado | Acción |
|-------|-------|-------------|--------|
| **OK** | Verde | Sistema operativo | Monitoreo continuo |
| **Información** | Azul | Datos de referencia | Revisar si es necesario |
| **Precaución** | Amarillo | Revisar recomendado | Acción pronta sugerida |
| **Crítico** | Rojo | Acción inmediata | Intervención requerida |

## Criterios de Evaluación Hackathon

### ✓ Arquitectura (20%)
- Código modular y escalable con TypeScript
- Separación clara de responsabilidades
- Componentes reutilizables

### ✓ Gestión de Equipo (10%)
- Estructura para colaboración efectiva
- Componentes independientes

### ✓ Demo Funcional (20%)
- Dashboard operativo en tiempo real
- Predicción visible y comprensible
- Alertas generadas automáticamente

### ✓ Conceptos y Sustentación (15%)
- Regresión lineal para predicción
- Análisis multi-variable
- Scoring de riesgo

### ✓ Entendimiento del Problema (20%)
- Monitoreo por piso
- Predicción preventiva
- Alertas accionables

### ✓ UX y Usabilidad (15%)
- Interfaz clara e intuitiva
- Visualizaciones comprensibles
- Navegación fluida

## Configuración y Deployment

### Desarrollo Local
\`\`\`bash
npm install
npm run dev
# Accede a http://localhost:3000
\`\`\`

### Build Producción
\`\`\`bash
npm run build
npm start
\`\`\`

### Deploy en Vercel
\`\`\`bash
vercel deploy
\`\`\`

## Integraciones Posibles

### Datos en Tiempo Real
- **Sensores IoT**: MQTT → Webhook → API
- **Building Management**: BMS integration
- **Sistemas HVAC**: control automático

### Notificaciones
- **Email**: SendGrid, AWS SES, Google Mail
- **SMS**: Twilio
- **Push**: Firebase Cloud Messaging
- **Webhooks**: integraciones personalizadas

### Base de Datos
- **PostgreSQL**: datos estructurados
- **MongoDB**: documentos flexibles
- **Time-Series DB**: InfluxDB para métricas

## Soporte y Documentación

- Centro de Ayuda interactivo dentro de la app
- Documentación completa de APIs
- Guías paso a paso en español
- Panel de contacto para soporte

## Licencia

Proyecto desarrollado para Hackathon "Innovación y Tecnología para el Futuro" - Noviembre 2025

---

**EcoMonitor Pro v2.0** - Plataforma empresarial de monitoreo ambiental con IA
