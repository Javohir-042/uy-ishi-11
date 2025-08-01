import { Router } from 'express';
import controller from '../controllers/seller.controller.js';
import { uploadFile } from '../middlewares/file-upload.js';
import { validate } from '../middlewares/validate.js';
import sallerValidation from '../validation/SellerValidation.js';

const router = Router();

router
    .post('/', uploadFile.single('file'), controller.createSaller)
    .post('/signin', validate(sallerValidation.signin), controller.signin)
    .post('/token', controller.generateNewToken)
    .post('/signout', controller.sigOut)

    .get('/', controller.findAll)
    .get('/:id', controller.findById)

    .patch('/:id', controller.update)

    .delete('/:id', controller.delete)


export default router;