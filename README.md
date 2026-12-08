# BeatShop — Backend (`ecommerce-backend`)

API REST construida con **Node.js**, **Express** y **MongoDB Atlas (Mongoose)** para el e-commerce **BeatShop**, con autenticación **JWT + bcrypt**, carga de imágenes en **Cloudinary** mediante **Multer**, gestión de órdenes, categorías y pasarela de pagos con **MercadoPago Checkout Pro**.

---

## Tecnologías

- **Node.js + Express** (ES Modules)
- **Mongoose + MongoDB Atlas**
- **jsonwebtoken + bcrypt** (autenticación stateless y hasheo de contraseñas)
- **multer + cloudinary + multer-storage-cloudinary** (almacenamiento de imágenes en la nube)
- **mercadopago** (Checkout Pro: creación de preferencias y webhook)
- **cors + dotenv**

---

## Instalación y ejecución local

```bash
# 1. Clonar el repositorio
git clone https://github.com/juan-pousadas-bernardis/ecommerce-backend

# 2. Instalar dependencias
npm install

# 3. Copiar variables de entorno y completar valores reales
cp .env.example .env

# 4. Cargar usuarios de prueba, categorías y beats iniciales
npm run seed

# 5. Iniciar servidor en modo desarrollo
npm run dev
```

---

## Variables de entorno (`.env`)

```env
PORT=3000
MONGODB_URI=mongodb+srv://usuario:contraseña@cluster0.xxxxx.mongodb.net/ecommerce
JWT_SECRET=una_clave_secreta_larga_y_aleatoria
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
MP_ACCESS_TOKEN=tu_access_token_de_mercadopago
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:3000
```

---

## Usuarios de prueba (cargados con `npm run seed`)

| Rol | Email | Contraseña |
|-----|-------|------------|
| `admin` | `admin@admin.com` | `1234` |
| `client` | `cliente@cliente.com` | `1234` |

---

## Endpoints principales

### Usuarios (`/api/users`)
- `GET /api/users` — Listar usuarios (`verifyToken` + `requireAdmin`)
- `GET /api/users/:id` — Obtener usuario por ID (`verifyToken`)
- `POST /api/users` — Registrar usuario (con contraseña hasheada y subida opcional de avatar a Cloudinary)
- `POST /api/users/login` — Login con email y contraseña; devuelve token JWT y usuario
- `PUT /api/users/:id` — Actualizar usuario e imagen (`verifyToken`)
- `DELETE /api/users/:id` — Eliminar usuario (`verifyToken` + `requireAdmin`)

### Productos (`/api/products`)
- `GET /api/products` — Listar todos los productos
- `GET /api/products/:id` — Obtener producto por ID
- `POST /api/products` — Crear producto con imagen en Cloudinary (`verifyToken` + `requireAdmin`)
- `PUT /api/products/:id` — Actualizar producto (`verifyToken` + `requireAdmin`)
- `DELETE /api/products/:id` — Eliminar producto (`verifyToken` + `requireAdmin`)

### Categorías (`/api/categories`)
- `GET /api/categories` — Listar categorías
- `POST /api/categories` — Crear categoría (`verifyToken` + `requireAdmin`)
- `PUT /api/categories/:id` — Actualizar categoría (`verifyToken` + `requireAdmin`)
- `DELETE /api/categories/:id` — Eliminar categoría (`verifyToken` + `requireAdmin`)

### Órdenes (`/api/orders`)
- `GET /api/orders` — Obtener órdenes (`verifyToken`)
- `POST /api/orders` — Crear nueva orden (`verifyToken`)

### Pagos (`/api/payments`)
- `POST /api/payments/create-preference` — Crear preferencia de Checkout Pro (`verifyToken`)
- `POST /api/payments/webhook` — Webhook de notificaciones de MercadoPago
