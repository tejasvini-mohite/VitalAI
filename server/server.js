const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5050;
const ROOT_DIR = path.resolve(__dirname, '..');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/vitalai/css', express.static(path.join(ROOT_DIR, 'css')));
app.use('/vitalai/js', express.static(path.join(ROOT_DIR, 'js')));
app.use('/vitalai/assets', express.static(path.join(ROOT_DIR, 'assets')));
app.use('/css', express.static(path.join(ROOT_DIR, 'css')));
app.use('/js', express.static(path.join(ROOT_DIR, 'js')));
app.use('/assets', express.static(path.join(ROOT_DIR, 'assets')));

app.get('/api/vitalai/health-check', (req, res) => {
  res.json({ status: 'online', service: 'VitalAI Health Predictor & Analytics', version: '2.0.0', urlPath: '/vitalai/' });
});

app.get('/api/vitalai/stats', (req, res) => {
  res.json({ activeUsers: 1284, accuracyRate: '96.4%', avgHealthScore: 82, aiModelsLoaded: ['LifestylePredictor_v2', 'BioTwin_Simulator', 'ClinicalRisk_v3'] });
});

app.post('/api/vitalai/predict', (req, res) => {
  res.json({
    success: true,
    timestamp: new Date().toISOString(),
    healthScore: 84,
    riskLevel: 'Low',
    recommendations: [
      'Increase daily hydration by 500ml',
      'Maintain 7.5 hours consistent sleep window',
      'Add 20 minutes brisk walking daily'
    ]
  });
});

app.get('/', (req, res) => res.redirect('/vitalai/'));
app.get(['/vitalai', '/vitalai/*'], (req, res) => res.sendFile(path.join(ROOT_DIR, 'index.html')));
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'API endpoint not found' });
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`VitalAI listening on port ${PORT}`);
});
