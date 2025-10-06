# 📋 ChatbotGI - Checklist de Desarrollo

**Sistema de Reservas con Amazon Lex y WhatsApp**

---

## ✅ Completadas

### Backend - Arquitectura y Dominio
- [x] Modelo de dominio (User, Professional, Booking, Slot, MonthlyAvailability, DialogState)
- [x] Value objects (ISODate, ISODateTime, ISOTime, TimeRange)
- [x] Interfaces de repositorios (ports)
- [x] Servicios de dominio (availability, booking, dialog)

### Backend - Infraestructura de Datos
- [x] Entidades ElectroDB para DynamoDB
- [x] Repositorios implementados con ElectroDB
  - [x] ProfessionalRepo
  - [x] SpecialtyRepo
  - [x] BookingRepo
  - [x] SlotRepo
  - [x] AvailabilityRepo
  - [x] DialogRepo
  - [x] UserRepo

### Backend - Casos de Uso
- [x] CreateProfessional
- [x] UpdateProfessional
- [x] DeleteProfessional
- [x] GetProfessional
- [x] ListSpecialties
- [x] ListProfessionalsBySpecialty
- [x] SetMonthlyAvailability
- [x] GetMonthlyAvailability
- [x] GenerateSlots
- [x] ListFreeSlots
- [x] ReserveAppointment
- [x] CancelBooking

### Backend - Lambda Handlers
- [x] Health check
- [x] Handlers para profesionales (create, update, delete, get)
- [x] Handlers para disponibilidad (set, get)
- [x] Handler para generación de slots
- [x] Build process para layer y lambdas

### Infraestructura AWS CDK
- [x] DbStack - DynamoDB con GSIs
  - [x] GSI1 - Bookings por usuario
  - [x] GSI2 - Slots por profesional y fecha
  - [x] GSI3 - Profesionales por especialidad
  - [x] TTL configurado
- [x] ComputedStack - Lambdas con layers
- [x] ApiStack - API Gateway REST
- [x] Scripts de despliegue

### Frontend - Base
- [x] Estructura React + TypeScript + Vite
- [x] Configuración Tailwind CSS
- [x] Layout principal
- [x] Componente de calendario básico

### Documentación
- [x] README.md completo
- [x] CLAUDE.md para desarrollo

---

## ⏳ Pendientes

### Amazon Lex - Chatbot NLU

#### Configuración del Bot
- [ ] Crear bot en Amazon Lex V2
- [ ] Configurar idioma (español)
- [ ] Definir configuración de sesión y timeout

#### Intents de Conversación
- [ ] Intent: SaludarIntent (bienvenida)
- [ ] Intent: ReservarTurnoIntent
  - [ ] Slot: Especialidad
  - [ ] Slot: Profesional
  - [ ] Slot: Fecha
  - [ ] Slot: Hora
  - [ ] Validación de slots
- [ ] Intent: ConsultarDisponibilidadIntent
  - [ ] Slot: Especialidad
  - [ ] Slot: Fecha
- [ ] Intent: CancelarTurnoIntent
  - [ ] Slot: Código de reserva
  - [ ] Confirmación de cancelación
- [ ] Intent: ConsultarMisTurnosIntent
- [ ] Intent: AyudaIntent
- [ ] Intent: FallbackIntent

#### Lambda Fulfillment para Lex
- [ ] Crear Lambda fulfillment handler
- [ ] Lógica de validación de slots
- [ ] Integración con casos de uso existentes
- [ ] Manejo de DialogState
- [ ] Formateo de respuestas conversacionales
- [ ] Agregar a CDK stack

#### Testing del Bot
- [ ] Probar intents en Lex console
- [ ] Validar flujos conversacionales
- [ ] Ajustar utterances y respuestas

---

### WhatsApp Business API Integration

#### Configuración WhatsApp
- [ ] Crear cuenta WhatsApp Business
- [ ] Registrar aplicación en Meta for Developers
- [ ] Obtener credenciales API (token, phone number ID)
- [ ] Configurar webhook URL
- [ ] Verificar webhook

