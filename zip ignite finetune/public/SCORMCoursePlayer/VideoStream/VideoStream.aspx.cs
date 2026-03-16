using System;
using System.Data;
using System.Configuration;
using System.Collections;
using System.Web;
using System.Web.Security;
using System.Web.UI;
using System.Web.UI.WebControls;
using System.Web.UI.WebControls.WebParts;
using System.Web.UI.HtmlControls;

namespace CoursePlayer
{
    public partial class VideoStream : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            if (!IsPostBack)
                BindVideoResource();
        }

        private void BindVideoResource()
        {
            if (Request.QueryString["Name"] != null)
            {
                if (Convert.ToBoolean(ConfigurationManager.AppSettings["IsStreamingRequired"]))
                {
                    string Path = Request.QueryString["Name"];
                    int dotIndex = Path.IndexOf(".flv");

                    if (dotIndex != -1)
                    {
                        Path = Path.Remove(dotIndex, 4);
                        Path = Path.Replace(@"\\", @"\");
                        Path = Path.Replace(@"\", @"/");
                        fileID.Value = Path;
                        filePath.Value = ConfigurationManager.AppSettings["WowzaDirectory"];
                    }
                }
                else
                {
                    filePath.Value = Request.QueryString["Name"].Replace(@"\\", @"\").Replace(@"\", @"/");
                }
            }
        }
    }
}
