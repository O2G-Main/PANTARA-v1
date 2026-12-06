export type Point = { x: number; y: number };
export type Camera = { x: number; y: number; scale: number };
export type CanvasKind = "rectangle" | "rounded" | "ellipse" | "diamond" | "triangle" | "pentagon" | "hexagon" | "star" | "parallelogram" | "cylinder" | "note" | "line" | "double-arrow" | "elbow-arrow" | "curve-arrow" | "text" | "image" | "task" | "stroke" | "arrow" | "table";
export interface CanvasElement {
  id: string; kind: CanvasKind; x: number; y: number; width: number; height: number;
  rotation: number; color: string; fill: string; lineWidth: number;
  paths?: Point[][]; fontFamily?: "sans"|"serif"|"mono"|"handwritten"; fontSize?:number; fontWeight?:number; italic?:boolean; textAlign?:"left"|"center"|"right";
  text?: string; src?: string; taskId?: string; points?: Point[]; fromId?: string; toId?: string; cells?: string[][];
}
export interface CanvasDocument { schemaVersion: 1; projectId: string; revision: number; elements: CanvasElement[]; updatedAt: string; updatedBy: string }
const CANVAS_LIMIT = 600;
export const IMAGE_LIMIT = 800_000;
export function emptyCanvas(projectId: string): CanvasDocument { return {schemaVersion:1,projectId,revision:0,elements:[],updatedAt:"",updatedBy:""}; }
const kinds: CanvasKind[] = ["rectangle","rounded","ellipse","diamond","triangle","pentagon","hexagon","star","parallelogram","cylinder","note","line","double-arrow","elbow-arrow","curve-arrow","text","image","task","stroke","arrow","table"];
export const TABLE_MAX_ROWS=20, TABLE_MAX_COLUMNS=8, TABLE_CELL_LIMIT=500;
const record = (v: unknown): v is Record<string,unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const number = (v: unknown, min: number, max: number): v is number => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
export function validateElements(value: unknown): CanvasElement[] {
  if (!Array.isArray(value) || value.length>CANVAS_LIMIT) throw new Error(`Kanvas maksimal ${CANVAS_LIMIT} objek.`);
  const ids=new Set<string>();
  for (const item of value) {
    if (!record(item) || typeof item.id!=="string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(item.id) || ids.has(item.id) || !kinds.includes(item.kind as CanvasKind)) throw new Error("Identitas atau jenis objek kanvas tidak valid.");
    ids.add(item.id);
    if(item.kind==="table" || item.cells!==undefined){const cells=item.cells;if(item.kind!=="table" || !Array.isArray(cells) || cells.length<1 || cells.length>TABLE_MAX_ROWS || !Array.isArray(cells[0]) || cells[0].length<1 || cells[0].length>TABLE_MAX_COLUMNS || !cells.every(row=>Array.isArray(row)&&row.length===cells[0].length&&row.every(cell=>typeof cell==="string"&&cell.length<=TABLE_CELL_LIMIT)))throw new Error("Tabel maksimal 20 baris dan 8 kolom; isi sel maksimal 500 karakter.");}
    if (![item.x,item.y].every(v=>number(v,-1_000_000,1_000_000)) || ![item.width,item.height].every(v=>number(v,1,20_000)) || !number(item.rotation,-360,360) || !number(item.lineWidth,1,16)) throw new Error("Ukuran atau posisi objek kanvas tidak valid.");
    if (typeof item.color!=="string" || !/^#[0-9a-f]{6}$/i.test(item.color) || typeof item.fill!=="string" || !/^(transparent|#[0-9a-f]{6})$/i.test(item.fill)) throw new Error("Warna objek tidak valid.");
    if (item.text!==undefined && (typeof item.text!=="string" || item.text.length>5000)) throw new Error("Teks maksimal 5.000 karakter.");
    if (item.kind==="image" && (typeof item.src!=="string" || item.src.length>IMAGE_LIMIT || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(item.src))) throw new Error("Gambar kanvas harus PNG, JPEG, atau WebP dengan ukuran yang sesuai.");
    if (item.kind==="task" && (typeof item.taskId!=="string" || !item.taskId || item.taskId.length>120)) throw new Error("Referensi tugas tidak valid.");
    if ((item.kind==="stroke" && item.paths===undefined || ["arrow","line","double-arrow","elbow-arrow","curve-arrow"].includes(item.kind as string)) && (!Array.isArray(item.points) || item.points.length<1 || item.points.length>8000 || !item.points.every(p=>record(p) && number(p.x,0,20_000) && number(p.y,0,20_000)))) throw new Error("Goresan tidak valid atau terlalu panjang.");
    if(item.paths!==undefined && (item.kind!=="stroke" || !Array.isArray(item.paths) || !item.paths.length || item.paths.length>200 || item.paths.reduce((n,p)=>n+(Array.isArray(p)?p.length:0),0)>8000 || !item.paths.every(path=>Array.isArray(path)&&path.length>0&&path.every(p=>record(p)&&number(p.x,0,20_000)&&number(p.y,0,20_000))))) throw new Error("Gambar pena terlalu panjang atau tidak valid.");
    if(item.fontFamily!==undefined && !["sans","serif","mono","handwritten"].includes(item.fontFamily as string) || item.fontSize!==undefined&&!number(item.fontSize,8,160) || item.fontWeight!==undefined&&![400,600,700].includes(item.fontWeight as number) || item.italic!==undefined&&typeof item.italic!=="boolean" || item.textAlign!==undefined&&!["left","center","right"].includes(item.textAlign as string)) throw new Error("Pengaturan font tidak valid.");
    for (const key of ["fromId","toId"]) if(item[key]!==undefined && (typeof item[key]!=="string" || item[key]===item.id)) throw new Error("Hubungan objek tidak valid.");
  }
  for (const item of value as CanvasElement[]) if([item.fromId,item.toId].some(id=>id && !ids.has(id))) throw new Error("Objek penghubung tidak ditemukan.");
  if (JSON.stringify(value).length>12_000_000) throw new Error("Kanvas terlalu besar. Hapus gambar yang tidak diperlukan.");
  return value as CanvasElement[];
}
export function parseCanvas(value: unknown, projectId: string): CanvasDocument {
  if (!record(value) || value.schemaVersion!==1 || value.projectId!==projectId || !Number.isSafeInteger(value.revision) || (value.revision as number)<0 || typeof value.updatedAt!=="string" || typeof value.updatedBy!=="string") throw new Error("Dokumen kanvas tidak sesuai pekerjaan ini.");
  return {...value,elements:validateElements(value.elements)} as CanvasDocument;
}
export function removeElements(elements: CanvasElement[], ids: Set<string>): CanvasElement[] {
  return elements.filter(e=>!ids.has(e.id)).map(e=>({...e,fromId:e.fromId && ids.has(e.fromId) ? undefined : e.fromId,toId:e.toId && ids.has(e.toId) ? undefined : e.toId}));
}
