var scheme=window.location.href.indexOf("https")==-1?"http://":"https://";
var requestPath = scheme + window.location.host + "/" + window.location.pathname.split('/')[1];
var VDname = window.location.pathname.split('/')[1];
/************** These functions used with Modal PopUp Too *******************/
function getPageScrollTop() {
    var yScrolltop;
    if (self.pageYOffset) {
        yScrolltop = self.pageYOffset;
    } else if (document.documentElement && document.documentElement.scrollTop) {
        yScrolltop = document.documentElement.scrollTop;
    } else if (document.body) {
        yScrolltop = document.body.scrollTop;
    }
    arrayPageScroll = new Array('', yScrolltop);
    return arrayPageScroll;
}

function getPageSize() {
    var de = document.documentElement;
    var w = window.innerWidth || self.innerWidth || (de && de.clientWidth) || document.body.clientWidth;
    var h = window.innerHeight || self.innerHeight || (de && de.clientHeight) || document.body.clientHeight;

    arrayPageSize = new Array(w, h);
    return arrayPageSize;
}

function CentreElement(element, minTop, minLeft, centreWithScroll) {
    var pagesize = getPageSize();
    var positionLeft = ((pagesize[0] - element.width()) / 2)-9;
    var positionTop = 0;//((pagesize[1] - element.height()) / 2);
    if (centreWithScroll)
        positionTop = positionTop + getPageScrollTop()[1];
    if (positionLeft < minLeft) positionLeft = minLeft;
    if (positionTop < minTop) positionTop = minTop;
    element.css({ left: positionLeft.toString() + 'px', top: positionTop.toString() + 'px' });
}
/*********************************/
function ToggleMenu() {    
     var isOpen = $('#resources').width() != 0;     
        if (isOpen) {
            $('#resources').animate({ width: "0px" }, 250);
            $('#menu').animate({ width: "30px" }, 250);
            $('#resourcesFrame').animate({ width: "5px" }, 250);
            $('#tabFrame').animate({ left: "5px" }, 250);
            if (typeof (ICICICorp) != "undefined" && ICICICorp == "1")
                $('#toggle').css({ 'background-image': 'url(\'' + requestPath + '/Images/CorporateICICI/tabClosed.png\')' });
            else if (typeof (IDBI) != "undefined" && IDBI == "1")
                $('#toggle').css({ 'background-image': 'url(\'' + requestPath + '/Images/CorporateIDBI/tabClosed.png\')' });
            else {
                if (LangQ == "ar")
                    $('#toggle').css({ 'background-image': 'url(\'' + requestPath + '/Images/Arabic Images/tabClosed.png\')' });
                    else
                $('#toggle').css({ 'background-image': 'url(\'' + requestPath + '/Images/tabClosed.png\')' });
            }
            $('#treeArea').hide();
        }
        else {
            $('#resources').animate({ width: "300px" }, 250);
            $('#menu').animate({ width: "330px" }, 250);
            $('#resourcesFrame').animate({ width: "305px" }, 250);
            $('#tabFrame').animate({ left: "305px" }, 250);
            if (typeof (ICICICorp) != "undefined" && ICICICorp == "1")
                $('#toggle').css({ 'background-image': 'url(\'' + requestPath + '/Images/CorporateICICI/tabOpen.png\')' });
            else if (typeof (IDBI) != "undefined" && IDBI == "1")
                $('#toggle').css({ 'background-image': 'url(\'' + requestPath + '/Images/CorporateIDBI/tabOpen.png\')' });
            else {
                if (LangQ == "ar")
                    $('#toggle').css({ 'background-image': 'url(\'' + requestPath + '/Images/Arabic Images/tabOpen.png\')' });
                else
                    $('#toggle').css({ 'background-image': 'url(\'' + requestPath + '/Images/tabOpen.png\')' });
            }
            $('#treeArea').show();
        }
    }


$(document).ready(function() {
    $('#toggle2').click(function() { ToggleMenu(); return false; });
    $('#toggle').click(function() { ToggleMenu(); return false; });       
    $(window).bind('resize', function() { CentreElement($('#contentContainer'), 0, 0, false) });
    CentreElement($('#contentContainer'), 0, 0, false);    

    if (jQuery.browser.msie && parseInt(jQuery.browser.version) < 7 && parseInt(jQuery.browser.version) > 4) { // If IE6 then do transparency
        $('#tab').supersleight();
    }
});