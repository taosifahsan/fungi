class Animate{
    constructor(canvas, fungi, zoomInRate = 0.02, zoomOutRate = 0.2){
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        this.pixelRatio = window.devicePixelRatio || 1;
        this.width = canvas.width;
        this.height = canvas.height;
        canvas.style.width = this.width + 'px';
        canvas.style.height = this.height + 'px';
        canvas.width = this.width * this.pixelRatio;
        canvas.height = this.height * this.pixelRatio;

        this.fungi = fungi;
        this.viewFrame = {x: 0, y: 0, size: 1};
        this.zoomInRate = zoomInRate;
        this.zoomOutRate = zoomOutRate;
        this.frames = [];
        this.trailLength = 5;
        this.look = 'amoeba';
        this.theme = 'yellow';

        const svg = d3.select(canvas.parentElement).append('svg')
            .attr('id', 'axes')
            .attr('viewBox', `0 0 ${this.width} ${this.height}`);

        this.xScale = d3.scaleLinear().range([0, this.width]);
        this.yScale = d3.scaleLinear().range([this.height, 0]);
        this.xAxis = svg.append('g').attr('transform', `translate(0, ${this.height})`);
        this.yAxis = svg.append('g');

        this.playButton = {
            centerX: this.width / 2,
            centerY: this.height / 2,
            width: this.width / 4,
            height: this.height / 8,
            radius: 10
        };

        this.mouse = {
            x: -1,
            y: -1
        };
    }

    startScreen(){
        this.ctx.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
        this.ctx.clearRect(0, 0, this.width, this.height);

        this.drawPlayButton();

        const button = this.playButton;
        const fontSize = this.width / 48;
        const textY = button.centerY + button.height / 2 + 1.5 * fontSize;
        if (this.theme === 'neon') {
            this.ctx.shadowColor = 'rgb(0, 255, 255)';
            this.ctx.shadowBlur = 12;
        }
        this.ctx.fillStyle = this.color('--text');
        this.ctx.font = `${fontSize}px "Major Mono Display", monospace`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('click to grow fungi', button.centerX, textY);
        this.ctx.lineWidth = 0.8;
        this.ctx.strokeStyle = this.color('--ink');
        this.ctx.strokeText('click to grow fungi', button.centerX, textY);
        this.ctx.shadowBlur = 0;
    }

    drawNeon(path, scale){
        const R = this.fungi.repelRadius;

        this.ctx.strokeStyle = 'rgba(31, 81, 255, 0.25)';
        this.ctx.lineWidth = 2 * scale * R;
        this.ctx.stroke(path);

        this.ctx.strokeStyle = 'rgba(0, 255, 255, 0.25)';
        this.ctx.lineWidth = scale * R;
        this.ctx.stroke(path);

        this.ctx.strokeStyle = 'rgb(0, 255, 255)';
        this.ctx.lineWidth = 0.4 * scale * R;
        this.ctx.stroke(path);

        this.ctx.strokeStyle = 'rgb(210, 255, 255)';
        this.ctx.lineWidth = 0.15 * scale * R;
        this.ctx.stroke(path);
    }

    color(name){
        return getComputedStyle(document.body).getPropertyValue(name).trim();
    }

    drawAmoeba(path){
        if (this.theme === 'neon') {
            this.ctx.fillStyle = 'rgba(0, 255, 255, 0.15)';
            this.ctx.fill(path);
            this.drawNeon(path, 0.5);
        }
        else {
            this.ctx.fillStyle = 'black';
            this.ctx.fill(path);
        }
    }

    drawFungi(path){
        if (this.theme === 'neon') {
            this.drawNeon(path, 1);
        }
        else {
            this.ctx.strokeStyle = 'rgba(0,0,0,0.12)';
            this.ctx.lineWidth = this.fungi.repelRadius;
            this.ctx.stroke(path);

            this.ctx.strokeStyle = 'rgba(0,0,0,0.9)';
            this.ctx.lineWidth = 0.5 * this.fungi.repelRadius;
            this.ctx.stroke(path);
        }
    }

    drawPlayButton(){
        const button = this.playButton;
        const left = button.centerX - button.width / 2;
        const top = button.centerY - button.height / 2;

        const hover = this.insidePlayButton(this.mouse.x, this.mouse.y);
        if (hover) {
            if (this.theme === 'neon') {
                this.ctx.fillStyle = 'rgba(0, 255, 255, 0.12)';
            }
            else {
                this.ctx.fillStyle = 'rgba(0,0,0,0.08)';
            }
            this.ctx.beginPath();
            this.ctx.roundRect(left, top, button.width, button.height, button.radius);
            this.ctx.fill();
        }

        if (this.theme === 'neon') {
            this.ctx.strokeStyle = 'rgba(0, 255, 255, 0.6)';
        }
        else {
            this.ctx.strokeStyle = 'rgb(0,0,0,0.3)';
        }
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.roundRect(left, top, button.width, button.height, button.radius);
        this.ctx.stroke();

        const size = 0.4 * button.height;
        const topLeftX = button.centerX - size * 0.4;
        const topLeftY = button.centerY - size * 0.5;
        const bottomLeftX = button.centerX - size * 0.4;
        const bottomLeftY = button.centerY + size * 0.5;
        const tipX = button.centerX + size * 0.5;
        const tipY = button.centerY;
        const tipRadius = button.radius / 3;

        this.ctx.lineWidth = 7;
        if (this.theme === 'neon') {
            this.ctx.strokeStyle = 'rgba(0, 255, 255, 0.15)';
        }
        else {
            this.ctx.strokeStyle = 'rgb(0,0,0,0.1)';
        }
        this.ctx.fillStyle = this.color('--ink');
        this.ctx.beginPath();
        this.ctx.moveTo((topLeftX + bottomLeftX) / 2, (topLeftY + bottomLeftY) / 2);
        this.ctx.arcTo(bottomLeftX, bottomLeftY, tipX, tipY, tipRadius);
        this.ctx.arcTo(tipX, tipY, topLeftX, topLeftY, tipRadius);
        this.ctx.arcTo(topLeftX, topLeftY, bottomLeftX, bottomLeftY, tipRadius);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.stroke();
    }

    screenToCanvas(xScreen, yScreen){
        const box = this.canvas.getBoundingClientRect();
        const fractionX = (xScreen - box.left) / box.width;
        const fractionY = (yScreen - box.top) / box.height;
        return {x: fractionX * this.width, y: fractionY * this.height};
    }

    insidePlayButton(xScreen, yScreen){
        const point = this.screenToCanvas(xScreen, yScreen);
        const button = this.playButton;
        const dx = Math.abs(point.x - button.centerX);
        const dy = Math.abs(point.y - button.centerY);
        const cornerDx = dx - (button.width / 2 - button.radius);
        const cornerDy = dy - (button.height / 2 - button.radius);
        const inCornerSquare = cornerDx > 0 && cornerDy > 0;
        const outsideCircle = cornerDx * cornerDx + cornerDy * cornerDy > button.radius * button.radius;
        if (inCornerSquare && outsideCircle) {
            return false;
        }
        if (dx > button.width / 2 || dy > button.height / 2) {
            return false;
        }
        return true;
    }

    setFrame(){
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        const target = this.target();

        const rate = target.size > this.viewFrame.size ? this.zoomOutRate : this.zoomInRate;

        this.viewFrame.size += rate * (target.size - this.viewFrame.size);
        this.viewFrame.x += this.zoomOutRate * (target.x - this.viewFrame.x);
        this.viewFrame.y += this.zoomOutRate * (target.y - this.viewFrame.y);

        const halfWidth = this.canvas.width/2;
        const halfHeight = this.canvas.height/2;

        const scaleX = halfWidth/this.viewFrame.size;
        const scaleY = -halfHeight/this.viewFrame.size;

        const shiftX = halfWidth - scaleX * this.viewFrame.x;
        const shiftY = halfHeight - scaleY * this.viewFrame.y;
        this.ctx.setTransform(scaleX, 0, 0, scaleY, shiftX, shiftY);

        const view = this.viewFrame;
        this.xScale.domain([view.x - view.size, view.x + view.size]);
        this.yScale.domain([view.y - view.size, view.y + view.size]);
        this.xAxis.call(d3.axisTop(this.xScale));
        this.yAxis.call(d3.axisRight(this.yScale));
    }

    target(){
        const fungi = this.fungi;
        if(fungi.n == 0) return {x: 0, y: 0, size: 1};
        const center = fungi.mean;
        const size = 1.1 * fungi.viewSize;
        return {x: center.x, y: center.y, size: size};
    }

    draw(){
        const fungi = this.fungi;
        this.ctx.lineJoin = 'round';
        this.ctx.lineCap = 'round';

        const path = new Path2D();
        let i = 0;
        const start = fungi.mid(fungi.chain.prev[0]);
        path.moveTo(start.x, start.y);
        for (let c = 0; c < fungi.n; c++) {
            const middle = fungi.mid(i);
            path.quadraticCurveTo(fungi.points[i].x, fungi.points[i].y, middle.x, middle.y);
            i = fungi.chain.next[i];
        }
        path.closePath();

        const frames = this.frames;

        while (frames.length > this.trailLength) {
            frames.shift();
        }

        const full = frames.length == this.trailLength;
        for (let f = 0; f < frames.length; f++) {
            const age = frames.length - f;
            const fade = age / (this.trailLength + 1);
            if (this.look === 'amoeba') {
                const alpha = 0.3 * Math.pow(1 - fade, 2);
                if (this.theme === 'neon') {
                    this.ctx.fillStyle = `rgba(0, 255, 255, ${0.3 * alpha})`;
                }
                else {
                    this.ctx.fillStyle = `rgba(0,0,0,${alpha})`;
                }
                this.ctx.fill(frames[f]);
            }
            else {
                const alpha = 0.3 * Math.pow(1 - fade, 2);
                if (this.theme === 'neon') {
                    this.ctx.strokeStyle = `rgba(0, 255, 255, ${alpha})`;
                }
                else {
                    this.ctx.strokeStyle = `rgba(0,0,0,${alpha})`;
                }
                this.ctx.lineWidth = 0.5 * fungi.repelRadius * (1 + fade);
                this.ctx.stroke(frames[f]);
            }
            if (full && f > 0) {
                frames[f - 1] = frames[f];
            }
        }

        if (this.look === 'amoeba') {
            this.drawAmoeba(path);
        }
        else {
            this.drawFungi(path);
        }

        if (full) {
            frames[frames.length - 1] = path;
        }
        else {
            frames.push(path);
        }
    }
}
