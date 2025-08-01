import { Router } from "express";
import adminRouter from './admin.routes.js';
import { pageError } from "../error/pag-note-found-error.js";
import sallerRouter from "./seller.routes.js"

const router = Router();

router
    .use('/admin', adminRouter)
    .use('/saller', sallerRouter )
    .use(pageError)

export default router;