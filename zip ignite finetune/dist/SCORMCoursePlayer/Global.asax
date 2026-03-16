<%@ Application Language="C#" %>
<%@ Import Namespace="System.Web" %>
<%@ Import Namespace="CoursePlayer.Utility" %>

<script RunAt="server">    
    void Application_Start(object sender, EventArgs e)
    {
        LoggerInitialization();
        Application["CultureInfo"] = ConfigurationManager.AppSettings.Get("CultureInfo");
        Application["CustomerName"] = ConfigurationManager.AppSettings.Get("CustomerName");
    }
    void Application_End(object sender, EventArgs e)
    {
        //  Code that runs on application shutdown       
    }    
    void Application_Error(object sender, EventArgs e)
    {   
    }    
    void Session_Start(object sender, EventArgs e)
    {
        // Code that runs when a new session is started
    }    
    void Session_End(object sender, EventArgs e)
    {   
    }    
    private void LoggerInitialization()
    {
        try
        {
            String appPath = AppDomain.CurrentDomain.BaseDirectory;
            var finfo = new System.IO.FileInfo(appPath + "SarasLog4Net.dll.log4net");
            log4net.Config.XmlConfigurator.ConfigureAndWatch(finfo);
            appPath = null;
            finfo = null;
        }
        catch (Exception ex)
        {
            System.Diagnostics.EventLog objEventLog = new System.Diagnostics.EventLog();
            ((System.ComponentModel.ISupportInitialize)objEventLog).BeginInit();
            objEventLog.Log = "Application";
            objEventLog.Source = "Saras";
            ((System.ComponentModel.ISupportInitialize)objEventLog).EndInit();
        }
    }

    protected void Application_BeginRequest(object sender, EventArgs e)
    {
        try
        {
            
            Response.Headers.Remove("Server");
        }
        catch (Exception ex)
        {
            BasePage obj = new BasePage();
            obj.Log.LogError(ex.Message, ex);
            obj = null;
        }
        var objLog = new BasePage();
        try
        {
           var isCheck=Convert.ToString(objLog.GetWebConfigKeyValue("IsCopyPasteCheck"));
           if (!string.IsNullOrEmpty(isCheck) && isCheck=="1")
            {
                System.Web.HttpBrowserCapabilities browser = HttpContext.Current.Request.Browser;
                if (browser.Browser.ToUpper().Contains("INTERNETEXPLORER") || browser.Browser.ToUpper().Contains("IE") || Request.UserAgent.ToUpper().Contains("MSIE") || Request.UserAgent.ToUpper().Contains("TRIDENT"))
                {

                    if (string.IsNullOrEmpty(Convert.ToString(HttpContext.Current.Request.UrlReferrer)) && HttpContext.Current.Request.Cookies["AntiCSRFCookieName"] == null)
                    {
                        Response.Redirect(Request.Url.Scheme + "://" + Request.Url.Host + "/error_page/AccessDenied.html", true);
                        return;
                    }
                }
                else
                {
                    if (string.IsNullOrEmpty(Convert.ToString(HttpContext.Current.Request.UrlReferrer)) || (HttpContext.Current.Request.Cookies["AntiCSRFCookieName"] == null && HttpContext.Current.Request.Cookies["login"] == null))
                    {
                        Response.Redirect(Request.Url.Scheme + "://" + Request.Url.Host + "/error_page/AccessDenied.html", true);
                        return;
                    }
                }
                browser = null;
            }
           isCheck = null;
        }

        catch (System.Threading.ThreadAbortException lException)
        {
            objLog.Log.LogInfo("\nRequested Url : " + Convert.ToString(HttpContext.Current.Request.Url) + "\nCurrent Page : " +
                Convert.ToString(HttpContext.Current.Request.UrlReferrer) + "\n" + lException.Message, lException);
        }
        finally
        {
            objLog = null;
        }


    }

    public void ReturnToErrorPage(string key)
    {
        try
        {
            BasePage objBase = new BasePage();
            objBase.Log.LogInfo("Method: ReturnToErrorPage \n" + "Key: " + key + "\nRequested URL: " + Convert.ToString(HttpContext.Current.Request.Url)
            + "\nCurrentUrl : " + Convert.ToString(HttpContext.Current.Request.UrlReferrer));
            objBase = null;
            switch (key)
            {
                case "1":
                case "2":
                case "3":
                case "4":
                case "5":
                case "6":
                case "7":
                case "8":
                case "9":
                case "10":
                case "11":
                case "12":
                case "13":
                case "14":
                case "15":
                case "16":
                case "17":
                case "18":
                case "19":
                case "20":
                case "21":
                case "22":
                case "23":
                case "24":
                case "25":
                case "26":
                case "27":
                case "28":
                case "29":
                case "30":
                case "31":
                case "32":
                case "33":
                case "34":
                case "35":
                case "36":
                case "37":
                case "38":
                case "39":
                case "40":
                //case "41":
                //case "42":
                case "43":
                case "44":
                case "45":
                case "46":
                case "47":
                case "48":
                case "49":
                case "50":
                case "51":
                case "52":
                case "53":
                case "54":
                case "55":

                    Response.Redirect(objBase.GetWebConfigKeyValue("ErrorPage") + "/" + "status.aspx",true);
                    return;

            }
        }
        catch (Exception ex)
        {
            System.Diagnostics.EventLog objEventLog = new System.Diagnostics.EventLog();
            ((System.ComponentModel.ISupportInitialize)objEventLog).BeginInit();
            objEventLog.Log = "Application";
            objEventLog.Source = "Saras";
            ((System.ComponentModel.ISupportInitialize)objEventLog).EndInit();
        }
    }

    
</script>

