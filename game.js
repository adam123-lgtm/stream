
import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// ======================================
// GAME VARIABLES
// ======================================

let started = false;
let panelOpen = false;
let streaming = false;

let money = 100;
let followers = 0;
let viewers = 0;

let streamTimer = null;
let messageTimer = null;

const keys = {};
const joystick = { x: 0, y: 0 };

const gameElement = document.getElementById('game');

// ======================================
// THREE.JS SCENE
// ======================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x8ca6ba);
scene.fog = new THREE.Fog(0x8ca6ba, 15, 35);

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(0, 1.7, 3.5);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance'
});

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

gameElement.prepend(renderer.domElement);

// ======================================
// LIGHTING
// ======================================

const ambient = new THREE.HemisphereLight(
    0xffffff,
    0x515166,
    2
);

scene.add(ambient);

const sun = new THREE.DirectionalLight(
    0xffffff,
    2.5
);

sun.position.set(-5, 8, 5);
sun.castShadow = true;

sun.shadow.mapSize.set(1024, 1024);

sun.shadow.camera.left = -10;
sun.shadow.camera.right = 10;
sun.shadow.camera.top = 10;
sun.shadow.camera.bottom = -10;

scene.add(sun);

const roomLight = new THREE.PointLight(
    0xffd9a3,
    35,
    15
);

roomLight.position.set(0, 3.4, 0);
scene.add(roomLight);

// ======================================
// MATERIALS
// ======================================

function material(color, roughness = 0.8, extra = {}) {
    return new THREE.MeshStandardMaterial({
        color,
        roughness,
        ...extra
    });
}

const floorMat = material(0x80644d);
const wallMat = material(0xc3c0b6);
const woodMat = material(0x795034);
const darkMat = material(0x272b34);
const blackMat = material(0x111318);
const bedMat = material(0xe1e4e8);

// ======================================
// CREATE BOX
// ======================================

function createBox(
    width,
    height,
    depth,
    x,
    y,
    z,
    mat
) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        mat
    );

    mesh.position.set(x, y, z);

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    scene.add(mesh);

    return mesh;
}

// ======================================
// ROOM
// ======================================

// Floor
createBox(
    10, 0.2, 10,
    0, -0.1, 0,
    floorMat
);

// Walls
createBox(10, 4, 0.2, 0, 2, -5, wallMat);
createBox(0.2, 4, 10, -5, 2, 0, wallMat);
createBox(0.2, 4, 10, 5, 2, 0, wallMat);

// Ceiling
createBox(10, 0.2, 10, 0, 4, 0, wallMat);

// ======================================
// WINDOW
// ======================================

const glassMat = new THREE.MeshStandardMaterial({
    color: 0x62b9ec,
    emissive: 0x153b55,
    emissiveIntensity: 0.4,
    roughness: 0.15,
    metalness: 0.1
});

createBox(
    2, 1.5, 0.06,
    -2.5, 2.5, -4.87,
    glassMat
);

createBox(2.1, 0.08, 0.1, -2.5, 3.3, -4.8, darkMat);
createBox(2.1, 0.08, 0.1, -2.5, 1.7, -4.8, darkMat);

createBox(0.08, 1.6, 0.1, -3.5, 2.5, -4.8, darkMat);
createBox(0.08, 1.6, 0.1, -1.5, 2.5, -4.8, darkMat);

// ======================================
// DESK
// ======================================

createBox(
    2.8, 0.12, 1.2,
    0, 1.05, -2.5,
    woodMat
);

for (const x of [-1.25, 1.25]) {
    for (const z of [-2.95, -2.05]) {
        createBox(
            0.12, 1, 0.12,
            x, 0.5, z,
            darkMat
        );
    }
}

// ======================================
// COMPUTER
// ======================================

const screenMat = material(0x061c2b, 0.3, {
    emissive: 0x0079bd,
    emissiveIntensity: 2
});

createBox(
    1.35, 0.85, 0.09,
    0, 1.65, -2.75,
    blackMat
);

createBox(
    1.2, 0.7, 0.025,
    0, 1.66, -2.69,
    screenMat
);

createBox(
    0.12, 0.35, 0.12,
    0, 1.35, -2.75,
    darkMat
);

createBox(
    0.55, 0.07, 0.35,
    0, 1.2, -2.75,
    darkMat
);

// Keyboard
createBox(
    0.75, 0.04, 0.25,
    0, 1.15, -2.05,
    blackMat
);

// Mouse
createBox(
    0.12, 0.05, 0.17,
    0.65, 1.15, -2.05,
    darkMat
);

// PC Case
createBox(
    0.45, 0.8, 0.65,
    1.05, 1.45, -2.45,
    darkMat
);

// PC RGB
const rgb = new THREE.PointLight(
    0x00ccff,
    2,
    3
);

rgb.position.set(1.05, 1.5, -2);
scene.add(rgb);

// ======================================
// CHAIR
// ======================================

