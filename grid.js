class Grid{
    constructor(boxSize, frameSize = 8){
        this.boxSize = boxSize;
        this.frameSize = frameSize;
        this.W = Math.ceil(1.5 * frameSize / boxSize);
        this.boxes = [];
        this.used = [];
        for(let k = 0; k < this.W * this.W; k++) this.boxes.push([]);
    }

    mod(i){ return ((i % this.W) + this.W) % this.W; }

    column(x){ return this.mod(Math.floor(x / this.boxSize)); }
    row(y)   { return this.mod(Math.floor(y / this.boxSize)); }

    key(ix, iy){ return ix * this.W + iy; }

    left(ix){  return ix == 0 ? this.W - 1 : ix - 1; }
    right(ix){ return ix == this.W - 1 ? 0 : ix + 1; }

    build(points){
        for(const k of this.used) this.boxes[k].length = 0;
        this.used.length = 0;

        for(let i = 0; i < points.length; i++){
            const p = points[i];
            p.ix = this.column(p.x);
            p.iy = this.row(p.y);
            const key = this.key(p.ix, p.iy);
            const box = this.boxes[key];
            if(box.length == 0) this.used.push(key);
            box.push(i);
        }
    }

    candidates(p){
        const columns = [this.left(p.ix), p.ix, this.right(p.ix)];
        const rows    = [this.left(p.iy), p.iy, this.right(p.iy)];
        const points = [];
        for(const a of columns){
            for(const b of rows){
                for(const j of this.boxes[this.key(a, b)]) points.push(j);
            }
        }
        return points;
    }
}
