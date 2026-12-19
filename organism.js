class Organism{
    constructor(canvas){
        this.fungi = new Fungi();
        this.sites = new Sites(this.fungi);
        this.animate = new Animate(canvas, this.fungi);
    }

    step(dt){
        this.sites.step(dt);
        this.fungi.step(dt);
    }

    show(){
        this.animate.setFrame();
        this.animate.draw();
    }
}
