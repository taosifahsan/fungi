class Chain{
    constructor(n){
        this.n = n;
        this.next = [];
        this.prev = [];
        for(let i = 0; i<this.n; i++){
            this.next.push(this.mod(i+1));
            this.prev.push(this.mod(i-1));
        }
    }

    insertAt(i){
        const oldNextI = this.next[i];
        const newID = this.n;

        this.next[i] = newID;
        this.prev[newID] = i;
        this.next[newID] = oldNextI;
        this.prev[oldNextI] = newID;

        this.n++;
        return newID;
    }

    swap(i, j){
        if(i == j) return;

        const oldNextI = this.next[i];
        const oldPrevI = this.prev[i];
        const oldNextJ = this.next[j];
        const oldPrevJ = this.prev[j];

        if(i == this.prev[j]){
            this.next[oldPrevI] = j;
            this.prev[j] = oldPrevI;
            this.next[j] = i;
            this.prev[i] = j;
            this.next[i] = oldNextJ;
            this.prev[oldNextJ] = i;
            return;
        }

        if(i == this.next[j]){
            this.next[oldPrevJ] = i;
            this.prev[i] = oldPrevJ;
            this.next[i] = j;
            this.prev[j] = i;
            this.next[j] = oldNextI;
            this.prev[oldNextI] = j;
            return;
        }

        this.next[i] = oldNextJ;
        this.prev[i] = oldPrevJ;
        this.next[j] = oldNextI;
        this.prev[j] = oldPrevI;

        this.next[oldPrevI] = j;
        this.prev[oldNextI] = j;
        this.next[oldPrevJ] = i;
        this.prev[oldNextJ] = i;
    }

    removeAt(i){
        const lastID = this.n - 1;
        this.swap(i, lastID);

        const rememberPrevID = this.prev[lastID];
        const rememberNextID = this.next[lastID];
        this.next[rememberPrevID] = rememberNextID;
        this.prev[rememberNextID] = rememberPrevID;

        this.next.pop();
        this.prev.pop();
        this.n--;

        return rememberPrevID;
    }

    mod(i){
        const n = this.n;
        return ((i % n) + n) % n;
    }
}
