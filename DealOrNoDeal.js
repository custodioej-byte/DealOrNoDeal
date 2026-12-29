//create an array that contains the values
var moneyValues = [
	1,2,3,4,5,10,20,30,35,40,45,50,
	70,85,100,200,300,400,500,600,700,800,900,1000
];
//all elements
var boxes = document.querySelectorAll(".box");
var boxNr = document.querySelectorAll(".boxNr");
var boxValue = document.querySelectorAll(".boxValue");
var moneyShow = document.querySelectorAll(".moneyShow");
var bigMoneys = document.getElementById("bigMoneys");
var bank = document.getElementById("bank");
var yesDeal = document.getElementById("yesDeal");
var noDeal = document.getElementById("noDeal")
var bankOffer = document.querySelector(".bankOffer");
var prevOffers = document.getElementById("prevOffers");
var finished = document.getElementById("finished");
var chosenBox = 0;
var previousOffers = [];
var openedBoxes = 0;
var currentOffer = 0;
var briefcasesToOffer = document.getElementById("briefcasesToOffer");
var offerWaitStatus = document.getElementById("offerWaitStatus");
var boxContainer = document.getElementById("boxContainer");
var waitingForOffer = false;
var offerRounds = [5, 10, 14, 17, 19, 21, 22];
var winnings = document.getElementById("winnings");
var lastDeal = document.getElementById("lastDeal");	
var keepBox = document.getElementById("keepBox");
var changeBox = document.getElementById("changeBox");
var winningBox = 0;
var chooseBox = document.getElementById("chooseBox");
var chooseBoxButton =  document.querySelectorAll(".chooseBoxButton");
var tutorial = document.getElementById("tutorial");
var seeTutorialButton = document.getElementById("seeTutorialButton");
var enableSoundButton = document.getElementById("enableSoundButton");
var loadingSound = new Audio("audio/loading.mp3");
var playingSound = new Audio("audio/playing.mp3");
var goodSound = new Audio("audio/good.mp3");
var badSound = new Audio("audio/bad.mp3");
var averageSound = new Audio("audio/avg.mp3");
var thousandSound = new Audio("audio/1000.mp3");
var bankerSound = new Audio("audio/banker.mp3");
var currentSound;

function formatMoney(amount){
	return "\u20B1" + amount;
}

function readMoney(element){
	return Number(element.textContent.replace("\u20B1", ""));
}

function playConcurrentSound(sound){
	sound.currentTime = 0;
	sound.play().catch(function(error){
		console.warn("Could not play sound:", error);
	});
}

function playSound(sound, loop, onEnded){
	if(currentSound && currentSound !== sound){
		currentSound.pause();
		if(currentSound !== playingSound){
			currentSound.currentTime = 0;
		}
	}
	currentSound = sound;
	sound.loop = loop;
	if(sound !== playingSound){
		sound.currentTime = 0;
	}
	sound.onended = onEnded || null;
	sound.play().then(function(){
		enableSoundButton.style.display = "none";
	}).catch(function(error){
		console.warn("Could not play sound:", error);
		if(sound === loadingSound){
			enableSoundButton.style.display = "inline-block";
		}
	});
}

function stopSound(){
	if(currentSound){
		currentSound.pause();
		currentSound.currentTime = 0;
		currentSound = null;
	}
}

playSound(loadingSound, true);
enableSoundButton.addEventListener("click", function(){
	playSound(loadingSound, true);
});

