using System;
using System.IO;
using CoursePlayer.Utility;
using System.Web;
namespace CoursePlayer
{
    public partial class ScoPlayer : BasePage
    {
        public string url { get; set; }
        public string version { get; set; }
        public string mode { get; set; }
        public string CourseName { get; set; }
        public string SchoolPath
        {
            get
            {
                return Request.ApplicationPath + Convert.ToString(GetWebConfigKeyValue("ErrorPage"));
            }
        }
        public BasePage objbasepage { get; set; }
        protected void Page_Load(object sender, EventArgs e)
        {
            string extension = string.Empty;
            string path;
            try
            {
                objbasepage = new BasePage();
                if (!string.IsNullOrEmpty(Request.QueryString["LangId"]))
                    HttpContext.Current.Session["language"] = Convert.ToString(Request.QueryString["LangId"]);
                if (Session["UserSessionData"] != null)
                {
                    CourseName = ((BusinessEntities.UserSessionData)Session["UserSessionData"]).CourseName;
                }
                if (!String.IsNullOrEmpty(Request.QueryString["url"]))
                {
                   url = Request.QueryString["url"];
                }
                extension = Path.GetExtension(url);
                if (!string.IsNullOrEmpty(extension))
                {
                    path = Request.ApplicationPath;

                    if (!String.IsNullOrEmpty(HttpContext.Current.Request.QueryString["ispreview"]))
                    {
                        path = path + "/Player.htm?path=" + url.Trim() + "&ispreview=" + Request.QueryString["ispreview"] + "&";
                        testContent.Attributes.Add("src", path);
                    }
                    else
                    {
                        path = path + "/Player.htm?path=" + url.Trim() + "&";
                        testContent.Attributes.Add("src", path);
                    }

                    if (extension.ToLower().Equals(".mpeg") || extension.ToLower().Equals(".wmv") || extension.ToLower().Equals(".flv"))
                    {
                        Response.Redirect(Request.ApplicationPath + "/VideoPlayer.aspx?url=" + url);
                    }
                }
                else
                {
                    Page.ClientScript.RegisterStartupScript(this.GetType(), "CallMyFunction", "icall()", true);
                }
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
            }
            finally
            {
                path = null;
                extension = null;
            }
        }
    }
}