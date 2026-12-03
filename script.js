
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const shape = document.getElementById("shape");
const color = document.getElementById("color");
const width = document.getElementById("width");
const widthValue = document.getElementById("widthValue");

const undoBtn = document.getElementById("undo");
const redoBtn = document.getElementById("redo");
const clearBtn = document.getElementById("clear");
const downloadBtn = document.getElementById("download");

let drawing = false;
let startX = 0;
let startY = 0;
let lastX = 0;
let lastY = 0;

let savedImage = null;
let undoStack = [];
let redoStack = [];

// Save current canvas state
function saveState() {
    undoStack.push(ctx.getImageData(
        0, 0, canvas.width, canvas.height
    ));

    if (undoStack.length > 30) {
        undoStack.shift();
    }

    redoStack = [];
}

// Get mouse or touch position
function getPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) *
           (canvas.width / rect.width),

        y: (event.clientY - rect.top) *
           (canvas.height / rect.height)
    };
}

// Set drawing styles
function setStyle() {
    ctx.lineWidth = Number(width.value);
    ctx.strokeStyle = color.value;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
}

// Update line width display
width.addEventListener("input", () => {
    widthValue.textContent = width.value;
});

// Start drawing
canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();

    drawing = true;

    const pos = getPosition(event);

    startX = pos.x;
    startY = pos.y;

    lastX = pos.x;
    lastY = pos.y;

    saveState();

    savedImage = ctx.getImageData(
        0, 0, canvas.width, canvas.height
    );

    canvas.setPointerCapture(event.pointerId);

    if (shape.value === "freehand" ||
        shape.value === "eraser") {

        setStyle();

        if (shape.value === "eraser") {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = Math.max(10, Number(width.value) * 2);
        }

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(startX + 0.1, startY + 0.1);
        ctx.stroke();
    }
});

// Draw selected shape
function drawShape(x, y) {
    ctx.putImageData(savedImage, 0, 0);
    setStyle();

    const selectedShape = shape.value;

    if (selectedShape === "line") {
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(x, y);
        ctx.stroke();
    }

    else if (selectedShape === "rectangle") {
        ctx.strokeRect(
            startX,
            startY,
            x - startX,
            y - startY
        );
    }

    else if (selectedShape === "circle") {
        const radius = Math.sqrt(
            Math.pow(x - startX, 2) +
            Math.pow(y - startY, 2)
        );

        ctx.beginPath();
        ctx.arc(startX, startY, radius, 0, Math.PI * 2);
        ctx.stroke();
    }
}

// Continue drawing
canvas.addEventListener("pointermove", (event) => {
    if (!drawing) return;

    event.preventDefault();

    const pos = getPosition(event);

    if (shape.value === "freehand" ||
        shape.value === "eraser") {

        if (shape.value === "eraser") {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = Math.max(10, Number(width.value) * 2);
        } else {
            setStyle();
        }

        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();

        lastX = pos.x;
        lastY = pos.y;
    }

    else {
        drawShape(pos.x, pos.y);
    }
});

// Finish drawing
function stopDrawing(event) {
    if (!drawing) return;

    if (shape.value !== "freehand" &&
        shape.value !== "eraser") {

        const pos = getPosition(event);
        drawShape(pos.x, pos.y);
    }

    drawing = false;
    savedImage = null;
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
canvas.addEventListener("lostpointercapture", () => {
    drawing = false;
    savedImage = null;
});

// Undo
undoBtn.addEventListener("click", () => {
    if (undoStack.length === 0) return;

    redoStack.push(ctx.getImageData(
        0, 0, canvas.width, canvas.height
    ));

    const previousState = undoStack.pop();

    ctx.putImageData(previousState, 0, 0);
});

// Redo
redoBtn.addEventListener("click", () => {
    if (redoStack.length === 0) return;

    undoStack.push(ctx.getImageData(
        0, 0, canvas.width, canvas.height
    ));

    const nextState = redoStack.pop();

    ctx.putImageData(nextState, 0, 0);
});

// Clear canvas
clearBtn.addEventListener("click", () => {
    saveState();

    ctx.clearRect(
        0, 0, canvas.width, canvas.height
    );
});

// Download drawing
downloadBtn.addEventListener("click", () => {
    const link = document.createElement("a");

    link.download = "CreativeDraw.png";
    link.href = canvas.toDataURL("image/png");

    link.click();
});

console.log("CreativeDraw Application Started!");
