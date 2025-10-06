# Sistema de Gestión de Turnos Profesionales - ProfessionalBooker

> **⚠️ AVISO DE PROPIEDAD INTELECTUAL**
> **© 2024 Gastón Isnardi. Todos los derechos reservados.**
> Este software es propiedad exclusiva de Gastón Isnardi.
> **PROHIBIDO su uso sin autorización expresa por escrito.**

## 📋 Descripción del Proyecto

**ProfessionalBooker** es un sistema completo de gestión de turnos profesionales que permite a los usuarios reservar citas con profesionales a través de una interfaz web moderna y un chatbot conversacional. El sistema está diseñado con una arquitectura serverless en AWS, utilizando tecnologías modernas para garantizar escalabilidad y disponibilidad.

## 🏗️ Arquitectura del Sistema

El proyecto está estructurado en tres componentes principales:

### 🎨 Frontend (React + TypeScript)
- **Tecnologías**: React 18, TypeScript, Vite, Tailwind CSS
- **Componentes**: Sistema de calendario interactivo, gestión de citas
- **UI/UX**: Interfaz moderna con Headless UI y Heroicons

### ⚙️ Backend (Serverless + AWS Lambda)
- **Arquitectura**: Clean Architecture con Domain-Driven Design
- **Base de datos**: DynamoDB con índices globales secundarios
- **Funciones**: AWS Lambda para casos de uso específicos
- **Lenguaje**: TypeScript

### ☁️ Infraestructura (AWS CDK)
- **Despliegue**: Infrastructure as Code con AWS CDK
- **Servicios**: API Gateway, Lambda, DynamoDB
- **Gestión**: Stacks modulares para base de datos, lógica y API

## 🚀 Funcionalidades Principales

### 👨‍💼 Gestión de Profesionales
- ✅ Crear y actualizar profesionales
- ✅ Múltiples especialidades por profesional
- ✅ Configuración de duración de turnos (15, 20, 30, 45, 60 min)
- ✅ Estados activo/inactivo

### 📅 Sistema de Turnos
- ✅ Reserva de citas
- ✅ Consulta de horarios disponibles
- ✅ Cancelación de turnos
- ✅ Gestión de disponibilidad mensual
- ✅ Excepciones de horarios

### 🔍 Búsqueda y Filtrado
- ✅ Listar especialidades disponibles
- ✅ Buscar profesionales por especialidad
- ✅ Filtrar por ubicación (preparado para futuras implementaciones)

### 💬 Chatbot Conversacional
- ✅ Estados de diálogo para reservas
- ✅ Flujo conversacional guiado
- ✅ Integración con WhatsApp (preparado)

## 📁 Estructura del Proyecto

```
professional-booker/
├── FrontEnd/                 # Aplicación React
│   ├── src/
│   │   ├── components/       # Componentes reutilizables
│   │   │   └── Calendario/   # Sistema de calendario
│   │   └── Layout/           # Layout principal
│   └── package.json
├── BackEnd/                  # Lógica de negocio
│   ├── lambda/              # Funciones Lambda
│   └── layers/              # Capa de base de datos
│       └── db/
│           ├── src/
│           │   ├── app/usecases/    # Casos de uso
│           │   ├── Core/            # Dominio y puertos
│           │   └── infra/           # Adaptadores
│           └── package.json
├── INFRA/                   # Infraestructura AWS
│   ├── lib/                 # Stacks CDK
│   └── bin/                 # Punto de entrada
└── package.json            # Configuración del workspace
```

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React 18** - Biblioteca de interfaz de usuario
- **TypeScript** - Tipado estático
- **Vite** - Herramienta de construcción
- **Tailwind CSS** - Framework de estilos
- **Headless UI** - Componentes accesibles

### Backend
- **Node.js** - Runtime de JavaScript
- **TypeScript** - Tipado estático
- **AWS Lambda** - Computación serverless
- **DynamoDB** - Base de datos NoSQL
- **ElectroDB** - ORM para DynamoDB

### Infraestructura
- **AWS CDK** - Infrastructure as Code
- **AWS API Gateway** - API REST
- **AWS Lambda** - Funciones serverless
- **AWS DynamoDB** - Base de datos

### Herramientas de Desarrollo
- **pnpm** - Gestor de paquetes
- **ESLint** - Linter de código
- **Jest** - Framework de testing

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js 18+ 
- pnpm
- AWS CLI configurado
- AWS CDK instalado

### 1. Clonar el repositorio
```bash
git clone <repository-url>
cd professional-booker
```

### 2. Instalar dependencias
```bash
pnpm install
```

### 3. Configurar variables de entorno
```bash
# Configurar AWS CLI
aws configure

# Configurar CDK
cdk bootstrap
```

### 4. Construir el proyecto
```bash
# Construir capa de base de datos
pnpm build:layer

# Construir funciones Lambda
pnpm build:lambda
```

### 5. Desplegar infraestructura
```bash
cd INFRA
pnpm run build
cdk deploy --all
```

### 6. Ejecutar frontend
```bash
cd FrontEnd
pnpm dev
```

## 📊 Casos de Uso Implementados