createBox(
    0.8, 0.15, 0.8,
    0, 0.65, -1.25,
    blackMat
);

createBox(
    0.8, 0.9, 0.15,
    0, 1.1, -0.9,
    blackMat
);

createBox(
    0.15, 0.6, 0.15,
    0, 0.3, -1.25,
    darkMat
);

// ======================================
// BED
// ======================================

createBox(
    2, 0.3, 3,
    -2.8, 0.4, 1.5,
    woodMat
);

createBox(
    1.9, 0.25, 2.8,
    -2.8, 0.65, 1.5,
    bedMat
);

createBox(
    1.9, 0.25, 0.6,
    -2.8, 0.85, 2.55,
    wallMat
);

// ======================================
// DOOR
// ======================================

createBox(
    1.2, 2.5, 0.12,
    2.8, 1.25, -4.85,
    woodMat
);

// Door handle
createBox(
    0.07, 0.07, 0.08,
    2.35, 1.25, -4.75,
    material(0xd9b45b, 0.25, {
        metalness: 0.7
    })
);

// ======================================
// PLAYER
// ======================================

const player = {
    speed: 3.5,
    yaw: 0,
    pitch: 0
};

// ======================================
// START BUTTON
// ======================================

const startButton =
    document.getElementById('startButton');

startButton.addEventListener('click', () => {

    if (started) return;

    started = true;

    document
        .getElementById('startScreen')
        .classList.add('hidden');

    showMessage('مرحباً بك! تحرك باستخدام WASD');

    console.log('GAME STARTED');

    if (matchMedia('(pointer:fine)').matches) {
        renderer.domElement.requestPointerLock()
            .catch(error => {
                console.warn('Pointer lock:', error);
            });
    }
});

// ======================================
// KEYBOARD
// ======================================

document.addEventListener('keydown', event => {

    keys[event.code] = true;

    if (event.code === 'KeyE') {
        interact();
    }

    if (event.code === 'Escape' && panelOpen) {
        closeComputer();
    }

});

document.addEventListener('keyup', event => {
    keys[event.code] = false;
});

// ======================================
// MOUSE LOOK
// ======================================

document.addEventListener('mousemove', event => {

    if (!started || panelOpen) return;

    if (document.pointerLockElement !== renderer.domElement) {
        return;
    }

    player.yaw -= event.movementX * 0.002;
    player.pitch -= event.movementY * 0.002;

    player.pitch = THREE.MathUtils.clamp(
        player.pitch,
        -1.3,
        1.3
    );

});

// ======================================
// MOBILE LOOK
// ======================================

let lookPointer = null;
let lastX = 0;
let lastY = 0;

renderer.domElement.addEventListener('pointerdown', event => {

    if (!started || panelOpen) return;
    if (event.pointerType !== 'touch') return;

    lookPointer = event.pointerId;

    lastX = event.clientX;
    lastY = event.clientY;

    renderer.domElement.setPointerCapture(event.pointerId);

});

renderer.domElement.addEventListener('pointermove', event => {

    if (event.pointerId !== lookPointer) return;

    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;

    player.yaw -= dx * 0.005;
    player.pitch -= dy * 0.005;

    player.pitch = THREE.MathUtils.clamp(
        player.pitch,
        -1.3,
        1.3
    );

    lastX = event.clientX;
    lastY = event.clientY;

});

renderer.domElement.addEventListener('pointerup', () => {
    lookPointer = null;
});

renderer.domElement.addEventListener('pointercancel', () => {
    lookPointer = null;
});

// ======================================
// JOYSTICK
// ======================================

const joystickElement =
    document.getElementById('joystick');

const stick =
    document.getElementById('stick');

joystickElement.addEventListener('pointerdown', event => {

    joystickElement.setPointerCapture(event.pointerId);

    updateJoystick(event);

});

joystickElement.addEventListener('pointermove', event => {

    if (event.buttons === 0) return;

    updateJoystick(event);

});

function updateJoystick(event) {

    const rect = joystickElement.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let x = event.clientX - centerX;
    let y = event.clientY - centerY;

    const max = 35;
    const distance = Math.hypot(x, y);

    if (distance > max) {
        x = x / distance * max;
        y = y / distance * max;
    }

    joystick.x = x / max;
    joystick.y = y / max;

    stick.style.left = (34 + x) + 'px';
    stick.style.top = (34 + y) + 'px';

}

function resetJoystick() {

    joystick.x = 0;
    joystick.y = 0;

    stick.style.left = '34px';
    stick.style.top = '34px';

}

joystickElement.addEventListener('pointerup', resetJoystick);
joystickElement.addEventListener('pointercancel', resetJoystick);

document.getElementById('interactButton')
    .addEventListener('click', interact);

// ======================================
// PLAYER MOVEMENT
// ======================================

