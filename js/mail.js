const canvas = document.getElementById("canvas");
let ctx = canvas.getContext("2d");

// Dimensiones
const window_height = 850;
const window_width = 850;
canvas.height = window_height;
canvas.width = window_width;
canvas.style.background = "#ff8";

class Circle {
    constructor(x, y, radius, color, text, speed) {
        this.posX = x;
        this.posY = y;
        this.radius = radius;
        this.color = color;
        this.text = text;
        this.speed = speed;

        // Velocidad inicial aleatoria
        this.dx = (Math.random() < 0.5 ? -1 : 1) * this.speed;
        this.dy = (Math.random() < 0.5 ? -1 : 1) * this.speed;
    }

    draw(context) {
        context.beginPath();

        // Círculo sólido
        context.fillStyle = this.color;
        context.arc(this.posX, this.posY, this.radius, 0, Math.PI * 2, false);
        context.fill();

        // Borde negro
        context.strokeStyle = "black";
        context.lineWidth = 2;
        context.stroke();
        context.closePath();

        // Texto negro
        context.fillStyle = "black";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.font = "20px Arial";
        context.fillText(this.text, this.posX, this.posY);
    }

    update(context) {
        this.draw(context);

        // Rebote contra bordes
        if ((this.posX + this.radius) > window_width || (this.posX - this.radius) < 0) {
            this.dx = -this.dx;
        }
        if ((this.posY + this.radius) > window_height || (this.posY - this.radius) < 0) {
            this.dy = -this.dy;
        }

        this.posX += this.dx;
        this.posY += this.dy;
    }
}

// Generar colores aleatorios
function getRandomColor() {
    let letters = "0123456789ABCDEF";
    let color = "#";
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

// Detectar colisión y separar círculos
function checkCollision(c1, c2) {
    let dx = c2.posX - c1.posX;
    let dy = c2.posY - c1.posY;
    let distancia = Math.sqrt(dx * dx + dy * dy);
    let minDist = c1.radius + c2.radius;

    if (distancia < minDist) {
        // --- 1. Separar círculos ---
        let overlap = (minDist - distancia) / 2;
        let nx = dx / distancia;
        let ny = dy / distancia;

        c1.posX -= nx * overlap;
        c1.posY -= ny * overlap;
        c2.posX += nx * overlap;
        c2.posY += ny * overlap;

        // --- 2. Intercambiar velocidades (rebote simple) ---
        let tempDx = c1.dx;
        let tempDy = c1.dy;

        c1.dx = c2.dx;
        c1.dy = c2.dy;

        c2.dx = tempDx;
        c2.dy = tempDy;

        // --- 3. Cambiar color al chocar ---
        c1.color = getRandomColor();
        c2.color = getRandomColor();
    }
}

// Crear círculos sin superposición inicial
let circles = [];
let numCircles = 10;

for (let i = 0; i < numCircles; i++) {
    let radius = Math.floor(Math.random() * 50) + 20; // radio entre 20 y 70
    let x, y;
    let valido;

    do {
        valido = true;
        x = Math.random() * (window_width - radius * 2) + radius;
        y = Math.random() * (window_height - radius * 2) + radius;

        // Evitar superposición inicial
        for (let j = 0; j < circles.length; j++) {
            let dx = x - circles[j].posX;
            let dy = y - circles[j].posY;
            let dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < radius + circles[j].radius) {
                valido = false;
                break;
            }
        }
    } while (!valido);

    let color = getRandomColor();
    let speed = Math.floor(Math.random() * 3) + 2; // velocidad entre 2 y 4
    circles.push(new Circle(x, y, radius, color, (i + 1).toString(), speed));
}

let updateCircle = function () {
    requestAnimationFrame(updateCircle);
    ctx.clearRect(0, 0, window_width, window_height);

    // Actualizar y dibujar
    for (let i = 0; i < circles.length; i++) {
        circles[i].update(ctx);
    }

    // Revisar colisiones entre todos los pares
    for (let i = 0; i < circles.length; i++) {
        for (let j = i + 1; j < circles.length; j++) {
            checkCollision(circles[i], circles[j]);
        }
    }
};

updateCircle();
