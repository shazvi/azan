/*LINKS:
[Convert excel to json and more]http://shancarter.github.io/mr-data-converter/
[tweet at azan time]http://blog.joeandrieu.com/2012/01/30/the-worlds-simplest-autotweeter-in-node-js/
Adding new locations manually:- add json file to docs folder, insert option in index.html select dropdown(desktop & mobi).

TODO: remove progress bar and all its related code (this was always pointless)
todo: remove mobile page, make main page mobile responsive
todo: rewrite app in react (optionally rewrite in ts)
*/
// Handle Azan Options on load
if(supports_audio){
	if(isMobile){
		$(document).ready(function() {
			$('#flip-1').val(azan_on+'').slider("refresh"); // mobile azan toggle
			if (supports_local_storage()) $("#volume").val(Math.round(localStorage.volume*100)).slider("refresh"); // mobile azan volume
		});
	}else{
        if(supports_local_storage) {
            $("#volbox").val(Math.round(localStorage.volume*100)); // desktop azan volume
            $("#volume").val(Math.round(localStorage.volume*100));
        }

		if(azan_on) $("#azantoggle").children().eq(1).addClass("active"); // desktop azan toggle
		else $("#azantoggle").children().eq(0).addClass("active");

		if(blink_on) $("#blinkbtns").children().eq(1).addClass("active"); // desktop blink toggle
		else $("#blinkbtns").children().eq(0).addClass("active");

		$('.hijriopts').eq(hijriOffset+2).attr('selected', true); // desktop hijri options
	}
}else{
	$("#azanoptions").hide(); // hide mobile azan options
	$("#optionlink").parent().hide().prev().hide(); // disable desktop azan options
}

$("#selectloc option").filter(function(){return this.value===city;}).attr("selected", true); // set current city
$("#loggedcity").html("<strong>"+upperCaseFirst(city)+"</strong> times");

// Print current time, updates every second
let now;
let blinkID = null;
let notIndexPage = false;
const tomorrow = new Date();
tomorrow.setHours(0);
tomorrow.setDate(tomorrow.getDate()+1);
setInterval(printTime,1000);

function printTime() {
	now = new Date();
	now.setTime( now.getTime() + (now.getTimezoneOffset()*60*1000) + jsonString["offset"] ); // Local time
	//now.setHours(now.getHours()+3);
	//now.setMinutes(now.getMinutes()+20);
	if(!isMobile){
		$("#time").html(now.toLocaleTimeString());
		$("#date").html(now.toDateString());
	}
}

$(document).ready(function() {
	table();
	$(".copyrt-yr").text(new Date().getFullYear());
});
$("#content").html($('#index-tpl').html());
printTime();

