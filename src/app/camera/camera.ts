import { Component, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Ocr } from '../ocr';
import { HttpClient } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-camera',
  standalone:true,
  imports: [CommonModule],
  templateUrl: './camera.html',
  styleUrl: './camera.css',
})
export class Camera {

@ViewChild('video', { static: false }) video!: ElementRef<HTMLVideoElement>;
@ViewChild('canvas', { static: false }) canvas!: ElementRef<HTMLCanvasElement>;
  // @ViewChild('video') video!: ElementRef;
  cameraOpen = false;
  preview : any = null;
  selectedFile : any = null;
  text = "";
  constructor(private ocr: Ocr,private http: HttpClient,public changeDetectorRef: ChangeDetectorRef,public toastr: ToastrService) {}
  stream : MediaStream | null = null;
  camOpened = false;
openCamera() {
  navigator.mediaDevices.getUserMedia({ video: true })
    .then((stream: MediaStream) => {

      this.stream = stream;
      this.camOpened = true;

      this.changeDetectorRef.detectChanges();

      const video = this.video.nativeElement;
      video.srcObject = stream;
      video.play();

    })
    .catch(err => console.error("Camera error:", err));
}
  closeCamera() {

  if (this.stream) {
    this.stream.getTracks().forEach(track => track.stop());
    this.stream = null;
  }

  const video: HTMLVideoElement = this.video.nativeElement;

  if (video.srcObject) {
    video.srcObject = null;
  }

  this.camOpened = false;

}
  // captureImage1() {

  //   const video = this.video.nativeElement;

  //   const canvas = document.createElement("canvas");

  //   canvas.width = video.videoWidth;
  //   canvas.height = video.videoHeight;

  //   const context : any = canvas.getContext("2d");

  //   context.drawImage(video, 0, 0);

  //   canvas.toBlob(blob => {

  //     this.selectedFile = new File([blob], "capture.png", { type: "image/png" });

  //     this.preview = canvas.toDataURL();

  //   });

  // }
  gotPreview = false;
  captureImage() {
    this.gotPreview = false;
  const video: HTMLVideoElement = this.video.nativeElement;

  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const context = canvas.getContext("2d");

  if (context) {
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
  }

  canvas.toBlob((blob) => {

    if (!blob) return; // important null check

    this.selectedFile = new File([blob], "capture.png", { type: "image/png" });
    this.gotPreview = true;

    this.preview = canvas.toDataURL("image/png");
    this.changeDetectorRef.detectChanges();
  }, "image/png");
}

  uploadFile(event:any) {

    const file = event.target.files[0];

    this.selectedFile = file;

    const reader = new FileReader();

    reader.onload = () => {
      this.preview = reader.result;
    }

    reader.readAsDataURL(file);

  }

  scanImage() {
    this.ocr.scan(this.selectedFile)
    .subscribe((res: any) => {
      this.text = res.text;
    });

  }onFileSelected(event: any) {

  const file = event.target.files[0];
  if (!file) return;

  this.selectedFile = file;

  const reader = new FileReader();

  reader.onload = () => {
    this.preview = reader.result;
    this.gotPreview = true;

    this.changeDetectorRef.detectChanges();   // trigger UI update here
  };

  reader.readAsDataURL(file);
}
  extractedText = "";
  gotText = false;
  isScanning = false;
  scan(){
    const formData = new FormData();
    formData.append("image", this.selectedFile);
    this.isScanning = true;
    this.extractedText = '';
   this.http.post<any>("https://cam-scan-backend.onrender.com/scan", formData)
    .subscribe({
      next: res => {
        this.extractedText = res.extractedText;
        this.gotText = true;
        this.uploadedToDrive = true;
        this.isScanning = false;
        this.changeDetectorRef.detectChanges();
      },
      error: err => {
        console.error(err);
        this.isScanning = false;
      }
    });
  }
  driveLink:any ;
  uploadedToDrive = false;
  isUploading = false;
  upload() {
    let obj = {
      text: this.extractedText
    }
    this.isUploading = true;
    
    this.http.post<any>("https://cam-scan-backend.onrender.com/upload-drive", obj)
      .subscribe((res: any) => {
        if (res.status == 200) {
          this.toastr.success(res.reason)
          this.uploadedToDrive = false;
        }
        this.isUploading = false;
        this.driveLink = res.driveLink;
        this.changeDetectorRef.detectChanges();
      });
  }
reset() {
  this.preview = null;
  this.selectedFile = null;
  this.extractedText = "";
  this.gotPreview = false;
  this.gotText = false;
  this.uploadedToDrive = false;
  this.isScanning = false;
  this.changeDetectorRef.detectChanges();
  // this.driveLink = "";
}
}
