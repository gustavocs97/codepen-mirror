var demo = document.getElementById("demo");
var $controls = $("#controls");
var colorArray = ["#46a4cc", "#94c356", "#eae047", "#a63e4b", "#e3aa59", "#a63ba0", "#a2a2a2", "#4c42d1", "#cf5b21"];
var $swatches = $("#swatches rect");
var speed = 1;
var tl = new TimelineMax({repeat:-1});
var ease = Linear.easeNone;
var ease2 = Power2.easeInOut;
var highlight = "#3fa9f5";

// get path data for all six pieces using MorphSVG plugin
var handPath1 = MorphSVGPlugin.pathDataToBezier("#hPipe", {align: "#hand"});
var handPath2 = MorphSVGPlugin.pathDataToBezier("#hBody", {align: "#hand"});
var handPath3 = MorphSVGPlugin.pathDataToBezier("#mainPath", {align: "#hand"});
var handPath4 = MorphSVGPlugin.pathDataToBezier("#tCross", {align: "#hand"});
var handPath5 = MorphSVGPlugin.pathDataToBezier("#isPath", {align: "#hand"});
var handPath6 = MorphSVGPlugin.pathDataToBezier("#easyPath", {align: "#hand"});

// basic alignment and initial color settings
TweenMax.set([$controls, demo], {transformOrigin:"center", xPercent:-50, autoAlpha:1});
TweenMax.set("#hand", { yPercent:-100, transformOrigin:"center"});
TweenMax.set("#handSlider", { x:26});
TweenMax.set(".theWords path", {stroke:colorArray[0], drawSVG:0});
TweenMax.set("#speedControl", {transformOrigin:"center center"});
TweenMax.set(".theWords ellipse", {autoAlpha:0, fill:colorArray[0]});
TweenMax.set("#groupSizer", {autoAlpha:0});

// fill color swatches from array
$swatches.each(function(i) {
	TweenMax.set(this, {fill:colorArray[i]}) 
});

// toggle control timelines
var iconTl = new TimelineMax({reversed: true, paused:true});

iconTl.to("#handSlider", 0.35, {x:0});
iconTl.to("#hand", 0.35, {autoAlpha:0},0);
iconTl.to(".off", 0.35, {opacity:1, fill:highlight}, 0);
iconTl.to(".on", 0.35, {opacity:0.35, fill:"#fff"}, 0);

var themeTl = new TimelineMax({reversed: true, paused:true});

themeTl.to("#themeSlider", 0.4, {x:26});
themeTl.to("#bg", 0.4, {fill:"#fff"}, 0);
themeTl.to(".light", 0.4, {opacity:1, fill:highlight}, 0);
themeTl.to(".dark", 0.4, {opacity:0.35, fill:"#fff"}, 0);

// button listeners
document.getElementById("playButton").addEventListener("click", playTimeline);
document.getElementById("pauseButton").addEventListener("click", pauseTimeline);
document.getElementById("handControl").addEventListener("click", function() {
	toggle(iconTl)
});
document.getElementById("themeControl").addEventListener("click", function() {
	toggle(themeTl)
});

// create the tween speed draggable
Draggable.create("#speedControl", {
	type:"rotation",
	bounds: {
		minRotation:-136,
		maxRotation: 136
	},
	onDrag: speedUpdate
		
		});  // end draggable create

// adjust the animation timeScale()
function speedUpdate() {
	var r = this.rotation;
	if (r < 0) {
		speed = 1+(r/150);
	} else {
		speed = (r/25)+1;
	} 
	tl.timeScale(speed.toFixed(2));
}

// timeline play/pause controls
function playTimeline() {
	if (tl.paused() ) {
		tl.play();
		TweenMax.to(tl, 0.75, {timeScale:speed});
		TweenMax.to(".play", 0.4, {fill:highlight, opacity:1});
		TweenMax.to(".pause", 0.4, {fill:"#fff", opacity:0.35});
	}
}

function pauseTimeline() {
	if (!tl.paused() ) {
		TweenMax.to(tl, 0.75, {
		timeScale:0, 
		onComplete: function() {
			tl.pause();
			}
		});
		TweenMax.to(".pause", 0.4, {fill:highlight, opacity:1});
		TweenMax.to(".play", 0.4, {fill:"#fff", opacity:0.35});
	}
}