////////////////  Create table of prayer times (last 2 days, today, next 2 days)  /////////////////
function table(navigated) {
	const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
	var next = document.getElementById("next");
	var title = document.getElementById("title");
	var done = false;
	var azantext;
	var custdate = new Date();
	custdate.setDate(custdate.getDate()-2);

	// Repeat every minute
	if(!navigated) setTimeout(table, (60000 - now % 60000));

	// Reset classes on each repeat
	if(isMobile) $("#2 li, #3 li:eq(0)").removeClass("ui-btn-up-f").addClass("ui-btn-up-e");
	else $("td").removeClass("redcell");

	// For 5 days
	let currentDayPrayerTimes;
	for (let j = 0; j < 5; j++) {
		if (isMobile) {
			document.getElementById(j).children[0].children[0].children[0].children[0].innerHTML = custdate.getDate() + " " + monthNames[custdate.getMonth()];
		} else {
			$("#" + j).children().first().html(custdate.getDate() + " " + monthNames[custdate.getMonth()]);
		}
		currentDayPrayerTimes = jsonString[custdate.getMonth()][custdate.getDate()];
		var i = isMobile ? 0 : 1;

		// Loop through current day's prayer times
		for (const index in currentDayPrayerTimes) {
			if (isMobile) document.getElementById(j).children[1].children[0].children[i].innerHTML = upperCaseFirst(index) + " - " + hr12(currentDayPrayerTimes[index]);
			else $("#" + j + " :eq(" + i + ")").html(hr12(currentDayPrayerTimes[index]));

			// Notify next prayer
			if (j === 2 && !done) {
				var prayerTime = new Date(); // Time of next prayer
				prayerTime.setHours(currentDayPrayerTimes[index].split(":")[0]);
				prayerTime.setMinutes(currentDayPrayerTimes[index].split(":")[1]);
				var audio = isMobile ? ((i === 0) ? fajrAudio : otherAudio) : ((i === 1) ? fajrAudio : otherAudio);
				var diff;

				if (isMobile) ////////////////////////////   MOBILE   /////////////////////////////
				{
					if (prayerTime > now) { // if prayer time is after now()
						$("#" + j + " li:eq(" + i + ")").removeClass("ui-btn-up-e").addClass("ui-btn-up-f");
						diff = (prayerTime - now) / 1000; // Difference in seconds

						if (diff >= 60) { // if difference is 1 minute or more
							azantext = ["Coming Up:", upperCaseFirst(index) + " is at " + hr12(currentDayPrayerTimes[index]), " (" + timeremain(diff) + " from now)."];
							for (var k = 0; k < azantext.length; k++) {
								next.children[k].innerHTML = azantext[k];
							}
							title.innerHTML = "Azan: " + azantext[1] + azantext[2];
							if (supports_audio && azan_on && i !== 1 && Math.round(diff / 60) === 1) { // prep azan
								if (audio.readyState !== 4) audio.load();
								else audio.currentTime = 0;
							}
							// If prayer is within next 20 minutes
							if (diff < 1200) {
								$("#next").addClass("redshade");
							}
						} else { // if difference is less than 1 minute
							azantext = ["", "It's time for " + upperCaseFirst(index) + " prayer.", "Click here to stop Azan"];
							for (var k = 0; k < azantext.length; k++) {
								next.children[k].innerHTML = azantext[k];
							}
							title.innerHTML = "Azan: " + azantext[1];
							// Play Azan audio
							if (supports_audio && azan_on && i != 1 && audio.paused) audio.play();
							$("#next").removeClass("redshade");
						}
						done = true;

						// between Isha and 12:00(ie. nextprayer is tomorrow's Subah)
					} else if (i == 5) {
						$("#3 li:eq(0)").removeClass("ui-btn-up-e").addClass("ui-btn-up-f");
						custdate.setDate(custdate.getDate() + 1);
						var nexsubah = jsonString[custdate.getMonth()][custdate.getDate()]["subah"];
						prayerTime.setDate(prayerTime.getDate() + 1);
						prayerTime.setHours(nexsubah.split(":")[0]);
						prayerTime.setMinutes(nexsubah.split(":")[1]);

						diff = (prayerTime - now) / 1000; // tomorrow's subah minus now(), in seconds
						azantext = ["Coming Up:", "Subah is at " + hr12(nexsubah) + " tomorrow.", " (" + timeremain(diff) + " from now)."];
						for (var k = 0; k < azantext.length; k++) {
							next.children[k].innerHTML = azantext[k];
						}
						title.innerHTML = "Azan: " + azantext[1] + azantext[2];

						custdate.setDate(custdate.getDate() - 1);
						done = true;
					}
				} else //////////////////////////   DESKTOP   //////////////////////////////////
				{
					var hijri_date = new Date();
					if (i >= 5) { // if after maghrib
						hijri_date.setDate(hijri_date.getDate() + 1);
					}

					if (prayerTime > now) { // if prayer time is after now()
						$("#" + j + " :eq(" + i + ")").addClass("redcell");
						diff = (prayerTime - now) / 1000; // Difference in seconds
						if (diff >= 60) { // if difference is 1 minute or more
							azantext = upperCaseFirst(index) + " is at " + hr12(currentDayPrayerTimes[index]) + "\n(" + timeremain(diff) + " from now).";
							$("#next").html("Coming up: " + azantext.replace("\n", " "));
							$("#title").html("Azan: " + azantext.replace("\n", " "));

							if (Math.round(diff / 60) == 1 && supports_audio && azan_on && i != 2) { // prep azan
								if (audio.readyState != 4) audio.load();
								else audio.currentTime = 0;
							}

							// If prayer is in 20 minutes
							if (diff < 1200 && blinkID === null) {
								$("#next").addClass("blink");
								$("#bar").parent().addClass("progress-danger");
								if (blink_on) startblink();
							}

						} else { // if difference is less than 1 minute
							azantext = "It's time for " + upperCaseFirst(index) + " prayer.";
							$("#title,#next").html("Azan: " + azantext);
							if (supports_audio && azan_on && i != 2 && audio.paused) { // Play Azan audio
								audio.play();
							}

							clearBlink();
							$("#next").removeClass("blink");
							$("#bar").parent().removeClass("progress-danger");
						}
						if (!notIndexPage) { // Calculate Progress Bar
							var prevprayer = new Date(); // Time of previous prayer
							prevprayer.setHours(hr24(document.getElementById((i == 1) ? 1 : 2).children[(i == 1) ? 6 : i - 1].innerHTML)[0]);
							prevprayer.setMinutes(hr24(document.getElementById((i == 1) ? 1 : 2).children[(i == 1) ? 6 : i - 1].innerHTML)[1]);
							if (i == 1) prevprayer.setDate(prevprayer.getDate() - 1);
							var barsize = 100 - (Math.round((diff / ((prayerTime - prevprayer) / 1000)) * 100));
							$("#bar").width(barsize + "%");
						}
						done = true;

					} else if (i == 6) { // between Isha and 12:00(ie. nextprayer is tomorrow's Subah)
						$("#3 :eq(1)").addClass("redcell");
						prayerTime.setDate(prayerTime.getDate() + 1);
						var nexsubah = jsonString[prayerTime.getMonth()][prayerTime.getDate()]["subah"];
						prayerTime.setHours(nexsubah.split(":")[0]);
						prayerTime.setMinutes(nexsubah.split(":")[1]);

						diff = (prayerTime - now) / 1000; // tomorrow's subah minus now(), in seconds
						azantext = "Subah is at " + hr12(nexsubah) + " tomorrow" + "\n(" + timeremain(diff) + " from now).";
						$("#next").html("Coming up: " + azantext.replace("\n", " "));
						$("#title").html("Azan: " + azantext.replace("\n", " "));

						if (!notIndexPage) { // Calculate Progress Bar
							var prevprayer = new Date(); // Time of previous prayer
							prevprayer.setHours(hr24(document.getElementById(2).children[6].innerHTML)[0]);
							prevprayer.setMinutes(hr24(document.getElementById(2).children[6].innerHTML)[1]);
							var barsize = 100 - (Math.round((diff / ((prayerTime - prevprayer) / 1000)) * 100));
							$("#bar").width(barsize + "%");
						}
						done = true;
					}

					// Print Hijri Date
					if (done) $("#hijri").html(writeIslamicDate(hijriOffset, hijri_date));

				} ///////////////////////////   ENDIF   /////////////////////////////////
			}
			i++; // next prayer
		}
		custdate.setDate(custdate.getDate() + 1); //next day
	}
}
$("body").on('auxclick mousedown', function(e) {
	if( e.which === 2 ) e.preventDefault();
});

