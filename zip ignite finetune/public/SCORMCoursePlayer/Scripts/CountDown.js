var _countDowncontainer=0;
var _currentSeconds=0;
var myTimer;
var pauseTime = "false";

function ActivateCountDown(strContainerID, initialValue,strtstop) {
	_countDowncontainer = document.getElementById(strContainerID);
	if(myTimer != undefined || myTimer != "undefined") { clearTimeout(myTimer); pauseTime = "true";}
	if (!_countDowncontainer) {
		alert("count down error: container does not exist: "+strContainerID+
			"\nmake sure html element with this ID exists");
		return;
	}
	if(strtstop == 1) { clearTimeout(myTimer); pauseTime = "true";}
	else { SetCountdownText(initialValue); myTimer = window.setTimeout("CountDownTick()", 1000); }
}

function CountDownTick() {
	if (_currentSeconds <= 0) {
	    _currentSeconds=0;
	    if(NodeDetails[currentNodeId].type == "item" && NodeDetails[currentNodeId].ishavingchild == "False")
	    {
	        if(CoursePreferences != null)
	        {
	            d("liFiles").style.display="none";
	            d("liNotes").style.display="none";
	            d("liRelatedLinks").style.display="none";
	            d("liBookmark").style.display="none";
	        }
	        AssignBlankPageToScource();
		    alert("Current module time has elapsed, please move to next Module");
		}
		return;
	}
	else
	{
	    if(CoursePreferences != null)
	    {
            if(CoursePreferences.ReferencefilesEnabled)
                d("liFiles").style.display = "";
            if(CoursePreferences.ReferenceNotesEnabled)
                d("liNotes").style.display = "";
            if(CoursePreferences.RelatedlinksEnabled)
                d("liRelatedLinks").style.display = "";
            if (CoursePreferences.BookMarkEnabled)
                d("liBookmark").style.display = "none";
            else
                d("liBookmark").style.display = "none";
        }
	}
	
	SetCountdownText(_currentSeconds-1);
	myTimer = window.setTimeout("CountDownTick()", 1000);
}

function SetCountdownText(seconds) {
	//store:
	if(seconds < 0) { _currentSeconds = 0; seconds = 0; }
	else{ _currentSeconds = seconds; }
		
	//get minutes:
	var minutes=parseInt(seconds/60);
	
	//shrink:
	seconds = (seconds%60);
	
	//get hours:
	var hours=parseInt(minutes/60);
	
	//shrink:
	minutes = (minutes%60);
	
	//build text:
	var strText = AddZero(hours) + ":" + AddZero(minutes) + ":" + AddZero(seconds);
	
	//apply:
	_countDowncontainer.innerHTML = strText;
}

function AddZero(num) {
	return ((num >= 0)&&(num < 10))?"0"+num:num+"";
}