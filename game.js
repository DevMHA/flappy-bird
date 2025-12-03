var cvs = document.getElementById("mycanvas")
var ctx = cvs.getContext("2d")

var DEGREE = Math.PI / 180;
var frames =0;
var sprite = new Image();
sprite.src = "img/sprite.png";

var SCORE = new Audio();
SCORE.src = "audio/score.wav";

var FLAP = new Audio();
FLAP.src = "audio/flap.wav";

var HIT = new Audio();
HIT.src = "audio/hit.wav";

var DIE = new Audio();
DIE.src = "audio/die.wav";

var START = new Audio();
START.src = "audio/start.wav";

var state = {
    current: 0,
    getReady: 0,
    game: 1,
    over: 2,
}
function clickHandler() {
    switch (state.current) {
        case state.getReady:
            START.play()
            state.current = state.game
            break;
        case state.game:
            FLAP.play()
            bird.flap();
            break;
        default:
            bird.speed = 0;
            bird.rotation = 0;
            pipes.position = []
            score.value = 0,
                state.current = state.getReady
            break;
    }
}
document.addEventListener("click", clickHandler)
document.addEventListener("keydown", function (e) {
    if (e.which == 32) {
        clickHandler();
    }
})

var bg = {
    sx: 0,
    sy: 0,
    w: 275,
    h: 226,
    x: 0,
    y: cvs.height - 226,
    draw: function () {
        ctx.drawImage(sprite, this.sx, this.sy, this.w, this.h, this.x, this.y, this.w, this.h)
        ctx.drawImage(sprite, this.sx, this.sy, this.w, this.h, this.x + this.w, this.y, this.w, this.h)

    }
}

var fg = {
    sx: 276,
    sy: 0,
    w: 224,
    h: 114,
    x: 0,
    dx: 2,
    y: cvs.height - 112,
    draw: function () {
        ctx.drawImage(sprite, this.sx, this.sy, this.w, this.h, this.x, this.y, this.w, this.h)
        ctx.drawImage(sprite, this.sx, this.sy, this.w, this.h, this.x + this.w, this.y, this.w, this.h)

    },
    update: function () {
        if (state.current == state.game) {
            this.x = (this.x - this.dx) % (this.w / 2);

        }
    }
}
var pipes = {
    top: {
        sx: 553,
        sy: 0,
    },
    bottom: {
        sx: 502,
        sy: 0,
    },
    w: 53,
    h: 400,
    dx: 2,
    gap: 80,
    position: [],
    maxYPos: -150,
    draw: function () {
        for (let i = 0; i < this.position.length; i++) {
            let p = this.position[i]

            let topYpos = p.y;
            let bottomYpos = p.y + this.h + this.gap;
            ctx.drawImage(sprite, this.top.sx, this.top.sy, this.w, this.h, p.x, topYpos, this.w, this.h)
            ctx.drawImage(sprite, this.bottom.sx, this.bottom.sy, this.w, this.h, p.x, bottomYpos, this.w, this.h)




        }

    },
    update: function () {
        if (state.current != state.game) return
        if (frames % 100 == 0) {
            this.position.push({
                x: cvs.width,
                y: this.maxYPos * (Math.random() + 1)

            })
        }
        for (let i = 0; i < this.position.length; i++) {
            let p = this.position[i]
            p.x -= this.dx
            let bottomPipesPos = p.y + this.h + this.gap;
            if (bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + this.w && bird.y + bird.radius > p.y
                && bird.y - bird.radius < p.y + this.h) {
                HIT.play()
                state.current = state.over;
            }
            if (bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + this.w && bird.y + bird.radius > bottomPipesPos
                && bird.y - bird.radius < bottomPipesPos + this.h) {
                HIT.play()
                state.current = state.over;
            }

            if (p.x + this.w <= 0) {
                this.position.shift()
                score.value += 1;
                SCORE.play()
                score.best = Math.max(score.value, score.best)
                localStorage.setItem("best", score.best)
            }
        }



    }

}



var bird = {
    animation: [
        { sx: 276, sy: 112 },
        { sx: 276, sy: 139 },
        { sx: 276, sy: 164 },
        { sx: 276, sy: 139 }

    ],
    w: 34,
    h: 26,
    x: 50,
    y: 150,
    speed: 0,
    gravity: 0.25,
    animationIndex: 0,
    rotation: 0,
    jump: 4.6,
    radius: 12,


    draw: function () {
        let bird = this.animation[this.animationIndex]
        ctx.save()
        ctx.translate(this.x, this.y)
        ctx.rotate(this.rotation);
        ctx.drawImage(sprite, bird.sx, bird.sy, this.w, this.h, - this.w / 2, - this.h / 2, this.w, this.h)
        ctx.restore();
    },
    update: function () {
        let period = state.current == state.getReady ? 10 : 5;
        this.animationIndex += frames % period == 0 ? 1 : 0;
        this.animationIndex = this.animationIndex % this.animation.length
        if (state.current == state.getReady) {
            this.y = 150;
        } else {
            this.speed += this.gravity;
            this.y += this.speed;
            if (this.speed < this.jump) {
                this.rotation = -25 * DEGREE

            } else {
                this.rotation = 90 * DEGREE
            }
        }
        if (this.y + this.h / 2 >= cvs.height - fg.h) {
            this.y = cvs.height - fg.h - this.h / 2;
            this.animationIndex = 1;

            if (state.current == state.game) {
                DIE.play();
                state.current = state.over;
            }
        }
    },

    flap: function () {
        this.speed = -this.jump

    }
}
var score = {
    best: parseInt(localStorage.getItem("best")) || 0,
    best: 0,
    value: 0,
    drw: function () {
        ctx.fillStyle = "#FFF"
        ctx.strokeStyle = "#000"
        if (state.current == state.game) {
            ctx.lineWidth = 2;
            ctx.font = "35px IMPACT";

            ctx.fillText(this.value, cvs.width / 2, 50)
            ctx.strokeText(this.value, cvs.width / 2, 50)

        } else if (state.current == state.over) {
            ctx.lineWidth = 2;
            ctx.font = "25px IMPACT";

            ctx.fillText(this.value, 225, 105)
            ctx.strokeText(this.value, 225, 105)

            ctx.fillText(this.best, 225, 150)
            ctx.strokeText(this.best, 225, 150)

        }
    }
}

var getReady = {
    sx: 0,
    sy: 228,
    w: 173,
    h: 152,
    x: cvs.width / 2 - 173 / 2,
    y: 80,
    draw: function () {
        if (state.current == state.getReady) {
            ctx.drawImage(sprite, this.sx, this.sy, this.w, this.h, this.x, this.y, this.w, this.h)


        }

    }
}

var gemeOver = {
    sx: 175,
    sy: 228,
    w: 225,
    h: 202,
    x: cvs.width / 2 - 225 / 2,
    y: 9,
    draw: function () {
        if (state.current == state.over) {
            ctx.drawImage(sprite, this.sx, this.sy, this.w, this.h, this.x, this.y, this.w, this.h)


        }


    }
}

function update() {
    bird.update()
    fg.update()
    pipes.update()

}
function draw() {
    ctx.fillStyle = "#70c5ce"
    ctx.fillRect(0, 0, cvs.width, cvs.height)
    bg.draw()
    pipes.draw()
    fg.draw()
    bird.draw()
    getReady.draw()
    gemeOver.draw()
    score.drw()
    
    

}

function animate() {
    update()
    draw()
    frames += 1
    requestAnimationFrame(animate)
}
animate()