#### Backend para WhatsApp
- [ ] Lambda para webhook de WhatsApp (recibir mensajes)
- [ ] Lambda para enviar mensajes a WhatsApp
- [ ] Conectar webhook con Amazon Lex
- [ ] Manejo de sesiones por WhatsApp ID
- [ ] Formateo de mensajes (texto, botones, listas)
- [ ] Manejo de multimedia (imágenes, documentos)

#### Flujo de Mensajería
- [ ] Recibir mensaje de WhatsApp
- [ ] Procesar con Amazon Lex
- [ ] Ejecutar fulfillment
- [ ] Enviar respuesta a WhatsApp
- [ ] Manejo de errores y fallbacks

#### Infraestructura CDK
- [ ] Lambda para webhook WhatsApp
- [ ] API Gateway endpoint para webhook
- [ ] Secrets Manager para credenciales WhatsApp
- [ ] CloudWatch logs para mensajes

---

### Frontend - Funcionalidades Completas

#### Panel de Profesionales
- [ ] Lista de profesionales
- [ ] Formulario crear profesional
- [ ] Formulario editar profesional
- [ ] Eliminar profesional
- [ ] Gestión de especialidades
- [ ] Configuración de duración de slots
- [ ] Toggle activo/inactivo

#### Gestión de Disponibilidad
- [ ] Calendario mensual por profesional
- [ ] Configurar horarios semanales
  - [ ] Selección de días de la semana
  - [ ] Rangos horarios por día
- [ ] Agregar excepciones
  - [ ] Días cerrados
  - [ ] Horarios especiales
  - [ ] Motivo de excepción
- [ ] Visualización de disponibilidad
- [ ] Generar slots desde disponibilidad

#### Gestión de Reservas
- [ ] Vista de reservas (calendario/lista)
- [ ] Filtros por profesional, fecha, estado
- [ ] Detalle de reserva
- [ ] Cancelar reserva
- [ ] Buscar reserva por código
- [ ] Estadísticas de ocupación

#### Integración con Backend
- [ ] Configurar axios/fetch client
- [ ] Manejo de autenticación (si aplica)
- [ ] Llamadas a API Gateway
- [ ] Manejo de errores HTTP
- [ ] Loading states
- [ ] Notificaciones toast/alerts

#### UX/UI Mejoradas
- [ ] Componentes reutilizables (Button, Input, Modal)
- [ ] Diseño responsive
- [ ] Dark mode (opcional)
- [ ] Validaciones de formularios
- [ ] Feedback visual de acciones

---

### Testing

#### Tests Unitarios
- [ ] Tests para casos de uso
- [ ] Tests para servicios de dominio
- [ ] Tests para repositorios (mocks)
- [ ] Tests para value objects
- [ ] Configurar Jest en backend

#### Tests de Integración
- [ ] Tests para Lambda handlers
- [ ] Tests para API Gateway endpoints
- [ ] Tests con DynamoDB Local
- [ ] Tests para Amazon Lex fulfillment

#### Tests End-to-End
- [ ] Tests de flujo completo de reserva
- [ ] Tests de flujo de cancelación
- [ ] Tests de gestión de disponibilidad
- [ ] Tests de conversación WhatsApp

#### Frontend Testing
- [ ] Tests de componentes (React Testing Library)
- [ ] Tests de integración con API
- [ ] Tests E2E con Playwright/Cypress

---

### Sistema de Notificaciones

#### Email
- [ ] Configurar Amazon SES
- [ ] Plantillas de email
- [ ] Email confirmación de reserva
- [ ] Email cancelación
- [ ] Email recordatorio (24h antes)

#### SMS (opcional)
- [ ] Configurar Amazon SNS
- [ ] SMS confirmación de reserva
- [ ] SMS recordatorio

#### WhatsApp Proactivo
- [ ] Mensaje confirmación de reserva
- [ ] Mensaje recordatorio 24h antes
- [ ] Mensaje de cambios/cancelaciones

#### Infraestructura
- [ ] Lambda para envío de notificaciones
- [ ] EventBridge rules para recordatorios
- [ ] DynamoDB Stream para triggers
- [ ] SQS queue para procesamiento asíncrono

