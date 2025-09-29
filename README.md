# Reto tecnico - Star Wars Fusion API

API serverless que fusiona datos de personajes de Star Wars (SWAPI) con información meteorológica en tiempo real de sus planetas natales.

## Características

- **Fusión de datos**: Combina información de personajes de Star Wars con clima actual de ciudades asociadas a sus planetas
- **Autenticación JWT**: Sistema de login seguro con tokens JWT
- **Caché inteligente**: Los datos fusionados se cachean durante 30 minutos en DynamoDB
- **Logging avanzado**: Logs estructurados con CloudWatch para monitoreo y debugging
- **Documentación interactiva**: Swagger UI integrado para probar la API
- **Paginación**: Consulta de historial con soporte de paginación
- **Arquitectura limpia**: Separación de responsabilidades con adapters, services y repositories

## Tecnologías

- **Runtime**: Node.js 20.x
- **Framework**: Serverless Framework
- **Cloud Provider**: AWS (Lambda, DynamoDB, API Gateway, CloudWatch)
- **Lenguaje**: TypeScript
- **APIs externas**: SWAPI (Star Wars API) y WeatherAPI

## Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- Node.js 18.x o superior
- npm o yarn
- AWS CLI configurado con credenciales válidas
- Cuenta de AWS con permisos para Lambda, DynamoDB, API Gateway y CloudWatch
- API Key de WeatherAPI (gratis en https://www.weatherapi.com/signup.aspx)

## Instalación

### 1. Clonar el repositorio

```bash
git clone <tu-repositorio>
cd reto-tecnico-starwars-api
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Copia el archivo de ejemplo y configura tus credenciales:

```bash
cp .env.example .env
```

Edita el archivo `.env` con tus valores reales:

```env
# Obtén tu API Key gratis en: https://www.weatherapi.com/signup.aspx
WEATHER_API_KEY=tu_api_key_aqui

# Genera un secreto seguro con: npm run generate-secret
JWT_SECRET=tu_jwt_secret_super_seguro_aqui

```

**Importante**: NUNCA subas el archivo `.env` a Git. Ya está incluido en `.gitignore`.

### 4. Generar un JWT Secret seguro

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Copia el valor generado y úsalo en tu archivo `.env`.

## Configuración de AWS

### Configurar AWS CLI

Si aún no has configurado AWS CLI:

```bash
aws configure
```

Ingresa:

- AWS Access Key ID
- AWS Secret Access Key
- Default region: `us-east-1`
- Default output format: `json`

### Verificar credenciales

```bash
aws sts get-caller-identity
```

Deberías ver tu información de AWS Account.

## Deployment

### Deploy a desarrollo

```bash
serverless deploy
```

### Ver logs en tiempo real

```bash
sls logs -f nombre-funcion -t
```

## Uso de la API

Una vez desplegada, obtendrás una URL base como:

```
https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/dev
```

### Endpoints disponibles

#### 1. **Login** (Público)

```bash
POST /login
Content-Type: application/json

{
  "email": "admin@starwars.com",
  "password": "admin123"
}
```

Respuesta:

```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 3600,
  "user": {
    "userId": "1",
    "email": "admin@starwars.com"
  }
}
```

#### 2. **Obtener datos fusionados** (Público)

```bash
GET /fused?name=Luke
```

Respuesta:

```json
{
  "character": {
    "name": "Luke Skywalker",
    "height": "172",
    "mass": "77",
    "homeworld": "..."
  },
  "planet": {
    "name": "Tatooine",
    "climate": "arid",
    "terrain": "desert"
  },
  "weather": {
    "city": "Dubai",
    "temperature": 38,
    "condition": "Sunny",
    "humidity": 45
  },
  "fusedAt": "2025-09-29T10:30:00.000Z"
}
```

#### 3. **Almacenar datos personalizados** (Requiere autenticación)

```bash
POST /store
Authorization: Bearer <tu_token>
Content-Type: application/json

{
  "name": "Mi nota personalizada",
  "description": "Algún dato importante",
  "tags": ["test", "demo"]
}
```

#### 4. **Consultar historial** (Requiere autenticación)

```bash
GET /history?limit=20
Authorization: Bearer <tu_token>
```

#### 5. **Documentación interactiva** (Público)

```bash
GET /api-docs
```

Abre esta URL en tu navegador para acceder a Swagger UI y probar todos los endpoints.

## Ejemplos con cURL

### Login y obtener token

```bash
# 1. Login
curl -X POST https://tu-api.amazonaws.com/dev/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@starwars.com","password":"admin123"}'

