import { makeAutoObservable } from "mobx"
import type { IUser } from "../models/IUser"
import AuthService from "../service/AuthService"
import axios, { AxiosError } from 'axios';
import type { AuthResponse } from "../models/response/AuthResponse";
import { API_URL } from "../http";

export default class Store{
    user = {} as IUser
    isAuth = false
    isLoading = false
    constructor(){
        makeAutoObservable(this)
    }

    setAuth(bool:boolean){
        this.isAuth = bool
    }

    setUser(user: IUser){
        this.user = user
    }

    setLoading(bool:boolean){
        this.isLoading = bool;
    }
    async login(email:string, password: string){
        try{
            const response = await AuthService.login(email, password)
            console.log(response)
            localStorage.setItem('token', response.data.accessToken)
            this.setAuth(true)
            this.setUser(response.data.user)
        }
        catch(e){
            console.log(e);
        }
    }
    async registration(email:string, password: string){
        try{
            console.log(email, password)
            const response = await AuthService.registration(email, password)
            localStorage.setItem('token', response.data.accessToken)
            this.setAuth(true)
            this.setUser(response.data.user)
        }
        catch(e){
            console.log(e);
        }
    }
    async logout(){
        try{
            await AuthService.logout()
            localStorage.removeItem('token')
            this.setAuth(false)
            this.setUser({} as IUser)
        }
        catch(e){
            console.log(e);
        }
    }
    async checkAuth() {
        this.setLoading(true)
        try{
            const response = await axios.get<AuthResponse>(`${API_URL}/refresh`,{withCredentials:true})
            console.log(response)
            localStorage.setItem('token', response.data.accessToken)
            this.setAuth(true)
            this.setUser(response.data.user)
            this.setLoading(false)
        }
        catch(e) {
            if (e instanceof AxiosError) {
                console.error(e.response?.data?.message);
            } else {
                console.error('Не axios ошибка:', e);
            }
        }
        finally{
            this.setLoading(false)
        }
    }
}