//option to see tutorial
seeTutorialButton.addEventListener("click", function(){
	tutorial.style.display = "block";
})
//close tutorial
tutorialButton.addEventListener("click", function(){
	tutorial.style.display = "none";
})
//choosing a box
function chooseBox(){
	chooseBox.style.display = "block";
	for(var i = 0; i < chooseBoxButton.length; i++){
		chooseBoxButton[i].addEventListener("click", function(){
			chosenBox = this.textContent;
			chooseBox.style.display = "none"; 
			addValuesNStuff();
		})
	}
}
//money displays style
var fr = 0;
var fg = 30;
var fb = 79;
var sr = 200;
var sg = 15;
var sb = 0;
for(var i = 0; i < moneyShow.length; i++){
	var moneyDisplay = formatMoney(moneyValues[i]);
	moneyShow[i].textContent = moneyDisplay;
	if(i < moneyShow.length/2){
		moneyShow[i].classList.add("rounded1");
		moneyShow[i].style.backgroundColor = "rgb(" + fr +", " + fg + ", " + fb + ")";
		fb += 8;
		fg += 5;
	} else {
		moneyShow[i].classList.add("rounded2");
		moneyShow[i].style.backgroundColor = "rgb(" + sr +", " + sg + ", " + sb + ")";
		sr -= 12;
		sg -= 1;
	}
}
//shuffle values
var shuffledValues = shuffleArray(moneyValues);
//choose a box
chooseBox.style.display = "block";
for(var i = 0; i < chooseBoxButton.length; i++){
		chooseBoxButton[i].addEventListener("click", function(){
			chosenBox = this.textContent;
			hide(chooseBox);
			playSound(playingSound, true);
			addValuesNStuff();
		})
	}
//main game logic
function addValuesNStuff(){
	for(var i = 0; i < boxes.length; i++){
		//assign values to boxes and hide them
		boxValue[i].textContent = formatMoney(shuffledValues[i]);
		boxValue[i].classList.add("hideValue");
		//open box
		(function(j){
			if(chosenBox !== boxNr[j].textContent){
				//opening boxes logic
				boxes[j].addEventListener("click", function(){
					if(waitingForOffer || this.classList.contains("openedBox")){
						return;
					}
					boxValue[j].classList.remove("hideValue"); 
 					boxValue[j].classList.add("showValue");
 					boxNr[j].classList.add("hideValue");
					this.classList.add("openedBox");
					openedBoxes++;
					updateBriefcasesToOffer();
					var openedAmount = readMoney(boxValue[j]);
					//remove opened boxes amounts from the array
					for(var i = 0; i < shuffledValues.length; i++){
						if(shuffledValues[i] === openedAmount){
							shuffledValues.splice([i], 1);
						}
					}
					var remainingAverage = shuffledValues.reduce(function(sum, amount){
						return sum + amount;
					}, 0) / shuffledValues.length;
					//remove opened boxes amounts from display
					for(var i = 0; i < moneyShow.length; i++){
						if(readMoney(moneyShow[i]) === openedAmount){
							if(i < moneyShow.length/2){
								moneyShow[i].classList.add("hideValueLeft");
								} else {
								moneyShow[i].classList.add("hideValueRight");
							}
						}
					}
					//show bank offer
					var finalOfferIsDue = openedBoxes === offerRounds[offerRounds.length - 1];
					var offerIsDue = !finalOfferIsDue && offerRounds.indexOf(openedBoxes) !== -1;
					var offerAmount = 0;
					if(offerIsDue){
						offerAmount = calcOffer();
						currentOffer = offerAmount;
					}
					//if two boxes remain, prompt user to pick one of the boxes
					if(offerIsDue || finalOfferIsDue){
						waitingForOffer = true;
						boxContainer.style.pointerEvents = "none";
						offerWaitStatus.textContent = finalOfferIsDue ? "Final offer incoming..." : "Offer incoming...";
					}
					if(finalOfferIsDue){
						document.getElementById('lastoffer').innerText = formatMoney(calcOffer());
						document.getElementById('youwin').innerText = 'Your briefcase is!';
						winnings.textContent = formatMoney(winningBox);
					}
					var caseSound = averageSound;
					if(openedAmount < remainingAverage * 0.75){
						caseSound = goodSound;
					} else if(openedAmount > remainingAverage * 1.25){
						caseSound = badSound;
					}
					if(openedAmount === 1000){
						playConcurrentSound(thousandSound);
					}
					playSound(caseSound, false, function(){
						if(offerIsDue){
							show(bank);
							animateValue(bankOffer, 0, offerAmount, 1000);
							offerWaitStatus.textContent = "Choose Deal or No Deal.";
							playSound(bankerSound, false, function(){
								playSound(playingSound, true);
							});
						} else if(finalOfferIsDue){
							show(lastDeal);
							offerWaitStatus.textContent = "Choose a final option before continuing.";
							playSound(bankerSound, false, function(){
								playSound(playingSound, true);
							});
						} else {
							playSound(playingSound, true);
						}
					});
				});
			} else {
				boxes[j].classList.add("chosenBox");
				winningBox = readMoney(boxValue[j]);
				console.log("what");
			}
		})(i);	
	}
}
//bank offer logic
noDeal.addEventListener("click", function(){
	bank.style.display = "none";
	waitingForOffer = false;
	boxContainer.style.pointerEvents = "";
	offerWaitStatus.textContent = "";
	previousOffers.push(currentOffer);
	prevOffers.textContent = "Previous Offers: " + previousOffers.map(formatMoney).join(", ");
	document.getElementById('offerslist').innerText = previousOffers.map(formatMoney).join(", ");
	playSound(playingSound, true);
});
yesDeal.addEventListener("click", function(){
	bank.style.display = "none";
	winnings.textContent = formatMoney(winningBox);//bankOffer.textContent;
	finish();
});
//keeping or changing box logic
keepBox.addEventListener("click", function(){
	lastDeal.style.display = "none";
	finish();
});

