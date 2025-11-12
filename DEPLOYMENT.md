# Guía de Despliegue SmartFloors

## Opción 1: Vercel (Recomendado)

### Requisitos
- Cuenta en Vercel (gratuita)
- GitHub account (para conectar repositorio)

### Pasos

1. **Preparar Repositorio**
\`\`\`bash
git add .
git commit -m "Initial SmartFloors commit"
git push origin main
\`\`\`

2. **Conectar a Vercel**
   - Ir a vercel.com/new
   - Seleccionar GitHub
   - Autorizar y seleccionar repositorio
   - Vercel auto-detecta Next.js

3. **Configurar Variables de Entorno**
   En Vercel Dashboard → Project Settings → Environment Variables
   \`\`\`
   NEXT_PUBLIC_API_URL=https://tu-proyecto.vercel.app
   \`\`\`

4. **Deploy**
   - Vercel automáticamente despliega en cada push a main
   - URL disponible en https://[project-name].vercel.app

## Opción 2: Docker Local

\`\`\`dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
\`\`\`

\`\`\`bash
docker build -t smartfloors .
docker run -p 3000:3000 smartfloors
\`\`\`

Acceder a http://localhost:3000

## Opción 3: Node.js Manual

\`\`\`bash
# Instalar dependencias
npm install

# Compilar
npm run build

# Ejecutar en producción
npm run start
\`\`\`

Servidor ejecutando en http://localhost:3000

## Integración con Email

### SendGrid
1. Crear cuenta en sendgrid.com
2. Obtener API key
3. En `/api/notifications/email/route.ts`:

\`\`\`typescript
import sgMail from '@sendgrid/mail';

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

// Enviar email
await sgMail.send({
  to: email,
  from: 'alerts@smartfloors.app',
  subject: `[${alert.level}] SmartFloors Alert`,
  html: `<h2>${alert.title}</h2><p>${alert.message}</p>`
});
\`\`\`

### AWS SES
1. Verificar email en AWS SES
2. Obtener credenciales
3. Usar SDK de AWS

## Monitoring

- **Vercel Analytics**: automático en dashboard
- **Logs**: `vercel logs --tail`
- **Performance**: Vercel Speed Insights

## Troubleshooting

### Aplicación lenta
- Verificar límites de datos
- Implementar paginación
- Optimizar queries de base de datos

### Alertas no se generan
- Verificar `/api/readings` recibe datos
- Revisar console logs en `/api/readings`
- Validar umbrales configurados

### Exportación falla
- Verificar permisos de archivo
- Revisar tamaño de datos
- Implementar streaming para archivos grandes