function movePlayer(delta) {

    if (!started || panelOpen) return;

    let forward = 0;
    let sideways = 0;

    if (keys['KeyW'] || keys['ArrowUp']) forward++;
    if (keys['KeyS'] || keys['ArrowDown']) forward--;

    if (keys['KeyA'] || keys['ArrowLeft']) sideways--;
    if (keys['KeyD'] || keys['ArrowRight']) sideways++;

    forward -= joystick.y;
    sideways += joystick.x;

    const length = Math.hypot(forward, sideways);

    if (length > 1) {
        forward /= length;
        sideways /= length;
    }

    const direction = new THREE.Vector3(
        -Math.sin(player.yaw),
        0,
        -Math.cos(player.yaw)
    );

    const right = new THREE.Vector3(
        Math.cos(player.yaw),
        0,
        -Math.sin(player.yaw)
    );

    const movement = new THREE.Vector3();

    movement.addScaledVector(direction, forward);
    movement.addScaledVector(right, sideways);

    camera.position.addScaledVector(
        movement,
        player.speed * delta
    );

    // Room boundaries
    camera.position.x = THREE.MathUtils.clamp(
        camera.position.x, -4.5, 4.5
    );

    camera.position.z = THREE.MathUtils.clamp(
        camera.position.z, -4.5, 4.5
    );

    camera.position.y = 1.7;

    camera.rotation.order = 'YXZ';

    camera.rotation.set(
        player.pitch,
        player.yaw,
        0
    );

}

// ======================================
// INTERACTION
// ======================================

function interact() {

    if (!started) return;

    if (panelOpen) {
        closeComputer();
        return;
    }

    const computerPosition = new THREE.Vector3(
        0, 1.5, -2.5
    );

    const distance = camera.position.distanceTo(
        computerPosition
    );

    if (distance < 2.7) {
        openComputer();
    } else {
        showMessage('اقترب من الكمبيوتر للتفاعل معه!');
    }

}

function openComputer() {

    panelOpen = true;

    document
        .getElementById('computerPanel')
        .classList.remove('hidden');

    document
        .getElementById('crosshair')
        .style.display = 'none';

    updateUI();

    if (document.pointerLockElement) {
        document.exitPointerLock();
    }

}

function closeComputer() {

    panelOpen = false;

    document
        .getElementById('computerPanel')
        .classList.add('hidden');

    document
        .getElementById('crosshair')
        .style.display = 'block';

}

// ======================================
// MESSAGE SYSTEM
// ======================================

function showMessage(message) {

    const element = document.getElementById('message');

    element.textContent = message;
    element.style.display = 'block';

    clearTimeout(messageTimer);

    messageTimer = setTimeout(() => {
        element.style.display = 'none';
    }, 2500);

}

// ======================================
// UI
// ======================================

function updateUI() {

    document.getElementById('money').textContent = money;

    document.getElementById('followers').textContent =
        followers;

    document.getElementById('viewers').textContent =
        viewers;

    document.getElementById('liveMoney').textContent =
        money;

    document.getElementById('liveViewers').textContent =
        viewers;

    document.getElementById('liveFollowers').textContent =
        followers;

}

// ======================================
// STREAMING SYSTEM
// ======================================

const streamButton =
    document.getElementById('streamButton');

streamButton.addEventListener('click', () => {

    if (!streaming) {
        startStream();
    } else {
        stopStream();
    }

});

function startStream() {

    streaming = true;

    streamButton.textContent = '⏹ إيقاف البث';

    showMessage('🔴 بدأ البث المباشر!');

    streamTimer = setInterval(() => {

        viewers += Math.floor(Math.random() * 6) + 1;

        followers += Math.floor(Math.random() * 3);

        money += Math.floor(Math.random() * 5) + 1;

        updateUI();

        saveGame();

    }, 3000);

}

function stopStream() {

    streaming = false;

    clearInterval(streamTimer);

    streamTimer = null;

    streamButton.textContent = '🔴 ابدأ البث';

    showMessage('تم إيقاف البث');

}

// ======================================
// SAVE GAME
// ======================================

function saveGame() {

    const data = {
        money,
        followers,
        viewers
    };

    localStorage.setItem(
        'streamerLifeSave',
        JSON.stringify(data)
    );

}

function loadGame() {

    try {

        const saved = localStorage.getItem(
            'streamerLifeSave'
        );

        if (saved) {

            const data = JSON.parse(saved);

            money = Number(data.money) || 100;
            followers = Number(data.followers) || 0;
            viewers = Number(data.viewers) || 0;

        }

    } catch (error) {

        console.error('Save loading error:', error);

    }

    updateUI();

}

loadGame();

setInterval(saveGame, 5000);

// ======================================
// GAME LOOP
// ======================================

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    movePlayer(delta);

    renderer.render(scene, camera);

}

animate();

// ======================================
// WINDOW RESIZE
// ======================================

window.addEventListener('resize', () => {

    camera.aspect = window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

});

console.log('Streamer Life 3D loaded successfully!');
