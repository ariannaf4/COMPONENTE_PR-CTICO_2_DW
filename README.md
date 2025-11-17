# Sistema de Diagnóstico de Enfermedades en Plantas

Aplicación web para el diagnóstico de enfermedades en plantas usando simulación de análisis con deep learning.

## Características

- 🌿 Carga de imágenes de plantas
- 🔬 Simulación de análisis con deep learning
- 📊 Resultados de diagnóstico con porcentajes de confianza
- 📜 Historial de diagnósticos
- 🎨 Interfaz moderna con animaciones

## Tecnologías

- **Frontend**: React.js con JavaScript
- **Backend**: Express.js
- **Base de Datos**: MongoDB
- **Contenedores**: Docker & Docker Compose

## Instalación y Ejecución

### Requisitos Previos
- Docker
- Docker Compose

### Pasos

1. Clonar el repositorio
```bash
git clone <repository-url>
cd "Componente Práctico 2"
```

2. Levantar los servicios con Docker Compose
```bash
docker-compose up --build
```

3. Acceder a la aplicación
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- MongoDB: localhost:27017

## Estructura del Proyecto

```
.
├── frontend/          # Aplicación React
├── backend/           # API Express
├── docker-compose.yml # Configuración Docker
└── README.md
```

## Funcionalidades

### Frontend
- Interfaz para cargar imágenes
- Animaciones de procesamiento
- Visualización de resultados
- Historial de diagnósticos

### Backend
- API REST para simulación de diagnósticos
- Almacenamiento en MongoDB
- Endpoints para historial

## Uso

1. Cargar una imagen de una hoja de planta
2. Ver la animación de análisis
3. Obtener el diagnóstico con porcentaje de confianza
4. Consultar el historial de diagnósticos anteriores
