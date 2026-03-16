// Bridge to connect existing LMSAPI.js with React SCORM tracking
// This file intercepts LMSAPI calls and routes them to our React SCORM system

(function() {
  'use strict';

  // Store original LMSAPI if it exists
  const originalLMSAPI = window.LMSAPI;
  let lmsInstance = null;

  // Create React SCORM Bridge
  window.LMSAPI = function() {
    // Initialize React SCORM tracking
    if (!lmsInstance) {
      lmsInstance = {
        blnInitialized: false,
        strErrorID: "0",
        objXMLElementValues: null,
        strSCOClicked: "",
        LmsInitailzeStatus: "false",
        LmsFinishStatus: "false"
      };
    }

    // SCORM API Methods
    this.LMSInitialize = function(strEmpty) {
      try {
        console.log('[LMSAPI BRIDGE] LMSInitialize called');
        
        if (strEmpty && strEmpty.length !== 0) {
          this.strErrorID = "201";
          return "false";
        }
        
        if (!this.blnInitialized) {
          // Initialize React SCORM API
          if (window.API) {
            const result = window.API.Initialize("");
            if (result === "true") {
              this.blnInitialized = true;
              this.LmsInitailzeStatus = "true";
              this.strErrorID = "0";
              
              // Set initial values
              window.API.SetValue("cmi.core.student_id", sessionStorage.getItem('userId') || '125797');
              window.API.SetValue("cmi.core.student_name", (sessionStorage.getItem('firstName') || '') + ' ' + (sessionStorage.getItem('lastName') || ''));
              window.API.SetValue("cmi.core.entry", "ab-initio");
              window.API.SetValue("cmi.core.lesson_status", "incomplete");
              
              console.log('[LMSAPI BRIDGE] SCORM initialized successfully');
              return "true";
            }
          }
          
          this.strErrorID = "101";
          return "false";
        } else {
          this.strErrorID = "101";
          return "false";
        }
      } catch (ex) {
        console.error('[LMSAPI BRIDGE] LMSInitialize error:', ex);
        this.strErrorID = "101";
        return "false";
      }
    };

    this.LMSGetValue = function(strElementName) {
      try {
        console.log('[LMSAPI BRIDGE] LMSGetValue called:', strElementName);
        
        if (!this.blnInitialized) {
          this.strErrorID = "301";
          return "";
        }
        
        if (window.API) {
          const result = window.API.GetValue(strElementName);
          this.strErrorID = "0";
          return result || "";
        }
        
        this.strErrorID = "301";
        return "";
      } catch (ex) {
        console.error('[LMSAPI BRIDGE] LMSGetValue error:', ex);
        return "";
      }
    };

    this.LMSSetValue = function(strElementName, strValue) {
      try {
        console.log('[LMSAPI BRIDGE] LMSSetValue called:', strElementName, '=', strValue);
        
        if (!this.blnInitialized) {
          this.strErrorID = "301";
          return "false";
        }
        
        if (window.API) {
          const result = window.API.SetValue(strElementName, strValue);
          if (result === "true") {
            this.strErrorID = "0";
            
            // Handle special cases
            if (strElementName === "cmi.core.score.raw") {
              // Auto-calculate lesson status based on score
              const score = parseInt(strValue);
              if (score >= 80) {
                window.API.SetValue("cmi.core.lesson_status", "passed");
              } else if (score > 0) {
                window.API.SetValue("cmi.core.lesson_status", "failed");
              }
            }
            
            return "true";
          }
        }
        
        this.strErrorID = "401";
        return "false";
      } catch (ex) {
        console.error('[LMSAPI BRIDGE] LMSSetValue error:', ex);
        this.strErrorID = "101";
        return "false";
      }
    };

    this.LMSCommit = function(strEmpty) {
      try {
        console.log('[LMSAPI BRIDGE] LMSCommit called');
        
        if (strEmpty && strEmpty.length !== 0) {
          this.strErrorID = "201";
          return "false";
        }
        
        if (!this.blnInitialized) {
          this.strErrorID = "301";
          return "false";
        }
        
        if (window.API) {
          const result = window.API.Commit("");
          this.strErrorID = "0";
          return result || "true";
        }
        
        this.strErrorID = "301";
        return "false";
      } catch (ex) {
        console.error('[LMSAPI BRIDGE] LMSCommit error:', ex);
        return "false";
      }
    };

    this.LMSFinish = function(strEmpty) {
      try {
        console.log('[LMSAPI BRIDGE] LMSFinish called');
        
        if (strEmpty && strEmpty.length !== 0) {
          this.strErrorID = "201";
          return "false";
        }
        
        if (this.blnInitialized) {
          this.LmsInitailzeStatus = "false";
          this.LmsFinishStatus = "true";
          
          if (window.API) {
            window.API.SetValue("cmi.core.exit", "logout");
            const result = window.API.Terminate("");
            this.blnInitialized = false;
            this.strErrorID = "0";
            return result || "true";
          }
          
          this.blnInitialized = false;
          this.strErrorID = "0";
          return "true";
        } else {
          this.strErrorID = "301";
          return "false";
        }
      } catch (ex) {
        console.error('[LMSAPI BRIDGE] LMSFinish error:', ex);
        this.strErrorID = "101";
        return "false";
      }
    };

    this.LMSGetLastError = function() {
      return this.strErrorID || "0";
    };

    this.LMSGetErrorString = function(strErrorNumber) {
      const errorStrings = {
        "0": "No error",
        "101": "General exception",
        "201": "Invalid argument error",
        "202": "Element cannot have children",
        "203": "Element not an array. Cannot have count",
        "301": "Not initialized",
        "401": "Data model element not found",
        "402": "Data model element is read only",
        "403": "Data model element is write only",
        "404": "Data model element type mismatch",
        "405": "Data model element value not found"
      };
      return errorStrings[strErrorNumber] || "Unknown error";
    };

    this.LMSGetDiagnostic = function(strErrorNumber) {
      return this.LMSGetErrorString(strErrorNumber);
    };

    // Additional properties that might be accessed
    this.blnInitialized = false;
    this.strErrorID = "0";
    this.LmsInitailzeStatus = "false";
    this.LmsFinishStatus = "false";
  };

  // Expose global instance
  window.lmsAPI = new window.LMSAPI();

  console.log('[LMSAPI BRIDGE] LMSAPI bridge initialized');
})();
