const canvas = new fabric.Canvas('c');
const upload = document.getElementById('upload');
let originalImg = null;

// Carregar imagem e definir como fundo do canvas
upload.onchange = (e) => {
    const reader = new FileReader();
    reader.onload = (event) => {
        fabric.Image.fromURL(event.target.result, (img) => {
            originalImg = img;
            // Define o tamanho do canvas igual ao da imagem
            canvas.setDimensions({ width: img.width, height: img.height });
            canvas.setBackgroundImage(img, canvas.renderAll.bind(canvas));
        });
    };
    reader.readAsDataURL(e.target.files[0]);
};

// Gerar grade inicial
document.getElementById('btn-create').onclick = () => {
    if (!originalImg) return alert("Suba uma imagem primeiro!");
    
    // Limpa apenas os retângulos, mantendo a imagem de fundo
    canvas.getObjects('rect').forEach(obj => canvas.remove(obj));

    const cols = parseInt(document.getElementById('cols').value);
    const rows = parseInt(document.getElementById('rows').value);
    const tileW = originalImg.width / cols;
    const tileH = originalImg.height / rows;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const rect = new fabric.Rect({
                left: c * tileW,
                top: r * tileH,
                width: tileW - 10, // Pequena margem inicial
                height: tileH - 10,
                fill: 'transparent',
                stroke: 'red',
                strokeWidth: 3,
                selectable: true, // Permite arrastar
                hasControls: true, // Permite redimensionar
                lockRotation: true // Trava rotação para não estragar a fatia
            });
            canvas.add(rect);
        }
    }
};

// Exportar apenas os retângulos
document.getElementById('btn-export').onclick = async () => {
    const zip = new JSZip();
    const rects = canvas.getObjects('rect');
    
    if (rects.length === 0) return alert("Gere a grade primeiro!");

    const tempCanvas = document.createElement('canvas');
    const tCtx = tempCanvas.getContext('2d');

    for (let i = 0; i < rects.length; i++) {
        const rect = rects[i];
        
        // Calcula o tamanho real considerando o redimensionamento (scale) do Fabric.js
        const w = rect.width * rect.scaleX;
        const h = rect.height * rect.scaleY;
        
        tempCanvas.width = w;
        tempCanvas.height = h;
        
        tCtx.clearRect(0, 0, w, h);
        
        // Desenha a parte da imagem original que está dentro do retângulo
        tCtx.drawImage(
            originalImg.getElement(), 
            rect.left, rect.top, w, h, // Origem (onde o quadrado está)
            0, 0, w, h // Destino (tamanho da fatia)
        );
        
        const blob = await new Promise(r => tempCanvas.toBlob(r));
        zip.file(`slice_${i + 1}.png`, blob);
    }

    zip.generateAsync({type: "blob"}).then(content => saveAs(content, "icones_ajustados.zip"));
};