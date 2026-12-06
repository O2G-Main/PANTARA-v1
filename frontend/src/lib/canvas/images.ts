import { IMAGE_LIMIT } from "./model";
export async function canvasImage(file:File):Promise<{src:string;width:number;height:number}> {
 if(!["image/png","image/jpeg","image/webp"].includes(file.type))throw new Error("Pilih gambar PNG, JPEG, atau WebP.");
 if(file.size>12_000_000)throw new Error("Ukuran gambar maksimal 12 MB.");
 const bitmap=await createImageBitmap(file);
 try {
  if(!bitmap.width || !bitmap.height || bitmap.width*bitmap.height>50_000_000)throw new Error("Resolusi gambar terlalu besar.");
  const scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const context=canvas.getContext("2d");if(!context)throw new Error("Browser belum mendukung pengolahan gambar.");
  context.drawImage(bitmap,0,0,canvas.width,canvas.height);
  let src=canvas.toDataURL("image/webp",.8);
  if(src.length>IMAGE_LIMIT)src=canvas.toDataURL("image/webp",.45);
  if(src.length>IMAGE_LIMIT)throw new Error("Gambar masih terlalu besar setelah diperkecil. Pilih gambar yang lebih kecil.");
  const display=Math.min(1,420/canvas.width);
  return {src,width:Math.max(40,Math.round(canvas.width*display)),height:Math.max(40,Math.round(canvas.height*display))};
 } finally {bitmap.close();}
}
