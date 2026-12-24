// Initialize app
let isMobile = !!$.mobile;
let azan_on = false;
let blink_on = false;
let jsonString;
let city = "colombo";
let hijriOffset = 0;
let otherAudio;
let fajrAudio;

// UpperCase First char
function upperCaseFirst(word) { return word.charAt(0).toUpperCase()+word.slice(1); }

const supports_audio = !!document.createElement('audio').canPlayType;

function supports_local_storage() {
    try {
        return 'localStorage' in window && window['localStorage'] !== null;
    } catch(e){
        return false;
    }
}
if(supports_audio){
    if(supports_local_storage()) {
        if(!localStorage.volume) localStorage.volume = "0.5";
        if(!localStorage.play) localStorage.play = "true";
        if(!localStorage.blink) localStorage.blink = "false";
        if(!localStorage.city) localStorage.city = "colombo";
        if(!localStorage.hijri) localStorage.hijri = "0";
        azan_on = localStorage.play==="true";
        blink_on = localStorage.blink==="true";
        city = localStorage.city;
        hijriOffset = localStorage.hijri;
    }

	otherAudio = new Audio();
	fajrAudio = new Audio();

	if (isMobile) { // workaround for android user gesture restriction
		function mediaPlaybackRequiresUserGesture() {
		  	// test if play() is ignored when not called from an input event handler
				const audio = document.createElement('audio');
				void audio.play();
		  	return audio.paused;
		}

		if (mediaPlaybackRequiresUserGesture()) {
		  	$(document).on('keydown', removeBehaviorsRestrictions);
		  	$(document).on('mousedown', removeBehaviorsRestrictions);
		  	$(document).on('touchstart', removeBehaviorsRestrictions);
		} else {
		  	setSource();
		}

		function removeBehaviorsRestrictions() {
		  	otherAudio.load();
				fajrAudio.load();
		  	$(document).off('keydown', removeBehaviorsRestrictions);
		  	$(document).off('mousedown', removeBehaviorsRestrictions);
		  	$(document).off('touchstart', removeBehaviorsRestrictions);
		  	setTimeout(setSource, 1000);
		}

		function setSource() {
            if(supports_local_storage()) {
                otherAudio.src = '../sound/azan.mp3';
								otherAudio.volume = localStorage.volume;
								otherAudio.preload="none";

                fajrAudio.src = '../sound/fajr_azan.mp3';
								fajrAudio.volume = localStorage.volume;
								fajrAudio.preload="none";
            }
		}
	} else {
        if(supports_local_storage()) {
            otherAudio.src = 'sound/azan.mp3';
						otherAudio.volume = localStorage.volume;
						otherAudio.preload="none";

            fajrAudio.src = 'sound/fajr_azan.mp3';
						fajrAudio.volume = localStorage.volume;
						fajrAudio.preload="none";
        }
	}
}

// Error Handling
window.onerror = function(errorMsg, url, lineNumber) {
    console.log("Error caught: "+errorMsg+"\n in "+url+"\n at lineNumber "+lineNumber);
    return false;
}

// Load JSON
$.ajaxSetup({ async: false });
$.getJSON(isMobile?"../docs/"+city+".json":"docs/"+city+".json", function (result) {
	jsonString = result;
});
$.ajaxSetup({ async: true });
