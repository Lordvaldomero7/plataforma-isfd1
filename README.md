Plataforma de Gestión Académica — Libro Matriz (ISSFD)

Sistema web interno para la gestión de alumnos, matrículas, cursadas, carga de notas y estadísticas institucionales, desarrollado con Next.js (App Router), Prisma y Tailwind CSS.

Características y diseño implementados

Identidad visual institucional: paleta centrada en azul marino oscuro (#0B1F3A) con detalles en ámbar (#FFBF00 / #B45309) y superficies claras (slate-50 y blanco) para facilitar la lectura en tablas y reportes.

Pantalla de inicio de sesión (src/app/(auth)/login): diseño dividido con panel institucional, campo de contraseña con opción para mostrar/ocultar y manejo de errores integrado con la acción de autenticación.

Dashboard y navegación (src/app/(dashboard)): barra de navegación unificada con acceso a Alumnos, Materias y Notas, Estadísticas y Usuarios (Admin) según el rol.

Gestión académica y lógica de negocio: borrado físico de alumnos (incluyendo inscripciones y matrículas en cascada) y automatización de inscripciones a materias por año.

Exportación a PDF en Estadísticas (src/app/(dashboard)/estadisticas): botón de exportación que dispara la impresión optimizada (@media print con escala del 80%, formato A4 horizontal y ocultamiento de menús de navegación; la opción de 2 páginas por hoja se selecciona desde el cuadro de diálogo del navegador).

Requisitos previos

Antes de levantar el proyecto en un equipo o servidor nuevo, asegurate de tener instalado:

Node.js (versión 18 o superior) y npm

Git

Base de datos configurada y en ejecución (según el proveedor configurado en prisma/schema.prisma)

Instalación y puesta en marcha

1. Clonar el repositorio

git clone https://github.com/Lordvaldomero7/plataforma-isfd1.git
cd plataforma-isfd1


2. Instalar dependencias

npm install


3. Configurar variables de entorno

Creá un archivo .env en la raíz del proyecto con las credenciales de tu entorno (este archivo está ignorado por Git mediante .gitignore para proteger secretos):

DATABASE_URL="tu_cadena_de_conexion_a_la_base_de_datos"
# Agregá aquí las demás variables de entorno que utilice tu aplicación (por ejemplo, secretos de sesión/autenticación)


4. Preparar la base de datos (Prisma)

Generá el cliente de Prisma y sincronizá el esquema con la base de datos:

npx prisma generate
npx prisma db push


(Si trabajás con migraciones formales en lugar de db push, ejecutá npx prisma migrate deploy. Si tenés un script de carga inicial, corré npx prisma db seed.)

5. Levantar el sistema

En modo desarrollo:

npm run dev


Abrí http://localhost:3000 en tu navegador.

En modo producción:

npm run build
npm run start


Flujo de trabajo con Git y GitHub

Guardar credenciales en Linux (opcional): para no ingresar tu usuario y Personal Access Token en cada push:

git config --global credential.helper store


(Nota: guarda las credenciales en texto plano en ~/.git-credentials; usalo solo en equipos de uso personal).

Traer cambios remotos antes de subir: si editaste archivos directamente en GitHub (como este README.md), actualizá tu copia local antes de empujar nuevos commits:

git pull origin main


Subir cambios nuevos:

git add .
git commit -m "Descripción del cambio"
git push


Estructura principal

src/app/(auth)/login — Pantalla de inicio de sesión.

src/app/(dashboard) — Layout principal, gestión de alumnos, materias y notas, y panel de estadísticas con exportación a PDF.

src/components/ — Componentes de interfaz y utilidades del panel (como ExportarDashboard.tsx).

src/actions/ — Server Actions para autenticación y lógica del sistema.

prisma/ — Esquema de base de datos y configuración de Prisma.
