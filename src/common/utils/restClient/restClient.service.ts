import { Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';
import { AxiosRequestConfig } from 'axios';
import { HttpService} from '@nestjs/axios';
@Injectable()
export class RestClient {
  constructor(
    private httpService: HttpService,
  ) {}
  get(baseURL: any, headers?: any, url?: any): Observable<any>{
    const axiosconfig: AxiosRequestConfig = {
      baseURL: baseURL,
      headers: headers,
      responseType:'arraybuffer',
      
    };
    return this.httpService.get(url, axiosconfig);
   
  }  
 
}
