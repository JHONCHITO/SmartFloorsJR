# SmartFloors - AI-Powered Building Environmental Monitoring

SmartFloors es un MVP de sistema de monitoreo ambiental e inteligencia artificial para edificios multi-piso. Proporciona predicción en tiempo real, detección de anomalías y alertas automáticas para optimizar las condiciones HVAC y el consumo energético.

## Características Principales

### 1. Dashboard en Tiempo Real
- **Tarjetas por piso** con estado actual (temperatura, humedad, energía)
- **Resumen de alertas** críticas y de advertencia
- **Indicadores visuales** de estado (OK, Informativo, Advertencia, Crítico)
- **Actualización automática** cada 5 segundos

### 2. Motor de Predicción con IA
- **Predicción a 60 minutos** usando regresión lineal
- **Análisis de riesgo** combinado (temperatura + humedad + energía)
- **Recomendaciones accionables** específicas por condición
- **Forecast visual** con gráficos de timeline

### 3. Sistema de Alertas Inteligentes
- **Alertas automáticas** basadas en umbrales configurables
- **Niveles de severidad**: OK, Informativo, Advertencia, Crítico
- **Recomendaciones detalladas** para cada alerta
- **Historial completo** de alertas con exportación

### 4. Notificaciones Multicanal
- **Notificaciones del navegador** (con permiso)
- **Notificaciones por email** (integrable con SendGrid, AWS SES)
- **Centro de notificaciones** flotante en tiempo real
- **Configuración de preferencias** en la UI

### 5. Analítica y Tendencias
- **Gráficos de tendencias** para últimas 1-4 horas
- **Filtros por piso** y métrica (temperatura, humedad, energía)
- **Estadísticas por piso**: mín, máx, promedio, tendencia
- **Gráficos comparativos** entre pisos

### 6. Exportación de Datos
- **Exportar a CSV** para lecturas y alertas
- **Exportar a JSON** para análisis avanzado
- **Datos históricos** completos
- **Reportes por período** de tiempo

## Estructura del Proyecto

