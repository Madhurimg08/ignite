using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;
using BusinessEntities;
using CoursePlayer.Utility;

namespace CoursePlayer.MasterPage
{
    public partial class Corporate : System.Web.UI.MasterPage
    {
        public BasePage objbasepage { get; set; }
        protected void Page_Load(object sender, EventArgs e)
        {
            try
            {
                UserSessionData objUserSessionData = null;
                if (Session["Importpage"] != null)
                    hdnclose.Value = Session["Importpage"].ToString();
                else
                    hdnclose.Value = "0";

                if (!Page.IsPostBack)
                {
                    LanguageStyleSettings();
                    objbasepage = new BasePage();
                    if (Session["UserSessionData"] != null)
                    {
                        objUserSessionData = (UserSessionData)Session["UserSessionData"];
                        if (objUserSessionData.CourseName != null)
                        {
                            if (objUserSessionData.CourseName.Length > 50)
                                lblCourseName.InnerHtml = objUserSessionData.CourseName.Substring(0, 50) + "...";
                            else
                                lblCourseName.InnerHtml = objUserSessionData.CourseName;
                            lblCourseName.Attributes.Add("title", objUserSessionData.CourseName);
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Logging.log.Error(ex.Message, ex);
            }
        }
        private void LanguageStyleSettings()
        {
            BasePage objbase = new BasePage();
            String CssPath = Request.ApplicationPath + "/Styles/style_sub.css";
            if (Session["language"] != null)
            {
                switch (Session["language"].ToString())
                {
                    case "ar":
                        CssPath = Request.ApplicationPath + "/Styles/style_sub_ar.css";
                        break;
                    default:
                        break;
                }
            }
            if (objbase.GetWebConfigKeyValue("Theme").Equals("Orange", StringComparison.InvariantCultureIgnoreCase))
            {
                CssPath = Request.ApplicationPath + "/Styles/style_sub_Orange.css";
            }
            lnkMainStyle.Attributes.Add("href", CssPath);
           
        }
    }
}
