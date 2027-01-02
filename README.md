# Clinica Aleph - P1 Esperas y brechas

Alan Moreno Bascur - Evaluacion Final 

## Pregunta
¿Hay brechas de tiempo de espera entre previsiones y especialidades que merezcan intervencion?

## Estructura
- H1_exploracion.ipynb - Diccionario, hipotesis,  graficos (3)
- H2_analisis.ipynb - Limpieza documentada + analisis con evidencia
- backend/ - API FastAPI sobre SQLite
- frontend/ - Tablero React con Recharts

## Como levantar la app
git add .
git commit -m "README y proyecto completo"
git push
### Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

### Frontend
cd frontend
npm install
npm run dev

Abrir http://localhost:5173

## Prompts de IA usados
- Se utilizo Claude para orientacion en la estructura del proyecto y revisión de errores en de compilación de codigo