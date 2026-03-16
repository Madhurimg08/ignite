/* Set of Dummy APIs for Scorm 1.3 */
function CommunicationSessionObject() {    
	try	{		
		this.Initialize = SessionMethod_1;
		this.Terminate = SessionMethod_2;
		this.GetValue = DataTransferMethod_1;
		this.SetValue = DataTransferMethod_2;
		this.Commit = DataTransferMethod_3;
		this.GetLastError = SupportMethod_1;
		this.GetErrorString = SupportMethod_2;
		this.GetDiagnostic = SupportMethod_3;
		
		this.LMSInitialize = LMSInitialize;
	    this.LMSGetValue = LMSGetValue;
	    this.LMSSetValue = LMSSetValue;
	    this.LMSCommit = LMSCommit;
	    this.LMSGetLastError= LMSGetLastError;
	    this.LMSGetErrorString = LMSGetErrorString;
	    this.LMSGetDiagnostic = LMSGetDiagnostic;
	    this.LMSFinish = LMSFinish;
	} catch(ex)	{ alert("exception in Communication Session Object"); }	
}	

function SessionMethod_1() { return "true"; }
function SessionMethod_2() { return "true"; }
function DataTransferMethod_1() { return "true"; } 
function DataTransferMethod_2() { return "true"; } 
function DataTransferMethod_3() { return "true"; }  
function SupportMethod_1() { return "0"; }  
function SupportMethod_2() { return ""; } 
function SupportMethod_3() { return ""; }  
function LMSInitialize() { return "true"; }
function LMSFinish() { return "true"; }  
function LMSGetValue() { return "true"; }  
function LMSSetValue() { return "true"; }  
function LMSCommit() { return "true"; }  
function LMSGetLastError() { return "0"; }  
function LMSGetErrorString() { return ""; }  
function LMSGetDiagnostic() { return ""; }

/* Set of Dummy APIs for Scorm 1.2 */

function LMSAPI() {    
    this.LMSInitialize = LMSInitialize;
    this.LMSGetValue = LMSGetValue;
    this.LMSSetValue = LMSSetValue;
    this.LMSCommit = LMSCommit;
    this.LMSGetLastError = LMSGetLastError;
    this.LMSGetErrorString = LMSGetErrorString;
    this.LMSGetDiagnostic = LMSGetDiagnostic;
    this.LMSFinish = LMSFinish;
    this.loadDataFromManifest = loadDataFromManifest;
    this.internalLMSSetValueVer1 = internalLMSSetValueVer1;
}

function LMSInitialize() { return "true";}
function LMSGetValue() { return ""; }
function LMSSetValue() { return ""; }
function LMSCommit() { return "true"; }
function LMSGetLastError() { return "0"; }
function LMSGetErrorString() { return ""; }
function LMSGetDiagnostic() { return ""; }
function LMSFinish() { return "true"; }
function loadDataFromManifest() { return ""; }
function internalLMSSetValueVer1() { return ""; }
