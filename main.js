const canvas = document.getElementById("canvas");

const dt = 0.02;
let speed = 3;

const music = document.getElementById("music");
music.volume = 0.1;

let started = false;
let runSimulation = false;

function startSimulation(){
    if (!started) {
        requestAnimationFrame(frame);
        started = true;
    }
    runSimulation = true;
}

canvas.addEventListener('click', (event) => {
    const inside = organism.animate.insidePlayButton(event.clientX, event.clientY);
    if (inside && !started) {
        startSimulation();
        music.play();
    }
});

music.addEventListener('play', startSimulation);

music.addEventListener('pause', () => {
    runSimulation = false;
});

const organism = new Organism(canvas);

const sitesSettings = ["alpha", "beta", "gamma", "lambda", "flowRate", "totalGas", "choices", "birthRule", "deathRule"];
const fungiSettings = ["springStrength", "springLength", "repelStrength", "repelRange", "drag"];
const animateSettings = ["trailLength", "fill", "stroke"];

function readSetting(id){
    const input = document.getElementById(id);
    if(input.type === "range"){
        return Number(input.value);
    }
    if(input.type === "checkbox"){
        return input.checked;
    }
    return input.value;
}

function showSetting(id, value){
    const output = document.getElementById(id + "Value");
    if(output === null){
        return;
    }
    output.textContent = value;
}

function readSettings(){
    for(const id of sitesSettings){
        const value = readSetting(id);
        organism.sites[id] = value;
        showSetting(id, value);
    }
    for(const id of fungiSettings){
        const value = readSetting(id);
        organism.fungi[id] = value;
        showSetting(id, value);
    }
    for(const id of animateSettings){
        const value = readSetting(id);
        organism.animate[id] = value;
        showSetting(id, value);
    }
    speed = readSetting("speed");
    showSetting("speed", speed);
}

readSettings();
document.getElementById("settings").addEventListener("input", readSettings);

let last = null;
let owed = 0;
function frame(now){
    if (last === null) last = now;
    const elapsed = Math.min((now - last) / 1000, 0.1);
    last = now;

    if (runSimulation) {
        owed += elapsed * speed;
        while (owed >= dt) {
            organism.step(dt);
            owed -= dt;
        }
        organism.show();
    }

    requestAnimationFrame(frame);
}
