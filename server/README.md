# Backend Server - Node.js + Express + MySQL

Proyecto backend con Node.js, Express y MySQL2.

## 📦 Dependencias Instaladas

- **express**: Framework web para Node.js
- **mysql2**: Cliente MySQL con soporte para Promises
- **cors**: Middleware para habilitar CORS
- **dotenv**: Gestión de variables de entorno
- **nodemon**: (Dev) Reinicio automático del servidor

## 🚀 Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno:
   - Copiar `.env.example` a `.env`
   - Configurar las credenciales de la base de datos

3. Crear la base de datos MySQL:
```sql
CREATE DATABASE your_database_name;
```

## ⚙️ Scripts Disponibles

- `npm start` - Inicia el servidor en modo producción
- `npm run dev` - Inicia el servidor en modo desarrollo con nodemon

## 📁 Estructura del Proyecto

```
server/
├── config/
│   └── database.js      # Configuración de MySQL
├── routes/              # Rutas de la API (crear según necesidad)
├── controllers/         # Controladores (crear según necesidad)
├── models/              # Modelos de datos (crear según necesidad)
├── middlewares/         # Middlewares personalizados (crear según necesidad)
├── .env                 # Variables de entorno (no se sube a git)
├── .env.example         # Ejemplo de variables de entorno
├── .gitignore          # Archivos ignorados por git
├── index.js            # Punto de entrada de la aplicación
└── package.json        # Dependencias y scripts
```

## 🔗 Endpoints Disponibles

- `GET /` - Endpoint de prueba
- `GET /api/test-db` - Prueba de conexión a la base de datos

## 📝 Configuración de Variables de Entorno

Asegúrate de configurar las siguientes variables en tu archivo `.env`:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_contraseña
DB_NAME=nombre_de_tu_bd
DB_PORT=3306
```

## 🏃 Ejecutar el Proyecto

```bash
npm run dev
```

El servidor estará disponible en `http://localhost:3000`