# 2. Guardar el token en una variable
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# 3. Usar el token en requests protegidos
curl -X GET "https://tu-api.amazonaws.com/dev/history?limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

### Buscar personaje

```bash
curl "https://tu-api.amazonaws.com/dev/fused?name=Darth"
```

## Estructura del Proyecto

```
.
├── app/
│   ├── adapters/          # Adaptadores para APIs externas
│   │   ├── AxiosHttpClient.ts
│   │   ├── HttpClient.ts
│   │   ├── SwapiAdapter.ts
│   │   └── WeatherAdapter.ts
│   ├── handlers/          # Lambda handlers
│   │   ├── GetFused.ts
│   │   ├── PostStore.ts
│   │   ├── GetHistory.ts
│   │   ├── PostLogin.ts
│   │   ├── GetSwaggerDocs.ts
│   │   └── GetSwaggerUI.ts
│   ├── middleware/        # Middlewares
│   │   └── authMiddleware.ts
│   ├── repositories/      # Capa de datos
│   │   └── DynamoRepository.ts
│   ├── services/          # Lógica de negocio
│   │   └── FusionService.ts
│   └── utils/            # Utilidades
│       └── logger.ts
├── .env.example          # Template de variables de entorno
├── .gitignore           # Archivos ignorados por Git
├── package.json         # Dependencias y scripts
├── serverless.yml       # Configuración de Serverless
├── tsconfig.json        # Configuración de TypeScript
└── README.md           # Este archivo

```

## Logging y Monitoreo

### Logs en CloudWatch

Los logs se envían automáticamente a AWS CloudWatch en formato JSON estructurado:

```json
{
  "timestamp": "2025-09-29T10:30:00.000Z",
  "level": "INFO",
  "message": "Fusion completed successfully",
  "requestId": "abc-123-def",
  "userId": "1",
  "email": "admin@starwars.com",
  "metadata": {
    "character": "Luke",
    "planet": "Tatooine",
    "city": "Dubai",
    "durationMs": 245
  }
}
```

### Ver logs en AWS Console

1. Ve a CloudWatch → Log groups
2. Busca: `/aws/lambda/aw-reto-tecnico-api-dev-getFusionados`
3. Los logs incluyen:
   - Timestamp exacto
   - Nivel de log (INFO, WARN, ERROR)
   - Request ID para tracing
   - Metadata contextual
   - Stack traces completos en errores

### Ver logs desde la terminal

```bash
# Ver logs de una función específica
serverless logs -f getFusionados --tail

# Ver logs con filtro
serverless logs -f getFusionados --filter "ERROR"
```

## Seguridad

### Buenas prácticas implementadas

- **Variables de entorno**: Credenciales nunca en el código
- **JWT con expiración**: Tokens válidos por 1 hora
- **Hashing de passwords**: Bcrypt con salt rounds
- **CORS habilitado**: Para integraciones frontend
- **Timing attack protection**: Validación constante de tiempo en login
- **Validación de inputs**: Email format, required fields
- **IAM roles mínimos**: Solo permisos necesarios

## Testing

```bash
# Ejecutar tests
yarn test

```

## Limpieza

### Eliminar todos los recursos de AWS

```bash
sls remove
```

Esto eliminará:

- Todas las funciones Lambda
- La tabla DynamoDB
- El API Gateway
- Los logs de CloudWatch (después de su período de retención)

## Roadmap / Mejoras Futuras

- [ ] Implementar un sistema de rate-limiting para evitar abuso de los endpoints que consumen las APIs externas.
- [ ] Monitorización de latencias y trazabilidad de las peticiones con AWS X-Ray.
- [ ] Uso de Gherkin para las pruebas unitarias y enfoque BDD.

## Credenciales de Prueba

Para facilitar la evaluación:

- **Email**: `admin@starwars.com`
- **Password**: `admin123`

## Contribución

Este es un proyecto de prueba técnica. No se aceptan contribuciones externas.

## Licencia

MIT

## Contacto

- **Autor**: batebc
- **Email**: tpsinmisterio@gmail.com

---

**Nota**: Este proyecto fue desarrollado como parte de una prueba técnica y demuestra conocimientos en arquitectura serverless, AWS, TypeScript, y buenas prácticas de desarrollo.
