class Fungi{
    static m = 10;

    static coefficients(radius, wobble){
        const a = [radius, 0], b = [0, 0];
        for(let j = 2; j < Fungi.m; j++){
            a.push(radius * Math.pow(wobble * Math.random(), j));
            b.push(radius * Math.pow(wobble * Math.random(), j));
        }
        return {a, b};
    }

    static initial(th, a, b){
        let rt = 0;
        for(let j = 0; j < Fungi.m; j++){
            rt += a[j] * Math.cos(j * th) + b[j] * Math.sin(j * th);
        }
        return {x: rt * Math.cos(th), y: rt * Math.sin(th)};
    }

    constructor(centerX = 0, centerY = 0,
                radius = 0.13, n = 40, wobble = 0.49,
                springStrength = 0.15, repelStrength = 560, springLength = 0.67,
                radRatio = 0.1, drag = 4, repelRange = 2.6){
        if(radius >= 1) throw new Error("Initial radius larger than screen.");

        this.centerX = centerX;
        this.centerY = centerY;
        this.radius = radius;

        this.points = [];
        this.t = 0;

        const {a, b} = Fungi.coefficients(radius, wobble);
        for(let i = 0; i < n; i++){
            const th = 2 * Math.PI / n * i;
            const {x, y} = Fungi.initial(th, a, b);
            this.points.push(Fungi.newPoint(x + centerX, y + centerY));
        }
        this.chain = new Chain(this.n);

        this.restLength = 0;
        for(let i = 0; i < this.n; i++){
            this.restLength += this.dist(i, this.chain.next[i]) / this.n;
        }

        this.springStrength = springStrength;
        this.springLength = springLength;
        this.repelStrength = repelStrength;
        this.repelRange = repelRange;
        this.radRatio = radRatio;
        this.drag = drag;
        this.updateConstants();

        this.wobble = wobble;

        this.updateStats();
        this.grid = new Grid(this.repelRadius);
        this.grid.build(this.points);
    }

    static newPoint(x, y, vx = 0, vy = 0){
        return {x, y, vx, vy, fx: 0, fy: 0, source: null, sink: null, ix: 0, iy: 0};
    }

    updateStats(){
        let sumX = 0, sumY = 0, sumSquares = 0;
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for(const p of this.points){
            sumX += p.x;
            sumY += p.y;
            sumSquares += p.x * p.x + p.y * p.y;
            if(p.x < minX) minX = p.x;
            if(p.x > maxX) maxX = p.x;
            if(p.y < minY) minY = p.y;
            if(p.y > maxY) maxY = p.y;
        }
        this.mean = {x: sumX / this.n, y: sumY / this.n};
        const meanSquare = sumSquares / this.n - this.mean.x * this.mean.x - this.mean.y * this.mean.y;
        this.variance = Math.sqrt(Math.max(meanSquare, 0));
        this.min = {x: minX, y: minY};
        this.max = {x: maxX, y: maxY};

        const right = maxX - this.mean.x;
        const left = this.mean.x - minX;
        const top = maxY - this.mean.y;
        const bottom = this.mean.y - minY;
        this.viewSize = Math.max(right, left, top, bottom);
    }

    dist(i, j){
        const dx = this.points[i].x - this.points[j].x;
        const dy = this.points[i].y - this.points[j].y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    mid(i){
        const p = this.points[i], q = this.points[this.chain.next[i]];
        return Fungi.newPoint((p.x + q.x) / 2, (p.y + q.y) / 2, (p.vx + q.vx) / 2, (p.vy + q.vy) / 2);
    }

    swapPoints(i, j){
        const oldPointI = this.points[i];
        const oldPointJ = this.points[j];

        this.points[i] = oldPointJ;
        this.points[j] = oldPointI;

        this.chain.swap(i, j);
    }

    get n(){
        return this.points.length;
    }

    randomIndex(){
        return Math.floor(Math.random()*this.n);
    }

    neighbourPoints(i){
        const candidatesPoints = this.grid.candidates(this.points[i]);

        const p = this.points[i], R = this.repelRadius;
        let neighbours = [];
        for(let j of candidatesPoints){
            if(j == i || j == this.chain.next[i] || j == this.chain.prev[i]) continue;
            const dx = p.x - this.points[j].x;
            const dy = p.y - this.points[j].y;
            if(dx * dx + dy * dy < R * R) neighbours.push(j);
        }
        return neighbours;
    }

    springForce(i){
        const p = this.points[i];
        for(const j of [this.chain.prev[i], this.chain.next[i]]){
            const dx = p.x - this.points[j].x;
            const dy = p.y - this.points[j].y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d == 0) continue;

            const f = - this.springConstant * (d - this.springLength * this.restLength) / d;

            p.fx += f * dx;
            p.fy += f * dy;
        }
    }

    repelForce(i){
        const p = this.points[i];
        for(const j of this.neighbourPoints(i)){
            if(j <= i) continue;

            const q = this.points[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if(d == 0) continue;

            const ux = dx / d;
            const uy = dy / d;
            const f = this.repelConstant * (1 - d/this.repelRadius);

            p.fx += f * ux;  p.fy += f * uy;
            q.fx -= f * ux;  q.fy -= f * uy;
        }
    }

    movePoints(dt){
        const dragFactor = 1/(1+this.drag * dt);
        for(const p of this.points){
            p.vx = dragFactor * (p.vx + p.fx * dt);
            p.vy = dragFactor * (p.vy + p.fy * dt);
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.fx = 0;
            p.fy = 0;
        }
    }

    updateConstants(){
        this.springConstant = this.springStrength / Math.pow(this.restLength, 2);
        this.repelConstant = this.repelStrength * this.restLength;
        this.repelRadius = Math.max(this.repelRange * this.restLength, this.radRatio * this.radius);
    }

    step(dt){
        this.updateConstants();
        if(this.grid.boxSize !== this.repelRadius){
            this.grid = new Grid(this.repelRadius);
        }
        this.grid.build(this.points);

        for(let i = 0; i < this.n; i++){
            this.springForce(i);
            this.repelForce(i);
        }

        this.movePoints(dt);
        this.t += dt;

        this.updateStats();
    }
}
