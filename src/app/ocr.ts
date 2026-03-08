import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class Ocr {
   api = "http://localhost:3000/scan";

  constructor(private http: HttpClient) {}

  scan(file:any) {

    const form = new FormData();

    form.append("image", file);

    return this.http.post(this.api, form);

  }
}