// Load main page
function indexpage() {
	$("#content").fadeOut(500, function(){
		$(this).html($('#index-tpl').html());
		$('li.active').removeClass('active');
		$("#indexlink").parent().addClass('active');
		notIndexPage=false;
		blinkID=null;
		printTime();
		table(true);
		$(".copyrt-yr").text(new Date().getFullYear());
	});
	$("#content").fadeIn(500);
}

// Load pdf page
function pdfpage() {
	$("#content").fadeOut(500, function(){
		$('#content').html($('#pdf-tpl').html());
		$('li.active').removeClass('active');
		$("#pdflink").parent().addClass('active');
		notIndexPage=true;
		pdftable(now.getMonth());

		$("#monthoption option").filter(function(){return this.value==now.getMonth();}).attr("selected", true);
		$('#qiblahpop').popover({
			html: true,
			title: "Qiblah: 296.7<sup>o</sup>",
			content: "<img src='img/qiblah.png'>",
			placement: "bottom"
		});

		$(".copyrt-yr").text(new Date().getFullYear());
	});
	$("#content").fadeIn(500);
}

// Print pdf table
function pdftable(month) {
	var m_names=["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
	var i, row, cell, rowabove, custdate = new Date(), samechk = [];
	custdate.setDate(1);
	custdate.setMonth(month);
	document.getElementById("table").innerHTML="";
	document.getElementById("month").innerHTML=m_names[custdate.getMonth()]+" "+custdate.getFullYear();

	// For each day of the month
	do {
		row=document.getElementById("table").insertRow(-1);
		row.className="warning";
		row.insertCell(-1).innerHTML = custdate.getDate();
		if((custdate.getDate() == now.getDate()) && (custdate.getMonth() == now.getMonth())) row.className="success";
		rowabove = $(row).prev().children();
		object = jsonString[custdate.getMonth()][custdate.getDate()];
		i=1;

		// Loop through current day's prayer times
		for(var index in object) {
			cell = row.insertCell(-1);
			cell.innerHTML = hr12(object[index]);
			samechk[i-1] = $(cell).html() == rowabove.eq(i).html();
			i++;
		}

		// Merge duplicate rows
		if(samechk.every(Boolean)){
			if($(row).hasClass("success")) $(row).prev()[0].className = "success";
			document.getElementById("table").deleteRow(-1);
		}else if(rowabove.eq(0).html() != row.children[0].innerHTML-1){
			rowabove.eq(0).append(" to "+(row.children[0].innerHTML-1));
		}
		//next day
		custdate.setDate(custdate.getDate()+1);
	}while(custdate.getMonth()==month);

	// Handle last row
	custdate.setDate(custdate.getDate()-1);
	var lastrow = $("#table tr :last").children().eq(0);
	if(custdate.getDate() != lastrow.html()) lastrow.append(" to "+custdate.getDate());
}

// Load Hijri Calendar
function hijripage() {
	$("#content").fadeOut(500, function(){
		$(this).html($('#hijri-tpl').html());
		$('li.active').removeClass('active');
		$("#hijrilink").parent().addClass('active');
		notIndexPage=true;
		hijritable(now.getMonth());
		$("#hijrioption option").filter(function(){return this.value==now.getMonth();}).attr("selected", true);
		$(".copyrt-yr").text(new Date().getFullYear());
	});
	$("#content").fadeIn(500);
}

// Print hijri Calendar
function hijritable(month) {
	var e_names=["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
	var a_names = ["Muharram", "Safar", "Rabi'ul Awwal", "Rabi'ul Akhir", "Jumadal Ula", "Jumadal Akhira", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhul Qa'ada", "Dhul Hijja"];
	var custdate = new Date(); custdate.setDate(1); custdate.setMonth(month);
	var row, cell, iDate, spanE, spanA, cellcolor = "greencell", cellclass = "slash1";
	var thisarabmonth = kuwaiticalendar(hijriOffset, custdate);
	document.getElementById("table").innerHTML="";
	$("#tblegend").children().not(".bluecell").each(function() {
		this.outerHTML="";
	});

	document.getElementById("month").innerHTML = e_names[custdate.getMonth()]+" "+custdate.getFullYear();
	document.getElementsByClassName("bluecell")[0].innerHTML = e_names[custdate.getMonth()];

	var tblzero_cell = document.getElementById("tblegend").insertCell(-1);
	tblzero_cell.className = cellcolor;
	tblzero_cell.innerHTML = a_names[thisarabmonth[6]];

	row = document.getElementById("table").insertRow(-1);
	row.style.height = "50px";
	for (var i = 0; i < custdate.getDay(); i++) { // Padding
		row.insertCell(-1);
	}

	do {
		iDate = kuwaiticalendar(hijriOffset, custdate);
		if(iDate[6] != thisarabmonth[6]) { // if hijri month changes, note in legend table
			cellcolor = "yellowcell";
			cellclass = "slash2";
			thisarabmonth = kuwaiticalendar(hijriOffset, custdate);
			tblzero_cell = document.getElementById("tblegend").insertCell(-1);
			tblzero_cell.className = cellcolor;
			tblzero_cell.style = "white-space:nowrap;";
			tblzero_cell.innerHTML = a_names[thisarabmonth[6]];
		}

		cell = row.insertCell(-1);
		cell.className = cellclass;
		// Gregorian Date
		spanE = document.createElement("span");
		spanE.className = "spanE";
		spanE.innerHTML = custdate.getDate();
		spanE.setAttribute("title", e_names[custdate.getMonth()]);
		cell.appendChild(spanE);
		// Hijri Date
		spanA = document.createElement("span");
		spanA.className = "spanA";
		spanA.innerHTML = iDate[5];
		spanA.setAttribute("title", a_names[iDate[6]]);
		cell.appendChild(spanA);

		if((custdate.getDate() == now.getDate()) && (custdate.getMonth() == now.getMonth())) { // if today
			spanE.style.color = "red";
			spanA.style.color = "red";
		}

		if(custdate.getDay() == 6) { // next week
			row = document.getElementById("table").insertRow(-1);
			row.style.height = "50px";
		}
		//next day
		custdate.setDate(custdate.getDate()+1);
	}while(custdate.getMonth() == month);

	$(".greencell, .yellowcell, .bluecell").css("white-space", "nowrap");
}

function calcHijri() {
	var a_names = ["Muharram", "Safar", "Rabi'ul Awwal", "Rabi'ul Akhir", "Jumadal Ula", "Jumadal Akhira", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhul Qa'ada", "Dhul Hijja"];
	var input = $("#inputhijri").val();
	var edate = input.substring(8,10);
	var emonth = input.substring(5,7);
	var eyear = input.substring(0,4);
	var efulldate = new Date();
	efulldate.setDate(edate);
	efulldate.setMonth(emonth);
	efulldate.setFullYear(eyear);
	var adate = kuwaiticalendar(hijriOffset, efulldate);
	$("#hijrioutput").html(adate[5] + " " + a_names[adate[6]] + " " + adate[7]);
}

setTimeout(function() { // update everyday
	if(notIndexPage) {
		hijripage();
	}
}, tomorrow-now);

// City Change
function citychange(option) {
	if(supports_local_storage) localStorage.city = option;
	city = option;

	$.ajaxSetup({ async: false });
	$.getJSON(isMobile?"../docs/"+city+".json":"docs/"+city+".json", function (result, status, xhr) {
		jsonString = result;
	});
	$.ajaxSetup({ async: true });

	if(isMobile) {
		printTime();
		table(true);
	}else{
		$("#loggedcity").html("<strong>"+upperCaseFirst(city)+"</strong> prayer times");
		indexpage();
	}
}

// On closing options
$("#option").on("hidden", function() {
	$("#optionlink").blur();
});

// Blink for prayers within next 20 minutes
function startblink(){
	$('.blink').fadeToggle("slow");
	blinkID = setTimeout(startblink, 800);
}
function clearBlink() {
	clearInterval(blinkID);
	$('#next').fadeIn("slow");
	blinkID=null;
}

// Convert times to 12hr format (for object[index])
function hr12(index) {
	var hr = index.split(":")[0];
	var min = index.split(":")[1];
	var apm = (hr>11)?"pm":"am";
	hr %= 12;
	if(hr==0)hr=12;
	return hr+":"+min+" "+apm;
}

// Convert times to 24hr format (for previous prayer times)
function hr24(index) {
	var hr = index.split(":")[0];
	var min = index.split(":")[1].split(" ")[0];
	var apm = index.split(":")[1].split(" ")[1];
	if(hr=="12")hr=0;
	if(apm=="pm") hr=(hr*1)+12;
	return [hr*1,min*1];
}

// Difference(time remaining)
function timeremain(difference) {
	var min = Math.round(difference/60)%60;
	var minval;
	if(min==1){
		minval = "1 minute";
	} else if(min==0) {
		minval = "";
	} else {
		minval = min+" minutes";
	}

	var hr = Math.floor(difference/60/60);
	var hrval;
	if(hr==1) {
		hrval = "1 hour";
	} else if(hr==0) {
		hrval = "";
	} else {
		hrval = hr+" hours";
	}

	var and = (hr!=0 && min!=0)?" and ":"";

	return hrval+and+minval;
}