### 1. **CreateProfessional**
- Crear nuevos profesionales
- Validación de especialidades y duración de turnos
- Soporte para operaciones idempotentes

### 2. **UpdateProfessional**
- Actualizar información de profesionales existentes
- Modificar especialidades y configuración de turnos

### 3. **ListSpecialties**
- Obtener lista de especialidades disponibles
- Filtrado y ordenamiento

### 4. **ListProfessionalsBySpecialty**
- Buscar profesionales por especialidad
- Información detallada de disponibilidad

### 5. **ListFreeSlots**
- Consultar horarios disponibles
- Filtrado por profesional y fecha

### 6. **ReserveAppointment**
- Reservar turnos
- Sistema de hold y confirmación
- Gestión de TTL para reservas temporales

### 7. **CancelBooking**
- Cancelar turnos reservados
- Liberación de slots

## 🗄️ Modelo de Datos

### Entidades Principales

#### Professional
```typescript
{
  id: string
  name: string
  specialties: string[]
  slotMinutes: 15 | 20 | 30 | 45 | 60
  active: boolean
}
```

#### Booking
```typescript
{
  bookingId: string
  profId: string
  when: ISODateTime
  userWa: string
  status: "HELD" | "CONFIRMED" | "CANCELED"
  durationMin: number
}
```

#### Slot
```typescript
{
  profId: string
  date: ISODate
  time: ISOTime
  status: "FREE" | "HELD" | "BOOKED"
  bookingId?: string
}
```

## 🔧 Scripts Disponibles

### Raíz del proyecto
```bash
pnpm build:layer    # Construir capa de base de datos
pnpm build:lambda   # Construir funciones Lambda
```

### Frontend
```bash
pnpm dev           # Servidor de desarrollo
pnpm build         # Construcción para producción
pnpm preview       # Vista previa de producción
pnpm lint          # Linter de código
```

### Backend
```bash
pnpm build         # Compilar TypeScript
pnpm watch         # Modo watch para desarrollo
```

### Infraestructura
```bash
pnpm build         # Compilar CDK
pnpm test          # Ejecutar tests
cdk deploy         # Desplegar stacks
cdk diff           # Ver diferencias
cdk synth          # Generar CloudFormation
```

## 🌐 API Endpoints

### Profesionales
- `POST /profesional` - Crear profesional
- `PUT /profesional/{id}` - Actualizar profesional
- `GET /especialidades` - Listar especialidades
- `GET /profesionales?especialidad={id}` - Buscar por especialidad

### Turnos
- `GET /slots/{profId}?fecha={date}` - Horarios disponibles
- `POST /reserva` - Reservar turno
- `DELETE /reserva/{id}` - Cancelar turno

### Sistema
- `GET /health` - Health check

## 🔒 Seguridad y Mejores Prácticas

- ✅ Validación de entrada en todos los endpoints
- ✅ Manejo de errores consistente
- ✅ Operaciones idempotentes donde corresponde
- ✅ TTL para datos temporales
- ✅ Separación de responsabilidades (Clean Architecture)
- ✅ Tipado estático con TypeScript

## 🚧 Roadmap y Mejoras Futuras

### Próximas funcionalidades
- [ ] Integración completa con WhatsApp
- [ ] Sistema de notificaciones
- [ ] Panel de administración
- [ ] Reportes y analytics
- [ ] Sistema de pagos
- [ ] Recordatorios automáticos

### Mejoras técnicas
- [ ] Tests unitarios y de integración
- [ ] Monitoreo y logging
- [ ] CI/CD pipeline
- [ ] Documentación de API
- [ ] Optimización de rendimiento

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia y Propiedad Intelectual

### ⚠️ **AVISO IMPORTANTE - DERECHOS DE AUTOR**

**© 2024 Gastón Isnardi. Todos los derechos reservados.**

Este software y su código fuente son propiedad exclusiva de **Gastón Isnardi**. 

### 🚫 **RESTRICCIONES DE USO**

**ESTÁ ESTRICTAMENTE PROHIBIDO:**

- ❌ **Usar** este código sin autorización expresa por escrito
- ❌ **Copiar** o **reproducir** cualquier parte del código
- ❌ **Modificar** o **adaptar** el software
- ❌ **Distribuir** o **compartir** el código con terceros
- ❌ **Crear trabajos derivados** basados en este código
- ❌ **Usar** el código para fines comerciales o no comerciales
- ❌ **Hacer ingeniería inversa** del software

### ✅ **AUTORIZACIÓN DE USO**

**SOLO Gastón Isnardi** tiene derecho a:
- Usar este código para sus propios proyectos
- Modificar y adaptar el software según sus necesidades
- Distribuir el código bajo sus propios términos

### 📞 **Contacto para Autorización**

Si deseas usar este código, debes contactar directamente a:

**Gastón Isnardi**
- **Email**: [contacto@gastonisnardi.com]
- **Solicitud**: Debe incluir propósito específico del uso y duración

**Sin autorización expresa por escrito, cualquier uso de este código constituye una violación de derechos de autor y será perseguido legalmente.**

---

**Desarrollado con ❤️ para mejorar la gestión de turnos profesionales**
