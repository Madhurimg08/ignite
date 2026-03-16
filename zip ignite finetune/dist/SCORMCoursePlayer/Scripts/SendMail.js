var scheme = window.location.href.indexOf("https") == -1 ? "http://" : "https://";
var requestPath = scheme + window.location.host + "/" + window.location.pathname.split('/')[1];

function d(id) { return document.getElementById(id); };

function validateUserName(objName)
{  
    if(objName == "") {
        return "0";
    }
    else {
        temp = objName.charAt(0);
        if(temp >= '0' && temp <= '9')
            return "4";
        else if(!((temp >= 'a' && temp <= 'z') || (temp >= 'A' && temp <= 'Z')))
            return "1";
            
        for(i=0;i < objName.length;i++)
        {
            temp = objName.charAt(i);
            if(!((temp>='a' && temp<='z') || (temp>='A' && temp<='Z')||(temp>='0' && temp<='9') ||(temp=='.') ))
                return "5";
        }
    }
    return "3";
};

function validateEmail(obj) { if(obj == "") { return "0"; } else if(EmailValidate(obj)) { return "2"; } else { return "1"; } };

function EmailValidate(emailVal)
{
    var emails = emailVal.split(',');
    var status = true;
    for(loop = 0; loop < emails.length; loop++)
    {
        emailpat = /^([a-zA-Z0-9_])+([\.a-zA-Z0-9_-])*@([a-zA-Z0-9])+(\.[a-zA-Z]+)+$/;
        if( !emailpat.test(emails[loop]) ) { status = false; break; }
    }
    return status;
};

function ValidateMails(userid,MailType)
{
    try
    {    
        var ToTxtbox = d('to').value;
        var ccTxtBox = d('cc').value;
        var SubjectBox = d('subject').value;
        var Bodybox = d('txtbody').value;

        var i=0;       

        if(MailType == 'cmail')
        {
            var result = validateUserName(ToTxtbox);     
            if(result == 0) { alert("Enter User name"); i = 1; d('to').focus(); return false; }  
            else if(result != 3) { alert("Invalid User name"); i = 1; d('to').focus(); return false; }

            if(ccTxtBox!='')
            {
                var CCres = validateUserName(ccTxtBox); if(CCres !=3 && CCres !=0) { alert("CC : User name does not exist"); i = 1; d('cc').focus(); return false; }
            }

            if(Bodybox == '') { alert("Mail body cannot be empty"); i = 1; d('txtbody').focus(); return false; }
            if(SubjectBox == '') { alert("Subject cannot be empty"); i = 1; d('SubjectBox').focus(); return false; }

            if(i==0) { SendMail(userid,MailType,ToTxtbox, ccTxtBox, SubjectBox, Bodybox); }
        }  
        else if(MailType == 'email')
        {
            var res = validateEmail(ToTxtbox);
            if(res==0) { alert("Enter E-mail Id"); i=1; d('to').focus(); return false; }
            else if(res != 2) { alert("Invalid E-mail Id"); i=1; d('to').focus(); return false; }
            if(ccTxtBox!='')
            {
                var CCres = validateEmail(ccTxtBox); if(CCres !=2 && CCres !=0) { alert("CC : Invalid E-mail Id"); i=1; d('cc').focus(); return false; }
            }

            if(Bodybox == '') { alert("Mail body can not be empty"); i=1; d('txtbody').focus(); return false; }
            if(SubjectBox == '') { alert("Subject cannot be empty"); i = 1; d('SubjectBox').focus(); return false; }
            if(i==0) { SendMail(userid,MailType,ToTxtbox, ccTxtBox, SubjectBox, Bodybox); }
        }
    }catch(ex){}
};

function SendMail(userid,mailType,toEmail,ccEmail,mailSubject,mailBody)
{
    var myJson={userId : userid, strMailType : mailType, strToEmail : toEmail, strCcEmail : ccEmail, strMailSubject : mailSubject, strMailBody : mailBody };
    var message=JSON.stringify(myJson, function(key, value) { return value; });
    var response=$.ajax({
        type: "POST",
        async: false,
        data: message,
        contentType: "application/json; charset=utf-8",
        dataType: "json",
        url: requestPath + "/Mail/SendMail.aspx/SendMails",
        success: OnSuccessSendMail,
        error: OnFailureSendMail
    });	
};

function OnSuccessSendMail(objSuccess)
{
    objSuccess = (objSuccess != null) ? objSuccess.d:objSuccess;
    if(objSuccess!= null)
    {
        parent.d("lblmessage").innerHTML = objSuccess[0] 
        parent.d("lblmessage").className = objSuccess[1];
        parent.d("lblmessage").style.display = "block";        
        parent.d("MessageHolder").className = "FS_messageBox";   
        return parent.closePopup(true);       
    }
};

function OnFailureSendMail(){};

function ClosePopUpWindow() { return parent.closePopup(true); };

