using System;
using System.Web;
using CoursePlayer.Utility;

namespace CoursePlayer
{
    public partial class ScormCoursePlayer : Utility.BasePage
    {    
        public string CultureValue { get; set; }
        protected override void OnPreInit(EventArgs e)
        {
            if (System.Configuration.ConfigurationManager.AppSettings.Get("ICICI") != null && Convert.ToString(System.Configuration.ConfigurationManager.AppSettings.Get("ICICI")).Equals("1"))
                MasterPageFile = Request.ApplicationPath + "/MasterPage/CorporateICICI.Master";
            else if (System.Configuration.ConfigurationManager.AppSettings.Get("IDBI") != null && Convert.ToString(System.Configuration.ConfigurationManager.AppSettings.Get("IDBI")).Equals("1"))
                MasterPageFile = Request.ApplicationPath + "/MasterPage/CorporateIDBI.Master";
            else if (System.Configuration.ConfigurationManager.AppSettings.Get("FG") != null && Convert.ToString(System.Configuration.ConfigurationManager.AppSettings.Get("FG")).Equals("1"))
                MasterPageFile = Request.ApplicationPath + "/MasterPage/CorporateFutureGenerali.Master";
            else if (System.Configuration.ConfigurationManager.AppSettings.Get("GREPI") != null && Convert.ToString(System.Configuration.ConfigurationManager.AppSettings.Get("GREPI")).Equals("1"))
                MasterPageFile = Request.ApplicationPath + "/MasterPage/CoporateGrepi.Master";                            
            else
            {
                if (Request.QueryString["player"] != null)
                {
                    switch (Request.QueryString["player"])
                    {
                        case "Basic":
                            MasterPageFile = Request.ApplicationPath + "/MasterPage/Basic.Master";
                            break;
                        case "Advanced":
                            MasterPageFile = Request.ApplicationPath + "/MasterPage/Advanced.Master";
                            break;
                        case "None":
                            MasterPageFile = Request.ApplicationPath + "/MasterPage/Corporate.Master";
                            break;
                        default:
                            MasterPageFile = Request.ApplicationPath + "/MasterPage/Basic.Master";
                            break;
                    }
                }
                else
                {
                    MasterPageFile = Request.ApplicationPath + "/MasterPage/Basic.Master";
                }
            }
        }
        protected void Page_Load(object sender, EventArgs e)
        {
            try
            {
                if (HttpContext.Current.Request.Cookies["Culture"] != null)
                {
                    CultureValue = HttpContext.Current.Request.Cookies["Culture"].Value;

                }
                else
                {
                    CultureValue = GetWebConfigKeyValue("Culture");
                    HttpCookie cultureCookie = new HttpCookie("Culture", Convert.ToString(Request.QueryString["langid"]));
                    HttpContext.Current.Response.Cookies.Add(cultureCookie);
                }
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
            }
        }
    }
}
