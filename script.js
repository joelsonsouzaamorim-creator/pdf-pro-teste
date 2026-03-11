const dropZone = document.getElementById("drop-zone")
const fileInput = document.getElementById("fileInput")
const folderInput = document.getElementById("folderInput")
const gallery = document.getElementById("file-gallery")
const counter = document.getElementById("file-counter")

let arquivos = []

function atualizarContador(){
if(arquivos.length===0){
counter.innerText="Nenhum arquivo carregado"
}else{
counter.innerText=arquivos.length+" arquivos carregados"
}
}

function abrirUnificador(){
document.getElementById("menu-principal").style.display="none"
document.getElementById("unificador").style.display="block"
}

function abrirDividir(){
document.getElementById("menu-principal").style.display="none"
document.getElementById("dividir-pdf").style.display="block"
}

function voltarMenu(){
document.getElementById("menu-principal").style.display="block"
document.getElementById("unificador").style.display="none"
document.getElementById("dividir-pdf").style.display="none"
}

function limparTudo(){
arquivos=[]
gallery.innerHTML=""
atualizarContador()
}

function adicionarArquivo(file){

arquivos.push(file)

const card=document.createElement("div")
card.className="file-card"

const nome=document.createElement("div")
nome.className="file-name"
nome.innerText=file.name

const remover=document.createElement("button")
remover.className="remove-file"
remover.innerText="✕"

remover.onclick=()=>{

const index=arquivos.indexOf(file)

if(index>-1){
arquivos.splice(index,1)
}

card.remove()
atualizarContador()

}

card.appendChild(nome)
card.appendChild(remover)

gallery.appendChild(card)

atualizarContador()

}

function carregarFilesNoJuntar(files){

for(const file of files){

if(file.type==="application/pdf" || file.type.startsWith("image/")){
adicionarArquivo(file)
}

}

}

fileInput.addEventListener("change",(e)=>{

const files=e.target.files
carregarFilesNoJuntar(files)

})

folderInput.addEventListener("change",(e)=>{

const files=e.target.files
carregarFilesNoJuntar(files)

})

dropZone.addEventListener("dragover",(e)=>{
e.preventDefault()
dropZone.classList.add("dragover")
})

dropZone.addEventListener("dragleave",(e)=>{
dropZone.classList.remove("dragover")
})

dropZone.addEventListener("drop", async (e)=>{

e.preventDefault()
dropZone.classList.remove("dragover")

const items = e.dataTransfer.items
let arquivosDrop=[]

async function lerEntrada(entry){

if(entry.isFile){

await new Promise(resolve=>{
entry.file(file=>{
arquivosDrop.push(file)
resolve()
})
})

}

if(entry.isDirectory){

const reader=entry.createReader()

async function lerDiretorio(){

await new Promise(resolve=>{

reader.readEntries(async(entries)=>{

if(entries.length===0){
resolve()
return
}

for(const ent of entries){
await lerEntrada(ent)
}

await lerDiretorio()

resolve()

})

})

}

await lerDiretorio()

}

}

for(let i=0;i<items.length;i++){

const entry=items[i].webkitGetAsEntry()

if(entry){
await lerEntrada(entry)
}

}

if(arquivosDrop.length>0){
carregarFilesNoJuntar(arquivosDrop)
}

})

document.getElementById("actionBtn").addEventListener("click",async()=>{

if(arquivos.length===0){
alert("Adicione arquivos primeiro")
return
}

document.getElementById("loader-overlay").style.display="flex"

const mergedPdf = await PDFLib.PDFDocument.create()

for(const file of arquivos){

const bytes = await file.arrayBuffer()

if(file.type==="application/pdf"){

const pdf = await PDFLib.PDFDocument.load(bytes)

const pages = await mergedPdf.copyPages(pdf,pdf.getPageIndices())

pages.forEach(p=>mergedPdf.addPage(p))

}else{

const img = await mergedPdf.embedJpg(bytes)

const page = mergedPdf.addPage([img.width,img.height])

page.drawImage(img,{x:0,y:0,width:img.width,height:img.height})

}

}

const finalName=document.getElementById("finalFileName").value || "documento"

const pdfBytes = await mergedPdf.save()

const blob=new Blob([pdfBytes],{type:"application/pdf"})

const link=document.createElement("a")

link.href=URL.createObjectURL(blob)

link.download=finalName+".pdf"

link.click()

document.getElementById("loader-overlay").style.display="none"

})

function dividirPDF(){
alert("Função de divisão será aplicada aqui")
}
