var scheme = window.location.href.indexOf("https") == -1 ? "http://" : "https://";
var requestPath = scheme + window.location.host + "/" + window.location.pathname.split('/')[1];
function Popup(width, height, content, title, isUrl) {
var contentHeight = height - 40;
var modalheight = $('#bodyContainer').height();
function loadBox() {  
        $('#modalHolder').remove();
        $('#modalOverlay').remove(); 
        $('body').append('<div id="modalOverlay"></' + 'div>');
          
        $('form:first').append('<div id="modalHolder"><div id="modalTop"><img src="' + requestPath + "/Images/ModelPopup/topLeft.png" + '" alt="left" class="left"  width="29px" height="35px"  /' + '><img src="' + requestPath + "/Images/ModelPopup/topRight.png" + '" alt="right" class="right"  width="5px" height="35px" /' + '><div id="ModalTopMiddle"><a id="modalClose" style="text-decoration:none" title="Close">&nbsp;</' + 'a><h2>' + title + '</' + 'h2></' + 'div></' + 'div><div id="modalLeft"></' + 'div><div id="modalRight"></' + 'div><div id="modalContent"></' + 'div><div id="modalBottom"><img src="' + requestPath + "/Images/ModelPopup/bottomLeft.png" +'" alt="left" class="left"  width="29px" height="29px" /' + '><img src="' + requestPath + "/Images/ModelPopup/bottomRight.png" +'" alt="right" class="right"  width="29px" height="29px" /' + '><div id="modalBottomMiddle">&nbsp;</' + 'div></' + 'div></' + 'div>');        
        $('#modalClose').click(removeOverlay);            
        $('#modalHolder').show();
        $('#modalOverlay').show(); 
        if (isUrl)
        {
           $('#modalContent').prepend('<iframe id="modalDialogueContent" frameborder="0" scrolling="no" src="' + content + '" marginheight="0" marginwidth="0" width="100%" height="' + contentHeight + 'px"></' + 'iframe>');
        }
        else 
        {
            content.removeClass("window");        
            $('#modalContent').prepend(content);                      
        }
    }
    function removeOverlay() {
    if (!isUrl) { content.addClass("window"); $('form:first').prepend(content); }
        $('#modalHolder').remove();
        $('#modalOverlay').remove();
    }
    
    document.onkeypress = function(e) {
        var keycode = (window.event) ? window.event.keyCode : (e.which == 0) ? e.keyCode : e.which;
        if(keycode == 27)
        {
            if (!isUrl) { content.addClass("window"); $('form:first').prepend(content); }
            $('#modalHolder').remove();
            $('#modalOverlay').remove();
        }
    }

    // only in a function to help manage the styles - IE needs them
    // applied directly to the elements
    function styles() {        
    var mfo = $('#modalOverlay').css({ 'position': 'fixed', 'zIndex': '9900', 'width': '100%', 'height': '100%', 'top': '0', 'left': '0', 'right': '0', 'bottom': '0', 'minHeight': '100%', 'backgroundColor': '#000',
            // 'opacity': 60,
            'filter': 'alpha(opacity=60)'
            // '-moz-opacity':
        }).css('opacity', 0.6);
        
        if (jQuery.browser.msie && parseInt(jQuery.browser.version) < 7 && parseInt(jQuery.browser.version) > 4) { // If IE6 then do work out height			
            if(modalheight == null) { modalheight = $('body').height(); modalheight = (modalheight - content.height()) / 2; }          
            $('#modalOverlay').css({ 'position': 'absolute', 'height': modalheight + 'px' });                       
        }

        $('#modalHolder').css({ 'position': 'absolute', 'zIndex': '9999', 'top': '-1000', 'width': width.toString() + 'px', 'height': height.toString() + 'px', 'padding': '0 10px', 'color': '#000' });
        $('#modalHolder IMG').css({ 'border': '0px', 'padding': '0px' });
        $('#modalLeft').css({ 'background': 'url(\''+requestPath+'/Images/ModelPopup/left.png\') repeat-y', 'height': contentHeight.toString() + 'px', 'width': '26px', 'float': 'left' });        
        $('#modalRight').css({ 'background': 'url(\''+requestPath+'/Images/ModelPopup/right.jpg\') repeat-y', 'height': contentHeight.toString() + 'px', 'width': '2px', 'float': 'right' });

        $('#modalTop').css({ 'width': '100%', 'height': '35px', 'display': 'block' });
        var topMiddleWidth = width - 34;
        $('#ModalTopMiddle').css({ 'width': topMiddleWidth.toString() + 'px', 'height': '35px', 'background': 'url(\''+requestPath+'/Images/ModelPopup/top.jpg\') repeat-x', 'float': 'left' });
        if(width <= 350)
        $('#modalTop h2').css({ 'width': '200px', 'color': '#fff', 'padding': '6px', 'margin': '0px', 'font-size': '1.23em' });
        else
        $('#modalTop h2').css({ 'width': '300px', 'color': '#fff', 'padding': '6px', 'margin': '0px', 'font-size': '1.23em' });
        $('#modalTop a').css({ 'width': '24px', 'height': '24px', 'line-height': '10px', 'display': 'block', 'margin': '5px 0px 0px 0px', 'background': 'url(\''+requestPath+'/Images/ModelPopup/close.jpg\')', 'float': 'right', 'cursor': 'pointer', 'vertical-align': 'middle' });
        $('#modalTop .left, #modalBottom .left').css({ 'float': 'left' });
        $('#modalTop .right, #modalBottom .right').css({ 'float': 'right' });

        var contentWidth = width - 28;
        $('#modalContent').css({ 'width': contentWidth.toString() + 'px', 'background-color': '#fff', 'float': 'left', 'height': contentHeight.toString() + 'px', 'overflow': 'auto' });

        $('#modalBottom').css({ 'width': '100%', 'height': '29px', 'clear': 'both' });
        var bottomMiddleWidth = width - 58;
        $('#modalBottomMiddle').css({ 'width': bottomMiddleWidth.toString() + 'px', 'height': '29px', 'background': 'url(\''+requestPath+'/Images/ModelPopup/bottom.png\') repeat-x', 'float': 'left', 'display': 'block' });

        $('#modalClose').css({ 'backgound' : 'no-repeat' });

        if (!isUrl) {
            content.css({ 'width': contentWidth.toString() + 'px', 'background-color': '#fff', 'height': contentHeight.toString() + 'px' });
        }
    }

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
        var positionLeft = ((pagesize[0] - element.width()) / 2);
        var positionTop = ((pagesize[1] - element.height()) / 4);
        if (centreWithScroll) positionTop = positionTop + getPageScrollTop()[1];
        if (positionLeft < minLeft) positionLeft = minLeft;
        if (positionTop < minTop) positionTop = minTop;
        element.css({ left: positionLeft.toString() + 'px', top: positionTop.toString() + 'px' });
    }

    removeOverlay();
    loadBox();
    styles();
    CentreElement($('#modalHolder'), 25, 0, true);    

    if (jQuery.browser.msie && parseInt(jQuery.browser.version) < 7 && parseInt(jQuery.browser.version) > 4)
    { // If IE6 then do transparency
        $('#modalHolder').supersleight();
    }

    $(window).bind('resize', function() { 
        if($('modalOverlay')) 
            CentreElement($('#modalHolder'), 25, 0, true);
    });
    
    function hideSelectCombo() {            
        $('#testContent').style.visibility="hidden";    
    }
    function displaySelectCombo() {
        $('#testContent').style.visibility="visible";
    }
    return false;
}

function closePopup(isURL, content)
{   
    if (!isURL) { content.addClass("window"); $('form:first').prepend(content); $('#modalOverlay').remove();  $('#modalHolder').remove(); }   
    else { $('#modalOverlay').remove(); $('#modalHolder').remove(); }
    //PlayCurrentNodeContent();
    return false;
}