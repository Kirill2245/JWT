const UserModel = require('../models/UserModel')
const bcrypt = require('bcrypt')
const uuid = require('uuid')
const MailService = require('./mail-service')
const tokenService = require('./token-service')
const UserDto = require('../dtos/user-dto')
const ApiError = require('../exeptions/api-error')
require('dotenv').config();
class UserService{
    async registration(email, password){
        const candidate = await UserModel.findOne({email});
        if (candidate){
            throw ApiError.BadRequest('User существует')
        };
        const hashPassword = await bcrypt.hash(password, 3);
        const activationLink = uuid.v4();
        const user = await UserModel.create({email, password: hashPassword, activationLink});
        await MailService.sendActivationMail(email, `${process.env.API_URL}/api/activate/${activationLink}`);
        const userDto = new UserDto(user);
        const tokens = tokenService.generateTokens({...userDto})
        await tokenService.saveToken(userDto.id, tokens.refreshToken);
        return {
            ...tokens,
            user: userDto
        }
    }
    async activate(activationLink){
        const user = await UserModel.findOne({activationLink})
        if (!user){
            ApiError.BadRequest('Invalid link')
        }
        user.isActivated = true
        await user.save()
    }
    async login(email, password){
        const user = await UserModel.findOne({email})
        if (!user){
            throw ApiError.BadRequest('Not found user')
        }
        const isPassword = await bcrypt.compare(password, user.password)
        if(!isPassword){
            throw ApiError.BadRequest('The password is incorrect')
        }
        const userDto = new UserDto(user)
        const tokens = tokenService.generateTokens({...userDto})
        await tokenService.saveToken(userDto.id, tokens.refreshToken);
        return {
            ...tokens,
            user: userDto
        }
    }
    async logout(refreshToken){
        const token = await tokenService.removeToken(refreshToken)
        return token;
    }
    async refresh(refreshToken){
        if(!refreshToken){
            throw ApiError.UnauthorizedError()
        }
        const userData = await tokenService.validateRefreshToken(refreshToken)
        const tokenFromDB = await tokenService.findToken(refreshToken)
        console.log({userData:userData, tokenFromDB:tokenFromDB})
        if(!userData || !tokenFromDB){
            throw ApiError.UnauthorizedError()
        }
        const user = await UserModel.findById(userData.id)
        const userDto = new UserDto(user)
        const tokens = tokenService.generateTokens({...userDto})
        await tokenService.saveToken(userDto.id, tokens.refreshToken);
        return {
            ...tokens,
            user: userDto
        }
    }
    async getAllUsers(){
        const users = await UserModel.find()
        return users
    }
}

module.exports = new UserService();