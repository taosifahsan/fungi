const canvas = document.getElementById("canvas");

const dt = 0.02;
let speed = 6;

const music = document.getElementById("music");
music.volume = 0.1;

let runSimulation = false;

function onPlayButtonClick(event){
    const inside = organism.animate.insidePlayButton(event.clientX, event.clientY);
    if (!inside) {
        return;
    }
    runSimulation = true;
    music.play();
}

canvas.addEventListener('click', onPlayButtonClick);

function onMouseMove(event){
    organism.animate.mouse.x = event.clientX;
    organism.animate.mouse.y = event.clientY;
}

canvas.addEventListener('mousemove', onMouseMove);

function onMouseLeave(){
    organism.animate.mouse.x = -1;
    organism.animate.mouse.y = -1;
}

canvas.addEventListener('mouseleave', onMouseLeave);

music.addEventListener('play', () => {
    runSimulation = true;
});

music.addEventListener('pause', () => {
    runSimulation = false;
});

function startFrame(){
    if (runSimulation) {
        canvas.removeEventListener('click', onPlayButtonClick);
        requestAnimationFrame(frame);
        return;
    }
    organism.animate.startScreen();
    requestAnimationFrame(startFrame);
}

const organism = new Organism(canvas);

const sitesSettings = ["alpha", "beta", "gamma", "lambda", "flowRate", "totalGas", "choices", "birthRule", "deathRule"];
const fungiSettings = ["springStrength", "springLength", "repelStrength", "repelRange", "drag"];
const animateSettings = ["trailLength"];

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

    const look = document.querySelector('input[name = "look"]:checked');
    organism.animate.look = look.value;

    const theme = document.querySelector('input[name = "theme"]:checked');
    if (theme.value === "neon") {
        document.body.classList.add("neon");
    }
    else {
        document.body.classList.remove("neon");
    }
    organism.animate.theme = theme.value;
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

requestAnimationFrame(startFrame);
