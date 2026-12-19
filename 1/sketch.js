// Example p5.js artwork. Replace with your own sketch.
function setup() {
    createCanvas(700, 700).parent("sketch");
    pixelDensity(1);
    background(19, 23, 23);
    translate(width / 2, height / 2);
    noFill();
    for (let n = 0; n < 70; n++) {
        const t = n / 69;
        const r = 35 + t * 240;
        stroke(lerpColor(color("#e9b06c"), color("#8bc7bf"), t));
        strokeWeight(0.9);
        beginShape();
        for (let i = 0; i <= 480; i++) {
            const a = i / 480 * TWO_PI;
            const offset = 18 * sin(a * 7 + t * 11);
            vertex((r + offset) * cos(a), (r + offset) * sin(a));
        }
        endShape(CLOSE);
    }
    noLoop();
}
