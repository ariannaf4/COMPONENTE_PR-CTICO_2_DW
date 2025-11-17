const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuración de Multer para manejo de archivos
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// MongoDB Connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://admin:admin123@mongodb:27017/plant-diagnosis?authSource=admin', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB conectado exitosamente');
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error);
    setTimeout(connectDB, 5000); // Reintentar conexión después de 5 segundos
  }
};

connectDB();

// Modelo de Diagnóstico
const DiagnosisSchema = new mongoose.Schema({
  imageName: String,
  disease: String,
  confidence: Number,
  severity: String,
  recommendations: [String],
  timestamp: { type: Date, default: Date.now }
});

const Diagnosis = mongoose.model('Diagnosis', DiagnosisSchema);

// Enfermedades simuladas con sus características
const diseases = [
  {
    name: 'Tizón Temprano (Early Blight)',
    confidence: 92.5,
    severity: 'Moderada',
    recommendations: [
      'Aplicar fungicida a base de cobre',
      'Mejorar la circulación de aire entre plantas',
      'Remover hojas infectadas',
      'Evitar riego por aspersión'
    ]
  },
  {
    name: 'Mancha Bacteriana (Bacterial Spot)',
    confidence: 88.3,
    severity: 'Alta',
    recommendations: [
      'Aplicar bactericidas específicos',
      'Separar plantas infectadas',
      'Desinfectar herramientas de poda',
      'Mejorar drenaje del suelo'
    ]
  },
  {
    name: 'Planta Sana (Healthy)',
    confidence: 95.7,
    severity: 'Ninguna',
    recommendations: [
      'Mantener el cuidado actual',
      'Continuar con fertilización balanceada',
      'Monitoreo regular de plagas',
      'Mantener humedad adecuada'
    ]
  },
  {
    name: 'Mildiu (Downy Mildew)',
    confidence: 90.1,
    severity: 'Alta',
    recommendations: [
      'Aplicar fungicida sistémico',
      'Reducir humedad ambiental',
      'Aumentar espaciamiento entre plantas',
      'Riego en las mañanas'
    ]
  },
  {
    name: 'Virus del Mosaico (Mosaic Virus)',
    confidence: 85.8,
    severity: 'Muy Alta',
    recommendations: [
      'Eliminar plantas infectadas',
      'Control de insectos vectores',
      'Desinfectar herramientas',
      'No usar semillas de plantas infectadas'
    ]
  }
];

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: '🌿 API de Diagnóstico de Enfermedades en Plantas',
    version: '1.0.0',
    endpoints: [
      'GET /',
      'POST /api/diagnose',
      'GET /api/history',
      'GET /api/stats'
    ]
  });
});

// Handle preflight requests
app.options('*', cors());

// Endpoint para diagnóstico (simulado)
app.post('/api/diagnose', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se proporcionó ninguna imagen' });
    }

    const analysisType = req.body.type || 'huggingface'; // Tipo de análisis: 'huggingface' o 'openai'

    // Simular procesamiento con delay
    await new Promise(resolve => setTimeout(resolve, 2500));

    // Generar 4 resultados con diferentes niveles de confianza
    const results = [...diseases]
      .sort(() => 0.5 - Math.random()) // Mezclar aleatoriamente
      .slice(0, 4) // Tomar 4 resultados
      .map((disease, index) => {
        // Primer resultado tiene mayor confianza
        const confidenceBase = 85 - (index * 10) - Math.random() * 5;
        const confidence = parseFloat(confidenceBase.toFixed(1));
        
        // Determinar riesgo basado en la severidad
        let risk = 'Low Risk';
        if (disease.severity === 'Alta' || disease.severity === 'Muy Alta') {
          risk = 'High Risk';
        } else if (disease.severity === 'Moderada') {
          risk = 'Medium Risk';
        }
        
        return {
          disease: disease.name,
          confidence: confidence,
          risk: risk,
          severity: disease.severity,
          recommendations: disease.recommendations
        };
      })
      .sort((a, b) => b.confidence - a.confidence); // Ordenar por confianza descendente

    // Guardar el primer resultado (principal) en la base de datos
    const primaryResult = results[0];
    const diagnosis = new Diagnosis({
      imageName: req.file.originalname,
      disease: primaryResult.disease,
      confidence: primaryResult.confidence,
      severity: primaryResult.severity,
      recommendations: primaryResult.recommendations
    });

    await diagnosis.save();

    res.json({
      success: true,
      analysisType: analysisType,
      results: results,
      primaryDiagnosis: {
        id: diagnosis._id,
        disease: diagnosis.disease,
        confidence: diagnosis.confidence,
        timestamp: diagnosis.timestamp
      }
    });
  } catch (error) {
    console.error('Error en diagnóstico:', error);
    res.status(500).json({ error: 'Error al procesar el diagnóstico' });
  }
});

// Obtener historial de diagnósticos
app.get('/api/history', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const history = await Diagnosis.find()
      .sort({ timestamp: -1 })
      .limit(limit);
    
    res.json({
      success: true,
      count: history.length,
      history: history
    });
  } catch (error) {
    console.error('Error obteniendo historial:', error);
    res.status(500).json({ error: 'Error al obtener historial' });
  }
});

// Obtener estadísticas
app.get('/api/stats', async (req, res) => {
  try {
    const totalDiagnoses = await Diagnosis.countDocuments();
    const diseaseStats = await Diagnosis.aggregate([
      {
        $group: {
          _id: '$disease',
          count: { $sum: 1 },
          avgConfidence: { $avg: '$confidence' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.json({
      success: true,
      stats: {
        total: totalDiagnoses,
        byDisease: diseaseStats
      }
    });
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date()
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});