\`\`\`
SmartFloors/
├── app/
│   ├── layout.tsx              # Layout principal
│   ├── page.tsx                # Dashboard principal
│   ├── globals.css             # Estilos globales
│   ├── root-layout.client.tsx  # Client layout
│   ├── api/
│   │   ├── readings/           # Ingesta de datos
│   │   ├── alerts/             # Consulta de alertas
│   │   ├── export/             # Exportación de datos
│   │   └── notifications/      # Sistema de notificaciones
│   └── [rutas adicionales]
├── components/
│   ├── dashboard.tsx           # Vista principal
│   ├── floor-card.tsx          # Tarjeta de piso
│   ├── prediction-panel.tsx    # Panel de predicción
│   ├── alerts-table.tsx        # Tabla de alertas
│   ├── trends-charts.tsx       # Gráficos de tendencias
│   ├── notification-center.tsx # Centro de notificaciones
│   └── data-simulator.tsx      # Simulador de datos
├── lib/
│   ├── types.ts                # Tipos TypeScript
│   ├── db.ts                   # Base de datos en memoria
│   ├── predictions.ts          # Motor de predicción
│   └── notifications.ts        # Sistema de notificaciones
├── hooks/
│   └── use-floor-data.ts       # Hook para datos de pisos
└── public/                     # Archivos estáticos
\`\`\`

## API Endpoints

### POST /api/readings
Ingestar datos de sensores

**Request:**
\`\`\`json
{
  "timestamp": "2025-11-11T10:30:00Z",
  "building": "A",
  "floor": 1,
  "temp_C": 22.5,
  "humedad_pct": 52.3,
  "energia_kW": 8.5
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "readingsProcessed": 1,
  "alertsGenerated": 0
}
\`\`\`

### GET /api/readings
Obtener lecturas de sensores

**Query Parameters:**
- `floor`: número de piso (1-3)
- `limit`: número máximo de registros (default: 100)

**Response:**
\`\`\`json
{
  "success": true,
  "count": 50,
  "readings": [...]
}
\`\`\`

### GET /api/alerts
Obtener alertas

**Query Parameters:**
- `floor`: filtrar por piso
- `level`: filtrar por nivel (ok, info, warning, critical)
- `limit`: número máximo de alertas (default: 100)

**Response:**
\`\`\`json
{
  "success": true,
  "count": 5,
  "alerts": [...]
}
\`\`\`

### GET /api/export
Exportar datos

**Query Parameters:**
- `type`: "readings" o "alerts"
- `floor`: opcional, filtrar por piso

**Response:** archivo CSV descargable

### POST /api/notifications/email
Enviar notificación por email

**Request:**
\`\`\`json
{
  "email": "usuario@example.com",
  "alert": {
    "floor": 1,
    "level": "critical",
    "message": "Temperatura alta detectada",
    "recommendation": "Aumentar enfriamiento inmediatamente"
  }
}
\`\`\`

## Umbrales Configurables

### Temperatura
- **Rango normal**: 18-28°C
- **Advertencia**: > 28°C o < 18°C
- **Crítico**: > 30°C o < 16°C

### Humedad Relativa
- **Rango normal**: 30-70%
- **Advertencia**: > 70% o < 30%
- **Crítico**: > 80% o < 20%

### Energía
- **Rango normal**: 0-15 kW
- **Advertencia**: > 15 kW
- **Crítico**: > 20 kW

## Predicción Algoritmo

El motor de predicción utiliza **regresión lineal** sobre los últimos 10 registros para proyectar 60 minutos adelante:

1. Recolecta lecturas históricas del sensor
2. Calcula la pendiente de cambio
3. Proyecta 60 minutos adelante
4. Genera score de riesgo (0-3)
5. Crea alertas preventivas si es necesario

## Uso del Sistema

### 1. Iniciar Simulación de Datos
- Presionar botón "Simulate Data" en el header
- Genera 60 lecturas (1 por minuto) para cada piso
- Crea datos realistas con variación natural

### 2. Ver Dashboard
- Tab "Overview": resumen por piso en tiempo real
- Tab "Alerts & Notifications": historial y configuración
- Tab "Trends & Analytics": gráficos y estadísticas

### 3. Configurar Notificaciones
- Habilitar "Browser Notifications"
- Ingresar email para notificaciones por correo
- Enviar alerta de prueba

### 4. Exportar Datos
- Click en botón "Export" en cualquier sección
- CSV: formato compatible con Excel
- JSON: para análisis programático

## Integración con Sistemas Reales

### Ingesta de Datos
- **Actuales**: API `/api/readings` recibe datos via HTTP POST
- **IoT Devices**: sensores MQTT → broker → webhook → API
- **Building Management**: BMS → API integration

### Envío de Notificaciones
- **Email**: integrar con SendGrid, AWS SES, o similares
- **SMS**: integrar con Twilio
- **Push**: integrar con Firebase Cloud Messaging
- **Webhooks**: custom integrations

### Base de Datos
- **Actual**: en memoria (reset con reinicio)
- **Producción**: migrar a PostgreSQL, MongoDB, etc.
- **Real-time**: WebSockets para live updates

## Criterios de Evaluación Hackathon

### Arquitectura (20%)
- ✓ Código modular y escalable
- ✓ Separación clara de responsabilidades
- ✓ TypeScript para type safety
- ✓ Buenas prácticas de desarrollo

### Gestión de Equipo (10%)
- ✓ Código estructurado para colaboración
- ✓ Componentes independientes
- ✓ Documentación clara

### Demo Funcional (20%)
- ✓ Dashboard operativo en tiempo real
- ✓ Predicción visible y comprensible
- ✓ Alertas generadas correctamente
- ✓ Exportación de datos funcionando

### Conceptos y Sustentación (15%)
- ✓ Regresión lineal para predicción
- ✓ Análisis de anomalías multi-variable
- ✓ Sistema de scoring de riesgo
- ✓ Recomendaciones basadas en lógica

### Entendimiento del Problema (20%)
- ✓ Aborda monitoreo por piso
- ✓ Predicción y prevención de problemas
- ✓ Alertas accionables
- ✓ Enfoque environmental + ahorro energético

### UX y Usabilidad (15%)
- ✓ Interfaz clara e intuitiva
- ✓ Visualizaciones comprensibles
- ✓ Navegación fluida
- ✓ Información bien organizada

## Próximas Mejoras (Post-Hackathon)

1. **Machine Learning Avanzado**
   - Modelos ARIMA/Prophet para predicción mejorada
   - Detección de anomalías con Isolation Forest
   - Clustering de patrones de consumo

2. **Real-time Analytics**
   - WebSockets para actualizaciones instantáneas
   - Streaming analytics con Apache Kafka
   - Dashboard reactivo mejorado

3. **Persistencia de Datos**
   - Migración a PostgreSQL/MongoDB
   - Archivos históricos comprimidos
   - Backups automáticos

4. **Integraciones Avanzadas**
   - Integración con sistemas HVAC reales
   - APIs de servicios de utilidades
   - Reportes automáticos por email

5. **Escalabilidad**
   - Soporte multi-edificio
   - Clustering de sensores
   - Load balancing

## Licencia
Proyecto desarrollado para Hackathon Innovación y Tecnología para el Futuro 2025

## Contacto y Soporte
Para preguntas o reportar issues, contactar al equipo de desarrollo.
# SmartFloorsJR
