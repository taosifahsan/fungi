class Sites{
    constructor(fungi, alpha = 0.1, beta = 0.004, gamma = 0.05, flowRate = 12, lambda = 0.1, slack = 2.4,
                totalGas = 5000, choices = 4, birthRule = 'pointBased', deathRule = 'ratioBased'){
        this.fungi = fungi;
        this.alpha = alpha;
        this.beta = beta;
        this.gamma = gamma;
        this.flowRate = flowRate;
        this.lambda = lambda;
        this.slack = slack;
        this.totalGas = totalGas;
        this.choices = choices;
        this.birthRule = birthRule;
        this.deathRule = deathRule;

        this.listOf = {source: [], sink: []};
        this.insertSiteAt(fungi.randomIndex(), 'source');
        this.insertSiteAt(fungi.randomIndex(), 'sink');
    }

    get X(){ return this.listOf.source.length; }
    get Y(){ return this.listOf.sink.length; }

    get sourcesNow(){ return this.listOf.source.slice(); }
    get sinksNow(){ return this.listOf.sink.slice(); }

    static chance(rate, dt){
        return 1 - Math.exp(-rate * dt);
    }

    correctSiteOfPoint(i, kind){
        const point = this.fungi.points[i];
        const siteID = point[kind];
        if(siteID == null){
            return;
        }
        const sites = this.listOf[kind];
        const site = sites[siteID];
        site.pointID = i;
    }

    correctPointOfSite(s, kind){
        const sites = this.listOf[kind];
        const site = sites[s];
        const pointID = site.pointID;
        const point = this.fungi.points[pointID];
        point[kind] = s;
    }

    swapPoints(i, j){
        this.fungi.swapPoints(i, j);
        this.correctSiteOfPoint(i, 'source');
        this.correctSiteOfPoint(i, 'sink');
        this.correctSiteOfPoint(j, 'source');
        this.correctSiteOfPoint(j, 'sink');
    }

    swapSites(s, t, kind){
        const sites = this.listOf[kind];
        const oldSiteS = sites[s];
        const oldSiteT = sites[t];
        sites[s] = oldSiteT;
        sites[t] = oldSiteS;
        this.correctPointOfSite(s, kind);
        this.correctPointOfSite(t, kind);
    }

    insertSiteAt(i, kind){
        const point = this.fungi.points[i];
        if(point[kind] != null){
            return;
        }
        const sites = this.listOf[kind];
        const newSite = {pointID: i, signal: 0};
        sites.push(newSite);
        this.correctPointOfSite(sites.length - 1, kind);
    }

    removeSiteAt(s, kind){
        const sites = this.listOf[kind];
        const lastID = sites.length - 1;
        const site = sites[s];
        const point = this.fungi.points[site.pointID];

        this.swapSites(s, lastID, kind);
        sites.pop();

        point[kind] = null;
        site.pointID = null;
    }

    insertPointAt(i){
        const fungi = this.fungi;
        const newPoint = fungi.mid(i);
        fungi.points.push(newPoint);
        fungi.chain.insertAt(i);
    }

    removePointAt(i){
        const fungi = this.fungi;
        const lastID = fungi.n - 1;

        this.swapPoints(i, lastID);

        const point = fungi.points[lastID];
        if(point.source != null){
            this.removeSiteAt(point.source, 'source');
        }
        if(point.sink != null){
            this.removeSiteAt(point.sink, 'sink');
        }

        fungi.points.pop();
        return fungi.chain.removeAt(lastID);
    }

    pick(kind){
        const count = this.listOf[kind].length;
        const siteIDs = [];
        if(count <= this.choices){
            for(let s = 0; s < count; s++){
                siteIDs.push(s);
            }
            return siteIDs;
        }
        for(let c = 0; c < this.choices; c++){
            siteIDs.push(Math.floor(Math.random() * count));
        }
        return siteIDs;
    }

    siteGrid(kind){
        const fungi = this.fungi;
        const sites = this.listOf[kind];

        const spots = [];
        for(const site of sites){
            const point = fungi.points[site.pointID];
            spots.push({x: point.x, y: point.y});
        }

        const fungusSize = 2 * fungi.variance;
        const count = Math.max(sites.length, 1);
        const boxSize = Math.max(fungusSize / Math.sqrt(count), fungi.repelRadius);

        const grid = new Grid(boxSize);
        grid.build(spots);
        return {grid, spots};
    }

    lowest(kind, rule){
        const fungi = this.fungi;
        const sites = this.listOf[kind];

        let siteGrid = null;
        if(rule == 'siteBased' || rule == 'ratioBased'){
            siteGrid = this.siteGrid(kind);
        }

        let lowestScore = Infinity;
        let lowestID = 0;
        for(const s of this.pick(kind)){
            const point = fungi.points[sites[s].pointID];
            let score = 0;

            if(rule == 'pointBased'){
                score = fungi.grid.candidates(point).length;
            }
            if(rule == 'siteBased'){
                score = siteGrid.grid.candidates(siteGrid.spots[s]).length;
            }
            if(rule == 'ratioBased'){
                const pointsNearby = fungi.grid.candidates(point).length;
                const sitesNearby = siteGrid.grid.candidates(siteGrid.spots[s]).length;
                score = pointsNearby / sitesNearby;
            }

            if(score < lowestScore){
                lowestScore = score;
                lowestID = s;
            }
        }
        return lowestID;
    }

    birthSource(chance){
        if(Math.random() >= chance){
            return;
        }
        const fungi = this.fungi;
        const sources = this.listOf.source;

        if(this.birthRule == 'uniform'){
            for(let attempt = 0; attempt < 2; attempt++){
                const childID = fungi.randomIndex();
                const child = fungi.points[childID];
                if(child.source == null && child.sink == null){
                    this.insertSiteAt(childID, 'source');
                    return;
                }
            }
            return;
        }

        if(sources.length == 0){
            return;
        }

        const parentID = this.lowest('source', this.birthRule);

        const parent = fungi.points[sources[parentID].pointID];
        const nearIDs = fungi.grid.candidates(parent);
        for(let attempt = 0; attempt < 2; attempt++){
            const childID = nearIDs[Math.floor(Math.random() * nearIDs.length)];
            const child = fungi.points[childID];
            if(child.source == null && child.sink == null){
                this.insertSiteAt(childID, 'source');
                return;
            }
        }
    }

    killSink(chance){
        if(Math.random() >= chance){
            return;
        }
        const sinks = this.listOf.sink;
        if(sinks.length == 0){
            return;
        }

        if(this.deathRule == 'uniform'){
            const victimID = Math.floor(Math.random() * sinks.length);
            this.removeSiteAt(victimID, 'sink');
            return;
        }

        const victimID = this.lowest('sink', this.deathRule);
        this.removeSiteAt(victimID, 'sink');
    }

    catchSourceSink(site, chance){
        if(Math.random() >= chance){
            return;
        }
        const pointID = site.pointID;
        const point = this.fungi.points[pointID];
        this.removeSiteAt(point.source, 'source');
        this.insertSiteAt(pointID, 'sink');
    }

    populations(dt){
        const sources = this.listOf.source;
        const sinks = this.listOf.sink;

        const birthChance = Sites.chance(this.alpha * this.co2, dt);
        const deathChance = Sites.chance(this.gamma, dt);
        const catchChance = Sites.chance(this.beta * this.Y * this.o2, dt);

        const sourceCount = sources.length;
        for(let c = 0; c < sourceCount; c++){
            this.birthSource(birthChance);
        }

        const sinkCount = sinks.length;
        for(let c = 0; c < sinkCount; c++){
            this.killSink(deathChance);
        }

        for(const site of this.sourcesNow){
            if(site.pointID == null){
                continue;
            }
            this.catchSourceSink(site, catchChance);
        }

        const arrivalChance = Sites.chance(this.lambda, dt);
        if(Math.random() < arrivalChance){
            this.insertSiteAt(this.fungi.randomIndex(), 'source');
        }
        if(Math.random() < arrivalChance){
            this.insertSiteAt(this.fungi.randomIndex(), 'sink');
        }
    }

    act(dt){
        for(const site of this.sourcesNow){
            if(site.pointID == null){
                continue;
            }
            site.signal = Math.min(site.signal + this.flowRate * this.co2 * dt, 1);
            if(site.signal == 1){
                this.growAt(site);
            }
        }
        for(const site of this.sinksNow){
            if(site.pointID == null){
                continue;
            }
            site.signal = Math.min(site.signal + this.flowRate * this.o2 * dt, 1);
            if(site.signal == 1){
                this.eatAt(site);
            }
        }
    }

    growAt(site){
        const fungi = this.fungi;
        const i = site.pointID;
        const nextID = fungi.chain.next[i];
        if(fungi.dist(i, nextID) > 0.6 * fungi.restLength){
            this.insertPointAt(i);
            site.signal = 0;
        }
    }

    eatAt(site){
        const fungi = this.fungi;
        const chain = fungi.chain;
        const i = site.pointID;
        const prevID = chain.prev[i];
        const nextID = chain.next[i];

        if(fungi.n <= 8){
            return;
        }

        if(fungi.dist(prevID, nextID) >= this.slack * fungi.restLength){
            const point = fungi.points[i];
            const next = fungi.points[nextID];
            if(next.sink == null){
                next.sink = point.sink;
                point.sink = null;
                site.pointID = nextID;
            }
            return;
        }

        const rememberPrevID = this.removePointAt(i);
        this.insertSiteAt(rememberPrevID, 'sink');
    }

    breathe(){
        this.o2  = Math.min(this.fungi.n / this.totalGas, 1);
        this.co2 = 1 - this.o2;
    }

    step(dt){
        this.fungi.grid.build(this.fungi.points);
        this.breathe();
        this.populations(dt);
        this.act(dt);
    }
}