// function for the toggle switch timelines
function toggle(t) {
	t.reversed() ? t.play() : t.reverse();
	
}


//change the  color of the stroke and dots
$swatches.click(function() {
	var newColor = colorArray[ $(this).index() ];
	TweenMax.to( ".theWords path", 1, { stroke:newColor });
	TweenMax.to( ".theWords ellipse", 1, { fill:newColor });
})	

// main timeline creation
tl.to("#hPipe", 0.35, {drawSVG:true, ease:ease});
tl.to("#hand", 0.35, { bezier:{values:handPath1, type:"cubic"}, ease:ease }, 0);
// move to second part of h
tl.to("#hand", 0.25, { x:364.08, y:140.94, ease:ease2 });
// start main h body
tl.add("path2");
tl.to("#hBody", 0.75, {drawSVG:true, ease:ease}, "path2");
tl.to("#hand", 0.75, { bezier:{values:handPath2, type:"cubic"}, ease:ease }, "path2");
//move to main path of 'andwriting'
tl.to("#hand", 0.25, { x:430.67, y:293.63, ease:ease2 });
// start rest of first word
tl.add("path3");
tl.to("#mainPath", 5, {drawSVG:true, ease:ease}, "path3");
tl.to("#hand", 5, { bezier:{values:handPath3, type:"cubic"}, ease:ease }, "path3");
// move to first dot over i
tl.to("#hand", 0.5, { x:926, y:271.97, ease:ease2 });
tl.to("#dot2", 0.15, {autoAlpha:1});
// move to horizontal cross on t
tl.to("#hand", 0.3, { x:936.82, y:232.3, ease:ease2 });
// start cross of t
tl.add("path4");
tl.to("#tCross", 0.25, {drawSVG:true, ease:ease}, "path4");
tl.to("#hand", 0.25, { bezier:{values:handPath4, type:"cubic"}, ease:ease }, "path4");
// move to second i dot
tl.to("#hand", 0.1, { x:1056.39, y:271.97, ease:ease2 });
tl.to("#dot1", 0.15, {autoAlpha:1});
// mpve to beginning of 'is'
tl.to("#hand", 0.4, { x:474.84, y:432, ease:ease2 });
// start is path
tl.add("path5");
tl.to("#isPath", 0.75, {drawSVG:true, ease:ease}, "path5");
tl.to("#hand", 0.75, { bezier:{values:handPath5, type:"cubic"}, ease:ease }, "path5");
// move to dot of the i in 'is'
tl.to("#hand", 0.25, { x:475.71, y:406.97, ease:ease2 });
tl.to("#dot3", 0.15, {autoAlpha:1});
// move to beginning of 'easy'
tl.to("#hand", 0.25, { x:706, y:468.5, ease:ease2 });
// start 'easy' path
tl.add("path6");
tl.to("#easyPath", 2, {drawSVG:true, ease:ease}, "path6");
tl.to("#hand", 2, { bezier:{values:handPath6, type:"cubic"}, ease:ease }, "path6");
// move to period at end of sentence
tl.to("#hand", 0.25, { x:1022.7, y:488.51, ease:ease2 });
tl.to("#dot4", 0.15, {autoAlpha:1});
// move hand out of the way
tl.to("#hand", 0.75, { x:1300, y:675, ease:ease2 });
// move to beginning and fade out text for a seamless loop
tl.add("ending", "+=1");
tl.to("#hand", 1, { x:236.07, y:153.69, ease:ease2 }, "ending");
tl.to(".theWords path, .theWords ellipse", 0.75, {autoAlpha:0}, "ending");


// resize and center SVG demo and controls
function sizeAll() {
	var h = window.innerHeight;
	var	w = window.innerWidth;
	
	if ( w > (h-250)*2) {
		TweenMax.set(demo, {height:h-240, width:(h-250)*2});
		TweenMax.set($controls, {y:h-240});	
	}	else {
		TweenMax.set(demo, {y:0, width:w-10, height:w/2});
		TweenMax.set($controls, {y:w/2+10});	
	}
}


$(window).resize(sizeAll);
sizeAll();
