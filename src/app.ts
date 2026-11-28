import path from 'node:path';
import express, { Router } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { ENV } from './config/env.config';
import { pool } from './infrastructure/config/database.config';
import { MySqlEnrollmentRepository } from './infrastructure/repositories/mysql/MySqlEnrollmentRepository';
import { MySqlScheduleCatalog } from './infrastructure/repositories/mysql/MySqlScheduleCatalog';
import { MySqlFacilityRepository } from './infrastructure/repositories/mysql/MySqlFacilityRepository';
import { AuthController } from './interfaces/http/controllers/AuthController';
import { EnrollmentController } from './interfaces/http/controllers/EnrollmentController';
import { FacilityController } from './interfaces/http/controllers/FacilityController';
import { errorHandler } from './interfaces/http/middlewares/ErrorHandler';
import { createApiRouter } from './interfaces/http/routes/api.routes';
import { createCatalogRouter } from './interfaces/http/routes/catalog.routes';
import { createOversightRouter } from './interfaces/http/routes/oversight.routes';

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

const enrollmentController = new EnrollmentController(new MySqlEnrollmentRepository(pool));
const facilityController = new FacilityController(new MySqlFacilityRepository(pool));

if (ENV.JWT_SECRET.length < 32) throw new Error('Configura JWT_SECRET con al menos 32 caracteres en .env.');
const authController = new AuthController(pool, ENV.JWT_SECRET);
const schedules = new MySqlScheduleCatalog(pool);
const api = Router();
api.get('/health/database', async (_req, res) => {
  try {
    await pool.query('SELECT id_escenario FROM escenario_deportivo LIMIT 1');
    res.json({ status: 'UP', database: 'MySQL' });
  } catch {
    res.status(503).json({ status: 'DOWN', message: 'MySQL no está disponible o falta cargar el esquema SIVEC.' });
  }
});
api.use(createApiRouter(enrollmentController, facilityController, authController, schedules));
api.use(createCatalogRouter(pool, authController));
api.use('/veedurias', createOversightRouter(pool, authController));
app.use('/api/v1', api);

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(errorHandler);

export default app;
