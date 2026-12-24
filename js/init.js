// Initialize app
let desktopweb = false;
let mobileweb = !!$.mobile;
let blink_on = false;
let jsonstr;
let city = "colombo";
let hijrioffset = 0;

if(typeof $.fn.popover == "function") desktopweb = true; // if desktopweb

// UpperCase First char
function ucfirst(word) { return word.charAt(0).toUpperCase()+word.slice(1); }

var supports_audio = !!document.createElement('audio').canPlayType;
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
        var azan_on = localStorage.play=="true";
        blink_on = localStorage.blink=="true";
        city = localStorage.city;
        hijrioffset = localStorage.hijri;
    }

	var otheraudio = new Audio();
	var fajraudio = new Audio();

	if (mobileweb) { // workaround for android user gesture restriction
		function mediaPlaybackRequiresUserGesture() {
		  	// test if play() is ignored when not called from an input event handler
		  	var audio = document.createElement('audio');
		  	audio.play();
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
		  	otheraudio.load();
				fajraudio.load();
		  	$(document).off('keydown', removeBehaviorsRestrictions);
		  	$(document).off('mousedown', removeBehaviorsRestrictions);
		  	$(document).off('touchstart', removeBehaviorsRestrictions);
		  	setTimeout(setSource, 1000);
		}

		function setSource() {
            if(supports_local_storage()) {
                otheraudio.src = '../sound/azan.mp3';
								otheraudio.volume = localStorage.volume;
								otheraudio.preload="none";

                fajraudio.src = '../sound/fajr_azan.mp3';
								fajraudio.volume = localStorage.volume;
								fajraudio.preload="none";
            }
		}
	} else {
        if(supports_local_storage()) {
            otheraudio.src = 'sound/azan.mp3';
						otheraudio.volume = localStorage.volume;
						otheraudio.preload="none";

            fajraudio.src = 'sound/fajr_azan.mp3';
						fajraudio.volume = localStorage.volume;
						fajraudio.preload="none";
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
$.getJSON(mobileweb?"../docs/"+city+".json":"docs/"+city+".json", function (result,status,xhr) {
	jsonstr = result;
});
$.ajaxSetup({ async: true });
