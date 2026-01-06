const canvas = document.getElementById('orbitCanvas');
const ctx = canvas.getContext('2d');

canvas.width = 800;
canvas.height = 800;

const centerX = canvas.width / 2;
const centerY = canvas.height / 2;

const sun = {
    x: centerX,
    y: centerY,
    radius: 30,
    color: '#FDB813'
};

const earthOrbit = {
    radius: 200,
    speed: 0.001
};

const moonOrbit = {
    radius: 50,
    speed: 0.01
};

let earthAngle = 0;
let moonAngle = 0;

let dragging = null;
let lastTime = Date.now();

function getEarthPosition() {
    return {
        x: sun.x + Math.cos(earthAngle) * earthOrbit.radius,
        y: sun.y + Math.sin(earthAngle) * earthOrbit.radius
    };
}

function getMoonPosition(earthPos) {
    return {
        x: earthPos.x + Math.cos(moonAngle) * moonOrbit.radius,
        y: earthPos.y + Math.sin(moonAngle) * moonOrbit.radius
    };
}

function drawBody(x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    const gradient = ctx.createRadialGradient(x - radius/3, y - radius/3, radius/4, x, y, radius);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fill();
}

function drawOrbit(centerX, centerY, radius) {
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawOrbit(sun.x, sun.y, earthOrbit.radius);
    
    const earthPos = getEarthPosition();
    
    drawOrbit(earthPos.x, earthPos.y, moonOrbit.radius);
    
    drawBody(sun.x, sun.y, sun.radius, sun.color);
    
    drawBody(earthPos.x, earthPos.y, 15, '#4169E1');
    
    const moonPos = getMoonPosition(earthPos);
    drawBody(moonPos.x, moonPos.y, 8, '#C0C0C0');
}

function update() {
    const currentTime = Date.now();
    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;
    
    if (!dragging) {
        earthAngle += earthOrbit.speed * deltaTime;
        moonAngle += moonOrbit.speed * deltaTime;
    }
    
    draw();
    requestAnimationFrame(update);
}

function isPointInCircle(x, y, circleX, circleY, radius) {
    const dx = x - circleX;
    const dy = y - circleY;
    return dx * dx + dy * dy <= radius * radius;
}

function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}

canvas.addEventListener('mousedown', (e) => {
    const pos = getMousePos(e);
    const earthPos = getEarthPosition();
    const moonPos = getMoonPosition(earthPos);
    
    if (isPointInCircle(pos.x, pos.y, moonPos.x, moonPos.y, 8)) {
        dragging = 'moon';
    } else if (isPointInCircle(pos.x, pos.y, earthPos.x, earthPos.y, 15)) {
        dragging = 'earth';
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    
    const pos = getMousePos(e);
    
    if (dragging === 'earth') {
        const dx = pos.x - sun.x;
        const dy = pos.y - sun.y;
        earthAngle = Math.atan2(dy, dx);
    } else if (dragging === 'moon') {
        const earthPos = getEarthPosition();
        const dx = pos.x - earthPos.x;
        const dy = pos.y - earthPos.y;
        moonAngle = Math.atan2(dy, dx);
    }
});

canvas.addEventListener('mouseup', () => {
    dragging = null;
});

canvas.addEventListener('mouseleave', () => {
    dragging = null;
});

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const pos = getMousePos(touch);
    const earthPos = getEarthPosition();
    const moonPos = getMoonPosition(earthPos);
    
    if (isPointInCircle(pos.x, pos.y, moonPos.x, moonPos.y, 8)) {
        dragging = 'moon';
    } else if (isPointInCircle(pos.x, pos.y, earthPos.x, earthPos.y, 15)) {
        dragging = 'earth';
    }
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!dragging) return;
    
    const touch = e.touches[0];
    const pos = getMousePos(touch);
    
    if (dragging === 'earth') {
        const dx = pos.x - sun.x;
        const dy = pos.y - sun.y;
        earthAngle = Math.atan2(dy, dx);
    } else if (dragging === 'moon') {
        const earthPos = getEarthPosition();
        const dx = pos.x - earthPos.x;
        const dy = pos.y - earthPos.y;
        moonAngle = Math.atan2(dy, dx);
    }
});

canvas.addEventListener('touchend', () => {
    dragging = null;
});

update();
