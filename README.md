# Backend de SIVEC

## Instalación local

Necesitas Node.js LTS, MySQL 8.4 y DBeaver Community para la importación.

Si ya tienes SIVEC cargado en MySQL, usa esa misma base. En una instalación nueva, abre un editor en la conexión MySQL de DBeaver y ejecuta:

```sql
CREATE DATABASE IF NOT EXISTS sivec_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
```

Abre `sivec-mysql.sql` y selecciona **Ejecutar script SQL** sobre la base vacía. El archivo crea tablas, datos de demostración, vistas y disparadores. Puedes comprobar la carga con `SELECT COUNT(*) FROM sivec_db.disciplina;` y `SHOW TRIGGERS FROM sivec_db;`.

En PowerShell, desde la carpeta que contiene `package.json`:

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm.cmd ci
npm.cmd run build
```

En `.env` configura `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` y `DB_NAME` con los datos de tu conexión MySQL. Si aún no tienes clave JWT, genera una con `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` y guarda la salida como `JWT_SECRET`.

Ejecuta `npm.cmd start` y abre http://localhost:3000. La ruta `/api/v1/health` confirma que Express está activo y `/api/v1/health/database` comprueba que puede consultar la tabla de escenarios en MySQL.

## Cuentas de demostración

Los usuarios del SQL tienen hashes de ejemplo. Después de compilar, configura una contraseña local para un deportista con estos comandos de PowerShell.

```powershell
$clave = Read-Host 'Contrasena nueva (minimo 12 caracteres)' -AsSecureString
$env:SIVEC_NEW_PASSWORD = [System.Net.NetworkCredential]::new('', $clave).Password
try { node .\dist\scripts\set-password.js deportista_andres } finally { Remove-Item Env:SIVEC_NEW_PASSWORD }
```

Inicia sesión con `POST /api/v1/auth/login` y un objeto JSON con `credencialesLogin` y `credencialesClave`. Luego llama a `POST /api/v1/enrollments` con la cabecera `Authorization: Bearer TOKEN` y un objeto JSON con `scheduleId`. MySQL guarda la inscripción del deportista autenticado y comprueba el cruce de horarios.

## Interfaz web

Abre http://localhost:3000 después de iniciar el servidor. La pantalla consulta escenarios y cronogramas en MySQL. Puedes iniciar sesión con el deportista configurado arriba, seleccionar un cronograma y confirmar la inscripción. El mismo servidor Express sirve la página y la API.

## Veeduría y demostración

La comunidad puede reportar sin cuenta completando sus datos y el deportista puede reportar desde su sesión. Para revisar con el rol CMJ, configura la contraseña de `cmj_laura` con el mismo procedimiento de `set-password.js`.

1. En la página, crea un reporte desde Veeduría.
2. Entra como CMJ, abre Veeduría y valida el reporte pendiente. El semáforo mantiene su color hasta la oficialización.
3. En «Reportes validados por oficializar», selecciona un color y guarda el cambio. El semáforo y el histórico por escenario se actualizan.

El diseño, los permisos por rol y la cobertura de los requisitos están en [Diseño de SIVEC](docs/diseno-sivec.md).


## Estructura del proyecto

- `src/server.ts` inicia Express y `src/app.ts` ensambla el servidor, las rutas y la página.
- `src/interfaces/http` contiene los controladores, las rutas y el middleware.
- `src/application` y `src/domain` contienen casos de uso, modelos y contratos.
- `src/infrastructure` contiene la conexión MySQL, los repositorios y el manejo de contraseñas.
- `public` contiene la interfaz web.
- `sivec-mysql.sql` contiene el esquema y los datos de demostración para MySQL.