changeBox.addEventListener("click", function(){
	lastDeal.style.display = "none";
	for(var i = 0; i < shuffledValues.length; i++){
		if(shuffledValues[i] !== winningBox)
			winnings.textContent = formatMoney(winningBox);//"" + shuffledValues[i];
	}
	finish();
})
//bank offer logic function
function calcOffer(){
	var valuesSum = shuffledValues.reduce(function(a, b) { return a + b; }, 0);
	var average = valuesSum / shuffledValues.length;
	var calculatedOffer = average * 0.9;
	var lowestAmount = Math.min.apply(null, shuffledValues);
	if(calculatedOffer < lowestAmount){
		calculatedOffer = lowestAmount;
	}
	var precision = calculatedOffer < 10 ? 2 : 1;
	var offerUnits = Math.round(calculatedOffer * precision);
	var offerIsUsed = true;
	while(offerIsUsed){
		var offer = offerUnits / precision;
		offerIsUsed = shuffledValues.some(function(amount){
			return amount === offer;
		}) || previousOffers.some(function(previousOffer){
			return Number(previousOffer) === offer;
		});
		if(offerIsUsed){
			offerUnits++;
		}
	}
	return offerUnits / precision;
}
function show(div){
	div.style.display = "block";
}

function hide(div){
	div.style.display = "none"
}

function finish(){
	stopSound();
	finished.style.display = "block";
}

function updateBriefcasesToOffer(){
	if(openedBoxes >= 22){
		briefcasesToOffer.textContent = "Final offer";
		return;
	}
	var nextOffer = 22;
	for(var i = 0; i < offerRounds.length; i++){
		if(openedBoxes < offerRounds[i]){
			nextOffer = offerRounds[i];
			break;
		}
	}
	var count = nextOffer - openedBoxes;
	briefcasesToOffer.textContent = "Next offer in " + count + (count === 1 ? " briefcase" : " briefcases");
}
//shuffling the array
function shuffleArray(array){
    for (var i = array.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var temp = array[i];
        array[i] = array[j];
        array[j] = temp;
    }
    return array;
}

//FUNCTION FROM STACK OVERFLOW. CREDITS: jfriend00 on Stack Overflow!
function animateValue(id, start, end, duration) {    
    var obj = id;
    var range = end - start;
    var minTimer = 50;
    var stepTime = Math.abs(Math.floor(duration / range));
    
    stepTime = Math.max(stepTime, minTimer);

    var startTime = new Date().getTime();
    var endTime = startTime + duration;
    var timer;
  
    function run() {
        var now = new Date().getTime();
        var remaining = Math.max((endTime - now) / duration, 0);
        var value = Math.round((end - (remaining * range)) * 100) / 100;
        obj.textContent = formatMoney(value);
        if (value == end) {
            clearInterval(timer);
        }
    }    
    timer = setInterval(run, stepTime);
    run();
}