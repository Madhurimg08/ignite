using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;
using BusinessEntities;

namespace CoursePlayer.MasterPage
{
    public partial class CorporateICICI : System.Web.UI.MasterPage
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            UserSessionData objUserSessionData = null;
            if (!Page.IsPostBack)
            {
                if (Session["UserSessionData"] != null)
                {
                    objUserSessionData = (UserSessionData)Session["UserSessionData"];
                    if (objUserSessionData.CourseName != null)
                    {
                        if (objUserSessionData.CourseName.Length > 20)
                            lblCourseName.InnerHtml = objUserSessionData.CourseName.Substring(0, 20) + "...";
                        else
                            lblCourseName.InnerHtml = objUserSessionData.CourseName;
                        lblCourseName.Attributes.Add("title", objUserSessionData.CourseName);
                    }

                }
            }
        }
    }
}