---

### Monitoreo y Observabilidad

#### CloudWatch
- [ ] Dashboard principal
  - [ ] Métricas de Lambda (invocaciones, errores, duración)
  - [ ] Métricas de API Gateway (requests, latencia)
  - [ ] Métricas de DynamoDB (lectura/escritura, throttling)
- [ ] Alarmas críticas
  - [ ] Errores en Lambdas > threshold
  - [ ] Latencia API > threshold
  - [ ] Throttling en DynamoDB
- [ ] Logs estructurados
- [ ] Log insights queries

#### AWS X-Ray
- [ ] Habilitar tracing en Lambdas
- [ ] Tracing en DynamoDB
- [ ] Service map

#### Métricas Custom
- [ ] Reservas creadas
- [ ] Cancelaciones
- [ ] Conversaciones en WhatsApp
- [ ] Tasa de conversión

---

### Seguridad

#### Autenticación y Autorización
- [ ] Amazon Cognito para admin panel
- [ ] API Key para endpoints públicos (opcional)
- [ ] IAM roles con mínimo privilegio
- [ ] Validación de entrada en todos los endpoints

#### Secrets Management
- [ ] Secrets Manager para credenciales WhatsApp
- [ ] Rotación de secrets
- [ ] Encriptación en DynamoDB (opcional)

#### WAF (opcional)
- [ ] Configurar AWS WAF en API Gateway
- [ ] Rate limiting
- [ ] Protección contra SQL injection/XSS

---

### DevOps y CI/CD

#### GitHub Actions / AWS CodePipeline
- [ ] Pipeline para backend
  - [ ] Lint y validación TypeScript
  - [ ] Tests unitarios
  - [ ] Build layer y lambdas
  - [ ] CDK diff
  - [ ] CDK deploy (staging)
  - [ ] Tests de integración
  - [ ] CDK deploy (producción)
- [ ] Pipeline para frontend
  - [ ] Lint
  - [ ] Build
  - [ ] Deploy a S3 + CloudFront (opcional)

#### Ambientes
- [ ] Ambiente DEV
- [ ] Ambiente STAGING
- [ ] Ambiente PROD
- [ ] Variables de entorno por ambiente

#### Versionado
- [ ] Semantic versioning
- [ ] Changelog
- [ ] Tags de releases

---

### Optimizaciones

#### Performance
- [ ] Lazy loading en frontend
- [ ] Paginación en listados
- [ ] Cache en API Gateway (opcional)
- [ ] DynamoDB On-Demand vs Provisioned analysis
- [ ] Lambda concurrency limits

#### Costos
- [ ] CloudWatch cost analysis
- [ ] DynamoDB capacity planning
- [ ] Lambda memory optimization
- [ ] S3 lifecycle policies (si aplica)

---

### Documentación

#### Técnica
- [ ] API documentation (OpenAPI/Swagger)
- [ ] Arquitectura diagrams (draw.io/lucidchart)
- [ ] Diagramas de flujo de conversación
- [ ] Guía de despliegue
- [ ] Guía de troubleshooting

#### Usuario
- [ ] Manual de usuario para admin panel
- [ ] Guía de uso del chatbot WhatsApp
- [ ] FAQs

---

## 🎯 Próximos Pasos Sugeridos

1. **Amazon Lex + WhatsApp** (máxima prioridad)
   - Crear bot de Lex con intents básicos
   - Configurar WhatsApp Business API
   - Implementar Lambda fulfillment
   - Conectar ambos sistemas

2. **Frontend Admin Panel**
   - Panel de profesionales
   - Gestión de disponibilidad
   - Vista de reservas

3. **Testing**
   - Tests unitarios críticos
   - Tests de integración

4. **Monitoreo y Notificaciones**
   - CloudWatch dashboards
   - Sistema de notificaciones básico

5. **CI/CD**
   - Pipeline de despliegue automatizado

---

**Última actualización**: 2025-10-06
**Propiedad de**: Gastón Isnardi
