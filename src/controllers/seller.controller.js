
import { AppError } from "../error/AppError.js";
import Saller from "../models/seller-model.js";
import { BaseController } from "./base.controller.js";          // bu cratni bu joyda ishlatish uchun  chaqirib olin moqda
import crypto from "../utils/Crypto.js";
import { successRes } from "../utils/succes-respons.js";
import token from "../utils/Token.js";
import config from "../config/index.js";
import { Roles } from "../const/index.js";

class SallerController extends BaseController {
    constructor() {
        super(Saller)
    }

    async createSaller(req, res, next) {
        try {
            const { phoneNumber, email, password } = req.body;
            const existsPhone = await Saller.findOne({ phoneNumber });
            if (existsPhone) {
                throw new AppError('Phone Number alrady exists', 409);
            }
            
            const existsEmail = await Saller.findOne({ email });
            if (existsEmail) {
                throw new AppError('Email addres alrady exists', 409);
            }
            
            const hashedPassword = await crypto.encrypt(password);
            delete req.body.password;
            const NewSaller = await Saller.create({
                ...req.body,
                hashedPassword,
                image: req?.file?.filename ?? ''
            });

            return successRes(res, NewSaller, 201);
        } catch (error) {
            next(error);
        }
    }

    async signin(req, res, next){
        try {
            const { phoneNumber, password } = req.body;
            const saller = await Saller.findOne({ phoneNumber });
            const isMachPassword = await crypto.decrypt(password, saller?.hashedPassword ?? '');

            if(!isMachPassword) {
                throw new AppError('Phone number or password incorrect', 400);
            }

            const payload = {
                id: saller._id, roles: saller.role, isActive: saller.isActive
            }

            const accessToken = token.generateAccessToken(payload);
            const refreshToken = token.generateRefreshToken(payload);
            token.writeToCookie(res, 'refreshTokenSaller', refreshToken, 30);
            return successRes(res, {
                token: accessToken,
                saller
            });
        } catch (error) {
            next(error);
        }
    }

    async generateNewToken(req, res, next) {
        try {
            const refreshToken = req.cookies?.refreshTokenSaller;
            if(!refreshToken) {
                throw new AppError('Authorization error', 401);
            }

            const verifiedToken = token.verifyToken(refreshToken, config.TOKEN.REFRESH_KEY);
            if(!verifiedToken){
                throw new AppError('Refresh token expire', 401);
            }

            const saller = await Saller.findById(verifiedToken?.id);
            if(!saller) {
                throw new AppError('Forbidden user', 403);
            }

            const payload = {
                id: saller._id, role: saller.role, isActive: saller.isActive
            }

            const accessToken = token.generateAccessToken(payload);
            return successRes(res, {
                token: accessToken
            });
        } catch (error) {
            next(error);
        }
    }

    async sigOut(req, res, next){
        try {
            const refreshToken = req.cookies?.refreshTokenSaller;
            if(!refreshToken){
                throw new AppError('Refresh token not found', 401);
            }

            const verifiedToken = token.verifyToken(refreshToken, config.TOKEN.REFRESH_KEY);
            if(!verifiedToken) {
                throw new AppError('Refresh token expire', 401);
            }

            const saller = await Saller.findById(verifiedToken?.id);
            if(!saller){
                throw new AppError('Forbidden user', 403);
            }

            res.clearCookie('refreshTokenSaller');
            return successRes(res, {});
        } catch (error) {
            next(error);
        }
    }
}

export default new SallerController();