import { TABLE_CELL_LIMIT, TABLE_MAX_COLUMNS, TABLE_MAX_ROWS, type CanvasElement } from "./model";
export function tableCells(rows=3,columns=3):string[][] {
 return Array.from({length:rows},(_,row)=>Array.from({length:columns},(_,column)=>row===0?`Kolom ${column+1}`:""));
}
export function updateTableCell(item:CanvasElement,row:number,column:number,text:string):CanvasElement {
 if(item.kind!=="table"||!item.cells?.[row]||column<0||column>=item.cells[row].length)return item;
 return {...item,cells:item.cells.map((cells,index)=>index===row?cells.map((value,c)=>c===column?text.slice(0,TABLE_CELL_LIMIT):value):cells)};
}
export function resizeTable(item:CanvasElement,rows:number,columns:number):CanvasElement {
 if(item.kind!=="table"||!item.cells||!Number.isInteger(rows)||!Number.isInteger(columns)||rows<1||rows>TABLE_MAX_ROWS||columns<1||columns>TABLE_MAX_COLUMNS)return item;
 return {...item,width:Math.max(item.width,columns*100),height:Math.max(item.height,28+rows*48),cells:tableCells(rows,columns).map((row,r)=>row.map((value,c)=>item.cells?.[r]?.[c] ?? value))};
}
